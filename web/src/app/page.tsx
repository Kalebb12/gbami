import Image from "next/image";
import Link from "next/link";

const STEPS = [
  {
    title: "A stranger taps Help on the locked phone",
    body: "No unlocking, no app to find. The Help button sits on the lock screen.",
  },
  {
    title: "The first-aid card opens instantly",
    body: "Who the person is, what a seizure looks like, what to do and what never to do. It works offline, in large type.",
  },
  {
    title: "They talk to Gbàmí in English or Pidgin",
    body: "“He dey shake for ground.” Gbàmí understands, times the seizure and reads out the next step.",
  },
  {
    title: "Gbàmí calls the family",
    body: "The emergency contact gets a call explaining what’s happening, and a text with the location. 112 and 767 stay one tap away.",
  },
  {
    title: "The family sees what happened",
    body: "Every step is saved as a timeline, so the people who love them know exactly what happened.",
  },
];

const WONT = [
  "Make up medical advice. Every instruction comes from fixed first-aid guidance written by people and based on Red Cross and St John. The AI only works out what the stranger means.",
  "Guess when it isn’t sure. If it can’t tell what’s happening, it tells the stranger to call 112.",
  "Show what the owner hid. Only the details they chose appear on the lock screen.",
  "Open the rest of the phone. No messages, contacts, money or settings without the owner’s PIN.",
];

function PhoneShot({ src, alt, priority }: { src: string; alt: string; priority?: boolean }) {
  return (
    <div className="shrink-0 overflow-hidden rounded-[34px] border-[7px] border-black bg-black shadow-[0_24px_60px_-20px_rgba(0,0,0,0.55)]">
      <Image src={src} alt={alt} width={390} height={844} priority={priority} className="block h-auto w-full" />
    </div>
  );
}

export default function Home() {
  return (
    <div className="landing min-h-full bg-white text-black">
      {/* Hero */}
      <header className="bg-[var(--danfo)]">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 pt-5 sm:px-8">
          <span className="display text-3xl leading-none">Gbàmí</span>
          <Link href="/phone" className="rounded-full bg-black px-5 py-2.5 text-base font-bold text-[var(--danfo)] focus-visible:outline-offset-4">
            Try the demo
          </Link>
        </nav>

        <div className="mx-auto grid max-w-6xl items-end gap-12 px-5 pb-16 pt-12 sm:px-8 md:grid-cols-[1fr_300px] md:pt-16 lg:grid-cols-[1fr_330px]">
          <div>
            <p className="display-light text-[clamp(1.5rem,3.6vw,2.4rem)] leading-tight">“Make I put spoon for im mouth?”</p>
            <h1 className="display mt-3 text-[clamp(3.1rem,8.6vw,6.8rem)] leading-[0.9]">
              No. Never put anything in their mouth.
            </h1>
            <p className="mt-8 max-w-[54ch] text-xl leading-relaxed">
              When someone has a seizure, they can’t tell anyone what they need. The stranger beside them has to act, often
              on half-remembered myths. Gbàmí lives on the lock screen and talks that stranger through it, in English or Pidgin.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Link href="/phone" className="rounded-2xl bg-black px-7 py-4 text-xl font-bold text-white focus-visible:outline-offset-4">
                Open the demo
              </Link>
              <a href="#how" className="text-lg font-bold underline decoration-2 underline-offset-4">
                See how it works
              </a>
            </div>
            <p className="mt-6 text-base">
              <span className="font-bold">Gbàmí</span> is Yoruba for “save me”.
            </p>
          </div>
          <div className="mx-auto w-[260px] md:w-full">
            <PhoneShot src="/shots/agent.png" alt="Gbàmí answering “Make I put spoon for im mouth?” in Pidgin: No, never put anything in their mouth." priority />
          </div>
        </div>
        {/* Danfo bus stripes */}
        <div aria-hidden className="danfo-stripes h-7" />
      </header>

      <main>
        {/* Problem */}
        <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8 md:py-28">
          <h2 className="display max-w-[16ch] text-[clamp(2.4rem,5.4vw,4.2rem)] leading-[0.95]">
            The person who needs help can’t ask for it.
          </h2>
          <div className="mt-8 grid max-w-4xl gap-6 text-xl leading-relaxed text-[var(--grey)] md:grid-cols-2">
            <p>
              Epilepsy, asthma, diabetes, autism, dementia, deafness. For millions of people, an emergency means losing
              their voice at the exact moment they need it. Their phone knows who they are and who to call, but it’s locked.
            </p>
            <p>
              In Lagos the first responder is usually a passer-by. People want to help, but a spoon in the mouth or water
              on the face can do real harm. Gbàmí gives that passer-by the right steps, in the language they speak.
            </p>
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="border-t-4 border-black bg-[var(--wash)]">
          <div className="mx-auto grid max-w-6xl gap-14 px-5 py-20 sm:px-8 md:grid-cols-[1fr_auto] md:py-28">
            <div>
              <h2 className="display text-[clamp(2.4rem,5.4vw,4.2rem)] leading-[0.95]">How it works</h2>
              <ol className="mt-10 space-y-8">
                {STEPS.map((s, i) => (
                  <li key={s.title} className="grid grid-cols-[3rem_1fr] gap-4">
                    <span className="display text-5xl leading-none">{i + 1}</span>
                    <div>
                      <h3 className="text-2xl font-bold leading-snug">{s.title}</h3>
                      <p className="mt-1 max-w-[52ch] text-lg leading-relaxed text-[var(--grey)]">{s.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div className="flex justify-center gap-5 md:flex-col md:justify-start">
              <div className="w-[150px] sm:w-[210px] md:w-[230px]"><PhoneShot src="/shots/lock.png" alt="Locked phone with a red Help button on the lock screen." /></div>
              <div className="w-[150px] sm:w-[210px] md:w-[230px]"><PhoneShot src="/shots/card.png" alt="First-aid card for Tunde, 24, with Do steps and 112, 767 and Ada call buttons." /></div>
            </div>
          </div>
        </section>

        {/* Safety */}
        <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8 md:py-28">
          <h2 className="display text-[clamp(2.4rem,5.4vw,4.2rem)] leading-[0.95]">What Gbàmí won’t do</h2>
          <ul className="mt-10 grid gap-x-12 gap-y-8 md:grid-cols-2">
            {WONT.map((w) => {
              const [head, ...rest] = w.split(". ");
              return (
                <li key={w} className="border-l-[6px] border-[var(--alarm)] pl-5">
                  <p className="text-2xl font-bold leading-snug">{head}.</p>
                  <p className="mt-1 text-lg leading-relaxed text-[var(--grey)]">{rest.join(". ")}</p>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Who it's for */}
        <section className="border-t-4 border-black">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 md:py-24">
            <h2 className="display max-w-[18ch] text-[clamp(2.4rem,5.4vw,4.2rem)] leading-[0.95]">
              Starting with epilepsy. Built for everyone who can’t always speak for themselves.
            </h2>
            <dl className="mt-10 grid gap-6 text-lg sm:grid-cols-2">
              <div>
                <dt className="text-xl font-bold">Working now</dt>
                <dd className="mt-1 text-[var(--grey)]">Epilepsy and seizures, in English and Nigerian Pidgin.</dd>
              </div>
              <div>
                <dt className="text-xl font-bold">Coming next</dt>
                <dd className="mt-1 text-[var(--grey)]">
                  Asthma, low blood sugar, autism meltdowns, dementia and wandering, and help talking with deaf and non-verbal people. Yoruba voice.
                </dd>
              </div>
            </dl>
          </div>
        </section>

        {/* Demo CTA */}
        <section className="bg-black text-white">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 md:py-24">
            <h2 className="display text-[clamp(2.6rem,6vw,4.8rem)] leading-[0.92] text-[var(--danfo)]">Pick up Tunde’s phone.</h2>
            <p className="mt-6 max-w-[56ch] text-xl leading-relaxed text-white/85">
              Tunde is 24, has epilepsy and speaks Pidgin. His sister Ada is his emergency contact. He’s just collapsed and his
              phone is locked. You’re the stranger. See what Gbàmí does.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Link href="/phone" className="rounded-2xl bg-[var(--danfo)] px-7 py-4 text-xl font-bold text-black focus-visible:outline-offset-4">
                Open Tunde’s locked phone
              </Link>
              <Link href="/timeline" className="text-lg font-bold underline decoration-2 underline-offset-4">
                View the incident timeline
              </Link>
            </div>
            <p className="mt-8 text-base text-white/65">
              Setting up the demo? Unlock the phone with the owner PIN <span className="font-bold text-white">2468</span> to choose
              what’s shown and set Ada’s number.
            </p>
          </div>
        </section>
      </main>

      <footer className="mx-auto max-w-6xl px-5 py-10 text-base text-[var(--grey)] sm:px-8">
        <p>Prototype for the AI in Nigeria × Flutterwave AI Startup Challenge, Lagos 2026. Tunde and Ada are fictional.</p>
        <p className="mt-2">
          First-aid content is based on Red Cross and St John guidance and is awaiting review by a qualified first-aider.{" "}
          <Link href="/content" className="font-bold text-black underline">Read every word Gbàmí can say</Link>.
        </p>
      </footer>
    </div>
  );
}
