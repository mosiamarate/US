"use client";

import { motion } from "framer-motion";

type RevealData = {
  recipientName: string;
  connectionPreferences: string[];
  distancePreferences: string[];
  selectedAnswer: string;
  personalMessage: string;
  submittedAt: string;
};

export function ResponseReveal({ data }: { data: RevealData }) {
  const date = new Date(data.submittedAt);
  return (
    <motion.section initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="glass-panel rounded-[28px] px-5 py-8 sm:px-10 sm:py-10">
      <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#ae7892]">Transmission received</p>
      <h1 className="mt-3 font-serif text-3xl font-semibold text-[#51384f] sm:text-5xl">A message, finally unlocked.</h1>
      <p className="mt-3 text-sm text-[#9b8995]">Submitted {date.toLocaleString(undefined, { dateStyle: "full", timeStyle: "short" })}</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <RevealCard label="What she appreciates" items={data.connectionPreferences} />
        <RevealCard label="How to stay connected" items={data.distancePreferences} />
      </div>

      <div className="mt-4 rounded-2xl border border-[#efd6df] bg-[#fff7f9] p-5">
        <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-[#b47b94]">{data.recipientName}&apos;s answer</p>
        <p className="text-lg leading-7 text-[#684a62]">{data.selectedAnswer}</p>
      </div>

      <article className="mt-4 rounded-2xl border border-[#dce9df] bg-[#f7fbf6] p-6 sm:p-8">
        <p className="mb-5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#72927c]">In her own words</p>
        <p className="whitespace-pre-wrap text-lg leading-8 text-[#574d56]" style={{ fontFamily: "Georgia, serif" }}>{data.personalMessage}</p>
      </article>

      <p className="mt-8 text-center font-serif text-lg text-[#735b70]">Well, that was worth unlocking.</p>
    </motion.section>
  );
}

function RevealCard({ label, items }: { label: string; items: string[] }) {
  return (
    <div className="rounded-2xl border border-[#eadfe4] bg-white/70 p-5">
      <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.2em] text-[#ae7892]">{label}</p>
      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item} className="flex gap-2 text-sm text-[#766574]"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#d986a2]" />{item}</li>
        ))}
      </ul>
    </div>
  );
}
