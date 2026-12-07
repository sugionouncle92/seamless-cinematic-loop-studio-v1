"use client";

import React from "react";
import { Check, Copy } from "lucide-react";
import { useStudioStore } from "@/store/useStudioStore";

export function StudioCard({
  title,
  subtitle,
  rightSlot,
  children,
  className = "",
}: {
  title?: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-xl border border-zinc-800/90 bg-[#12161e]/95 shadow-[0_10px_30px_rgba(0,0,0,0.35)] ${className}`}
    >
      {(title || rightSlot) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800/80 px-5 py-3.5">
          <div>
            {title && (
              <h3 className="text-sm font-semibold tracking-wide text-zinc-100 uppercase">
                {title}
              </h3>
            )}
            {subtitle && <p className="mt-0.5 text-xs text-zinc-400">{subtitle}</p>}
          </div>
          {rightSlot && <div>{rightSlot}</div>}
        </div>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function FieldLabel({
  label,
  hint,
}: {
  label: string;
  hint?: string;
}) {
  return (
    <div className="mb-1.5 flex items-baseline justify-between gap-2">
      <label className="text-xs font-medium tracking-wide text-zinc-300">{label}</label>
      {hint && <span className="text-[11px] text-zinc-500">{hint}</span>}
    </div>
  );
}

export function CopyButton({
  text,
  label,
  variant = "secondary",
  toastText,
}: {
  text: string;
  label: string;
  variant?: "primary" | "secondary";
  toastText?: string;
}) {
  const [copied, setCopied] = React.useState(false);
  const showToast = useStudioStore((s) => s.showToast);

  const handleCopy = async () => {
    if (!text.trim()) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      showToast(toastText || `${label} disalin ke clipboard.`);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast("Gagal menyalin ke clipboard.");
    }
  };

  const base =
    "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer disabled:opacity-40";
  const style =
    variant === "primary"
      ? "bg-amber-500/20 text-amber-200 border border-amber-500/40 hover:bg-amber-500/30"
      : "bg-zinc-800/80 text-zinc-200 border border-zinc-700 hover:bg-zinc-700/80";

  return (
    <button
      type="button"
      onClick={handleCopy}
      disabled={!text.trim()}
      className={`${base} ${style}`}
    >
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
      <span>{copied ? "Tersalin" : label}</span>
    </button>
  );
}

export const inputClass =
  "w-full rounded-lg border border-zinc-800 bg-[#0b0e14] px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-amber-500/60 focus:outline-none focus:ring-1 focus:ring-amber-500/30";

export const selectClass =
  "w-full rounded-lg border border-zinc-800 bg-[#0b0e14] px-3 py-2 text-sm text-zinc-100 focus:border-amber-500/60 focus:outline-none focus:ring-1 focus:ring-amber-500/30";
