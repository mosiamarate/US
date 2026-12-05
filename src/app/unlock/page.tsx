"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { CircuitAnimation } from "@/components/CircuitAnimation";
import { DoodleIcon } from "@/components/DoodleIcon";
import { OTPInput } from "@/components/OTPInput";
import { ResponseReveal } from "@/components/ResponseReveal";

type RevealData = {
  recipientName: string;
  connectionPreferences: string[];
  distancePreferences: string[];
  selectedAnswer: string;
  personalMessage: string;
  submittedAt: string;
};

export default function UnlockPage() {
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState<RevealData | null>(null);
  const [showGreeting, setShowGreeting] = useState(false);

  async function unlock() {
    if (otp.length !== 8 || loading) return;
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otp }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "That access code could not be used.");
      setData(body);
      setShowGreeting(true);
    } catch (unlockError) {
      setError(unlockError instanceof Error ? unlockError.message : "That access code could not be used.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="app-grid min-h-screen px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-3xl">
        <header className="mb-6 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f7e4eb] text-[#b96988]"><DoodleIcon name="bolt" size={21} /></span>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.23em] text-[#a88195]">Private messages</p>
            <p className="text-sm font-bold tracking-[0.08em] text-[#583e55]">PROJECT: US</p>
          </div>
        </header>

        <AnimatePresence mode="wait">
          {!data ? (
            <motion.section key="unlock" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              className="glass-panel glow-cyan mx-auto rounded-[30px] px-5 py-9 text-center sm:px-12 sm:py-12">
              <div className="electrical-grid mx-auto flex h-20 w-20 items-center justify-center rounded-[26px] border border-[#ead7e0] text-[#bc7894]">
                <DoodleIcon name="lock" size={32} />
              </div>
              <CircuitAnimation />
              <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.23em] text-[#b17d96]">A little note is waiting</p>
              <h1 className="mt-3 font-serif text-3xl font-semibold text-[#51384f] sm:text-5xl">Someone has a message for you.</h1>
              <p className="mx-auto mt-4 max-w-lg text-sm leading-6 text-[#806d7b]">Enter the access code to see what was sent your way.</p>
              <div className="mt-8"><OTPInput value={otp} onChange={setOtp} /></div>
              {error && <p role="alert" className="mt-5 text-sm text-[#b24f70]">{error}</p>}
              <button onClick={unlock} disabled={otp.length !== 8 || loading} className="primary-button mt-7 disabled:cursor-not-allowed disabled:opacity-40">
                {loading ? "Checking the connection..." : "Open the message"} <DoodleIcon name="arrow" size={17} />
              </button>
              <p className="mt-5 text-xs text-[#aa98a3]">This code is private and can only be used once.</p>
            </motion.section>
          ) : !showGreeting ? (
            <ResponseReveal key="reveal" data={data} />
          ) : null}
        </AnimatePresence>

        <footer className="mt-6 pb-2 text-center text-[11px] tracking-wide text-[#ad9aa6]">
          © 2026 PROJECT: US. All rights reserved.
        </footer>
      </div>

      <AnimatePresence>
        {showGreeting && data && (
          <motion.div className="greeting-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setShowGreeting(false);
              }
            }}>
            <motion.section role="dialog" aria-modal="true" aria-labelledby="greeting-title"
              initial={{ opacity: 0, y: 12, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8 }}
              className="glass-panel w-full max-w-md rounded-[28px] px-7 py-9 text-center sm:px-10">
              <div className="electrical-grid mx-auto flex h-16 w-16 items-center justify-center rounded-[22px] border border-[#ead7e0] text-[#bc7894]">
                <DoodleIcon name="heart" size={29} />
              </div>
              <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.23em] text-[#ae7892]">Name on the envelope</p>
              <h2 id="greeting-title" className="mt-3 break-words font-serif text-3xl font-semibold leading-tight text-[#51384f]">
                {data.recipientName || "Someone special"} has a message for you.
              </h2>
              <p className="mt-4 text-sm leading-6 text-[#806d7b]">The circuit is connected. Ready to read what she wrote?</p>
              <button autoFocus onClick={() => setShowGreeting(false)} className="primary-button mt-7">
                Read her message <DoodleIcon name="arrow" size={17} />
              </button>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
