"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { BadgeCheck, ShieldCheck, Trophy, Award, Gem } from "lucide-react";

function FadeUp({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 28 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.55, delay, ease: "easeOut" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

const CERTS = [
  {
    title: "Silver Certificate",
    milestone: "50 jobs completed",
    badgeColor: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700",
    icon: Award,
    description: "Awarded to plumbers who have successfully verified and completed 50 jobs with excellent customer reviews.",
    benefits: [
      "Silver badge on profile",
      "Priority leads in local area",
      "Access to intermediate tools",
    ],
  },
  {
    title: "Gold Certificate",
    milestone: "100 jobs completed",
    badgeColor: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-300 dark:border-amber-800",
    icon: Trophy,
    description: "Awarded to plumbers who have successfully verified and completed 100 jobs, proving consistent service quality.",
    benefits: [
      "Gold badge on profile",
      "1.5x boost in lead matching weight",
      "Direct customer call routing",
    ],
  },
  {
    title: "Diamond Certificate",
    milestone: "150 jobs completed",
    badgeColor: "bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-900/20 dark:text-cyan-300 dark:border-cyan-800",
    icon: Gem,
    description: "Awarded to plumbers who scale their operations to 150 completed jobs with highly positive ratings.",
    benefits: [
      "Diamond badge on profile",
      "Exclusive premium projects access",
      "Dedicated helpline support priority",
    ],
  },
  {
    title: "Platinum Certificate",
    milestone: "200 jobs completed",
    badgeColor: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-900/20 dark:text-indigo-300 dark:border-indigo-800",
    icon: BadgeCheck,
    description: "The highest honor rewarded to masters completing 200 jobs with elite community feedback.",
    benefits: [
      "Platinum badge on profile",
      "Featured placement in customer searches",
      "Eligibility for Plumber of the Month spotlights",
    ],
  },
];

export default function CertificationPage() {
  return (
      <div className="bg-white dark:bg-gray-950">
      {/* 1. Page Header */}
      <section className="relative overflow-hidden bg-[#2563EB]">
        <div className="absolute inset-0 opacity-15 pointer-events-none" aria-hidden="true">
          <svg width="100%" height="100%">
            <defs>
              <pattern id="cert-grid" x="0" y="0" width="120" height="120" patternUnits="userSpaceOnUse">
                <circle cx="20" cy="20" r="6" fill="white" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#cert-grid)" />
          </svg>
        </div>
        <div className="absolute inset-0 bg-gradient-to-br from-blue-300/20 via-transparent to-blue-900/25 pointer-events-none" aria-hidden="true" />

        <div className="container-pg relative py-16 sm:py-20">
          <FadeUp className="text-white">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="max-w-2xl">
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight">
                  Certification Programs
                </h1>
                <p className="mt-3 text-white/90 text-base sm:text-lg">
                  Earn verified certificates and improve trust + income.
                </p>
              </div>
              <div className="hidden md:flex items-center justify-center">
                <div className="w-28 h-28 rounded-3xl bg-white/15 border border-white/25 backdrop-blur-sm flex items-center justify-center">
                  <BadgeCheck className="w-12 h-12 text-white" strokeWidth={2.2} />
                </div>
              </div>
            </div>
          </FadeUp>
        </div>
      </section>

      {/* 2. Certification Programs */}
      <section className="py-16 bg-white dark:bg-gray-950">
        <div className="container-pg">
          <FadeUp className="mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
              Milestone Certifications
            </h2>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Certifications are 100% free and awarded automatically as you complete jobs.
            </p>
          </FadeUp>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {CERTS.map((c, i) => {
              const Icon = c.icon;
              return (
                <FadeUp key={c.title} delay={i * 0.08}>
                  <div className="rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden h-full flex flex-col">
                    <div className="p-6 flex-1 flex flex-col">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-2">
                          <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/20 shrink-0">
                            <Icon className="w-5 h-5 text-[#2563EB]" />
                          </span>
                          <div>
                            <h3 className="font-bold text-sm text-gray-900 dark:text-white leading-tight">
                              {c.title}
                            </h3>
                            <span className={`mt-1 inline-block text-[11px] font-semibold border px-2 py-0.5 rounded-full ${c.badgeColor}`}>
                              {c.milestone}
                            </span>
                          </div>
                        </div>
                      </div>

                      <p className="mt-4 text-xs text-gray-600 dark:text-gray-400 leading-relaxed flex-1">
                        {c.description}
                      </p>

                      <div className="mt-5 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800 p-4">
                        <p className="text-xs font-semibold text-gray-600 dark:text-gray-300 mb-2">
                          Milestone benefits
                        </p>
                        <ul className="space-y-1.5">
                          {c.benefits.map((b) => (
                            <li key={b} className="text-xs text-gray-600 dark:text-gray-300 inline-flex items-start gap-2">
                              <ShieldCheck className="w-3.5 h-3.5 text-[#2563EB] shrink-0 mt-0.5" />
                              <span className="leading-tight">{b}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                      <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 text-[11px] text-gray-500 dark:text-gray-400 flex items-center justify-between">
                        <span>Auto-awarded</span>
                        <span className="font-semibold text-emerald-600">Free</span>
                      </div>
                    </div>
                  </div>
                </FadeUp>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom spacing */}
      <div className="h-8" />
    </div>
  );
}
