"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { Coins, Landmark, Pause, Play, TrendingUp, Users } from "lucide-react";

import { formatNumber } from "@/lib/locale";

const STAGE_MS = 3600;
const STAGE_COLORS = [
  { ink: "#0369a1", soft: "#f0f9ff", tint: "#bae6fd", accent: "#38bdf8" },
  { ink: "#6d28d9", soft: "#f5f3ff", tint: "#ddd6fe", accent: "#a78bfa" },
  { ink: "#047857", soft: "#ecfdf5", tint: "#a7f3d0", accent: "#34d399" },
  { ink: "#b45309", soft: "#fffbeb", tint: "#fde68a", accent: "#fbbf24" },
];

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
  { label: "জমা", title: "মাসিক জমা", bengali: "মাসিক সঞ্চয়", description: "সদস্যরা মাসিক সঞ্চয় গ্রুপের হিসাবে জমা করেন।", icon: Users },
  { label: "তহবিল", title: "সম্মিলিত তহবিল", bengali: "সম্মিলিত তহবিল", description: "সবার জমা একত্র হয়ে গড়ে তোলে সম্মিলিত মূলধন।", icon: Landmark },
  { label: "বিনিয়োগ", title: "সম্মিলিত বিনিয়োগ", bengali: "সম্মিলিত বিনিয়োগ", description: "গ্রুপ সম্মিলিত মূলধন বাস্তব উদ্যোগে বিনিয়োগ করে।", icon: TrendingUp },
  { label: "বণ্টন", title: "সদস্যদের কাছে ফেরত", bengali: "সবার উন্নয়ন", description: "লাভ হলে তা সদস্যদের মধ্যে বণ্টন বা পুনরায় বিনিয়োগ করা যায়।", icon: Coins },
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
  const currentColor = STAGE_COLORS[active];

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
  const stageColor = (index: number) => active === index ? STAGE_COLORS[index].ink : STAGE_COLORS[index].accent;
  const completion = active === 3 ? Math.max(0, (progress - 0.86) / 0.14) : 0;

  return (
    <section id="how-it-works" ref={sectionRef} aria-labelledby="cycle-title" className="mx-auto w-full max-w-5xl scroll-mt-24 px-4 pt-6 pb-12 sm:px-6">
      <div className="mb-5 text-center">
        <span className="text-xs font-bold uppercase tracking-[0.16em] text-sky-700">যেভাবে কাজ করে</span>
        <h2 id="cycle-title" className="mt-2 text-2xl font-bold tracking-tight text-[#07286d]">সহজ মাসিক চক্র</h2>
        <p className="mt-2 text-sm text-slate-500">দেখুন আপনার জমা কীভাবে সম্মিলিত উদ্যোগে যুক্ত হয়।</p>
      </div>

      <div className="relative overflow-hidden rounded-[28px] border border-violet-100 bg-[linear-gradient(135deg,#f0f9ff_0%,#ffffff_35%,#f5f3ff_70%,#fffbeb_100%)] p-4 shadow-[0_18px_45px_-20px_rgba(109,40,217,0.2)] sm:p-6">
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-[linear-gradient(90deg,#38bdf8,#a78bfa,#34d399,#fbbf24)]" />
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="rounded-full border px-3 py-1.5 font-semibold transition-colors" style={{ color: currentColor.ink, backgroundColor: currentColor.soft, borderColor: currentColor.tint }}>০{formatNumber(active + 1)} / ০৪ · {current.label}</span>
          <button type="button" disabled={!!reducedMotion} onClick={() => setPaused(value => !value)} className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 font-semibold text-sky-700 hover:bg-sky-50 disabled:opacity-60">
            {paused || reducedMotion ? <Play aria-hidden="true" className="h-3.5 w-3.5" /> : <Pause aria-hidden="true" className="h-3.5 w-3.5" />}
            {reducedMotion ? "অ্যানিমেশন সীমিত" : paused ? "চালু করুন" : "বিরতি দিন"}
          </button>
        </div>

        <svg viewBox="0 0 360 230" role="img" aria-label={`${current.title}: ${current.description}`} className="mx-auto mt-3 w-full max-w-md rounded-2xl bg-white/70">
          <circle cx="54" cy="95" r="38" fill={STAGE_COLORS[0].soft} />
          <circle cx="180" cy="95" r="47" fill={STAGE_COLORS[1].soft} />
          <circle cx="306" cy="95" r="38" fill={STAGE_COLORS[2].soft} />
          <path d="M 76 95 L 146 95" fill="none" stroke={stageColor(0)} strokeWidth="2" strokeDasharray="4 5" />
          <path d="M 214 95 L 282 95" fill="none" stroke={stageColor(2)} strokeWidth="2" strokeDasharray="4 5" />
          <path d="M 306 124 Q 180 230 54 124" fill="none" stroke={stageColor(3)} strokeWidth="2" strokeDasharray="4 5" />
          <path d="m 135 90 7 5-7 5 M 271 90 l 7 5-7 5 M 54 124 l 2 10 8-5" fill="none" stroke="#94a3b8" strokeWidth="1.5" />

          <circle cx="54" cy="95" r="25" fill={active === 0 ? STAGE_COLORS[0].tint : "white"} stroke={stageColor(0)} strokeWidth="2" />
          <Users x="41" y="82" width="26" height="26" color={STAGE_COLORS[0].ink} strokeWidth="1.6" />
          <text x="54" y="52" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="600">সদস্য</text>

          <circle cx="180" cy="95" r="34" fill={active === 1 ? STAGE_COLORS[1].tint : "white"} stroke={stageColor(1)} strokeWidth="2" />
          {[0, 1, 2].map(index => (
            <g key={index} opacity={active === 1 ? (progress >= index * 0.22 ? 1 : 0.2) : 0.65}>
              <rect x="166" y={103 - index * 8} width="28" height="6" rx="3" fill={STAGE_COLORS[1].ink} />
              <ellipse cx="180" cy={103 - index * 8} rx="14" ry="4" fill={STAGE_COLORS[1].accent} />
            </g>
          ))}
          <text x="180" y="40" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="600">যৌথ তহবিল</text>

          <rect x="282" y="70" width="48" height="50" rx="14" fill={active === 2 ? STAGE_COLORS[2].tint : "white"} stroke={stageColor(2)} strokeWidth="2" />
          <Landmark x="293" y="82" width="26" height="26" color={STAGE_COLORS[2].ink} strokeWidth="1.6" />
          <text x="306" y="52" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="600">উদ্যোগ</text>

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
                  return <circle key={trail} cx={behind.x} cy={behind.y} r={2.3 - trail * 0.4} fill={currentColor.accent} opacity={0.32 - trail * 0.07} />;
                })}
                <g transform={`translate(${point.x} ${point.y}) rotate(${tilt + flutter * 3}) scale(${0.76 + Math.sin(t * Math.PI) * 0.16})`}>
                  <Banknote flutter={flutter} />
                </g>
              </g>
            );
          })}

          <g opacity={completion}>
            <circle cx="180" cy="154" r="14" fill={STAGE_COLORS[3].tint} />
            <path d="m 173 154 5 5 9-10" fill="none" stroke={STAGE_COLORS[3].ink} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - completion} />
          </g>
          <text x="180" y="216" textAnchor="middle" fill={active === 3 ? STAGE_COLORS[3].ink : "#64748b"} fontSize="10">{completion > 0 ? "চক্র সম্পূর্ণ · পরবর্তী জমার প্রস্তুতি" : "জমা → তহবিল → বিনিয়োগ → বণ্টন"}</text>
        </svg>

        <div className="mt-5 grid grid-cols-4 gap-2" role="group" aria-label="চক্রের একটি ধাপ বেছে নিন">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            const color = STAGE_COLORS[index];
            return (
              <button key={step.label} type="button" aria-pressed={index === active} aria-controls="cycle-detail" onClick={() => selectStep(index)} className="relative flex min-h-16 flex-col items-center justify-center gap-1.5 overflow-hidden rounded-xl border px-1 py-3 text-xs font-semibold transition-colors hover:brightness-95" style={{ backgroundColor: index === active ? color.ink : color.soft, color: index === active ? "white" : color.ink, borderColor: index === active ? color.ink : color.tint }}>
                <Icon aria-hidden="true" className="h-4 w-4" />
                {step.label}
                {index === active && <span aria-hidden="true" className="absolute bottom-0 left-0 h-0.5 w-full origin-left" style={{ backgroundColor: color.accent, transform: `scaleX(${progress})` }} />}
              </button>
            );
          })}
        </div>
        <div id="cycle-detail" aria-live={paused || reducedMotion ? "polite" : "off"} aria-atomic="true" className="mt-4 min-h-[144px] rounded-2xl border border-l-4 p-4 transition-colors sm:min-h-[120px]" style={{ backgroundColor: currentColor.soft, borderColor: currentColor.tint, borderLeftColor: currentColor.accent }}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold" style={{ color: currentColor.ink }}>{current.title}</h3>
            <span className="font-bengali text-xs font-semibold" style={{ color: currentColor.ink }}>{current.bengali}</span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{current.description}</p>
        </div>
      </div>
    </section>
  );
}
