"use client";

import React from "react";
import { Hammer, Sparkles, Wand2 } from "lucide-react";
import { useTranslation } from "@/lib/i18n";
import { useStudioStore } from "@/store/useStudioStore";
import { CopyButton, FieldLabel, StudioCard, inputClass } from "@/components/ui/StudioPrimitives";

export function OptimizerView() {
  const { t } = useTranslation();
  const {
    optimizationReport,
    isProcessing,
    optimizePromptWithAI,
    optimizePromptManual,
  } = useStudioStore();
  const [rawPrompt, setRawPrompt] = React.useState("");

  return (
    <div className="grid gap-6 xl:grid-cols-12">
      <div className="space-y-5 xl:col-span-5">
        <StudioCard
          title={t.optimizer.title}
          subtitle={t.optimizer.sub}
          rightSlot={<Wand2 className="h-4 w-4 text-amber-400" />}
        >
          <div className="space-y-4">
            <div>
              <FieldLabel label={t.optimizer.inputLabel} />
              <textarea
                rows={7}
                value={rawPrompt}
                onChange={(e) => setRawPrompt(e.target.value)}
                placeholder="Contoh: Cinematic waterfall in tropical forest with rain, camera panning fast around trees, 4k photorealistic loop..."
                className={inputClass}
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => optimizePromptWithAI(rawPrompt)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-semibold text-zinc-950 hover:bg-amber-400 disabled:opacity-50"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {t.optimizer.btnAI}
              </button>
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => optimizePromptManual(rawPrompt)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-3.5 py-2 text-xs font-medium text-zinc-100 hover:bg-zinc-700"
              >
                <Hammer className="h-3.5 w-3.5 text-cyan-400" />
                {t.optimizer.btnManual}
              </button>
            </div>
          </div>
        </StudioCard>
      </div>

      <div className="space-y-5 xl:col-span-7">
        <StudioCard
          title={t.optimizer.resultTitle}
          subtitle={
            optimizationReport
              ? `Mode: ${optimizationReport.engineMode === "ai" ? "AI Server" : "Deterministic Audit"}`
              : t.optimizer.resultEmpty
          }
        >
          {!optimizationReport ? (
            <div className="rounded-xl border border-dashed border-zinc-800 p-8 text-center text-xs text-zinc-500">
              Diagnosis informasi hilang, konflik instruksi, gerak tidak realistis, konflik kamera,
              artefak potensial, dan prompt hasil optimasi akan ditampilkan di sini.
            </div>
          ) : (
            <div className="space-y-4 text-xs">
              <div className="rounded-xl border border-amber-500/40 bg-[#0b0e14] p-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="font-semibold text-amber-300 uppercase">
                    Optimized Final Prompt (English)
                  </span>
                  <CopyButton
                    text={optimizationReport.optimizedPrompt}
                    label="COPY MAIN PROMPT"
                    variant="primary"
                  />
                </div>
                <p className="font-mono leading-relaxed text-zinc-100">
                  {optimizationReport.optimizedPrompt}
                </p>
              </div>

              <div className="rounded-xl border border-zinc-800 bg-[#0b0e14] p-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="font-semibold text-rose-300 uppercase">
                    Targeted Negative Prompt
                  </span>
                  <CopyButton
                    text={optimizationReport.optimizedNegativePrompt}
                    label="COPY NEGATIVE PROMPT"
                  />
                </div>
                <p className="font-mono text-zinc-300">
                  {optimizationReport.optimizedNegativePrompt}
                </p>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <div className="rounded-xl border border-zinc-800 bg-[#0d1017] p-3.5">
                  <h4 className="font-semibold text-zinc-200 uppercase">Informasi Visual Hilang</h4>
                  <ul className="mt-1.5 space-y-1 text-zinc-400">
                    {optimizationReport.missingVisualInfo.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl border border-zinc-800 bg-[#0d1017] p-3.5">
                  <h4 className="font-semibold text-zinc-200 uppercase">Konflik &amp; Risiko Artefak</h4>
                  <ul className="mt-1.5 space-y-1 text-zinc-400">
                    {[
                      ...optimizationReport.conflictingInstructions,
                      ...optimizationReport.cameraConflicts,
                      ...optimizationReport.potentialArtifacts,
                    ].map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl border border-zinc-800 bg-[#0d1017] p-3.5 md:col-span-2">
                  <h4 className="font-semibold text-zinc-200 uppercase">
                    Peningkatan Temporal &amp; Loop
                  </h4>
                  <ul className="mt-1.5 space-y-1 text-zinc-400">
                    {[
                      ...optimizationReport.temporalConsistencyImprovements,
                      ...optimizationReport.loopImprovements,
                    ].map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </StudioCard>
      </div>
    </div>
  );
}
