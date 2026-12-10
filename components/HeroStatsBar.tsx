"use client";

import Image from "next/image";
import { animate, motion, useInView, useMotionValue, useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";

interface StatItem {
  icon: string;
  target: number;
  suffix: string;
  label: string;
  duration: number;
}

const STATS: StatItem[] = [
  { icon: "/icons/stats/plumbers.png", target: 50000, suffix: "+", label: "Plumbers", duration: 1.8 },
  { icon: "/icons/stats/cities.png", target: 500, suffix: "+", label: "Cities", duration: 1.5 },
  { icon: "/icons/stats/support.png", target: 24, suffix: "×7", label: "Support", duration: 1.2 },
  { icon: "/icons/stats/languages.png", target: 6, suffix: "", label: "Languages", duration: 1.0 },
];

function AnimatedStatValue({
  target,
  suffix = "",
  duration = 1.6,
  delay = 0.2,
}: {
  target: number;
  suffix?: string;
  duration?: number;
  delay?: number;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.2 });
  const prefersReducedMotion = useReducedMotion();
  const mv = useMotionValue(0);
  const formattedFinal = `${target.toLocaleString("en-IN")}${suffix}`;

  useEffect(() => {
    if (!inView || prefersReducedMotion) return;
    const controls = animate(mv, target, {
      duration,
      delay,
      ease: [0.16, 1, 0.3, 1],
    });
    return () => controls.stop();
  }, [inView, prefersReducedMotion, mv, target, duration, delay]);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const unsub = mv.on("change", (latest) => {
      if (!ref.current) return;
      ref.current.textContent = `${Math.round(latest).toLocaleString("en-IN")}${suffix}`;
    });
    return () => unsub();
  }, [mv, suffix, prefersReducedMotion]);

  return (
    <span className="tabular-nums">
      <span className="sr-only">{formattedFinal}</span>
      <span ref={ref} aria-hidden="true">
        {prefersReducedMotion ? formattedFinal : `0${suffix}`}
      </span>
    </span>
  );
}

/**
 * Hero Stats Bar:
 * - Pure GPU-composited CSS keyframe float (0% JS main-thread CPU)
 * - Auto-pauses float animation when scrolled out of view
 * - On-demand interactive spring hover & snap-back drag (dormant when idle)
 * - One-shot accessible number count-up respecting prefers-reduced-motion
 */
export function HeroStatsBar() {
  const barRef = useRef<HTMLDivElement | null>(null);
  const isBarVisible = useInView(barRef, { once: false, amount: 0.05 });

  return (
    <motion.div
      ref={barRef}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.5 }}
      className="relative z-10 overflow-x-clip border-t border-blue-900/40 bg-[#0B1730]"
    >
      <div className="container-pg py-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-0 lg:divide-x lg:divide-slate-800 text-center">
          {STATS.map(({ icon, target, suffix, label, duration }, idx) => (
            <div key={label} className="group flex flex-col items-center gap-1 lg:px-6">
              <div className="relative mb-1.5 flex items-center justify-center">
                {/* Static soft radial glow — avoids per-frame filter:drop-shadow repaints */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-1 h-4 w-10 rounded-full bg-blue-500/25 blur-md"
                />
                <div
                  className="pg-float-3d"
                  style={{
                    animationDuration: `${3.4 + idx * 0.35}s`,
                    animationDelay: `${idx * 0.3}s`,
                    animationPlayState: isBarVisible ? "running" : "paused",
                  }}
                >
                  <motion.div
                    drag
                    dragSnapToOrigin
                    dragElastic={0.35}
                    dragTransition={{ bounceStiffness: 420, bounceDamping: 20 }}
                    whileHover={{ scale: 1.16, y: -4, rotate: 6 }}
                    whileTap={{ scale: 0.95 }}
                    className="cursor-grab active:cursor-grabbing touch-none select-none"
                  >
                    <Image
                      src={icon}
                      alt=""
                      width={52}
                      height={52}
                      draggable={false}
                      aria-hidden="true"
                      className="w-12 h-12 sm:w-[52px] sm:h-[52px] object-contain pointer-events-none"
                    />
                  </motion.div>
                </div>
              </div>
              <span className="text-2xl sm:text-3xl font-bold font-heading text-white">
                <AnimatedStatValue
                  target={target}
                  suffix={suffix}
                  duration={duration}
                  delay={0.25 + idx * 0.1}
                />
              </span>
              <span className="text-xs font-medium text-blue-200/80 uppercase tracking-wider">
                {label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
