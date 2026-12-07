"use client";

import React from "react";
import { AlertTriangle, CheckCircle2, Info, ShieldCheck, Wrench } from "lucide-react";
import { useTranslation } from "@/lib/i18n";
import type { OptimizationCheckStatus, SceneOptimizationReport } from "@/types/studio";

function StatusBadge({ status }: { status: OptimizationCheckStatus }) {
  const styles: Record<OptimizationCheckStatus, string> = {
    VALID: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
    CORRECTED: "border-cyan-500/40 bg-cyan-500/15 text-cyan-300",
    WARNING: "border-amber-500/40 bg-amber-500/15 text-amber-300",
    "NOT APPLICABLE": "border-zinc-700 bg-zinc-800/80 text-zinc-400",
  };
  return (
    <span
      className={`rounded border px-2 py-0.5 text-[10px] font-semibold uppercase ${styles[status]}`}
    >
      {status}
    </span>
  );
}

export function SceneOptimizationReportCard({
  report,
}: {
  report: SceneOptimizationReport;
}) {
  const { lang } = useTranslation();
  const isEn = lang === "en";

  return (
    <div className="rounded-xl border border-cyan-500/35 bg-[#0b0f17] p-4 space-y-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800/80 pb-2.5">
        <div>
          <h4 className="flex items-center gap-1.5 font-semibold tracking-wide text-cyan-300 uppercase">
            <ShieldCheck className="h-4 w-4" />
            AI SCENE OPTIMIZATION REPORT
          </h4>
          <p className="mt-0.5 text-[11px] text-zinc-400">
            {report.engineMode === "ai"
              ? isEn
                ? "AI Scene Consistency & Photorealism Engine"
                : "Mesin Konsistensi Adegan & Fotorealisme AI"
              : isEn
                ? "Deterministic Consistency & Photorealism Validator"
                : "Validator Konsistensi & Fotorealisme Deterministik"}{" "}
            ·{" "}
            <span className="text-emerald-300">
              {isEn ? "Preserve Original Concept: ON" : "Konsep Asli Dipertahankan: AKTIF"}
            </span>
          </p>
        </div>
        {!report.analysisFailed && <StatusBadge status={report.overallStatus} />}
      </div>

      {report.analysisFailed && (
        <div className="flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-rose-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <span>
            {report.failureReason ||
              (isEn
                ? "Optimization analysis failed; fallback generator used."
                : "Analisis optimasi gagal; menggunakan generator fallback tanpa memalsukan status VALID.")}
          </span>
        </div>
      )}

      <div className="grid gap-2.5 md:grid-cols-2">
        {report.checks.map((chk) => (
          <div
            key={chk.category}
            className="rounded-lg border border-zinc-800/90 bg-[#080b10] p-3 space-y-1.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 font-semibold text-zinc-200">
                {chk.status === "VALID" ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                ) : chk.status === "CORRECTED" ? (
                  <Wrench className="h-3.5 w-3.5 text-cyan-400" />
                ) : chk.status === "WARNING" ? (
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
                ) : (
                  <Info className="h-3.5 w-3.5 text-zinc-500" />
                )}
                {chk.category}
              </span>
              <StatusBadge status={chk.status} />
            </div>

            {chk.conflictsFound.length > 0 && (
              <div className="text-[11px] text-amber-200/90">
                <strong>{isEn ? "Conflicts:" : "Konflik:"}</strong>{" "}
                {chk.conflictsFound.join(" · ")}
              </div>
            )}

            <p className="text-[11px] text-zinc-400">
              <strong className="text-zinc-300">
                {isEn ? "Correction:" : "Perbaikan:"}
              </strong>{" "}
              {chk.correctedPart}
            </p>
            <p className="text-[11px] text-zinc-400">
              <strong className="text-zinc-300">
                {isEn ? "Reason:" : "Alasan:"}
              </strong>{" "}
              {chk.correctionReason}
            </p>
            <p className="text-[11px] text-emerald-300/90">
              <strong>{isEn ? "Revalidation:" : "Validasi Ulang:"}</strong>{" "}
              {chk.revalidationResult}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
