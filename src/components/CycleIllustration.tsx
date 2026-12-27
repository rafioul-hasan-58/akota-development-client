"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { Coins, Landmark, Pause, Play, TrendingUp, Users } from "lucide-react";

interface StepItem {
  id: number;
  tag: string;
  title: string;
  bengali: string;
  description: string;
  badge: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

const CYCLE_STEPS: StepItem[] = [
  {
    id: 0,
    tag: "Step 01",
    title: "Monthly Deposit",
    bengali: "মাসিক সঞ্চয়",
    description:
      "Every month, each shareholder contributes a fixed deposit into the group account on time.",
    badge: "Every Month",
    icon: Users,
  },
  {
    id: 1,
    tag: "Step 02",
    title: "Shared Capital Pool",
    bengali: "সম্মিলিত তহবিল",
    description:
      "Individual contributions unite into one strong, transparent treasury managed by the group.",
    badge: "100% Pooled",
    icon: Landmark,
  },
  {
    id: 2,
    tag: "Step 03",
    title: "Collective Investment",
    bengali: "নিরাপদ বিনিয়োগ",
    description:
      "Pooled funds are invested across real estate, trade, and agro ventures to earn steady returns.",
    badge: "Diversified",
    icon: TrendingUp,
  },
  {
    id: 3,
    tag: "Step 04",
    title: "Shared Development",
    bengali: "সবার উন্নয়ন",
    description:
      "Generated profits strengthen the pool and return value proportionally to every shareholder.",
    badge: "Compounding",
    icon: Coins,
  },
];

const MINI_BARS = [
  { label: "M1", h: 24 },
  { label: "M2", h: 35 },
  { label: "M3", h: 46 },
  { label: "M4", h: 58 },
  { label: "M5", h: 72 },
  { label: "M6", h: 88 },
];

export function CycleIllustration() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { amount: 0.15 });
  const reducedMotion = useReducedMotion();
  const playing = inView && !paused && !interacting && !reducedMotion;

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setActive((prev) => (prev + 1) % CYCLE_STEPS.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [playing]);

  const current = CYCLE_STEPS[active];

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      data-motion-paused={!playing}
      aria-label="How membership works"
      className="cycle-section mx-auto w-full max-w-lg scroll-mt-20 px-4 pt-6 pb-10 sm:max-w-2xl sm:px-6"
    >
      <div className="mb-5 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-sky-700">
          How It Works
        </span>
        <h2 className="mt-2.5 text-[22px] font-bold tracking-tight text-[#07286d] sm:text-2xl">
          Simple Monthly Cycle
        </h2>
        <p className="mt-1 text-[13.5px] text-slate-500">
          Deposit together every month. Invest smarter together.
        </p>
      </div>

      {/* Main animated visual canvas */}
      <div
        className="relative overflow-hidden rounded-[28px] border border-sky-100 bg-white/95 p-4 shadow-[0_18px_45px_-20px_rgba(14,165,233,0.28)] sm:p-6"
        onMouseEnter={() => setInteracting(true)}
        onMouseLeave={() => setInteracting(false)}
        onFocusCapture={() => setInteracting(true)}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setInteracting(false);
        }}
      >
        {/* Subtle sky corner wash */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-20 h-48 w-48 rounded-full bg-sky-200/40 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 -left-16 h-44 w-44 rounded-full bg-blue-100/60 blur-3xl"
        />

        {/* Animated SVG Flow Illustration */}
        <div className="relative mx-auto w-full max-w-[380px] rounded-2xl bg-gradient-to-b from-sky-50/90 via-white to-sky-50/60 p-2 ring-1 ring-sky-100/90">
          <svg
            viewBox="0 0 360 220"
            className="h-auto w-full overflow-visible"
            role="img"
            aria-label="Animated cycle showing monthly shareholder deposits flowing into a shared pool and growing through investments"
          >
            <defs>
              <linearGradient id="skyLine" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#0a4db8" />
              </linearGradient>
              <linearGradient id="poolFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#0369a1" />
              </linearGradient>
              <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0ea5e9" />
                <stop offset="100%" stopColor="#0a3b9e" />
              </linearGradient>
            </defs>

            {/* Circular guide ring behind center pool */}
            <circle
              cx="180"
              cy="108"
              r="76"
              fill="none"
              stroke="#e0f2fe"
              strokeWidth="1.5"
              strokeDasharray="6 6"
              className="animate-spin-slow"
              style={{ transformOrigin: "180px 108px" }}
            />

            {/* Connecting curved paths: Left (Members) -> Center (Pool) */}
            <path
              d="M 74 64 Q 116 64 142 94"
              fill="none"
              stroke={active === 0 ? "#0ea5e9" : "#bae6fd"}
              strokeWidth={active === 0 ? 2.8 : 2}
              strokeDasharray="6 6"
              className="animate-dash-flow"
            />
            <path
              d="M 74 108 L 136 108"
              fill="none"
              stroke={active === 0 ? "#0ea5e9" : "#bae6fd"}
              strokeWidth={active === 0 ? 2.8 : 2}
              strokeDasharray="6 6"
              className="animate-dash-flow"
            />
            <path
              d="M 74 152 Q 116 152 142 122"
              fill="none"
              stroke={active === 0 ? "#0ea5e9" : "#bae6fd"}
              strokeWidth={active === 0 ? 2.8 : 2}
              strokeDasharray="6 6"
              className="animate-dash-flow"
            />

            {/* Connecting path: Center (Pool) -> Right (Investments) */}
            <path
              d="M 224 108 L 262 108"
              fill="none"
              stroke={active === 2 ? "#0a4db8" : "#bae6fd"}
              strokeWidth={active === 2 ? 3 : 2}
              strokeDasharray="6 6"
              className="animate-dash-flow"
            />

            {/* Return feedback arc: Right -> Bottom -> Left (Growth back to members) */}
            <path
              d="M 304 148 Q 180 222 60 174"
              fill="none"
              stroke={active === 3 ? "url(#skyLine)" : "#bae6fd"}
              strokeWidth={active === 3 ? 2.8 : 1.8}
              strokeDasharray="6 6"
              className="animate-dash-flow"
            />
            {/* Arrow head on return arc */}
            <polygon
              points="58,172 68,169 65,179"
              fill={active === 3 ? "#0ea5e9" : "#7dd3fc"}
            />

            {/* Traveling deposit coin 1 */}
            <motion.circle
              r="5.5"
              fill="#0ea5e9"
              stroke="#ffffff"
              strokeWidth="1.5"
              animate={playing ? {
                cx: [74, 114, 142],
                cy: [64, 72, 94],
                opacity: [0, 1, 0],
                scale: [0.8, 1.1, 0.7],
              } : { opacity: 0 }}
              transition={{
                duration: 2.1,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
            {/* Traveling deposit coin 2 */}
            <motion.circle
              r="5.5"
              fill="#0284c7"
              stroke="#ffffff"
              strokeWidth="1.5"
              animate={playing ? {
                cx: [74, 108, 138],
                cy: [108, 108, 108],
                opacity: [0, 1, 0],
              } : { opacity: 0 }}
              transition={{
                duration: 2.1,
                repeat: Infinity,
                delay: 0.65,
                ease: "easeInOut",
              }}
            />
            {/* Traveling deposit coin 3 */}
            <motion.circle
              r="5.5"
              fill="#0a4db8"
              stroke="#ffffff"
              strokeWidth="1.5"
              animate={playing ? {
                cx: [74, 114, 142],
                cy: [152, 144, 122],
                opacity: [0, 1, 0],
              } : { opacity: 0 }}
              transition={{
                duration: 2.1,
                repeat: Infinity,
                delay: 1.3,
                ease: "easeInOut",
              }}
            />

            {/* Traveling investment pulse: Pool -> Chart */}
            <motion.circle
              r="5.5"
              fill="#0a4db8"
              stroke="#ffffff"
              strokeWidth="1.5"
              animate={playing ? {
                cx: [222, 244, 264],
                cy: [108, 108, 108],
                opacity: [0, 1, 0],
              } : { opacity: 0 }}
              transition={{
                duration: 1.7,
                repeat: Infinity,
                delay: 0.4,
                ease: "easeInOut",
              }}
            />

            {/* Traveling return dot along bottom arc */}
            <motion.circle
              r="5"
              fill="#38bdf8"
              stroke="#ffffff"
              strokeWidth="1.5"
              animate={playing ? {
                cx: [300, 232, 160, 92, 62],
                cy: [148, 186, 198, 186, 174],
                opacity: [0, 1, 1, 1, 0],
              } : { opacity: 0 }}
              transition={{
                duration: 2.9,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />

            {/* LEFT: 3 Shareholder Nodes */}
            {[
              { cy: 64, color: "#0a3b9e" },
              { cy: 108, color: "#0ea5e9" },
              { cy: 152, color: "#0a3b9e" },
            ].map((node, i) => (
              <g key={i}>
                <motion.circle
                  cx="54"
                  cy={node.cy}
                  r="18"
                  fill="#ffffff"
                  stroke={active === 0 ? "#0ea5e9" : "#bae6fd"}
                  strokeWidth={active === 0 ? 2.5 : 1.5}
                  animate={
                    playing && active === 0
                      ? { scale: [1, 1.08, 1] }
                      : { scale: 1 }
                  }
                  transition={{
                    duration: 1.8,
                    repeat: active === 0 ? Infinity : 0,
                    delay: i * 0.2,
                  }}
                  style={{ transformOrigin: `54px ${node.cy}px` }}
                />
                {/* Head */}
                <circle cx="54" cy={node.cy - 4} r="4.5" fill={node.color} />
                {/* Shoulders */}
                <path
                  d={`M 45.5 ${node.cy + 7.5} C 45.5 ${node.cy + 2}, 62.5 ${node.cy + 2}, 62.5 ${node.cy + 7.5}`}
                  fill={node.color}
                />
              </g>
            ))}
            <text
              x="54"
              y="33"
              textAnchor="middle"
              className="fill-slate-500 text-[9.5px] font-semibold"
            >
              Members
            </text>

            {/* CENTER: Pooled Treasury Vault */}
            <g>
              <motion.circle
                cx="180"
                cy="108"
                r="41"
                fill="#e0f2fe"
                opacity="0.65"
                animate={{ scale: playing ? (active === 1 ? [1, 1.12, 1] : [1, 1.04, 1]) : 1 }}
                transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                style={{ transformOrigin: "180px 108px" }}
              />
              <circle
                cx="180"
                cy="108"
                r="34"
                fill="url(#poolFill)"
                stroke="#ffffff"
                strokeWidth="3"
              />
              {/* Animated rising liquid shine inside vault */}
              <motion.rect
                x="146"
                width="68"
                height="16"
                fill="#7dd3fc"
                opacity="0.3"
                animate={{ y: playing ? [120, 102, 120] : 110 }}
                transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
                style={{ clipPath: "circle(32px at 180px 108px)" }}
              />
              {/* Coin stack icon inside center circle */}
              <g transform="translate(180, 106)">
                <ellipse cx="0" cy="10" rx="14" ry="4" fill="#ffffff" opacity="0.92" />
                <ellipse cx="0" cy="4" rx="14" ry="4" fill="#e0f2fe" />
                <ellipse cx="0" cy="-2" rx="14" ry="4" fill="#ffffff" opacity="0.96" />
                <ellipse cx="0" cy="-8" rx="14" ry="4" fill="#bae6fd" />
                <text
                  x="0"
                  y="-5"
                  textAnchor="middle"
                  className="fill-[#07286d] text-[8px] font-bold"
                >
                  ৳
                </text>
              </g>
              <text
                x="180"
                y="56"
                textAnchor="middle"
                className="fill-[#07286d] text-[10px] font-bold"
              >
                Shared Pool
              </text>
            </g>

            {/* RIGHT: Growing Investment Bars + Upward Arrow */}
            <g>
              <motion.rect
                x="262"
                y="68"
                width="76"
                height="78"
                rx="16"
                fill="#ffffff"
                stroke={active === 2 ? "#0a4db8" : "#bae6fd"}
                strokeWidth={active === 2 ? 2.5 : 1.5}
                animate={playing && active === 2 ? { scale: [1, 1.04, 1] } : { scale: 1 }}
                transition={{ duration: 2, repeat: active === 2 ? Infinity : 0 }}
                style={{ transformOrigin: "300px 107px" }}
              />
              {[
                { x: 274, h: 16, delay: 0 },
                { x: 288, h: 25, delay: 0.15 },
                { x: 302, h: 35, delay: 0.3 },
                { x: 316, h: 46, delay: 0.45 },
              ].map((bar, idx) => (
                <motion.rect
                  key={idx}
                  x={bar.x}
                  width="9.5"
                  rx="2.5"
                  fill="url(#barGrad)"
                  animate={{
                    height: playing ? [bar.h * 0.55, bar.h, bar.h * 0.85, bar.h] : bar.h,
                    y: playing ? [
                      133 - bar.h * 0.55,
                      133 - bar.h,
                      133 - bar.h * 0.85,
                      133 - bar.h,
                    ] : 133 - bar.h,
                  }}
                  transition={{
                    duration: 2.8,
                    repeat: Infinity,
                    delay: bar.delay,
                    ease: "easeInOut",
                  }}
                />
              ))}
              {/* Rising trend line */}
              <motion.path
                d="M 274 111 Q 298 100 324 78"
                fill="none"
                stroke="#0ea5e9"
                strokeWidth="2.4"
                strokeLinecap="round"
                initial={false}
                animate={{ pathLength: playing ? [0.3, 1, 1] : 1 }}
                transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
              />
              <polygon points="328,74 319,76 325,84" fill="#0ea5e9" />
              <text
                x="300"
                y="56"
                textAnchor="middle"
                className="fill-[#07286d] text-[10px] font-bold"
              >
                Investments
              </text>
            </g>

            {/* Bottom caption */}
            <text
              x="180"
              y="212"
              textAnchor="middle"
              className="fill-sky-700 text-[9.5px] font-semibold"
            >
              Returns grow & cycle back to shareholders
            </text>
          </svg>
        </div>

        {/* Step selector pills */}
        <div className="mt-5 grid grid-cols-4 gap-2">
          {CYCLE_STEPS.map((step, idx) => {
            const Icon = step.icon;
            const isActive = idx === active;
            return (
              <button
                key={step.id}
                type="button"
                aria-pressed={isActive}
                aria-controls="cycle-detail"
                onClick={() => {
                  setActive(idx);
                  setPaused(true);
                }}
                className={`relative flex flex-col items-center gap-1.5 overflow-hidden rounded-2xl px-1.5 py-2.5 text-center transition-all duration-200 ${
                  isActive
                    ? "bg-sky-500 text-white shadow-md shadow-sky-200"
                    : "bg-sky-50/80 text-slate-600 hover:bg-sky-100/70"
                }`}
              >
                <Icon className="h-4 w-4" strokeWidth={2.1} />
                <span className="text-[10.5px] font-semibold leading-tight">
                  {idx === 0
                    ? "Deposit"
                    : idx === 1
                    ? "Pool"
                    : idx === 2
                    ? "Invest"
                    : "Grow"}
                </span>
                {isActive && playing && (
                  <motion.div
                    key={`progress-${active}`}
                    className="absolute bottom-0 left-0 h-[3px] w-full origin-left bg-white/80"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 5, ease: "linear" }}
                  />
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex justify-end">
          <button type="button" onClick={() => setPaused(!paused)} disabled={!!reducedMotion} aria-label={paused ? "Play cycle" : "Pause cycle"} className="inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-xs font-semibold text-sky-700 hover:bg-sky-50 disabled:opacity-60">
            {paused || reducedMotion ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            {reducedMotion ? "Motion reduced" : paused ? "Play cycle" : "Pause cycle"}
          </button>
        </div>
        {/* Active step detail card */}
        <div id="cycle-detail" className="mt-1 min-h-[156px] sm:min-h-[128px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: reducedMotion ? 0 : 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reducedMotion ? 0 : -8 }}
              transition={{ duration: 0.28, ease: "easeOut" }}
              className="rounded-2xl border border-sky-100 bg-sky-50/60 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-white px-2 py-0.5 text-[10.5px] font-bold text-sky-600 ring-1 ring-sky-200">
                    {current.tag}
                  </span>
                  <h3 className="text-[15px] font-bold text-[#07286d]">
                    {current.title}
                  </h3>
                </div>
                <span className="font-bengali shrink-0 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700">
                  {current.bengali}
                </span>
              </div>
              <p className="mt-2 text-[13px] leading-relaxed text-slate-600">
                {current.description}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Mini compounding bar visual */}
        <div className="mt-4 rounded-2xl border border-sky-100/90 bg-white px-4 py-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[11.5px] font-semibold text-slate-500">
              Illustrative Monthly Growth
            </span>
            <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-bold text-sky-600">
              Steady Compounding
            </span>
          </div>
          <div className="mt-3 flex h-16 items-end gap-2">
            {MINI_BARS.map((bar, i) => (
              <div key={bar.label} className="flex flex-1 flex-col items-center gap-1.5">
                <div className="relative flex h-12 w-full items-end overflow-hidden rounded-t-lg bg-sky-50">
                  <motion.div
                    className={`w-full rounded-t-lg ${
                      i === MINI_BARS.length - 1
                        ? "bg-gradient-to-t from-[#0a3b9e] to-sky-400"
                        : "bg-gradient-to-t from-sky-500 to-sky-300"
                    }`}
                    initial={{ height: reducedMotion ? `${bar.h}%` : 0 }}
                    whileInView={{ height: `${bar.h}%` }}
                    viewport={{ once: true, amount: 0.4 }}
                    transition={{
                      duration: 0.65,
                      delay: i * 0.08,
                      ease: "easeOut",
                    }}
                  />
                </div>
                <span className="text-[10px] font-medium text-slate-400">
                  {bar.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
