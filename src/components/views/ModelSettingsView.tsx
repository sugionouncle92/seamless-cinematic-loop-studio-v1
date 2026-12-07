"use client";

import React from "react";
import { CheckCircle2, Cpu, Info } from "lucide-react";
import { VIDEO_MODEL_PROFILES } from "@/data/knowledge-base";
import { useTranslation } from "@/lib/i18n";
import { useStudioStore } from "@/store/useStudioStore";
import { FieldLabel, StudioCard, inputClass } from "@/components/ui/StudioPrimitives";
import type { VideoModelId } from "@/types/studio";

export function ModelSettingsView() {
  const { t } = useTranslation();
  const { config, setConfig, showToast } = useStudioStore();
  const modelIds = Object.keys(VIDEO_MODEL_PROFILES) as VideoModelId[];
  const selectedProfile = VIDEO_MODEL_PROFILES[config.targetModel];

  return (
    <div className="space-y-6">
      <StudioCard
        title={t.modelSettings.title}
        subtitle={t.modelSettings.sub}
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {modelIds.map((id) => {
            const profile = VIDEO_MODEL_PROFILES[id];
            const active = config.targetModel === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setConfig((prev) => ({ ...prev, targetModel: id }));
                  showToast(`Model target diubah ke ${profile.name}.`);
                }}
                className={`cursor-pointer rounded-xl border p-4 text-left transition ${
                  active
                    ? "border-amber-500/70 bg-amber-500/10"
                    : "border-zinc-800 bg-[#0d1017] hover:border-zinc-700"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-zinc-100">{profile.name}</span>
                  {active && <CheckCircle2 className="h-4 w-4 text-amber-400" />}
                </div>
                <p className="mt-1 text-xs text-zinc-400">{profile.provider}</p>
                <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
                  <span className="rounded bg-zinc-800 px-2 py-0.5 text-zinc-300">
                    Maks {profile.maxRecommendedDurationSeconds}s
                  </span>
                  <span className="rounded bg-zinc-800 px-2 py-0.5 text-zinc-300">
                    NegPrompt: {profile.supportsNegativePrompt ? "Ya" : "Tidak"}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {config.targetModel === "custom" && (
          <div className="mt-5 max-w-md">
            <FieldLabel label="Nama Model Kustom" hint="Ditampilkan pada spesifikasi output" />
            <input
              type="text"
              value={config.customModelName}
              onChange={(e) =>
                setConfig((prev) => ({ ...prev, customModelName: e.target.value }))
              }
              placeholder="Contoh: Wan 2.1 / LTX-Video / Pipeline Internal"
              className={inputClass}
            />
          </div>
        )}
      </StudioCard>

      <StudioCard
        title={`Profil Teknis: ${selectedProfile.name}`}
        subtitle="Aturan adaptasi otomatis yang diterapkan saat menyusun prompt."
        rightSlot={<Cpu className="h-4 w-4 text-cyan-400" />}
      >
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-3 text-xs">
            <div>
              <span className="font-semibold text-zinc-300">Panduan Panjang Prompt:</span>
              <p className="mt-1 text-zinc-400">{selectedProfile.promptLengthGuideline}</p>
            </div>
            <div>
              <span className="font-semibold text-zinc-300">Hierarki Instruksi:</span>
              <p className="mt-1 font-mono text-zinc-300">{selectedProfile.instructionHierarchy}</p>
            </div>
            <div>
              <span className="font-semibold text-zinc-300">Durasi Didukung:</span>
              <p className="mt-1 text-zinc-400">{selectedProfile.supportedDurations.join(", ")}</p>
            </div>
            <div>
              <span className="font-semibold text-zinc-300">Aspect Ratio Didukung:</span>
              <p className="mt-1 text-zinc-400">
                {selectedProfile.supportedAspectRatios.join(", ")}
              </p>
            </div>
            <div>
              <span className="font-semibold text-zinc-300">Keandalan Loop Native:</span>
              <p className="mt-1 text-amber-300">{selectedProfile.nativeSeamlessLoopReliability}</p>
            </div>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <span className="font-semibold text-emerald-300">Keunggulan Model:</span>
              <ul className="mt-1.5 space-y-1 text-zinc-400">
                {selectedProfile.strengths.map((s) => (
                  <li key={s}>• {s}</li>
                ))}
              </ul>
            </div>
            <div>
              <span className="font-semibold text-amber-300">Batasan &amp; Catatan Jujur:</span>
              <ul className="mt-1.5 space-y-1 text-zinc-400">
                {selectedProfile.limitations.map((l) => (
                  <li key={l} className="flex items-start gap-1.5">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                    <span>{l}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </StudioCard>
    </div>
  );
}
