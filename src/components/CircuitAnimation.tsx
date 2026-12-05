"use client";

import { motion } from "framer-motion";

export function CircuitAnimation({ active = true }: { active?: boolean }) {
  return (
    <div className="relative h-24 w-full max-w-md overflow-hidden" aria-hidden="true">
      <svg viewBox="0 0 420 112" className="h-full w-full" fill="none">
        <path d="M28 56H118V28H210" stroke="#c89bb2" strokeOpacity=".62" strokeWidth="2" />
        <path d="M392 56H302V84H210" stroke="#dc9aae" strokeOpacity=".62" strokeWidth="2" />
        <path d="M210 28V84" stroke="#dbc3cf" strokeOpacity=".7" strokeWidth="2" />
        {[28, 118, 210, 302, 392].map((x, i) => (
          <circle key={x} cx={x} cy={i === 1 ? 28 : i === 3 ? 84 : 56} r={i === 2 ? 9 : 5}
            fill={active ? (i % 2 ? "#d986a2" : "#e7c56e") : "#eadfe4"}
            stroke={active ? "#fffefa" : "#d9cbd2"} strokeWidth="2"
          />
        ))}
        {active && (
          <motion.circle r="4" fill="#bd6686"
            animate={{ cx: [28, 118, 210, 302, 392], cy: [56, 28, 56, 84, 56] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: "linear" }}
          />
        )}
      </svg>
    </div>
  );
}
