"use client";

import React from "react";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Columns3,
  Hammer,
  RefreshCw,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { useTranslation } from "@/lib/i18n";
import { useStudioStore } from "@/store/useStudioStore";
import type { EnvironmentArchitecture } from "@/types/studio";

export function ArchitectureVariationsPanel() {
  const { t, lang } = useTranslation();
  const isEn = lang === "en";

  const {
    architectureVariations,
    architectureVariationsMode,
    originalArchitectureSnapshot,
    appliedVariationId,
    isProcessing,
    generateArchitectureVariationsWithAI,
    generateArchitectureVariationsManual,
    applyArchitectureVariation,
    restoreOriginalArchitecture,
  } = useStudioStore();

  const [expandedId, setExpandedId] = React.useState<string | null>(null);
  const [compareMode, setCompareMode] = React.useState(false);

  const paramRows: Array<{ key: keyof EnvironmentArchitecture; label: string }> = [
    { key: "foreground", label: t.creator.foreground },
    { key: "midground", label: t.creator.midground },
    { key: "background", label: t.creator.background },
    { key: "depth", label: t.creator.envDepth },
    { key: "spatialRelationships", label: t.creator.spatialRel },
    { key: "vegetationPlacement", label: t.creator.vegPlace },
    { key: "terrainCharacteristics", label: t.creator.terrainChar },
    { key: "waterBodies", label: t.creator.waterBodies },
    { key: "atmosphericLayers", label: t.creator.atmLayers },
    { key: "composition", label: t.creator.envComp },
  ];

  const hasVariations = architectureVariations.length > 0;

  return (
    <div className="mt-5 rounded-xl border border-cyan-500/30 bg-[#0b0f17] p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-cyan-300 uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            {isEn
              ? "AI Environmental Architecture Variations — Creative Mode"
              : "AI Variasi Arsitektur Lingkungan — Creative Mode"}
          </h4>
          <p className="mt-0.5 text-[11px] text-zinc-400">
            {isEn
              ? "Generates 5 distinct creative compositions (5 × 10 parameters) from your Scene Description while preserving category & weather."
              : "Menghasilkan 5 alternatif komposisi kreatif (5 × 10 parameter) dari Deskripsi Adegan tanpa mengubah kategori & cuaca."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isProcessing}
            onClick={generateArchitectureVariationsWithAI}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-semibold text-zinc-950 transition hover:bg-cyan-400 disabled:opacity-50"
          >
            {hasVariations ? (
              <RefreshCw className="h-3.5 w-3.5" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            {hasVariations
              ? isEn
                ? "Regenerate 5 Variations"
                : "Buat Ulang 5 Variasi"
              : isEn
                ? "Generate 5 Variations"
                : "Generate 5 Variasi"}
          </button>

          <button
            type="button"
            disabled={isProcessing}
            onClick={generateArchitectureVariationsManual}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-100 hover:bg-zinc-700 disabled:opacity-50"
          >
            <Hammer className="h-3.5 w-3.5 text-amber-300" />
            {isEn ? "5 Local Variations" : "5 Variasi Lokal"}
          </button>

          {hasVariations && (
            <button
              type="button"
              onClick={() => setCompareMode((v) => !v)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                compareMode
                  ? "border-amber-500/60 bg-amber-500/20 text-amber-200"
                  : "border-zinc-700 bg-zinc-900 text-zinc-200 hover:bg-zinc-800"
              }`}
            >
              <Columns3 className="h-3.5 w-3.5" />
              {isEn ? "Compare Variations" : "Bandingkan Variasi"}
            </button>
          )}

          {originalArchitectureSnapshot && (
            <button
              type="button"
              onClick={restoreOriginalArchitecture}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/15 px-3 py-1.5 text-xs font-medium text-rose-200 hover:bg-rose-500/25"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {isEn ? "Restore Original" : "Kembali ke Original"}
            </button>
          )}
        </div>
      </div>

      {hasVariations && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-[11px] text-zinc-500">
            <span>
              {isEn ? "Mode:" : "Mode:"}{" "}
              <strong className="text-zinc-300">
                {architectureVariationsMode === "ai"
                  ? "AI Creative Mode"
                  : isEn
                    ? "Local Deterministic Creative Mode"
                    : "Mode Kreatif Deterministik Lokal"}
              </strong>
            </span>
            <span>{architectureVariations.length} × 10 = 50 parameter</span>
          </div>

          {compareMode ? (
            <div className="overflow-x-auto rounded-xl border border-zinc-800 bg-[#080b10]">
              <table className="w-full min-w-[780px] border-collapse text-left text-[11px]">
                <thead>
                  <tr className="border-b border-zinc-800 bg-[#0f141e]">
                    <th className="p-2.5 font-semibold text-zinc-300">
                      {isEn ? "Parameter" : "Parameter"}
                    </th>
                    {architectureVariations.map((v) => (
                      <th key={v.id} className="p-2.5 font-semibold text-cyan-300">
                        {v.index}. {v.approach}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {paramRows.map((row) => (
                    <tr key={row.key} className="border-b border-zinc-800/70 align-top">
                      <td className="p-2.5 font-medium text-zinc-300">{row.label}</td>
                      {architectureVariations.map((v) => (
                        <td key={v.id} className="p-2.5 text-zinc-400">
                          {v.architecture[row.key]}
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr>
                    <td className="p-2.5 font-medium text-zinc-300">
                      {isEn ? "Action" : "Aksi"}
                    </td>
                    {architectureVariations.map((v) => {
                      const applied = appliedVariationId === v.id;
                      return (
                        <td key={v.id} className="p-2.5">
                          <button
                            type="button"
                            onClick={() => applyArchitectureVariation(v.id)}
                            className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold ${
                              applied
                                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                                : "bg-amber-500 text-zinc-950 hover:bg-amber-400"
                            }`}
                          >
                            {applied && <Check className="h-3 w-3" />}
                            {applied
                              ? isEn
                                ? "Applied"
                                : "Diterapkan"
                              : isEn
                                ? "Apply"
                                : "Terapkan Variasi Ini"}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                </tbody>
              </table>
            </div>
          ) : (
            <div className="space-y-2.5">
              {architectureVariations.map((v) => {
                const isExpanded = expandedId === v.id;
                const isApplied = appliedVariationId === v.id;
                return (
                  <div
                    key={v.id}
                    className={`rounded-xl border p-3.5 transition ${
                      isApplied
                        ? "border-emerald-500/50 bg-emerald-500/5"
                        : "border-zinc-800 bg-[#0d1118]"
                    }`}
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded bg-cyan-500/15 px-2 py-0.5 text-[10px] font-semibold text-cyan-300 uppercase">
                            {v.index}. {v.approach}
                          </span>
                          {isApplied && (
                            <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300 uppercase">
                              {isEn ? "Applied" : "Diterapkan"}
                            </span>
                          )}
                        </div>
                        <h5 className="mt-1.5 text-xs font-semibold text-zinc-100">
                          {v.title}
                        </h5>
                        <p className="mt-0.5 text-[11px] text-zinc-400">{v.summary}</p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setExpandedId(isExpanded ? null : v.id)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-800/80 px-2.5 py-1.5 text-[11px] font-medium text-zinc-200 hover:bg-zinc-700"
                        >
                          {isExpanded ? (
                            <ChevronUp className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" />
                          )}
                          {isEn ? "View Details" : "Lihat Detail"}
                        </button>

                        <button
                          type="button"
                          onClick={() => applyArchitectureVariation(v.id)}
                          className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-3 py-1.5 text-[11px] font-semibold transition ${
                            isApplied
                              ? "border border-emerald-500/40 bg-emerald-500/20 text-emerald-300"
                              : "bg-amber-500 text-zinc-950 hover:bg-amber-400"
                          }`}
                        >
                          {isApplied && <Check className="h-3.5 w-3.5" />}
                          {isEn ? "Apply Variation" : "Terapkan Variasi Ini"}
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="mt-3 grid gap-2 border-t border-zinc-800/80 pt-3 text-[11px] sm:grid-cols-2">
                        {paramRows.map((row) => (
                          <div
                            key={row.key}
                            className="rounded-lg border border-zinc-800/70 bg-[#080b10] p-2.5"
                          >
                            <span className="font-semibold text-zinc-300">{row.label}:</span>
                            <p className="mt-0.5 text-zinc-400">{v.architecture[row.key]}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
