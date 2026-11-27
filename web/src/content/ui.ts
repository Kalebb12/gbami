/**
 * Interface wording (buttons, headings). NOT medical guidance: that lives
 * in the condition files. Reviewers can still edit this freely.
 */

import type { Text } from "./types";

export const UI = {
  lockHelp: { en: "Emergency? Tap for help", pcm: "Emergency? Press here for help" },
  lockHelpSub: { en: "Gbàmí · works without unlocking", pcm: "Gbàmí · e dey work without unlock" },
  helpingWho: { en: "You are helping", pcm: "You dey help" },
  thankYou: { en: "Thank you for stopping to help.", pcm: "Thank you as you stop to help." },
  whatYouSee: { en: "What you may see", pcm: "Wetin you fit see" },
  doTitle: { en: "Do", pcm: "Do" },
  dontTitle: { en: "Don't", pcm: "No do" },
  call112If: { en: "Call 112 if", pcm: "Call 112 if" },
  talk: { en: "Talk to Gbàmí", pcm: "Talk to Gbàmí" },
  talkSub: { en: "Speak or type. English or Pidgin.", pcm: "Talk or type. English or Pidgin." },
  call: { en: "Call", pcm: "Call" },
  startTimer: { en: "Start seizure timer", pcm: "Start seizure timer" },
  timer: { en: "Seizure time", pcm: "Seizure time" },
  stopTimer: { en: "Shaking stopped", pcm: "Shaking don stop" },
  back: { en: "Back to card", pcm: "Go back to card" },
  close: { en: "Close", pcm: "Close" },
  listening: { en: "Listening…", pcm: "I dey listen…" },
  tapToSpeak: { en: "Tap and speak", pcm: "Press am, talk" },
  typeHere: { en: "Or type what's happening…", pcm: "Or type wetin dey happen…" },
  send: { en: "Send", pcm: "Send" },
  intro: {
    en: "I'm Gbàmí. I'll help you help them. Tell me what is happening.",
    pcm: "Na me be Gbàmí. I go help you help am. Tell me wetin dey happen.",
  },
  offline: {
    en: "No internet. Using basic mode. The card and emergency numbers still work.",
    pcm: "No network. I dey use basic mode. The card and emergency numbers still dey work.",
  },
  briefCall: { en: "Let Gbàmí call", pcm: "Make Gbàmí call" },
  briefCallSub: {
    en: "Gbàmí will call and tell them what's happening and where you are.",
    pcm: "Gbàmí go call, tell dem wetin dey happen and where una dey.",
  },
  briefCalling: { en: "Calling and sending location…", pcm: "I dey call, I dey send location…" },
  briefDone: { en: "is being called. A text with your location was sent.", pcm: "dey get call now. I don send text with una location." },
  briefFailed: { en: "Couldn't reach them. Tap to call yourself:", pcm: "I no fit reach dem. Press to call dem yourself:" },
  whereAreYou: { en: "Where are you? (landmark, optional)", pcm: "Where una dey? (landmark, if you sabi)" },
  ownerNote: { en: "A note from", pcm: "Message from" },
  emergencyBanner: { en: "Call 112 now", pcm: "Call 112 now now" },
  minutesWarning: {
    en: "It has been 5 minutes.",
    pcm: "E don reach 5 minutes.",
  },
} satisfies Record<string, Text>;

/** Quick-reply chips: tested phrases, shown in agent mode for stressed users. */
export const CHIPS: { en: string; pcm: string }[] = [
  { en: "They're shaking on the ground", pcm: "E dey shake for ground" },
  { en: "Should I put a spoon in their mouth?", pcm: "Make I put spoon for im mouth?" },
  { en: "The shaking stopped", pcm: "E don stop to shake" },
  { en: "They're not breathing well", pcm: "E no dey breathe well" },
  { en: "Call their family", pcm: "Call im family" },
];
