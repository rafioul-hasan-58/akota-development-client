"use client";

import { useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { latinDigits } from "@/lib/profile";

export function OtpInput({ invalid, attempt, onEdit }: { invalid: boolean; attempt: number; onEdit: () => void }) {
  const [digits, setDigits] = useState<string[]>(Array(6).fill(""));
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const reducedMotion = useReducedMotion();

  function fill(index: number, raw: string) {
    const text = latinDigits(raw).replace(/\D/g, "");
    if (!text && raw) return;
    const start = text.length === 6 ? 0 : index;
    setDigits(previous => {
      const next = [...previous];
      if (!text) next[index] = "";
      else text.slice(0, 6 - start).split("").forEach((digit, offset) => { next[start + offset] = digit; });
      return next;
    });
    onEdit();
    inputs.current[Math.min(5, start + text.length)]?.focus();
  }

  return <div>
    <p id="otp-label" className="sr-only">যাচাইকরণ কোড</p>
    <input type="hidden" name="otp" value={digits.join("")} />
    <motion.div key={attempt} role="group" aria-labelledby="otp-label" className="grid grid-cols-6 gap-2" animate={{ x: invalid && !reducedMotion ? [0, -7, 7, -5, 5, 0] : 0 }} transition={{ duration: 0.35 }}>
      {digits.map((digit, index) => <input key={index} ref={element => { inputs.current[index] = element; }} type="text" inputMode="numeric" autoComplete={index === 0 ? "one-time-code" : "off"} aria-label={`কোডের ${index + 1} নম্বর সংখ্যা`} aria-invalid={invalid} aria-describedby={invalid ? "recovery-error" : "otp-help"} value={digit} autoFocus={index === 0} onFocus={event => event.target.select()} onChange={event => fill(index, event.target.value)} onPaste={event => { event.preventDefault(); fill(index, event.clipboardData.getData("text")); }} onKeyDown={event => {
        if (event.key === "Backspace" && !digit && index > 0) { event.preventDefault(); setDigits(previous => previous.map((value, position) => position === index - 1 ? "" : value)); onEdit(); inputs.current[index - 1]?.focus(); }
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") { event.preventDefault(); inputs.current[Math.max(0, Math.min(5, index + (event.key === "ArrowLeft" ? -1 : 1)))]?.focus(); }
      }} className={`h-12 min-w-0 w-full rounded-xl border-2 text-center text-2xl font-bold outline-none transition-colors ${invalid ? "border-rose-400 bg-rose-50 text-rose-700 focus:ring-4 focus:ring-rose-100" : digit ? "border-sky-400 bg-sky-50 text-[#07286d] focus:ring-4 focus:ring-sky-100" : "border-sky-100 bg-slate-50 text-[#07286d] focus:border-sky-400 focus:bg-white focus:ring-4 focus:ring-sky-100"}`} />)}
    </motion.div>
    <p id="otp-help" className="sr-only">৬ সংখ্যার কোড লিখুন অথবা সম্পূর্ণ কোড পেস্ট করুন।</p>
  </div>;
}
