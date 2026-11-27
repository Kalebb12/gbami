"use client";

/**
 * Browser speech: recognition (webkitSpeechRecognition, works in Chrome and
 * iPhone Safari with Siri enabled) and synthesis. Both are optional: typing
 * and reading always work.
 */

import { useCallback, useEffect, useRef, useState } from "react";

/* Minimal typings: SpeechRecognition isn't in TS's DOM lib everywhere. */
interface SR {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
}

function getSR(): (new () => SR) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function useRecognition(onFinal: (text: string) => void) {
  // Callers render this client-only, so checking window at init is safe.
  const [supported] = useState(() => Boolean(getSR()));
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [error, setError] = useState<string | null>(null);
  const ref = useRef<SR | null>(null);
  const cb = useRef(onFinal);
  useEffect(() => {
    cb.current = onFinal;
  }, [onFinal]);

  const start = useCallback(() => {
    const Ctor = getSR();
    if (!Ctor) return;
    stopSpeaking();
    const r = new Ctor();
    r.lang = "en-NG"; // Nigerian English: best available for Pidgin too
    r.interimResults = true;
    r.continuous = false;
    r.maxAlternatives = 1;
    let finalText = "";
    r.onresult = (e) => {
      let text = "";
      for (let i = 0; i < e.results.length; i++) {
        text += e.results[i][0].transcript;
        if (e.results[i].isFinal) finalText = text;
      }
      setInterim(text);
    };
    r.onerror = (e) => {
      setError(e.error);
      setListening(false);
    };
    r.onend = () => {
      setListening(false);
      setInterim("");
      if (finalText.trim()) cb.current(finalText.trim());
    };
    ref.current = r;
    setError(null);
    setListening(true);
    try {
      r.start();
    } catch {
      setListening(false);
    }
  }, []);

  const stop = useCallback(() => ref.current?.stop(), []);

  return { supported, listening, interim, error, start, stop };
}

let cachedVoice: SpeechSynthesisVoice | null | undefined;

function pickVoice(): SpeechSynthesisVoice | null {
  if (cachedVoice !== undefined && cachedVoice !== null) return cachedVoice;
  const voices = window.speechSynthesis?.getVoices() ?? [];
  cachedVoice =
    voices.find((v) => v.lang === "en-NG") ??
    voices.find((v) => v.lang === "en-GB") ??
    voices.find((v) => v.lang.startsWith("en")) ??
    null;
  return cachedVoice;
}

export function speak(lines: string[]) {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const voice = pickVoice();
  for (const line of lines) {
    // Pronounce the app name sensibly in TTS.
    const u = new SpeechSynthesisUtterance(line.replace(/Gbàmí/g, "Gbah-mee").replace(/\b112\b/g, "1 1 2").replace(/\b767\b/g, "7 6 7"));
    if (voice) u.voice = voice;
    u.lang = voice?.lang ?? "en-GB";
    u.rate = 0.95;
    window.speechSynthesis.speak(u);
  }
}

export function stopSpeaking() {
  if (typeof window !== "undefined") window.speechSynthesis?.cancel();
}
