"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { MapPin, Search, Shield, Star, Info, Loader2 } from "lucide-react";
import { useRequireAuthAction } from "@/lib/requireAuthAction";

interface Plumber {
  id: string;
  name: string;
  city: string;
  state: string;
  verified: boolean;
  rating: number;
  jobsDone: number;
  skills: string[];
  available: string;
}

interface PlumbersApiResponse {
  plumbers: Plumber[];
  isDefault: boolean;
  searchedCity: string | null;
  defaultCity: string | null;
  total: number;
  error?: string;
}

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function AvailabilityDot({ status }: { status: string }) {
  const colors: Record<string, string> = {
    available: "bg-green-500",
    busy: "bg-amber-500",
    offline: "bg-gray-400",
  };
  return (
    <span
      className={`inline-block w-2 h-2 rounded-full ${colors[status] ?? "bg-gray-400"}`}
      title={status}
    />
  );
}

function PlumberCard({
  plumber,
  onContact,
}: {
  plumber: Plumber;
  onContact: () => void;
}) {
  return (
    <article className="rounded-2xl border border-gray-100 dark:border-gray-800 p-5 hover:border-blue-200 dark:hover:border-blue-800 transition-colors bg-white dark:bg-gray-900 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-700 dark:text-blue-300 font-bold text-sm shrink-0">
            {initials(plumber.name)}
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold text-gray-900 dark:text-white leading-tight truncate">
              {plumber.name}
            </h3>
            <p className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate">
              <MapPin className="w-3 h-3 shrink-0" />
              <span className="truncate">
                {plumber.city}
                {plumber.state ? `, ${plumber.state}` : ""}
              </span>
            </p>
          </div>
        </div>
        {plumber.verified && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-green-700 bg-green-50 dark:bg-green-900/30 dark:text-green-400 px-2 py-0.5 rounded-full shrink-0">
            <Shield className="w-3 h-3" />
            Verified
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        <span className="flex items-center gap-1 text-amber-600">
          <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
          {plumber.rating > 0 ? plumber.rating.toFixed(1) : "New"}
        </span>
        {plumber.jobsDone > 0 && (
          <span className="text-gray-400 dark:text-gray-500">·</span>
        )}
        {plumber.jobsDone > 0 && (
          <span className="text-gray-600 dark:text-gray-400">
            {plumber.jobsDone} jobs
          </span>
        )}
        <span className="text-gray-400 dark:text-gray-500">·</span>
        <span className="flex items-center gap-1 text-gray-600 dark:text-gray-400 capitalize">
          <AvailabilityDot status={plumber.available} />
          {plumber.available}
        </span>
      </div>

      {plumber.skills.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {plumber.skills.slice(0, 4).map((skill) => (
            <span
              key={skill}
              className="text-[11px] px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-100 dark:border-blue-900"
            >
              {skill}
            </span>
          ))}
          {plumber.skills.length > 4 && (
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-500">
              +{plumber.skills.length - 4} more
            </span>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={onContact}
        className="mt-auto w-full py-2.5 rounded-lg border border-[#2563EB] text-[#2563EB] font-medium hover:bg-blue-50 dark:hover:bg-gray-800 transition-colors text-sm"
      >
        Contact
      </button>
    </article>
  );
}

function SkeletonCard() {
  return (
    <div className="rounded-2xl border border-gray-100 dark:border-gray-800 p-5 animate-pulse">
      <div className="flex gap-3 mb-3">
        <div className="w-11 h-11 rounded-full bg-gray-200 dark:bg-gray-700" />
        <div className="flex-1 space-y-2">
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
          <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
        </div>
      </div>
      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-3" />
      <div className="flex gap-1 mb-4">
        <div className="h-5 w-16 bg-gray-200 dark:bg-gray-700 rounded-full" />
        <div className="h-5 w-20 bg-gray-200 dark:bg-gray-700 rounded-full" />
      </div>
      <div className="h-9 bg-gray-200 dark:bg-gray-700 rounded-lg" />
    </div>
  );
}

export default function FindPlumberPage() {
  const requireAuthAction = useRequireAuthAction();

  const [searchInput, setSearchInput] = useState("");
  const [activeCity, setActiveCity] = useState("");
  const [data, setData] = useState<PlumbersApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPlumbers = useCallback(async (city: string) => {
    setLoading(true);
    setError(null);
    try {
      const url = city
        ? `/api/plumbers?city=${encodeURIComponent(city)}`
        : "/api/plumbers";
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to load plumbers");
      const json = (await res.json()) as PlumbersApiResponse;
      setData(json);
    } catch {
      setError("Unable to load plumbers. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Load default (Delhi) plumbers on mount
  useEffect(() => {
    void fetchPlumbers("");
  }, [fetchPlumbers]);

  function handleSearch() {
    const city = searchInput.trim();
    setActiveCity(city);
    void fetchPlumbers(city);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") handleSearch();
  }

  return (
    <div className="pb-16">
      {/* Hero / Search */}
      <section className="bg-gradient-to-br from-blue-50 to-white dark:from-gray-900 dark:to-gray-950 py-12 sm:py-16">
        <div className="container-pg">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-3">
            Find a Verified Plumber
          </h1>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mb-8">
            Search certified plumbers near you. All profiles are verified on
            Plumber Guru.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 max-w-xl">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="search"
                placeholder="Enter city name (e.g. Delhi, Mumbai)…"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={handleKeyDown}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
            <button
              type="button"
              onClick={handleSearch}
              disabled={loading}
              className="px-6 py-3 rounded-xl bg-[#2563EB] text-white font-semibold hover:bg-[#1D4ED8] transition-colors disabled:opacity-60 flex items-center gap-2 justify-center"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Search
            </button>
          </div>
        </div>
      </section>

      {/* Results */}
      <section className="container-pg py-10">
        {/* Fallback / info banner */}
        {!loading && data?.isDefault && activeCity && (
          <div className="mb-6 flex items-start gap-2 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 px-4 py-3 text-sm text-blue-800 dark:text-blue-300">
            <Info className="w-4 h-4 mt-0.5 shrink-0" />
            <span>
              No plumbers found in{" "}
              <strong>&ldquo;{activeCity}&rdquo;</strong>. Showing verified
              plumbers from <strong>Delhi</strong> instead.
            </span>
          </div>
        )}

        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
          {loading
            ? "Loading plumbers…"
            : data?.isDefault && !activeCity
            ? "Plumbers in Delhi"
            : data?.isDefault && activeCity
            ? "Plumbers in Delhi (default)"
            : `Plumbers in ${activeCity}`}
          {!loading && data && (
            <span className="ml-2 text-base font-normal text-gray-400">
              ({data.total})
            </span>
          )}
        </h2>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : error ? (
          <div className="py-12 text-center">
            <p className="text-gray-500 dark:text-gray-400 mb-4">{error}</p>
            <button
              type="button"
              onClick={() => void fetchPlumbers(activeCity)}
              className="px-4 py-2 rounded-lg bg-[#2563EB] text-white font-medium hover:bg-[#1D4ED8] transition-colors"
            >
              Retry
            </button>
          </div>
        ) : data?.plumbers.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-gray-500 dark:text-gray-400">
              No plumbers found. Try a different city.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data?.plumbers.map((plumber) => (
              <PlumberCard
                key={plumber.id}
                plumber={plumber}
                onContact={() => {
                  requireAuthAction(() => {
                    // Lead creation after auth integration
                  });
                }}
              />
            ))}
          </div>
        )}

        <p className="mt-8 text-center text-sm text-gray-500">
          Are you a plumber?{" "}
          <Link
            href="/auth/register"
            className="text-[#2563EB] font-medium hover:underline"
          >
            Register on Plumber Guru
          </Link>
        </p>
      </section>
    </div>
  );
}
