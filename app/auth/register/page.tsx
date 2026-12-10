"use client";

import Link from "next/link";
import { FormEvent, useRef, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Check, CheckCircle2, Loader2 } from "lucide-react";
import { OtpInput } from "@/components/auth/OtpInput";
import { markLoginSuccess } from "@/components/auth/LoginSuccessBanner";
import { OTP_INPUT_LENGTH } from "@/lib/otp-config";
import { useOtpTimer } from "@/hooks/useOtpTimer";
import {
  formatPhoneDisplay,
  maskPhone,
  normalizePhone,
  validateIndianPhone,
} from "@/lib/phone";
import { cn } from "@/lib/utils";

type RegisterTab = "plumber" | "customer";

type FieldErrors = {
  name?: string;
  phone?: string;
  city?: string;
  terms?: string;
};

const SKILL_OPTIONS = [
  "Pipe fitting",
  "Leak repair",
  "Bathroom fitting",
  "Bore well pump",
  "Valve repair",
  "Water heater",
  "Electrical basics",
];

const LANGUAGES = [
  { code: "hi", label: "Hindi" },
  { code: "te", label: "Telugu" },
  { code: "ta", label: "Tamil" },
  { code: "kn", label: "Kannada" },
  { code: "mr", label: "Marathi" },
  { code: "bn", label: "Bengali" },
];

function mapErrorMessage(error: string, attemptsLeft?: number): string {
  if (error.includes("60 seconds") || error.includes("wait")) {
    return "Please wait 60 seconds before trying again.";
  }
  if (error.includes("expired") || error.includes("not found")) {
    return "OTP expired. Please request a new one.";
  }
  if (error.includes("Too many") || attemptsLeft === 0) {
    return "Too many incorrect attempts. Please request a new OTP.";
  }
  if (error.includes("Invalid OTP") && attemptsLeft != null) {
    return `Incorrect OTP. ${attemptsLeft} attempt${attemptsLeft === 1 ? "" : "s"} left.`;
  }
  if (error.includes("Invalid OTP")) {
    return "Incorrect OTP. Please try again.";
  }
  return error;
}

export default function RegisterPage() {
  const router = useRouter();
  const errorSummaryRef = useRef<HTMLDivElement>(null);

  const [tab, setTab] = useState<RegisterTab>("plumber");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [language, setLanguage] = useState("hi");
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [otpError, setOtpError] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const normalizedPhone = normalizePhone(phone);
  const phoneCheck = validateIndianPhone(normalizedPhone);
  const { canResend, startTimer, formatted } = useOtpTimer(
    otpSent ? normalizedPhone : undefined
  );

  const fieldIdMap: Record<keyof FieldErrors, string> = {
    name: "register-name",
    phone: "register-phone",
    city: "register-city",
    terms: "register-terms",
  };

  const validateSingleField = (
    field: keyof FieldErrors,
    overrides?: {
      name?: string;
      phone?: string;
      city?: string;
      acceptedTerms?: boolean;
    }
  ): string | undefined => {
    const curName = overrides?.name ?? name;
    const curPhone = overrides?.phone ?? phone;
    const curCity = overrides?.city ?? city;
    const curTerms = overrides?.acceptedTerms ?? acceptedTerms;

    if (field === "name") {
      if (!curName.trim()) return "Please enter your full name.";
      if (curName.trim().length < 2) return "Name must be at least 2 characters.";
    }
    if (field === "phone") {
      const check = validateIndianPhone(curPhone);
      if (!normalizePhone(curPhone)) return "Please enter your mobile number.";
      if (!check.valid) return "Enter a valid 10-digit mobile number.";
    }
    if (field === "city") {
      if (!curCity.trim()) return "Please enter your city.";
    }
    if (field === "terms") {
      if (!curTerms) return "Please accept the Terms & Conditions.";
    }
    return undefined;
  };

  const handleBlur = (field: keyof FieldErrors) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setFieldErrors((prev) => ({ ...prev, [field]: validateSingleField(field) }));
  };

  const handlePhoneChange = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 10);
    const formattedVal = formatPhoneDisplay(digits);
    setPhone(formattedVal);
    if (touched.phone || fieldErrors.phone) {
      setFieldErrors((prev) => ({
        ...prev,
        phone: validateSingleField("phone", { phone: formattedVal }),
      }));
    }
  };

  const handleTabChange = (nextTab: RegisterTab) => {
    if (nextTab === tab) return;
    setTab(nextTab);
    setOtpSent(false);
    setError("");
    setOtpError(false);
  };

  const toggleSkill = (skill: string) => {
    setSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const requestOtp = async (isResend = false) => {
    setError("");
    setOtpError(false);
    if (isResend) {
      setResending(true);
    } else {
      setLoading(true);
    }

    try {
      const profile =
        tab === "plumber"
          ? {
              name: name.trim(),
              city: city.trim(),
              skills,
              language,
              role: "plumber" as const,
            }
          : {
              name: name.trim(),
              city: city.trim(),
              role: "customer" as const,
            };

      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: normalizedPhone,
          role: tab,
          profile,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(mapErrorMessage(data.error || "Failed to send OTP. Please try again."));
        return;
      }
      setOtpSent(true);
      startTimer();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
      setResending(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched({ name: true, phone: true, city: true, terms: true });

    const nextErrors: FieldErrors = {
      name: validateSingleField("name"),
      phone: validateSingleField("phone"),
      city: validateSingleField("city"),
      terms: validateSingleField("terms"),
    };
    const filteredErrors = Object.fromEntries(
      Object.entries(nextErrors).filter(([, v]) => Boolean(v))
    ) as FieldErrors;

    setFieldErrors(filteredErrors);

    const errorKeys = Object.keys(filteredErrors) as (keyof FieldErrors)[];
    if (errorKeys.length > 0) {
      setError("");
      requestAnimationFrame(() => {
        if (errorKeys.length > 1) {
          errorSummaryRef.current?.focus();
        } else {
          document.getElementById(fieldIdMap[errorKeys[0]])?.focus();
        }
      });
      return;
    }

    await requestOtp(false);
  };

  const handleResend = async () => {
    if (!canResend || resending || loading) return;
    await requestOtp(true);
  };

  const verifyAndRegister = async (otp: string) => {
    setError("");
    setOtpError(false);
    setLoading(true);
    try {
      const verifyRes = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: normalizedPhone,
          otp,
          role: tab,
        }),
      });
      const verifyData = await verifyRes.json();

      if (!verifyRes.ok || !verifyData.success) {
        setOtpError(true);
        setError(
          mapErrorMessage(
            verifyData.error || "Invalid OTP",
            verifyData.attemptsLeft
          )
        );
        return;
      }

      const result = await signIn("phone-otp", {
        phone: normalizedPhone,
        otp,
        role: tab,
        redirect: false,
      });

      if (result?.error) {
        setOtpError(true);
        setError("Registration failed. Please try again.");
        return;
      }

      markLoginSuccess();
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const activeFieldErrorEntries = Object.entries(fieldErrors).filter(
    ([, msg]) => Boolean(msg)
  ) as [keyof FieldErrors, string][];

  const inputClass = (hasError?: boolean) =>
    cn(
      "w-full h-11 rounded-lg border bg-white dark:bg-slate-950 px-3.5 text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-colors focus:outline-none focus:ring-2 disabled:opacity-60",
      hasError
        ? "border-red-400 focus:border-red-500 focus:ring-red-500/15"
        : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 focus:border-[#2563EB] focus:ring-[#2563EB]/15"
    );

  return (
    <div className="min-h-[calc(100dvh-4rem)] bg-slate-50/70 dark:bg-slate-950 py-10 sm:py-14 px-4">
      <div className="mx-auto w-full max-w-[440px]">
        <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm">
          {/* Minimal Header */}
          <div className="text-center">
            <h1 className="font-heading text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {otpSent ? "Verify OTP" : "Register"}
            </h1>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
              {otpSent
                ? `Enter the OTP sent to +91 ${maskPhone(normalizedPhone)}`
                : "Create your account — verified via OTP"}
            </p>
          </div>

          {!otpSent ? (
            <>
              {/* Clean Segmented Role Control */}
              <div
                role="tablist"
                aria-label="Account type"
                className="mt-6 grid grid-cols-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === "plumber"}
                  onClick={() => handleTabChange("plumber")}
                  className={cn(
                    "py-2 rounded-lg text-sm font-semibold transition-all duration-150 cursor-pointer",
                    tab === "plumber"
                      ? "bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                  )}
                >
                  I&apos;m a Plumber
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === "customer"}
                  onClick={() => handleTabChange("customer")}
                  className={cn(
                    "py-2 rounded-lg text-sm font-semibold transition-all duration-150 cursor-pointer",
                    tab === "customer"
                      ? "bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                  )}
                >
                  I need a Plumber
                </button>
              </div>

              {/* Error Banner (API error or multi-field summary) */}
              {(error || activeFieldErrorEntries.length > 1) && (
                <div
                  ref={errorSummaryRef}
                  role="alert"
                  tabIndex={-1}
                  className="mt-5 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/30 px-3.5 py-3 text-xs text-red-700 dark:text-red-300 focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  {error ? (
                    <p className="font-medium">{error}</p>
                  ) : (
                    <>
                      <p className="font-semibold">Please fix the following:</p>
                      <ul className="mt-1 list-disc pl-4 space-y-0.5">
                        {activeFieldErrorEntries.map(([field, msg]) => (
                          <li key={field}>
                            <a
                              href={`#${fieldIdMap[field]}`}
                              className="underline underline-offset-2"
                            >
                              {msg}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>
              )}

              {/* Minimal Form */}
              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
                {/* Name */}
                <div>
                  <label
                    htmlFor="register-name"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Full name
                  </label>
                  <input
                    id="register-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (touched.name || fieldErrors.name) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          name: validateSingleField("name", {
                            name: e.target.value,
                          }),
                        }));
                      }
                    }}
                    onBlur={() => handleBlur("name")}
                    aria-invalid={Boolean(fieldErrors.name) || undefined}
                    aria-describedby={
                      fieldErrors.name ? "register-name-error" : undefined
                    }
                    placeholder="Enter your full name"
                    disabled={loading}
                    className={inputClass(Boolean(fieldErrors.name))}
                  />
                  {fieldErrors.name && (
                    <p
                      id="register-name-error"
                      className="mt-1 text-xs text-red-600 dark:text-red-400"
                    >
                      {fieldErrors.name}
                    </p>
                  )}
                </div>

                {/* Mobile Number */}
                <div>
                  <label
                    htmlFor="register-phone"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Mobile number
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-500 dark:text-slate-400">
                      +91
                    </span>
                    <input
                      id="register-phone"
                      name="tel"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      value={phone}
                      onChange={(e) => handlePhoneChange(e.target.value)}
                      onBlur={() => handleBlur("phone")}
                      aria-invalid={Boolean(fieldErrors.phone) || undefined}
                      aria-describedby={
                        fieldErrors.phone ? "register-phone-error" : undefined
                      }
                      placeholder="98765 43210"
                      disabled={loading}
                      className={cn(
                        inputClass(Boolean(fieldErrors.phone)),
                        "pl-12 pr-9 tracking-wide"
                      )}
                    />
                    {phoneCheck.valid && !fieldErrors.phone && (
                      <CheckCircle2
                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-600 dark:text-emerald-400"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  {fieldErrors.phone && (
                    <p
                      id="register-phone-error"
                      className="mt-1 text-xs text-red-600 dark:text-red-400"
                    >
                      {fieldErrors.phone}
                    </p>
                  )}
                </div>

                {/* City */}
                <div>
                  <label
                    htmlFor="register-city"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    City
                  </label>
                  <input
                    id="register-city"
                    name="city"
                    type="text"
                    autoComplete="address-level2"
                    value={city}
                    onChange={(e) => {
                      setCity(e.target.value);
                      if (touched.city || fieldErrors.city) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          city: validateSingleField("city", {
                            city: e.target.value,
                          }),
                        }));
                      }
                    }}
                    onBlur={() => handleBlur("city")}
                    aria-invalid={Boolean(fieldErrors.city) || undefined}
                    aria-describedby={
                      fieldErrors.city ? "register-city-error" : undefined
                    }
                    placeholder="e.g. Delhi, Mumbai"
                    disabled={loading}
                    className={inputClass(Boolean(fieldErrors.city))}
                  />
                  {fieldErrors.city && (
                    <p
                      id="register-city-error"
                      className="mt-1 text-xs text-red-600 dark:text-red-400"
                    >
                      {fieldErrors.city}
                    </p>
                  )}
                </div>

                {/* Plumber-only fields */}
                {tab === "plumber" && (
                  <>
                    {/* Minimal Skill Pills */}
                    <div className="pt-1">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                          Skills{" "}
                          <span className="text-slate-400 font-normal">
                            (Optional)
                          </span>
                        </span>
                        {skills.length > 0 && (
                          <span className="text-xs text-[#2563EB] font-medium">
                            {skills.length} selected
                          </span>
                        )}
                      </div>
                      <div
                        role="group"
                        aria-label="Skills"
                        className="flex flex-wrap gap-1.5"
                      >
                        {SKILL_OPTIONS.map((skill) => {
                          const selected = skills.includes(skill);
                          return (
                            <button
                              key={skill}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => toggleSkill(skill)}
                              className={cn(
                                "inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                                selected
                                  ? "border-[#2563EB] bg-blue-50 text-[#1E40AF] dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-500"
                                  : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700"
                              )}
                            >
                              {selected && (
                                <Check
                                  className="h-3 w-3 shrink-0"
                                  aria-hidden="true"
                                />
                              )}
                              <span>{skill}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Minimal Language Selector */}
                    <div>
                      <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
                        Preferred language
                      </span>
                      <div
                        role="radiogroup"
                        aria-label="Preferred language"
                        className="grid grid-cols-3 gap-1.5"
                      >
                        {LANGUAGES.map((l) => {
                          const active = language === l.code;
                          return (
                            <button
                              key={l.code}
                              type="button"
                              role="radio"
                              aria-checked={active}
                              onClick={() => setLanguage(l.code)}
                              className={cn(
                                "rounded-lg border py-2 text-center text-xs font-medium transition-colors cursor-pointer",
                                active
                                  ? "border-[#2563EB] bg-blue-50 text-[#1E40AF] dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-500"
                                  : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700"
                              )}
                            >
                              {l.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </>
                )}

                {/* Minimal Terms Checkbox */}
                <div className="pt-1">
                  <label
                    htmlFor="register-terms"
                    className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400 cursor-pointer"
                  >
                    <input
                      id="register-terms"
                      type="checkbox"
                      checked={acceptedTerms}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setAcceptedTerms(checked);
                        setFieldErrors((prev) => ({
                          ...prev,
                          terms: validateSingleField("terms", {
                            acceptedTerms: checked,
                          }),
                        }));
                      }}
                      aria-invalid={Boolean(fieldErrors.terms) || undefined}
                      aria-describedby={
                        fieldErrors.terms ? "register-terms-error" : undefined
                      }
                      className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-[#2563EB] cursor-pointer"
                    />
                    <span>
                      I agree to the{" "}
                      <strong className="font-medium text-slate-900 dark:text-slate-100">
                        Terms &amp; Conditions
                      </strong>{" "}
                      and{" "}
                      <strong className="font-medium text-slate-900 dark:text-slate-100">
                        Privacy Policy
                      </strong>
                      .
                    </span>
                  </label>
                  {fieldErrors.terms && (
                    <p
                      id="register-terms-error"
                      className="mt-1 text-xs text-red-600 dark:text-red-400"
                    >
                      {fieldErrors.terms}
                    </p>
                  )}
                </div>

                {/* Primary CTA */}
                <button
                  type="submit"
                  disabled={loading}
                  className="mt-2 w-full h-11 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] active:bg-[#1E40AF] disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {loading && (
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                  )}
                  <span>{loading ? "Sending OTP…" : "Send OTP"}</span>
                </button>
              </form>
            </>
          ) : (
            /* Minimal Step 2: OTP Verification */
            <div className="mt-7 space-y-5">
              <OtpInput
                key={`${normalizedPhone}-${otpError}`}
                length={OTP_INPUT_LENGTH}
                onComplete={verifyAndRegister}
                isLoading={loading}
                hasError={otpError}
                errorMessage={otpError ? error : undefined}
              />

              {error && !otpError && (
                <p
                  role="alert"
                  className="text-center text-sm text-red-600 dark:text-red-400"
                >
                  {error}
                </p>
              )}

              {loading && (
                <p className="flex items-center justify-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                  <span>Verifying…</span>
                </p>
              )}

              <div className="flex flex-col items-center gap-2.5 pt-1 text-sm">
                {canResend ? (
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={resending || loading}
                    className="font-semibold text-[#2563EB] hover:underline disabled:opacity-50 cursor-pointer"
                  >
                    {resending ? "Sending OTP…" : "Resend OTP"}
                  </button>
                ) : (
                  <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                    Resend in {formatted}
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false);
                    setError("");
                    setOtpError(false);
                  }}
                  disabled={loading}
                  className="text-xs text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors cursor-pointer"
                >
                  Change details or number
                </button>
              </div>
            </div>
          )}

          {/* Minimal Footer */}
          <p className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 text-center text-sm text-slate-500 dark:text-slate-400">
            Already have an account?{" "}
            <Link
              href="/auth/login"
              className="font-semibold text-[#2563EB] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
