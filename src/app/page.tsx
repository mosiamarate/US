"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { CircuitAnimation } from "@/components/CircuitAnimation";
import { DoodleIcon } from "@/components/DoodleIcon";

const connectionOptions = [
  "Our conversations",
  "How comfortable we are around each other",
  "Our humour and personalities",
  "The way we understand each other",
  "Something else",
];
const distanceOptions = [
  "Consistent communication",
  "Video calls",
  "Movies or activities together online",
  "Planning visits whenever possible",
  "Being honest about our feelings",
  "Giving each other space when needed",
  "Making time for each other",
  "Something else",
];
const mainAnswers = [
  "I'd love to give us a real chance.",
  "I like you, but I'd prefer that we take things slowly.",
  "I'm interested, but there are a few things I'd like us to talk about first.",
  "I'm still figuring out how I feel.",
  "I care about you, but I don't see us romantically.",
];
const gameLabels = ["First connection", "Middle connection", "Final connection"];

function toggleValue(values: string[], value: string) {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
}

export default function Home() {
  const [stage, setStage] = useState(0);
  const [recipientName, setRecipientName] = useState("");
  const [closedSwitches, setClosedSwitches] = useState([false, false, false]);
  const [frequency, setFrequency] = useState(18);
  const [connection, setConnection] = useState<string[]>([]);
  const [connectionOther, setConnectionOther] = useState("");
  const [distance, setDistance] = useState<string[]>([]);
  const [distanceOther, setDistanceOther] = useState("");
  const [answer, setAnswer] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ otp: string; expiresAt: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const frequencyMatched = frequency >= 68 && frequency <= 76;
  const signalStrength = Math.max(0.08, 1 - Math.abs(frequency - 72) / 54);

  const canAdvance =
    stage === 1 ? recipientName.trim().length > 0 :
    stage === 2 ? closedSwitches.every(Boolean) :
    stage === 3 ? frequencyMatched :
    stage === 4 ? connection.length > 0 :
    stage === 5 ? distance.length > 0 :
    stage === 6 ? Boolean(answer) :
    stage === 7 ? message.trim().length > 0 : true;

  async function submit() {
    if (!canAdvance || loading) return;
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/responses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientName: recipientName.trim(),
          connectionPreferences: connection,
          connectionOther: connectionOther || undefined,
          distancePreferences: distance,
          distanceOther: distanceOther || undefined,
          selectedAnswer: answer,
          personalMessage: message.trim(),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not send your response.");
      setResult(data);
      setStage(8);
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : "Could not send your response.");
    } finally {
      setLoading(false);
    }
  }

  function toggleSwitch(index: number) {
    setClosedSwitches((current) => current.map((isClosed, item) => item === index ? !isClosed : isClosed));
  }

  async function copyCode() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.otp);
      setCopied(true);
    } catch {
      setError("Copy isn't available in this browser. You can select the code to copy it.");
    }
  }

  return (
    <main className="app-grid relative min-h-screen overflow-hidden px-3 py-4 sm:px-6 sm:py-8">
      <div className="pointer-events-none absolute -left-12 top-32 h-24 w-24 rounded-full border border-pink-200/50" />
      <div className="pointer-events-none absolute -right-10 bottom-24 h-36 w-36 rounded-full border border-purple-200/40" />
      <div className="mx-auto max-w-3xl">
        {stage < 8 && (
          <header className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f7e4eb] text-[#b96988]">
                <DoodleIcon name="bolt" size={21} />
              </span>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#a88195]">A little project, made for you</p>
                <p className="mt-0.5 text-sm font-bold tracking-[0.08em] text-[#583e55]">PROJECT: US</p>
              </div>
            </div>
            {stage > 0 && stage < 8 && (
              <div className="rounded-full border border-[#ead8e1] bg-white/70 px-3 py-1.5 font-mono text-xs text-[#8b7081]">
                {String(stage).padStart(2, "0")} <span className="text-[#d4bccb]">/</span> 07
              </div>
            )}
          </header>
        )}

        <AnimatePresence mode="wait">
          {stage === 0 && (
            <motion.section key="welcome" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              className="glass-panel glow-cyan mx-auto rounded-[26px] px-5 py-7 text-center sm:rounded-[30px] sm:px-12 sm:py-12">
              <div className="electrical-grid mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-[24px] border border-[#e9d8e0] text-[#c67898] shadow-sm sm:mb-7 sm:h-24 sm:w-24 sm:rounded-[28px]">
                <DoodleIcon name="bolt" size={36} />
              </div>
              <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.24em] text-[#b17d96]">A note from my workbench</p>
              <h1 className="mx-auto max-w-xl font-serif text-4xl font-semibold leading-tight tracking-tight text-[#51384f] sm:text-6xl">
                Hey, you.
              </h1>
              <p className="mx-auto mt-6 max-w-lg text-base leading-7 text-[#806d7b] sm:text-lg">
                I could have sent an ordinary message, but I wanted to make you something instead.
                A tiny project from my side of the circuit to yours.
              </p>
              <div className="mx-auto mt-7 max-w-sm"><CircuitAnimation /></div>
              <button onClick={() => setStage(1)} className="primary-button mt-5">
                Come on in <DoodleIcon name="arrow" size={17} />
              </button>
              <p className="mt-4 text-xs text-[#aa98a3]">No exam questions. Promise.</p>
            </motion.section>
          )}

          {stage === 1 && (
            <Stage title="Before we begin..." eyebrow="FIRST THINGS FIRST" icon="heart">
              <p className="mb-6 text-sm leading-6 text-[#806d7b]">What&apos;s the name I call you — the one I usually use just for you?</p>
              <label htmlFor="nickname" className="mb-2 block text-sm font-semibold text-[#604a5e]">Your special name</label>
              <input id="nickname" autoComplete="nickname" maxLength={40} value={recipientName}
                onChange={(event) => setRecipientName(event.target.value.slice(0, 40))}
                onKeyDown={(event) => { if (event.key === "Enter" && canAdvance) setStage(2); }}
                placeholder="The name only I call you..."
                className="soft-input w-full px-4 py-3.5 text-base" />
              <p className="mt-3 text-xs leading-5 text-[#a18d9b]">I&apos;ll use this when your message is unlocked. It stays with your private response.</p>
              <StageFooter onBack={() => setStage(0)} onNext={() => setStage(2)} disabled={!canAdvance} />
            </Stage>
          )}

          {stage === 2 && (
            <Stage title="A little circuit, just between us." eyebrow="01 · THE WORKBENCH" icon="bulb">
              <p className="mb-5 text-sm leading-6 text-[#806d7b]">
                One little current. A few open connections. A lamp waiting at the other end.
              </p>
              <div className="electrical-grid rounded-[24px] border border-dashed border-[#dfcbd6] p-4 sm:p-7">
                <div className="mb-6 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#94788a]"><DoodleIcon name="bolt" size={16} /> Series circuit</div>
                  <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold sm:px-3 sm:text-[11px] ${closedSwitches.every(Boolean) ? "bg-[#d9efe2] text-[#4c785e]" : "bg-[#f8eaf0] text-[#a96c86]"}`}>
                    {closedSwitches.filter(Boolean).length} / 3 connected
                  </span>
                </div>
                <div className="flex items-center justify-between gap-1 sm:gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#e6d3dd] bg-white text-[#c27b99] sm:h-14 sm:w-14 sm:rounded-2xl">
                    <span className="font-mono text-xs font-bold">+</span>
                  </div>
                  {closedSwitches.map((isClosed, index) => (
                    <div className="flex min-w-0 flex-1 items-center" key={gameLabels[index]}>
                      <span className={`h-1 flex-1 rounded-full transition-colors ${isClosed ? "bg-[#df8eaa]" : "bg-[#e7dce2]"}`} />
                      <button
                        type="button"
                        onClick={() => toggleSwitch(index)}
                        aria-pressed={isClosed}
                        aria-label={`${isClosed ? "Open" : "Close"} ${gameLabels[index]}`}
                        className={`mx-0.5 flex h-[58px] w-9 shrink-0 flex-col items-center justify-center gap-1 rounded-xl border-2 transition hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ba7794] sm:mx-1 sm:h-[76px] sm:w-[72px] sm:rounded-2xl ${isClosed ? "switch-on" : "switch-off"}`}
                      >
                        <DoodleIcon name="switch" size={17} />
                        <span className="text-[9px] font-semibold leading-tight">{index + 1}</span>
                      </button>
                      <span className={`h-1 flex-1 rounded-full transition-colors ${isClosed ? "bg-[#df8eaa]" : "bg-[#e7dce2]"}`} />
                    </div>
                  ))}
                  <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-all sm:h-14 sm:w-14 sm:rounded-2xl ${closedSwitches.every(Boolean) ? "border-[#e8bd62] bg-[#fff3cb] text-[#bb8a26] shadow-[0_0_22px_rgba(241,206,123,.45)]" : "border-[#e6d3dd] bg-white text-[#c6a9b8]"}`}>
                    <DoodleIcon name="bulb" size={22} className={closedSwitches.every(Boolean) ? "signal-dot" : ""} />
                  </div>
                </div>
                <div className="mt-4 flex justify-between font-mono text-[9px] uppercase tracking-[0.14em] text-[#b098a7]">
                  <span>Power source</span><span>Load: lamp</span>
                </div>
              </div>
              {closedSwitches.every(Boolean) && (
                <motion.p initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="mt-4 text-center text-sm font-semibold text-[#62816c]">
                  Circuit complete. You make this look easy.
                </motion.p>
              )}
              <StageFooter onBack={() => setStage(1)} onNext={() => setStage(3)} disabled={!canAdvance} />
            </Stage>
          )}

          {stage === 3 && (
            <Stage title="Somewhere on the dial..." eyebrow="02 · SAME WAVELENGTH" icon="bolt">
              <p className="mb-5 text-sm leading-6 text-[#806d7b]">There&apos;s a little sweet spot where the signal comes through clear.</p>
              <div className="electrical-grid rounded-[24px] border border-dashed border-[#dfcbd6] p-5 sm:p-8">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#a88195]">Signal tuner</p>
                    <p className="mt-1 font-mono text-3xl font-semibold tabular-nums text-[#654762]">{(frequency / 10).toFixed(1)} <span className="text-sm font-normal text-[#a48c9e]">kHz</span></p>
                  </div>
                  <div className={`flex h-12 w-20 items-center justify-center rounded-xl border ${frequencyMatched ? "border-[#b9d8c2] bg-[#eff8f0]" : "border-[#eadfe4] bg-white"}`}>
                    <svg viewBox="0 0 80 32" className={`h-8 w-16 ${frequencyMatched ? "text-[#6e9a7a]" : "text-[#d18ba5]"}`} fill="none" aria-label={frequencyMatched ? "Signal is in tune" : "Signal is searching"} style={{ opacity: 0.3 + signalStrength * 0.7 }}>
                      <path d="M2 16h10l5-10 8 20 8-20 8 20 8-20 8 20 5-10h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                </div>
                <div className="mt-7">
                  <label htmlFor="frequency-tuner" className="sr-only">Signal tuning dial</label>
                  <input id="frequency-tuner" type="range" min="0" max="100" value={frequency}
                    onChange={(event) => setFrequency(Number(event.target.value))}
                    aria-valuetext={`${(frequency / 10).toFixed(1)} kilohertz`}
                    className="frequency-slider w-full touch-pan-x" />
                  <div className="mt-2 flex justify-between font-mono text-[9px] uppercase tracking-[0.12em] text-[#a7909f]">
                    <span>Static</span><span className="text-[#b36f8c]">Clear signal</span><span>Static</span>
                  </div>
                </div>
                <div className={`mt-6 flex items-center justify-center gap-2 rounded-xl py-3 text-xs font-semibold transition-colors ${frequencyMatched ? "bg-[#eaf5ec] text-[#64836c]" : "bg-[#fff8fa] text-[#a58798]"}`}>
                  <span className={`h-2 w-2 rounded-full ${frequencyMatched ? "bg-[#7baa86] signal-dot" : "bg-[#ddbdca]"}`} />
                  {frequencyMatched ? "Signal found" : "Searching for a familiar frequency"}
                </div>
                <div className="mt-4">
                  <div className="mb-1.5 flex justify-between font-mono text-[9px] uppercase tracking-[0.12em] text-[#a7909f]">
                    <span>Signal strength</span><span>{Math.round(signalStrength * 100)}%</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-[#f0e5ea]">
                    <motion.div className="h-full rounded-full bg-[#d986a2]" animate={{ width: `${signalStrength * 100}%` }} transition={{ type: "spring", stiffness: 180, damping: 22 }} />
                  </div>
                </div>
              </div>
              <StageFooter onBack={() => setStage(2)} onNext={() => setStage(4)} disabled={!canAdvance} />
            </Stage>
          )}

          {stage === 4 && (
            <Stage title="Every good connection starts somewhere." eyebrow="01 · THE CONNECTION" icon="heart">
              <p className="mb-6 text-sm text-[#806d7b]">What do you appreciate most about us right now?</p>
              <OptionGrid options={connectionOptions} selected={connection} onToggle={(value) => setConnection(toggleValue(connection, value))} />
              {connection.includes("Something else") && <TextField value={connectionOther} onChange={setConnectionOther} placeholder="What else feels meaningful to you?" />}
              <StageFooter onBack={() => setStage(3)} onNext={() => setStage(5)} disabled={!canAdvance} />
            </Stage>
          )}

          {stage === 5 && (
            <Stage title="Distance is just another variable, right?" eyebrow="02 · THE DISTANCE" icon="bolt">
              <p className="mb-6 text-sm text-[#806d7b]">What would help us stay connected while we&apos;re apart?</p>
              <OptionGrid options={distanceOptions} selected={distance} onToggle={(value) => setDistance(toggleValue(distance, value))} />
              {distance.includes("Something else") && <TextField value={distanceOther} onChange={setDistanceOther} placeholder="Something I should know..." />}
              <StageFooter onBack={() => setStage(4)} onNext={() => setStage(6)} disabled={!canAdvance} />
            </Stage>
          )}

          {stage === 6 && (
            <Stage title="There&apos;s something I&apos;ve been wanting to ask." eyebrow="03 · THE QUESTION" icon="heart">
              <div className="mb-6 rounded-2xl border border-[#f0d7e0] bg-[#fff8fa] p-5 text-sm leading-7 text-[#786776]">
                I really enjoy what we have. I know we&apos;re not perfect, and distance can make things difficult sometimes.
                But we don&apos;t need to have everything figured out to give something meaningful a chance.
              </div>
              <h2 className="mb-5 font-serif text-xl font-semibold leading-snug text-[#684a64]">
                Would you be open to being my girlfriend and seeing where we can take this together?
              </h2>
              <div className="space-y-3">
                {mainAnswers.map((option) => (
                  <button key={option} type="button" aria-pressed={answer === option} onClick={() => setAnswer(option)}
                    className={`answer-option ${answer === option ? "answer-option-selected" : ""}`}>
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#d7bdca]">
                      {answer === option && <span className="h-2.5 w-2.5 rounded-full bg-[#d77d9c]" />}
                    </span>
                    <span>{option}</span>
                  </button>
                ))}
              </div>
              <StageFooter onBack={() => setStage(5)} onNext={() => setStage(7)} disabled={!canAdvance} />
            </Stage>
          )}

          {stage === 7 && (
            <Stage title="Now, I want to hear from you." eyebrow="04 · YOUR WORDS" icon="heart">
              <p className="mb-5 text-sm leading-6 text-[#806d7b]">Be completely honest. There&apos;s no wrong answer here.</p>
              <label className="mb-2 block text-sm font-semibold leading-6 text-[#604a5e]" htmlFor="personal-message">
                What would you like me to know about how you feel, and what would you want this connection to look like moving forward?
              </label>
              <textarea id="personal-message" value={message} onChange={(event) => setMessage(event.target.value.slice(0, 1500))}
                rows={8} placeholder="Write honestly, in your own words..."
                className="soft-input w-full resize-none px-4 py-4 text-base leading-7" />
              <div className="mt-2 text-right font-mono text-xs text-[#aa98a3]">{message.length} / 1,500</div>
              <p className="mt-5 rounded-2xl border border-[#d8e9df] bg-[#f4faf5] p-4 text-xs leading-5 text-[#708478]">
                Your answers are stored securely until unlocked with the access code. That code is how you share them with me.
              </p>
              {error && <p role="alert" className="mt-4 text-sm text-[#b24f70]">{error}</p>}
              <StageFooter onBack={() => setStage(6)} onNext={submit} disabled={!canAdvance} loading={loading} nextLabel="Send my response" />
            </Stage>
          )}

          {stage === 8 && result && (
            <motion.section key="sent" initial={{ opacity: 0, scale: .98 }} animate={{ opacity: 1, scale: 1 }}
              className="glass-panel glow-pink mx-auto rounded-[30px] px-6 py-9 text-center sm:px-12 sm:py-12">
              <div className="electrical-grid mx-auto flex h-20 w-20 items-center justify-center rounded-[26px] border border-[#ead7e0] text-[#bc7894]">
                <DoodleIcon name="lock" size={34} />
              </div>
              <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.24em] text-[#b17d96]">Transmission complete</p>
              <h1 className="mt-3 font-serif text-3xl font-semibold leading-tight text-[#51384f] sm:text-5xl">Your message is safely tucked away.</h1>
              <p className="mx-auto mt-5 max-w-lg leading-7 text-[#806d7b]">
                Send me this little access code privately, and I&apos;ll be able to open your message.
              </p>
              <div className="mx-auto mt-7 max-w-md rounded-[24px] border border-dashed border-[#d8bac9] bg-[#fff8fa] p-5">
                <div className="font-mono text-4xl tracking-[0.18em] text-[#73516a] sm:text-5xl">{result.otp}</div>
                <button onClick={copyCode} className="secondary-button mt-5">
                  <DoodleIcon name={copied ? "check" : "copy"} size={16} />
                  {copied ? "Copied" : "Copy code"}
                </button>
              </div>
              {error && <p role="alert" className="mt-3 text-sm text-[#b24f70]">{error}</p>}
              <p className="mt-5 text-xs text-[#aa98a3]">
                Expires {new Date(result.expiresAt).toLocaleString()} · one use only
              </p>
            </motion.section>
          )}
        </AnimatePresence>

        <footer className="mt-6 pb-2 text-center text-[11px] tracking-wide text-[#ad9aa6]">
          Made with care, curiosity &amp; a little current. <span aria-hidden="true">·</span> © 2026 PROJECT: US. All rights reserved.
        </footer>
      </div>
    </main>
  );
}

function Stage({ title, eyebrow, icon, children }: { title: string; eyebrow: string; icon: "bolt" | "heart" | "bulb"; children: React.ReactNode }) {
  return (
    <motion.section initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -14 }}
      className="stage-card glass-panel rounded-[24px] px-4 py-5 sm:rounded-[28px] sm:px-9 sm:py-9">
      <div className="mb-5 flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#f8e8ed] text-[#b97491]"><DoodleIcon name={icon} size={19} /></span>
        <p className="font-mono text-[9px] uppercase tracking-[0.17em] text-[#a88195] sm:text-[10px] sm:tracking-[0.2em]">{eyebrow}</p>
      </div>
      <h1 className="mb-5 max-w-xl font-serif text-2xl font-semibold leading-tight text-[#51384f] sm:mb-6 sm:text-4xl">{title}</h1>
      {children}
    </motion.section>
  );
}

function OptionGrid({ options, selected, onToggle }: { options: string[]; selected: string[]; onToggle: (value: string) => void }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {options.map((option) => (
        <button key={option} type="button" onClick={() => onToggle(option)} aria-pressed={selected.includes(option)}
          className={`choice-tile ${selected.includes(option) ? "choice-tile-selected" : ""}`}>
          <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${selected.includes(option) ? "border-[#c67c99] bg-[#c67c99] text-white" : "border-[#d9c6d1] text-transparent"}`}>
            <DoodleIcon name="check" size={13} />
          </span>
          {option}
        </button>
      ))}
    </div>
  );
}

function TextField({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) {
  return <input value={value} onChange={(event) => onChange(event.target.value.slice(0, 300))} maxLength={300} placeholder={placeholder} className="soft-input mt-4 w-full px-4 py-3 text-sm" />;
}

function StageFooter({ onBack, onNext, disabled, loading, nextLabel = "Continue" }: {
  onBack: () => void; onNext: () => void; disabled: boolean; loading?: boolean; nextLabel?: string;
}) {
  return (
    <div className="mt-8 flex items-center justify-between gap-4">
      <button type="button" onClick={onBack} className="back-button">Back</button>
      <button type="button" onClick={onNext} disabled={disabled || loading} className="primary-button disabled:cursor-not-allowed disabled:opacity-40">
        {loading ? "Sending..." : nextLabel} <DoodleIcon name="arrow" size={17} />
      </button>
    </div>
  );
}
