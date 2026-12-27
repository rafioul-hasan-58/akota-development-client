"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { Coins, Landmark, Pause, Play, TrendingUp, Users } from "lucide-react";

const STAGE_MS = 3600;

// A small illustrated note stays crisp on mobile and matches the site's palette.
function Banknote({ flutter = 0 }: { flutter?: number }) {
  return (
    <g>
      <g transform={`rotate(${flutter * 12})`}>
        <path d="M -10 -3 Q -28 -20 -24 -7 Q -30 -14 -27 -3 Q -22 4 -12 4" fill="#fff" stroke="#bae6fd" strokeWidth="1" />
        <path d="M 10 -3 Q 28 -20 24 -7 Q 30 -14 27 -3 Q 22 4 12 4" fill="#fff" stroke="#bae6fd" strokeWidth="1" />
      </g>
      <rect x="-15" y="-7" width="32" height="19" rx="4" fill="#0c4a6e" opacity="0.1" />
      <rect x="-16" y="-10" width="32" height="20" rx="3" fill="#d1fae5" stroke="#047857" strokeWidth="1.2" />
      <rect x="-12" y="-6" width="24" height="12" rx="2" fill="none" stroke="#6ee7b7" />
      <ellipse rx="5.5" ry="7" fill="#a7f3d0" />
      <text y="3.5" textAnchor="middle" fill="#065f46" fontSize="10" fontWeight="700">৳</text>
      <path d="M -10 0 h 2 M 8 0 h 2" stroke="#047857" strokeWidth="1.5" strokeLinecap="round" />
    </g>
  );
}

function flightPoint(stage: number, t: number) {
  const arc = Math.sin(Math.PI * t);
  if (stage === 0) return { x: 65 + 104 * t, y: 89 - 22 * arc };
  if (stage === 1) return { x: 180 + 29 * Math.sin(t * Math.PI * 2) * (1 - t), y: 73 - 19 * arc + 22 * t };
  if (stage === 2) return { x: 195 + 103 * t, y: 89 - 25 * arc };
  return { x: 306 - 252 * t, y: 124 + 212 * t * (1 - t) };
}
const STEPS = [
  { label: "Deposit", title: "Monthly Deposit", bengali: "মাসিক সঞ্চয়", description: "Members contribute their monthly savings to the group account.", icon: Users },
  { label: "Pool", title: "Shared Capital Pool", bengali: "সম্মিলিত তহবিল", description: "Individual contributions come together as shared capital.", icon: Landmark },
  { label: "Invest", title: "Collective Investment", bengali: "সম্মিলিত বিনিয়োগ", description: "The group puts pooled capital into real ventures.", icon: TrendingUp },
  { label: "Share", title: "Back to Members", bengali: "সবার উন্নয়ন", description: "When ventures earn profits, returns can be shared with members or reinvested.", icon: Coins },
];

export function CycleIllustration() {
  const sectionRef = useRef<HTMLElement>(null);
  const elapsed = useRef(0);
  const [time, setTime] = useState(0);
  const [paused, setPaused] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const inView = useInView(sectionRef, { amount: 0.35 });
  const reducedMotion = useReducedMotion();
  const playing = inView && pageVisible && !paused && !reducedMotion;
  const active = Math.floor(time / STAGE_MS);
  const progress = (time % STAGE_MS) / STAGE_MS;
  const current = STEPS[active];

  useEffect(() => {
    const updateVisibility = () => setPageVisible(!document.hidden);
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    return () => document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  // One clock drives the banknotes, stage selection, explanation, and progress.
  // Keeping elapsed time in a ref lets pause/resume preserve the exact position.
  useEffect(() => {
    if (!playing) return;
    let frame: number;
    let previous: number | undefined;
    const tick = (now: number) => {
      if (previous !== undefined) {
        elapsed.current = (elapsed.current + now - previous) % (STAGE_MS * STEPS.length);
        setTime(elapsed.current);
      }
      previous = now;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  const selectStep = (index: number) => {
    elapsed.current = index * STAGE_MS;
    setTime(elapsed.current);
    setPaused(true);
  };
  const stageColor = (index: number) => active === index ? "#0284c7" : "#cbd5e1";
  const completion = active === 3 ? Math.max(0, (progress - 0.86) / 0.14) : 0;

  return (
    <section id="how-it-works" ref={sectionRef} aria-labelledby="cycle-title" className="mx-auto w-full max-w-2xl scroll-mt-24 px-4 pt-6 pb-12 sm:px-6">
      <div className="mb-5 text-center">
        <span className="text-xs font-bold uppercase tracking-[0.16em] text-sky-700">How It Works</span>
        <h2 id="cycle-title" className="mt-2 text-2xl font-bold tracking-tight text-[#07286d]">Simple Monthly Cycle</h2>
        <p className="mt-2 text-sm text-slate-500">Follow the journey of a shared contribution.</p>
      </div>

      <div className="overflow-hidden rounded-[28px] border border-sky-100 bg-white p-4 shadow-[0_18px_45px_-20px_rgba(14,165,233,0.22)] sm:p-6">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-sky-700">0{active + 1} / 04 · {current.label}</span>
          <button type="button" disabled={!!reducedMotion} onClick={() => setPaused(value => !value)} className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 font-semibold text-sky-700 hover:bg-sky-50 disabled:opacity-60">
            {paused || reducedMotion ? <Play aria-hidden="true" className="h-3.5 w-3.5" /> : <Pause aria-hidden="true" className="h-3.5 w-3.5" />}
            {reducedMotion ? "Motion reduced" : paused ? "Play cycle" : "Pause cycle"}
          </button>
        </div>

        <svg viewBox="0 0 360 230" role="img" aria-label={`${current.title}: ${current.description}`} className="mx-auto mt-2 w-full max-w-md rounded-2xl bg-sky-50/50">
          <path d="M 76 95 L 146 95" fill="none" stroke={stageColor(0)} strokeWidth="2" strokeDasharray="4 5" />
          <path d="M 214 95 L 282 95" fill="none" stroke={stageColor(2)} strokeWidth="2" strokeDasharray="4 5" />
          <path d="M 306 124 Q 180 230 54 124" fill="none" stroke={stageColor(3)} strokeWidth="2" strokeDasharray="4 5" />
          <path d="m 135 90 7 5-7 5 M 271 90 l 7 5-7 5 M 54 124 l 2 10 8-5" fill="none" stroke="#94a3b8" strokeWidth="1.5" />

          <circle cx="54" cy="95" r="25" fill={active === 0 ? "#e0f2fe" : "white"} stroke={stageColor(0)} strokeWidth="2" />
          <Users x="41" y="82" width="26" height="26" color={active === 0 ? "#0284c7" : "#64748b"} strokeWidth="1.6" />
          <text x="54" y="52" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="600">Members</text>

          <circle cx="180" cy="95" r="34" fill={active === 1 ? "#e0f2fe" : "white"} stroke={stageColor(1)} strokeWidth="2" />
          {[0, 1, 2].map(index => (
            <g key={index} opacity={active === 1 ? (progress >= index * 0.22 ? 1 : 0.2) : 0.65}>
              <rect x="166" y={103 - index * 8} width="28" height="6" rx="3" fill={active === 1 ? "#0284c7" : "#94a3b8"} />
              <ellipse cx="180" cy={103 - index * 8} rx="14" ry="4" fill={active === 1 ? "#7dd3fc" : "#e2e8f0"} />
            </g>
          ))}
          <text x="180" y="40" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="600">Shared pool</text>

          <rect x="282" y="70" width="48" height="50" rx="14" fill={active === 2 ? "#e0f2fe" : "white"} stroke={stageColor(2)} strokeWidth="2" />
          <Landmark x="293" y="82" width="26" height="26" color={active === 2 ? "#0284c7" : "#64748b"} strokeWidth="1.6" />
          <text x="306" y="52" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="600">Ventures</text>

          {[0, 1].map(index => {
            // Stagger two notes, with a short hold after they land.
            const raw = reducedMotion ? 0.45 + index * 0.2 : (progress - index * 0.17) / 0.67;
            const t = Math.max(0, Math.min(1, raw));
            const eased = t * t * (3 - 2 * t);
            const point = flightPoint(active, eased);
            const flutter = reducedMotion ? 0 : Math.sin(t * Math.PI * 6);
            const opacity = Math.min(1, t * 9, (1 - t) * 9);
            const tilt = active === 3 ? 14 - eased * 28 : -12 + eased * 22;
            return (
              <g key={index} opacity={opacity} aria-hidden="true">
                {[1, 2, 3].map(trail => {
                  const behind = flightPoint(active, Math.max(0, eased - trail * 0.055));
                  return <circle key={trail} cx={behind.x} cy={behind.y} r={2.3 - trail * 0.4} fill="#34d399" opacity={0.32 - trail * 0.07} />;
                })}
                <g transform={`translate(${point.x} ${point.y}) rotate(${tilt + flutter * 3}) scale(${0.76 + Math.sin(t * Math.PI) * 0.16})`}>
                  <Banknote flutter={flutter} />
                </g>
              </g>
            );
          })}

          <g opacity={completion}>
            <circle cx="180" cy="154" r="14" fill="#e0f2fe" />
            <path d="m 173 154 5 5 9-10" fill="none" stroke="#0284c7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - completion} />
          </g>
          <text x="180" y="216" textAnchor="middle" fill={active === 3 ? "#0284c7" : "#64748b"} fontSize="10">{completion > 0 ? "Cycle complete · ready for the next contribution" : "Contribute → pool → invest → share"}</text>
        </svg>

        <div className="mt-5 grid grid-cols-4 gap-2" role="group" aria-label="Choose a cycle step">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <button key={step.label} type="button" aria-pressed={index === active} aria-controls="cycle-detail" onClick={() => selectStep(index)} className={`relative flex min-h-16 flex-col items-center justify-center gap-1.5 overflow-hidden rounded-xl px-1 py-3 text-xs font-semibold ${index === active ? "bg-[#0a3b9e] text-white" : "bg-sky-50 text-slate-600 hover:bg-sky-100"}`}>
                <Icon aria-hidden="true" className="h-4 w-4" />
                {step.label}
                {index === active && <span aria-hidden="true" className="absolute bottom-0 left-0 h-0.5 w-full origin-left bg-sky-300" style={{ transform: `scaleX(${progress})` }} />}
              </button>
            );
          })}
        </div>
        <div id="cycle-detail" aria-live={paused || reducedMotion ? "polite" : "off"} aria-atomic="true" className="mt-4 min-h-[144px] rounded-2xl bg-sky-50/70 p-4 sm:min-h-[120px]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[#07286d]">{current.title}</h3>
            <span className="font-bengali text-xs font-semibold text-sky-700">{current.bengali}</span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{current.description}</p>
        </div>
      </div>
    </section>
  );
}
