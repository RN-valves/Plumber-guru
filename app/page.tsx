"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import {
  Wrench,
  GraduationCap,
  Award,
  Phone,
  MapPin,
  AlertTriangle,
  Play,
  Users,
  Building2,
  Headphones,
  Globe,
  ChevronRight,
  CheckCircle2,
  BadgeCheck,
} from "lucide-react";

/* ─── Animation helpers ─────────────────────────────────────────────────── */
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
      initial={{ opacity: 0, y: 32 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.55, delay, ease: "easeOut" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ─── Data ──────────────────────────────────────────────────────────────── */
const STATS = [
  { icon: Users, value: "50,000+", label: "Plumbers" },
  { icon: Building2, value: "500+", label: "Cities" },
  { icon: Headphones, value: "24×7", label: "Support" },
  { icon: Globe, value: "6", label: "Languages" },
];

const PROBLEMS = [
  {
    title: "Delayed Payments",
    desc: "Customers delay or refuse payment after work is done.",
  },
  {
    title: "No Proper Training",
    desc: "No access to certified skill-development programs.",
  },
  {
    title: "Fake / Low-Quality Products",
    desc: "Suppliers sell counterfeit parts at premium prices.",
  },
  {
    title: "Low & Irregular Wages",
    desc: "Inconsistent work leads to unstable monthly income.",
  },
  {
    title: "No Customer Trust",
    desc: "Lack of verified profile makes it hard to get leads.",
  },
];

const FEATURES = [
  {
    icon: GraduationCap,
    title: "Training",
    desc: "Industry-recognised courses to upgrade your skills.",
    href: "/training",
  },
  {
    icon: Award,
    title: "Certification",
    desc: "Earn official certificates to prove your expertise.",
    href: "/certification",
  },
  {
    icon: Wrench,
    title: "Digital Tools",
    desc: "Calculators, guides and product catalogues.",
    href: "/tools",
  },
  {
    icon: Phone,
    title: "Emergency Support",
    desc: "24×7 helpline for urgent on-site problems.",
    href: "/support",
  },
  {
    icon: MapPin,
    title: "Find Plumber",
    desc: "Customers discover verified plumbers nearby.",
    href: "/find-plumber",
  },
];

const STEPS = [
  {
    number: "01",
    title: "Register",
    desc: "Create your free plumber profile in 2 minutes.",
  },
  {
    number: "02",
    title: "Complete Profile",
    desc: "Add skills, certifications and your service area.",
  },
  {
    number: "03",
    title: "Learn & Grow",
    desc: "Attend courses, earn certificates and grow your income.",
  },
];

const TESTIMONIALS = [
  {
    name: "Ramesh Kumar",
    city: "Delhi",
    initials: "RK",
    quote: "Plumber Guru ne meri zindagi badal di — ab mujhe kaam dhoondna nahi padta.",
    translation:
      "Plumber Guru changed my life — I no longer have to search for work.",
  },
  {
    name: "Suresh Babu",
    city: "Hyderabad",
    initials: "SB",
    quote: "Training certificate mile aur salary bhi 40% badh gayi. Bahut shukriya!",
    translation:
      "Got the training certificate and my salary increased by 40%. Very thankful!",
  },
  {
    name: "Anand Patil",
    city: "Pune",
    initials: "AP",
    quote: "Ab customers mujh par trust karte hain. Verified badge ne sab badal diya.",
    translation:
      "Now customers trust me. The verified badge changed everything.",
  },
];

const EPISODES = [
  {
    ep: "EP 12",
    title: "GST aur Plumbers — Kya jaanna zaroori hai?",
    duration: "28 min",
  },
  {
    ep: "EP 11",
    title: "Certification se income kaise badhayein",
    duration: "34 min",
  },
  {
    ep: "EP 10",
    title: "Customer complaints handle karne ke tips",
    duration: "22 min",
  },
];

const LANGUAGES = [
  { label: "हिंदी", name: "Hindi", code: "hi", href: "/hi" },
  { label: "తెలుగు", name: "Telugu", code: "te", href: "/te" },
  { label: "தமிழ்", name: "Tamil", code: "ta", href: "/ta" },
  { label: "ಕನ್ನಡ", name: "Kannada", code: "kn", href: "/kn" },
  { label: "मराठी", name: "Marathi", code: "mr", href: "/" },
  { label: "বাংলা", name: "Bengali", code: "bn", href: "/" },
];

const HERO_TRUST_POINTS = [
  "100% Free Registration",
  "Verified Certification",
  "24×7 Support Helpline",
];

/* ─── Page Component ────────────────────────────────────────────────────── */
export default function HomePage() {
  return (
    <div className="overflow-x-hidden">
      {/* ── 1. HERO ───────────────────────────────────────────────────── */}
      <section className="relative flex flex-col justify-between bg-white overflow-hidden border-b border-gray-100">
        {/* Main Hero Area */}
        <div className="relative flex-1 flex flex-col lg:flex-row lg:items-center lg:min-h-[500px] xl:min-h-[540px]">
          {/* Desktop crisp right-aligned hero image (no overlay/blur) */}
          <div
            className="hidden lg:block absolute inset-0 pointer-events-none select-none"
            aria-hidden="true"
          >
            <div className="relative mx-auto h-full max-w-[1440px]">
              <Image
                src="/hero-plumber.jpg"
                alt="Plumber Guru professional plumber with tools"
                fill
                priority
                unoptimized
                quality={100}
                sizes="(min-width: 1024px) 100vw, 0px"
                className="object-contain object-right-bottom"
              />
            </div>
          </div>

          {/* Left-aligned Hero Content */}
          <div className="container-pg relative z-10 pt-12 pb-6 sm:pt-16 sm:pb-8 lg:py-16">
            <motion.div
              initial={{ opacity: 0, y: 32 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="max-w-xl lg:max-w-[48%] text-left"
            >
              <span className="inline-block mb-4 px-4 py-1.5 rounded-full text-xs font-semibold bg-blue-50 text-[#2563EB] border border-blue-200 tracking-wider uppercase">
                India&apos;s #1 Plumber Platform
              </span>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 leading-[1.1] tracking-tight mb-5">
                India ke Plumbers ka{" "}
                <span className="text-[#2563EB]">Apna Platform</span>
              </h1>
              <p className="text-base sm:text-lg lg:text-xl text-slate-600 max-w-lg mb-8 leading-relaxed">
                Training, Certification, Tools aur Support — sab ek jagah
              </p>
              <div className="flex flex-col sm:flex-row gap-3.5 sm:items-center">
                <Link
                  href="/auth/register"
                  className="px-7 py-3.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-base text-center transition-colors duration-200 cursor-pointer"
                >
                  Register as Plumber
                </Link>
                <Link
                  href="/find-plumber"
                  className="px-7 py-3.5 rounded-xl border-2 border-slate-300 bg-white hover:border-[#2563EB] hover:bg-blue-50 text-slate-800 hover:text-[#1E40AF] font-semibold text-base text-center transition-colors duration-200 cursor-pointer"
                >
                  Find Plumber Near Me
                </Link>
              </div>
              <ul className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm font-medium text-slate-600">
                {HERO_TRUST_POINTS.map((point) => (
                  <li key={point} className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0" aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>

          {/* Mobile & Tablet Hero Image (cropped cleanly to the right plumber subject) */}
          <div className="relative lg:hidden w-full h-[270px] sm:h-[360px] mt-2 overflow-hidden">
            <Image
              src="/hero-plumber.jpg"
              alt="Plumber Guru professional plumber with tools"
              fill
              priority
              unoptimized
              quality={100}
              sizes="(max-width: 1023px) 100vw, 0px"
              className="object-cover object-[85%_bottom] sm:object-right-bottom"
            />
          </div>
        </div>

        {/* Stats Bar */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="relative z-10 border-t border-blue-900/40 bg-[#0B1730]"
        >
          <div className="container-pg py-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-0 lg:divide-x lg:divide-slate-800 text-center">
              {STATS.map(({ icon: Icon, value, label }) => (
                <div key={label} className="flex flex-col items-center gap-1 lg:px-6">
                  <Icon className="w-5 h-5 text-blue-400 mb-1" aria-hidden="true" />
                  <span className="text-2xl sm:text-3xl font-bold font-heading text-white">{value}</span>
                  <span className="text-xs font-medium text-blue-200/80 uppercase tracking-wider">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </section>

      {/* ── 2. PROBLEMS ───────────────────────────────────────────────── */}
      <section className="py-20 bg-[#F8FAFC] dark:bg-slate-900 border-b border-slate-200/70 dark:border-slate-800">
        <div className="container-pg">
          <FadeUp className="text-center mb-12">
            <span className="inline-block mb-3 px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-blue-100/80 text-[#1E40AF] dark:bg-blue-950 dark:text-blue-300">
              Why Plumber Guru
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-3 text-balance">
              Plumbers ki Problems —{" "}
              <span className="text-[#2563EB]">Hum Samajhte Hain</span>
            </h2>
            <p className="text-slate-600 dark:text-slate-300 max-w-xl mx-auto">
              We built Plumber Guru because we heard these struggles, every day.
            </p>
          </FadeUp>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">
            {PROBLEMS.map((p, i) => (
              <FadeUp key={p.title} delay={i * 0.06}>
                <div className="bg-white dark:bg-slate-800/90 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-700 h-full flex flex-col gap-3 hover:border-blue-300 dark:hover:border-blue-700 transition-colors duration-200">
                  <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-100 dark:border-red-900/40">
                    <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" aria-hidden="true" />
                  </span>
                  <h3 className="font-semibold text-slate-900 dark:text-white text-sm">
                    {p.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {p.desc}
                  </p>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ── 3. FEATURES ───────────────────────────────────────────────── */}
      <section className="py-20 bg-white dark:bg-slate-950">
        <div className="container-pg">
          <FadeUp className="text-center mb-12">
            <span className="inline-block mb-3 px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-blue-50 text-[#1E40AF] border border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-900">
              Platform Solutions
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-3 text-balance">
              Plumber Guru <span className="text-[#2563EB]">kya deta hai?</span>
            </h2>
            <p className="text-slate-600 dark:text-slate-300 max-w-xl mx-auto">
              Everything a plumber needs to grow — in one trusted platform.
            </p>
          </FadeUp>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-6">
            {FEATURES.map((f, i) => (
              <FadeUp
                key={f.title}
                delay={i * 0.06}
                className={i < 3 ? "lg:col-span-2" : "lg:col-span-3"}
              >
                <Link
                  href={f.href}
                  className="group flex flex-col bg-white dark:bg-slate-900 rounded-2xl p-7 border border-slate-200 dark:border-slate-800 hover:border-[#2563EB] hover:bg-blue-50/30 dark:hover:bg-blue-950/20 transition-colors duration-200 h-full cursor-pointer"
                >
                  <span className="flex items-center justify-center w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 dark:bg-blue-950/60 dark:border-blue-900 mb-5 group-hover:bg-[#2563EB] group-hover:border-[#2563EB] transition-colors duration-200">
                    <f.icon className="w-6 h-6 text-[#2563EB] group-hover:text-white transition-colors duration-200" aria-hidden="true" />
                  </span>
                  <h3 className="font-semibold text-lg text-slate-900 dark:text-white mb-2">
                    {f.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed flex-1">
                    {f.desc}
                  </p>
                  <span className="mt-5 inline-flex items-center text-sm font-semibold text-[#1E40AF] dark:text-blue-400 gap-1 group-hover:gap-2 transition-all">
                    Explore {f.title} <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </span>
                </Link>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ── 4. HOW IT WORKS ───────────────────────────────────────────── */}
      <section className="py-20 bg-[#EFF6FF]/60 dark:bg-slate-900 border-y border-blue-100 dark:border-slate-800">
        <div className="container-pg">
          <FadeUp className="text-center mb-14">
            <span className="inline-block mb-3 px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-white text-[#1E40AF] border border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-900">
              Simple Onboarding
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-3">
              Kaise Kaam Karta Hai?
            </h2>
            <p className="text-slate-600 dark:text-slate-300">
              Start in 3 simple steps — totally free.
            </p>
          </FadeUp>

          <div className="relative flex flex-col lg:flex-row gap-8 lg:gap-0 items-start justify-center max-w-4xl mx-auto">
            {/* Dashed connector line — desktop only */}
            <div
              className="hidden lg:block absolute top-9 left-[calc(16.7%+2rem)] right-[calc(16.7%+2rem)] border-t-2 border-dashed border-blue-300 dark:border-blue-800"
              aria-hidden="true"
            />

            {STEPS.map((step, i) => (
              <FadeUp key={step.number} delay={i * 0.1} className="flex-1 flex flex-col items-center text-center px-6">
                <span className="relative z-10 flex items-center justify-center w-[4.5rem] h-[4.5rem] rounded-2xl bg-[#1E40AF] text-white font-heading font-bold text-2xl border-4 border-white dark:border-slate-900 mb-5">
                  {step.number}
                </span>
                <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-2">
                  {step.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {step.desc}
                </p>
              </FadeUp>
            ))}
          </div>

          <FadeUp delay={0.3} className="text-center mt-12">
            <Link
              href="/auth/register"
              className="inline-flex items-center gap-2 px-8 py-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold rounded-xl transition-colors duration-200 cursor-pointer"
            >
              Get Started Free <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </FadeUp>
        </div>
      </section>

      {/* ── 5. TESTIMONIALS ───────────────────────────────────────────── */}
      <section className="py-20 bg-white dark:bg-slate-950">
        <div className="container-pg">
          <FadeUp className="text-center mb-12">
            <span className="inline-block mb-3 px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-blue-50 text-[#1E40AF] border border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-900">
              Trusted Across India
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-3">
              Plumbers Ki <span className="text-[#2563EB]">Kahaniyan</span>
            </h2>
            <p className="text-slate-600 dark:text-slate-300">
              Real stories from verified plumbers across India.
            </p>
          </FadeUp>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <FadeUp key={t.name} delay={i * 0.08}>
                <article className="bg-[#F8FAFC] dark:bg-slate-900 rounded-2xl p-7 border border-slate-200/80 dark:border-slate-800 h-full flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-[#1E40AF] flex items-center justify-center text-white font-heading font-bold text-sm shrink-0">
                      {t.initials}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 dark:text-white text-sm flex items-center gap-1.5">
                        <span className="truncate">{t.name}</span>
                        <BadgeCheck className="w-4 h-4 text-[#2563EB] shrink-0" aria-label="Verified plumber" />
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{t.city} · Verified</p>
                    </div>
                    {/* Star rating */}
                    <div className="ml-auto flex gap-0.5" aria-label="5 out of 5 stars" role="img">
                      {Array.from({ length: 5 }).map((_, s) => (
                        <svg key={s} className="w-4 h-4 text-amber-400" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                    </div>
                  </div>

                  <p className="text-slate-800 dark:text-slate-100 text-sm leading-relaxed italic flex-1">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800 pt-3">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">English:</span> {t.translation}
                  </p>
                </article>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ── 6. PODCAST ────────────────────────────────────────────────── */}
      <section className="py-20 bg-[#0B1730]">
        <div className="container-pg">
          <FadeUp className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-semibold mb-3">
                <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" aria-hidden="true" />
                NEW EPISODES
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold text-white">
                Plumber Guru <span className="text-blue-400">Podcast</span>
              </h2>
              <p className="text-slate-300 mt-1 text-sm">
                Plumbing ki duniya ki asli baatein — Hindi mein
              </p>
            </div>
            <div className="flex gap-3">
              <a
                href="https://open.spotify.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1DB954] hover:bg-[#1aa34a] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/></svg>
                Spotify
              </a>
              <a
                href="https://www.jiosaavn.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                JioSaavn
              </a>
            </div>
          </FadeUp>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {EPISODES.map((ep, i) => (
              <FadeUp key={ep.title} delay={i * 0.08}>
                <div className="group bg-slate-900/90 hover:bg-slate-800/90 rounded-2xl p-6 border border-slate-800 hover:border-blue-500/60 transition-colors duration-200 flex flex-col gap-4 h-full">
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-xs font-semibold text-blue-300 bg-blue-500/15 px-2.5 py-1 rounded-full">
                      {ep.ep}
                    </span>
                    <span className="text-xs text-slate-400">{ep.duration}</span>
                  </div>
                  <p className="text-sm font-medium text-white leading-snug flex-1">
                    {ep.title}
                  </p>
                  <button
                    type="button"
                    className="flex items-center gap-2 text-xs font-semibold text-blue-300 hover:text-white group-hover:gap-3 transition-all cursor-pointer w-fit"
                  >
                    <span className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-500/20 group-hover:bg-[#2563EB] text-blue-300 group-hover:text-white transition-colors">
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                    Play Episode
                  </button>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ── 7. LANGUAGE BANNER ────────────────────────────────────────── */}
      <section className="py-16 bg-[#EFF6FF] dark:bg-slate-900 border-t border-blue-100 dark:border-slate-800">
        <div className="container-pg text-center">
          <FadeUp>
            <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-white dark:bg-slate-800 border border-blue-200 dark:border-slate-700 mb-4">
              <Globe className="w-5 h-5 text-[#2563EB]" aria-hidden="true" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-2">
              Available in{" "}
              <span className="text-[#2563EB]">6 Languages</span>
            </h2>
            <p className="text-slate-600 dark:text-slate-300 mb-8 text-sm">
              Choose your preferred language and get the full experience.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {LANGUAGES.map((lang) => (
                <Link
                  key={lang.code}
                  href={lang.href}
                  aria-label={`Switch to ${lang.name}`}
                  className="px-6 py-3 rounded-xl border border-blue-200 dark:border-blue-800 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold text-base hover:border-[#2563EB] hover:bg-[#2563EB] hover:text-white transition-colors duration-200 cursor-pointer"
                >
                  {lang.label}
                </Link>
              ))}
            </div>
          </FadeUp>
        </div>
      </section>

      {/* ── 8. FINAL CTA BANNER ───────────────────────────────────────── */}
      <section className="relative flex items-center justify-center min-h-[340px] sm:min-h-[380px] lg:h-[440px] w-full py-10 overflow-hidden bg-white border-t border-slate-100">
        <div
          className="absolute inset-0 pr-6 sm:pr-10 lg:pr-16 xl:pr-24 pointer-events-none select-none motion-reduce:hidden"
          aria-hidden="true"
        >
          <video
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            className="h-full w-full object-contain object-right-bottom"
          >
            <source src="/cta-bg.mp4" type="video/mp4" />
          </video>
        </div>

        <div className="container-pg relative z-10 text-center">
          <FadeUp>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 mb-4 leading-tight text-balance [text-shadow:0_2px_14px_rgba(255,255,255,0.95)]">
              Aaj hi join karo —
              <br />
              <span className="text-[#2563EB]">
                India ke 50,000 plumbers ke saath
              </span>
            </h2>
            <p className="text-slate-700 font-medium text-lg mb-10 max-w-xl mx-auto [text-shadow:0_1px_10px_rgba(255,255,255,0.95)]">
              Free registration. Instant access to training, certification, tools and 24×7 support.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/auth/register"
                className="px-10 py-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-base transition-colors duration-200 cursor-pointer shadow-md shadow-blue-600/20"
              >
                Register as Plumber — Free
              </Link>
              <Link
                href="/find-plumber"
                className="px-10 py-4 rounded-xl border-2 border-slate-300 bg-white/95 text-slate-900 hover:border-[#2563EB] hover:text-[#1E40AF] font-semibold text-base transition-colors duration-200 cursor-pointer"
              >
                Find a Plumber
              </Link>
            </div>
          </FadeUp>
        </div>
      </section>
    </div>
  );
}
