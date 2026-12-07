"use client";

import React from "react";
import { AlertCircle, CheckCircle2, Hammer, Infinity as InfinityIcon, Sparkles } from "lucide-react";
import { LOOP_MODES } from "@/data/knowledge-base";
import {
  LOOP_CYCLE_TYPE_DESCRIPTIONS,
  LOOP_MODE_DESCRIPTIONS,
} from "@/data/dropdown-descriptions";
import { useTranslation } from "@/lib/i18n";
import { useStudioStore } from "@/store/useStudioStore";
import {
  CopyButton,
  FieldLabel,
  StudioCard,
  inputClass,
} from "@/components/ui/StudioPrimitives";
import { TooltipDropdown } from "@/components/ui/TooltipDropdown";
import type { LoopEngineerConfig } from "@/types/studio";

export function LoopEngineerView() {
  const { t, lang } = useTranslation();
  const {
    config,
    setConfig,
    loopReport,
    isProcessing,
    engineerLoopWithAI,
    engineerLoopManual,
  } = useStudioStore();

  return (
    <div className="grid gap-6 xl:grid-cols-12">
      <div className="space-y-5 xl:col-span-5">
        <StudioCard
          title={t.loop.title}
          subtitle={t.loop.sub}
          rightSlot={<InfinityIcon className="h-4 w-4 text-cyan-400" />}
        >
          <div className="space-y-4">
            <div>
              <FieldLabel label={t.loop.mode} />
              <TooltipDropdown
                ariaLabel={t.loop.mode}
                value={config.loop.mode}
                options={LOOP_MODES.map((m) => ({
                  value: m,
                  label: m,
                  description: LOOP_MODE_DESCRIPTIONS[m][lang],
                }))}
                onChange={(m) =>
                  setConfig((prev) => ({
                    ...prev,
                    loop: { ...prev.loop, mode: m },
                  }))
                }
              />
            </div>

            {config.loop.mode === "Custom Loop Strategy" && (
              <div>
                <FieldLabel label="Strategi Loop Kustom" />
                <input
                  type="text"
                  value={config.loop.customStrategy}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      loop: { ...prev.loop, customStrategy: e.target.value },
                    }))
                  }
                  placeholder="Contoh: 2-second optical flow crossfade on locked tripod"
                  className={inputClass}
                />
              </div>
            )}

            <div>
              <FieldLabel label={t.loop.cycleType} />
              <TooltipDropdown
                ariaLabel={t.loop.cycleType}
                value={config.loop.targetCycleType}
                options={(
                  [
                    "Continuous Stochastic (Rain/Water)",
                    "Periodic Sway (Foliage)",
                    "Orbital / Return Path",
                    "Post-Production Blend",
                  ] as const
                ).map((ct) => ({
                  value: ct,
                  label: ct,
                  description: LOOP_CYCLE_TYPE_DESCRIPTIONS[ct][lang],
                }))}
                onChange={(ct: LoopEngineerConfig["targetCycleType"]) =>
                  setConfig((prev) => ({
                    ...prev,
                    loop: {
                      ...prev.loop,
                      targetCycleType: ct,
                    },
                  }))
                }
              />
            </div>

            <div>
              <FieldLabel
                label="Jendela Crossfade Pascaproduksi (detik)"
                hint="Digunakan jika model tidak mendukung loop native"
              />
              <input
                type="text"
                value={config.loop.crossfadeWindowSeconds}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    loop: { ...prev.loop, crossfadeWindowSeconds: e.target.value },
                  }))
                }
                className={inputClass}
              />
            </div>

            <div className="rounded-xl border border-zinc-800 bg-[#0b0e14] p-3 text-xs text-zinc-400">
              Kamera saat ini: <strong className="text-zinc-200">{config.camera.movement}</strong>{" "}
              · Durasi: <strong className="text-zinc-200">{config.video.duration}</strong>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                disabled={isProcessing}
                onClick={engineerLoopWithAI}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-semibold text-zinc-950 hover:bg-amber-400 disabled:opacity-50"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {t.loop.btnAI}
              </button>
              <button
                type="button"
                disabled={isProcessing}
                onClick={engineerLoopManual}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-3.5 py-2 text-xs font-medium text-zinc-100 hover:bg-zinc-700"
              >
                <Hammer className="h-3.5 w-3.5 text-cyan-400" />
                {t.loop.btnManual}
              </button>
            </div>
          </div>
        </StudioCard>
      </div>

      <div className="space-y-5 xl:col-span-7">
        <StudioCard
          title={t.loop.reportTitle}
          subtitle={
            loopReport
              ? `Feasibility: ${loopReport.loopFeasibility}`
              : t.loop.reportEmpty
          }
        >
          {!loopReport ? (
            <div className="rounded-xl border border-dashed border-zinc-800 p-8 text-center text-xs text-zinc-500">
              Analisis A. First Frame, B. Last Frame, C. Motion Continuity, dan D. Loop Boundary
              Engineering akan muncul di sini.
            </div>
          ) : (
            <div className="space-y-4 text-xs">
              <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-cyan-200 uppercase">
                    Loop Prompt Addendum (English)
                  </span>
                  <CopyButton text={loopReport.loopPromptAddendum} label="Salin Addendum" />
                </div>
                <p className="mt-1.5 font-mono text-zinc-100">{loopReport.loopPromptAddendum}</p>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-zinc-800 bg-[#0d1017] p-4">
                  <h4 className="font-semibold text-zinc-200 uppercase">
                    A. First Frame Analysis
                  </h4>
                  <ul className="mt-2 space-y-1 text-zinc-400">
                    <li>• Posisi Kamera: {loopReport.firstFrameAnalysis.cameraPosition}</li>
                    <li>• Orientasi: {loopReport.firstFrameAnalysis.cameraOrientation}</li>
                    <li>• Komposisi: {loopReport.firstFrameAnalysis.composition}</li>
                    <li>• Pencahayaan: {loopReport.firstFrameAnalysis.lighting}</li>
                    <li>• Atmosfer: {loopReport.firstFrameAnalysis.atmosphericConditions}</li>
                  </ul>
                </div>

                <div className="rounded-xl border border-zinc-800 bg-[#0d1017] p-4">
                  <h4 className="font-semibold text-zinc-200 uppercase">
                    B. Last Frame Analysis
                  </h4>
                  <div className="mt-2 flex items-center gap-1.5">
                    {loopReport.lastFrameAnalysis.canConnectNaturally ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <AlertCircle className="h-4 w-4 text-amber-400" />
                    )}
                    <span className="font-medium text-zinc-200">
                      {loopReport.lastFrameAnalysis.canConnectNaturally
                        ? "Berpotensi menyambung alami (perlu verifikasi frame)"
                        : "Tidak dapat menyambung langsung tanpa post-production"}
                    </span>
                  </div>
                  <p className="mt-2 text-zinc-400">{loopReport.lastFrameAnalysis.assessment}</p>
                  <p className="mt-1.5 text-amber-300/90">
                    Risiko Sisa: {loopReport.lastFrameAnalysis.residualRisk}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-zinc-800 bg-[#0d1017] p-4">
                <h4 className="font-semibold text-zinc-200 uppercase">C. Motion Continuity</h4>
                <div className="mt-2 grid gap-2 sm:grid-cols-2 text-zinc-400">
                  <p>• Hujan: {loopReport.motionContinuity.rainfallConsistency}</p>
                  <p>• Aliran Air: {loopReport.motionContinuity.waterFlowContinuity}</p>
                  <p>• Vegetasi: {loopReport.motionContinuity.leafAndVegetationCycles}</p>
                  <p>• Awan &amp; Kabut: {loopReport.motionContinuity.cloudAndMistMovement}</p>
                  <p className="sm:col-span-2">
                    • Kamera: {loopReport.motionContinuity.cameraMovementContinuity}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-zinc-800 bg-[#0d1017] p-4">
                <h4 className="font-semibold text-zinc-200 uppercase">
                  D. Loop Boundary Engineering
                </h4>
                <ul className="mt-2 space-y-1 text-zinc-400">
                  {loopReport.loopBoundaryEngineering.boundaryInstructions.map((inst) => (
                    <li key={inst}>• {inst}</li>
                  ))}
                </ul>
                <p className="mt-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-2.5 text-amber-200">
                  <strong>Rekomendasi Jujur:</strong>{" "}
                  {loopReport.loopBoundaryEngineering.honestRecommendation}
                </p>
              </div>
            </div>
          )}
        </StudioCard>
      </div>
    </div>
  );
}
