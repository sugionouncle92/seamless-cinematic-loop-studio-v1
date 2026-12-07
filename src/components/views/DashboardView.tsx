"use client";

import React from "react";
import {
  Clapperboard,
  Cpu,
  Film,
  Image as ImageIcon,
  Infinity as InfinityIcon,
  Library,
  Sparkles,
  Wand2,
  Wifi,
  WifiOff,
} from "lucide-react";
import { SCENE_PRESETS, VIDEO_MODEL_PROFILES } from "@/data/knowledge-base";
import { useStudioStore } from "@/store/useStudioStore";
import { useTranslation } from "@/lib/i18n";
import { StudioCard } from "@/components/ui/StudioPrimitives";

export function DashboardView() {
  const { t } = useTranslation();
  const {
    aiStatus,
    config,
    library,
    setActiveNav,
    applyPreset,
  } = useStudioStore();

  const activeProfile = VIDEO_MODEL_PROFILES[config.targetModel];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-zinc-800/90 bg-gradient-to-br from-[#161b26] via-[#11151d] to-[#0b0d12] p-6 shadow-xl">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-[11px] font-semibold tracking-wider text-amber-300 uppercase">
              <Film className="h-3.5 w-3.5" />
              {t.dashboard.badge}
            </div>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              SEAMLESS CINEMATIC LOOP STUDIO
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
              {t.dashboard.subtitle}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => setActiveNav("creator")}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-amber-400"
            >
              <Clapperboard className="h-4 w-4" />
              {t.dashboard.btnCreate}
            </button>
            <button
              type="button"
              onClick={() => setActiveNav("loop-engineer")}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-800/80 px-4 py-2.5 text-sm font-medium text-zinc-100 transition hover:bg-zinc-700"
            >
              <InfinityIcon className="h-4 w-4 text-cyan-400" />
              {t.dashboard.btnLoop}
            </button>
          </div>
        </div>
      </div>

      {/* Status Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StudioCard className="h-full">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-zinc-400 uppercase">{t.dashboard.aiStatusTitle}</p>
              <p className="mt-1.5 text-base font-semibold text-zinc-100">
                {aiStatus?.connected ? t.dashboard.aiConnected : t.dashboard.aiOffline}
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                {aiStatus?.connected
                  ? `${aiStatus.provider} · ${aiStatus.model}`
                  : t.dashboard.aiOfflineSub}
              </p>
            </div>
            {aiStatus?.connected ? (
              <Wifi className="h-5 w-5 text-emerald-400" />
            ) : (
              <WifiOff className="h-5 w-5 text-amber-400" />
            )}
          </div>
        </StudioCard>

        <StudioCard className="h-full">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-zinc-400 uppercase">{t.dashboard.modelTargetTitle}</p>
              <p className="mt-1.5 text-base font-semibold text-zinc-100">
                {activeProfile.name}
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                {t.dashboard.maxDuration} {activeProfile.maxRecommendedDurationSeconds} {t.dashboard.seconds}
              </p>
            </div>
            <Cpu className="h-5 w-5 text-cyan-400" />
          </div>
        </StudioCard>

        <StudioCard className="h-full">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-zinc-400 uppercase">{t.dashboard.loopStrategyTitle}</p>
              <p className="mt-1.5 text-base font-semibold text-zinc-100">{config.loop.mode}</p>
              <p className="mt-1 text-xs text-zinc-500">
                {t.dashboard.cameraLabel} {config.camera.movement}
              </p>
            </div>
            <InfinityIcon className="h-5 w-5 text-amber-400" />
          </div>
        </StudioCard>

        <StudioCard className="h-full">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-zinc-400 uppercase">{t.dashboard.libraryTitle}</p>
              <p className="mt-1.5 text-base font-semibold text-zinc-100">
                {library.length} {t.dashboard.savedProjects}
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                {library.filter((i) => i.isFavorite).length} {t.dashboard.favoritesMarked}
              </p>
            </div>
            <Library className="h-5 w-5 text-emerald-400" />
          </div>
        </StudioCard>
      </div>

      {/* Quick Presets */}
      <StudioCard
        title={t.dashboard.presetsTitle}
        subtitle={t.dashboard.presetsSub}
      >
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {SCENE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                applyPreset(preset.id);
                setActiveNav("creator");
              }}
              className="group cursor-pointer rounded-xl border border-zinc-800 bg-[#0d1017] p-4 text-left transition hover:border-amber-500/50 hover:bg-[#141923]"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-zinc-100 group-hover:text-amber-300">
                  {preset.title}
                </span>
                <Sparkles className="h-4 w-4 text-zinc-600 group-hover:text-amber-400" />
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">{preset.subtitle}</p>
            </button>
          ))}
        </div>
      </StudioCard>

      {/* Module Shortcuts */}
      <div className="grid gap-4 md:grid-cols-2">
        <StudioCard
          title={t.dashboard.shortcutsTitle}
          subtitle={t.dashboard.shortcutsSub}
        >
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setActiveNav("optimizer")}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-800/70 px-3.5 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-700"
            >
              <Wand2 className="h-4 w-4 text-amber-400" />
              {t.dashboard.btnOptimizer}
            </button>
            <button
              type="button"
              onClick={() => setActiveNav("reference-analyzer")}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-800/70 px-3.5 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-700"
            >
              <ImageIcon className="h-4 w-4 text-cyan-400" />
              {t.dashboard.btnRefAnalyzer}
            </button>
          </div>
        </StudioCard>

        <StudioCard
          title={t.dashboard.standardsTitle}
          subtitle={t.dashboard.standardsSub}
        >
          <ul className="space-y-1.5 text-xs text-zinc-400">
            {t.dashboard.standards.map((s) => (
              <li key={s}>• {s}</li>
            ))}
          </ul>
        </StudioCard>
      </div>
    </div>
  );
}
