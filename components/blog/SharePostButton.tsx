"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";

type SharePostButtonProps = {
  title: string;
  url: string;
};

export function SharePostButton({ title, url }: SharePostButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2200);
      }
    } catch {
      // User dismissed native share dialog or clipboard blocked
    }
  }

  return (
    <button
      type="button"
      onClick={handleShare}
      className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-[#2563EB] hover:text-[#1E40AF] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-blue-500 cursor-pointer"
      aria-label="Share this article"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
          <span>Link Copied</span>
        </>
      ) : (
        <>
          <Share2 className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
          <span>Share Guide</span>
        </>
      )}
    </button>
  );
}
