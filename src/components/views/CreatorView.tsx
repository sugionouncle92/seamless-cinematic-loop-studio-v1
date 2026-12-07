"use client";

import React from "react";
import {
  AlertTriangle,
  BookmarkPlus,
  Camera,
  CloudRain,
  Compass,
  Hammer,
  Layers,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Wind,
} from "lucide-react";
import {
  CAMERA_MOVEMENTS,
  MOTION_INTENSITIES,
  NATURAL_MOTION_ELEMENTS,
  SCENE_CATEGORIES,
  SCENE_CATEGORY_DESCRIPTIONS,
  VIDEO_MODEL_PROFILES,
  WEATHER_OPTIONS,
} from "@/data/knowledge-base";
import {
  CAMERA_ANGLE_DESCRIPTIONS,
  CAMERA_INTENSITY_DESCRIPTIONS,
  CAMERA_MOVEMENT_DESCRIPTIONS,
  CAMERA_SPEED_DESCRIPTIONS,
  CAMERA_STABILITY_DESCRIPTIONS,
  LENS_PERSPECTIVE_DESCRIPTIONS,
  MODEL_DESCRIPTIONS,
  MOTION_INTENSITY_DESCRIPTIONS,
  NATURAL_MOTION_DESCRIPTIONS,
  WEATHER_DESCRIPTIONS,
} from "@/data/dropdown-descriptions";
import { assembleCompleteOmniPrompt, validateStudioConfiguration } from "@/lib/studio-engine";
import { useTranslation } from "@/lib/i18n";
import { useStudioStore } from "@/store/useStudioStore";
import {
  CopyButton,
  FieldLabel,
  StudioCard,
  inputClass,
} from "@/components/ui/StudioPrimitives";
import { TooltipDropdown } from "@/components/ui/TooltipDropdown";
import { VideoConfigAndArtifactPanel } from "@/components/ui/VideoConfigAndArtifactPanel";
import { ArchitectureVariationsPanel } from "@/components/views/ArchitectureVariationsPanel";
import { SceneOptimizationReportCard } from "@/components/views/SceneOptimizationReportCard";
import type {
  ArtifactRisk,
  CameraDirectionConfig,
  CameraMovement,
  MotionIntensity,
  NaturalMotionElement,
  SceneCategory,
  VideoModelId,
  WeatherOption,
} from "@/types/studio";

export function CreatorView() {
  const { t, lang } = useTranslation();
  const {
    config,
    setConfig,
    generatedOutput,
    aiStatus,
    isProcessing,
    generateWithAI,
    assembleManualPrompt,
    saveCurrentToLibrary,
    resetConfig,
  } = useStudioStore();

  const warnings = React.useMemo(
    () => validateStudioConfiguration(config, lang),
    [config, lang]
  );
  const [mergeNegativeIntoFinal, setMergeNegativeIntoFinal] = React.useState(false);
  const [hoveredMotionEl, setHoveredMotionEl] = React.useState<NaturalMotionElement | null>(null);

  const copyableFinalPrompt = React.useMemo(() => {
    if (!generatedOutput) return "";
    return assembleCompleteOmniPrompt(config, generatedOutput, mergeNegativeIntoFinal);
  }, [config, generatedOutput, mergeNegativeIntoFinal]);

  const toggleMotionElement = (el: NaturalMotionElement) => {
    setConfig((prev) => {
      const exists = prev.motion.enabledElements.includes(el);
      return {
        ...prev,
        motion: {
          ...prev.motion,
          enabledElements: exists
            ? prev.motion.enabledElements.filter((x) => x !== el)
            : [...prev.motion.enabledElements, el],
        },
      };
    });
  };

  const toggleArtifactRisk = (risk: ArtifactRisk) => {
    setConfig((prev) => {
      const exists = prev.artifactRisks.includes(risk);
      return {
        ...prev,
        artifactRisks: exists
          ? prev.artifactRisks.filter((r) => r !== risk)
          : [...prev.artifactRisks, risk],
      };
    });
  };

  return (
    <div className="grid gap-6 xl:grid-cols-12">
      {/* Left: Configuration Panels */}
      <div className="space-y-5 xl:col-span-7">
        {/* A & B: Scene Category + Description */}
        <StudioCard
          title={t.creator.abTitle}
          subtitle={t.creator.abSub}
          rightSlot={<Compass className="h-4 w-4 text-amber-400" />}
          className="relative z-30"
        >
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel label={t.creator.sceneCategory} />
                <TooltipDropdown
                  ariaLabel={t.creator.sceneCategory}
                  value={config.sceneCategory}
                  options={SCENE_CATEGORIES.map((cat) => ({
                    value: cat,
                    label: cat,
                    description: SCENE_CATEGORY_DESCRIPTIONS[cat][lang],
                  }))}
                  onChange={(cat) =>
                    setConfig((prev) => ({
                      ...prev,
                      sceneCategory: cat,
                    }))
                  }
                />
              </div>
              <div>
                <FieldLabel label={t.creator.targetModel} />
                <TooltipDropdown
                  ariaLabel={t.creator.targetModel}
                  tooltipSide="left"
                  value={config.targetModel}
                  options={(Object.keys(VIDEO_MODEL_PROFILES) as VideoModelId[]).map((id) => ({
                    value: id,
                    label: VIDEO_MODEL_PROFILES[id].name,
                    description: MODEL_DESCRIPTIONS[id][lang],
                  }))}
                  onChange={(id) =>
                    setConfig((prev) => ({
                      ...prev,
                      targetModel: id,
                    }))
                  }
                />
              </div>
            </div>

            {config.sceneCategory === "Custom Environment" && (
              <div>
                <FieldLabel label="Nama Kategori Kustom" />
                <input
                  type="text"
                  value={config.customCategory}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, customCategory: e.target.value }))
                  }
                  placeholder="Contoh: Bamboo Tea House Courtyard"
                  className={inputClass}
                />
              </div>
            )}

            <div>
              <FieldLabel
                label={t.creator.sceneDesc}
                hint={t.creator.sceneDescHint}
              />
              <textarea
                rows={4}
                value={config.sceneDescription}
                onChange={(e) =>
                  setConfig((prev) => ({ ...prev, sceneDescription: e.target.value }))
                }
                placeholder="Describe your desired cinematic environment..."
                className={inputClass}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel label={t.creator.videoPurpose} />
                <input
                  type="text"
                  value={config.videoPurpose}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, videoPurpose: e.target.value }))
                  }
                  placeholder="Ambient background / Stock footage / Relaxation"
                  className={inputClass}
                />
              </div>
              <div>
                <FieldLabel label={t.creator.lighting} />
                <input
                  type="text"
                  value={config.lighting}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, lighting: e.target.value }))
                  }
                  placeholder="Soft overcast diffused daylight..."
                  className={inputClass}
                />
              </div>
            </div>
          </div>
        </StudioCard>

        {/* C: Environment Architecture */}
        <StudioCard
          title={t.creator.cTitle}
          subtitle={t.creator.cSub}
          rightSlot={<Layers className="h-4 w-4 text-cyan-400" />}
        >
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <FieldLabel label={t.creator.foreground} />
              <input
                type="text"
                value={config.architecture.foreground}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    architecture: { ...prev.architecture, foreground: e.target.value },
                  }))
                }
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <FieldLabel label={t.creator.midground} />
              <input
                type="text"
                value={config.architecture.midground}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    architecture: { ...prev.architecture, midground: e.target.value },
                  }))
                }
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <FieldLabel label={t.creator.background} />
              <input
                type="text"
                value={config.architecture.background}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    architecture: { ...prev.architecture, background: e.target.value },
                  }))
                }
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel label={t.creator.envDepth} />
              <input
                type="text"
                value={config.architecture.depth}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    architecture: { ...prev.architecture, depth: e.target.value },
                  }))
                }
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel label={t.creator.spatialRel} />
              <input
                type="text"
                value={config.architecture.spatialRelationships}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    architecture: {
                      ...prev.architecture,
                      spatialRelationships: e.target.value,
                    },
                  }))
                }
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel label={t.creator.vegPlace} />
              <input
                type="text"
                value={config.architecture.vegetationPlacement}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    architecture: {
                      ...prev.architecture,
                      vegetationPlacement: e.target.value,
                    },
                  }))
                }
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel label={t.creator.terrainChar} />
              <input
                type="text"
                value={config.architecture.terrainCharacteristics}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    architecture: {
                      ...prev.architecture,
                      terrainCharacteristics: e.target.value,
                    },
                  }))
                }
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel label={t.creator.waterBodies} />
              <input
                type="text"
                value={config.architecture.waterBodies}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    architecture: { ...prev.architecture, waterBodies: e.target.value },
                  }))
                }
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel label={t.creator.atmLayers} />
              <input
                type="text"
                value={config.architecture.atmosphericLayers}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    architecture: {
                      ...prev.architecture,
                      atmosphericLayers: e.target.value,
                    },
                  }))
                }
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <FieldLabel label={t.creator.envComp} />
              <input
                type="text"
                value={config.architecture.composition}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    architecture: { ...prev.architecture, composition: e.target.value },
                  }))
                }
                className={inputClass}
              />
            </div>
          </div>
          <ArchitectureVariationsPanel />
        </StudioCard>

        {/* D & E: Weather & Natural Motion */}
        <StudioCard
          title={t.creator.deTitle}
          subtitle={t.creator.deSub}
          rightSlot={<CloudRain className="h-4 w-4 text-sky-400" />}
        >
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel label={t.creator.weatherLabel} />
                <TooltipDropdown
                  ariaLabel={t.creator.weatherLabel}
                  value={config.weather}
                  options={WEATHER_OPTIONS.map((w) => ({
                    value: w,
                    label: w,
                    description: WEATHER_DESCRIPTIONS[w][lang],
                  }))}
                  onChange={(w) =>
                    setConfig((prev) => ({
                      ...prev,
                      weather: w,
                    }))
                  }
                />
              </div>
              <div>
                <FieldLabel label={t.creator.motionIntensity} />
                <TooltipDropdown
                  ariaLabel={t.creator.motionIntensity}
                  tooltipSide="left"
                  value={config.motion.intensity}
                  options={MOTION_INTENSITIES.map((mi) => ({
                    value: mi,
                    label: mi,
                    description: MOTION_INTENSITY_DESCRIPTIONS[mi][lang],
                  }))}
                  onChange={(mi) =>
                    setConfig((prev) => ({
                      ...prev,
                      motion: {
                        ...prev.motion,
                        intensity: mi,
                      },
                    }))
                  }
                />
              </div>
            </div>

            {config.weather === "Custom Weather" && (
              <div>
                <FieldLabel label="Cuaca Kustom" />
                <input
                  type="text"
                  value={config.customWeather}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, customWeather: e.target.value }))
                  }
                  placeholder="Contoh: Drizzle with distant sunbeams"
                  className={inputClass}
                />
              </div>
            )}

            {config.motion.intensity === "Custom" && (
              <div>
                <FieldLabel label="Catatan Intensitas Gerak Kustom" />
                <input
                  type="text"
                  value={config.motion.customIntensityNote}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      motion: { ...prev.motion, customIntensityNote: e.target.value },
                    }))
                  }
                  placeholder="Contoh: Gentle steady breeze with periodic heavy rain gusts"
                  className={inputClass}
                />
              </div>
            )}

            <div>
              <FieldLabel label={t.creator.motionElements} hint={t.creator.motionElementsHint} />
              <div
                onMouseLeave={() => setHoveredMotionEl(null)}
                className="flex flex-wrap gap-2"
              >
                {NATURAL_MOTION_ELEMENTS.map((el) => {
                  const active = config.motion.enabledElements.includes(el);
                  return (
                    <button
                      key={el}
                      type="button"
                      onMouseEnter={() => setHoveredMotionEl(el)}
                      onFocus={() => setHoveredMotionEl(el)}
                      onClick={() => toggleMotionElement(el)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs transition ${
                        active
                          ? "border-amber-500/60 bg-amber-500/15 text-amber-200"
                          : "border-zinc-800 bg-[#0b0e14] text-zinc-400 hover:border-zinc-700"
                      }`}
                    >
                      <Wind className="h-3 w-3" />
                      {el}
                    </button>
                  );
                })}
              </div>
              {hoveredMotionEl && (
                <p className="mt-2 rounded-lg border border-amber-500/30 bg-[#0d1118] px-3 py-2 text-xs text-zinc-200">
                  <strong className="text-amber-300">{hoveredMotionEl}:</strong>{" "}
                  {NATURAL_MOTION_DESCRIPTIONS[hoveredMotionEl][lang]}
                </p>
              )}
            </div>
          </div>
        </StudioCard>

        {/* Camera Direction Engineer */}
        <StudioCard
          title={t.creator.camTitle}
          subtitle={t.creator.camSub}
          rightSlot={<Camera className="h-4 w-4 text-emerald-400" />}
        >
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <FieldLabel label={t.creator.camMove} />
              <TooltipDropdown
                ariaLabel={t.creator.camMove}
                value={config.camera.movement}
                options={CAMERA_MOVEMENTS.map((cm) => ({
                  value: cm,
                  label: cm,
                  description: CAMERA_MOVEMENT_DESCRIPTIONS[cm][lang],
                }))}
                onChange={(cm) =>
                  setConfig((prev) => ({
                    ...prev,
                    camera: {
                      ...prev.camera,
                      movement: cm,
                    },
                  }))
                }
              />
            </div>
            <div>
              <FieldLabel label={t.creator.camSpeed} />
              <TooltipDropdown
                ariaLabel={t.creator.camSpeed}
                value={config.camera.speed}
                options={(["Ultra Slow", "Slow", "Moderate", "Measured"] as const).map((s) => ({
                  value: s,
                  label: s,
                  description: CAMERA_SPEED_DESCRIPTIONS[s][lang],
                }))}
                onChange={(s) =>
                  setConfig((prev) => ({
                    ...prev,
                    camera: {
                      ...prev.camera,
                      speed: s,
                    },
                  }))
                }
              />
            </div>
            <div>
              <FieldLabel label={t.creator.camIntensity} />
              <TooltipDropdown
                ariaLabel={t.creator.camIntensity}
                tooltipSide="left"
                value={config.camera.intensity}
                options={(["Locked / Zero", "Subtle", "Moderate", "Expressive"] as const).map(
                  (s) => ({
                    value: s,
                    label: s,
                    description: CAMERA_INTENSITY_DESCRIPTIONS[s][lang],
                  })
                )}
                onChange={(s) =>
                  setConfig((prev) => ({
                    ...prev,
                    camera: {
                      ...prev.camera,
                      intensity: s,
                    },
                  }))
                }
              />
            </div>
            <div>
              <FieldLabel label={t.creator.camAngle} />
              <TooltipDropdown
                ariaLabel={t.creator.camAngle}
                value={config.camera.angle}
                options={(
                  [
                    "Eye-Level",
                    "Low Angle",
                    "High Angle",
                    "Wide Establishing",
                    "Elevated Bird's Eye",
                  ] as const
                ).map((a) => ({
                  value: a,
                  label: a,
                  description: CAMERA_ANGLE_DESCRIPTIONS[a][lang],
                }))}
                onChange={(a) =>
                  setConfig((prev) => ({
                    ...prev,
                    camera: {
                      ...prev.camera,
                      angle: a,
                    },
                  }))
                }
              />
            </div>
            <div>
              <FieldLabel label={t.creator.camLens} />
              <TooltipDropdown
                ariaLabel={t.creator.camLens}
                value={config.camera.lensPerspective}
                options={(
                  ["24mm Wide", "35mm Cinematic", "50mm Natural", "85mm Telephoto"] as const
                ).map((l) => ({
                  value: l,
                  label: l,
                  description: LENS_PERSPECTIVE_DESCRIPTIONS[l][lang],
                }))}
                onChange={(l) =>
                  setConfig((prev) => ({
                    ...prev,
                    camera: {
                      ...prev.camera,
                      lensPerspective: l,
                    },
                  }))
                }
              />
            </div>
            <div>
              <FieldLabel label={t.creator.camStability} />
              <TooltipDropdown
                ariaLabel={t.creator.camStability}
                tooltipSide="left"
                value={config.camera.stability}
                options={(
                  ["Tripod Locked", "Gimbal Stabilized", "Fluid Head", "Steadicam"] as const
                ).map((st) => ({
                  value: st,
                  label: st,
                  description: CAMERA_STABILITY_DESCRIPTIONS[st][lang],
                }))}
                onChange={(st) =>
                  setConfig((prev) => ({
                    ...prev,
                    camera: {
                      ...prev.camera,
                      stability: st,
                    },
                  }))
                }
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <FieldLabel label={t.creator.camPosFrame} />
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={config.camera.position}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      camera: { ...prev.camera, position: e.target.value },
                    }))
                  }
                  placeholder="Camera position"
                  className={inputClass}
                />
                <input
                  type="text"
                  value={config.camera.framing}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      camera: { ...prev.camera, framing: e.target.value },
                    }))
                  }
                  placeholder="Framing"
                  className={inputClass}
                />
              </div>
            </div>
            {config.camera.movement === "Custom Camera Movement" && (
              <div className="sm:col-span-2 lg:col-span-3">
                <FieldLabel label="Gerakan Kamera Kustom" />
                <input
                  type="text"
                  value={config.camera.customMovement}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      camera: { ...prev.camera, customMovement: e.target.value },
                    }))
                  }
                  placeholder="Contoh: Imperceptible micro breathing drift"
                  className={inputClass}
                />
              </div>
            )}
          </div>
        </StudioCard>

        {/* Video Configuration + Artifact Prevention */}
        <VideoConfigAndArtifactPanel
          video={config.video}
          artifactRisks={config.artifactRisks}
          onVideoChange={(updater) =>
            setConfig((prev) => ({
              ...prev,
              video: updater(prev.video),
            }))
          }
          onToggleArtifactRisk={toggleArtifactRisk}
        />
      </div>

      {/* Right: Action Bar, Warnings & Output A–H */}
      <div className="space-y-5 xl:col-span-5">
        <StudioCard
          title={t.creator.genControlsTitle}
          subtitle={
            aiStatus?.connected
              ? `${t.creator.genConnected} (${aiStatus.provider})`
              : t.creator.genOffline
          }
        >
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => generateWithAI("analyze-scene")}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25 disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {t.creator.btnAnalyzeScene}
            </button>
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => generateWithAI("generate-prompt")}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-semibold text-zinc-950 hover:bg-amber-400 disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {t.creator.btnGenerate}
            </button>
            <button
              type="button"
              disabled={isProcessing}
              onClick={assembleManualPrompt}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-xs font-medium text-zinc-100 hover:bg-zinc-700 disabled:opacity-50"
            >
              <Hammer className="h-3.5 w-3.5 text-amber-300" />
              {t.creator.btnManual}
            </button>
            <button
              type="button"
              disabled={isProcessing}
              onClick={() =>
                aiStatus?.connected
                  ? generateWithAI("generate-prompt")
                  : assembleManualPrompt()
              }
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-300 hover:bg-zinc-800"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              {t.creator.btnRegenerate}
            </button>
            <button
              type="button"
              onClick={() => saveCurrentToLibrary()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-medium text-emerald-200 hover:bg-emerald-500/25"
            >
              <BookmarkPlus className="h-3.5 w-3.5" />
              {t.creator.btnSave}
            </button>
            <button
              type="button"
              onClick={resetConfig}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-400 hover:text-zinc-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t.creator.btnReset}
            </button>
          </div>

          {warnings.length > 0 && (
            <div className="mt-4 space-y-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                <AlertTriangle className="h-4 w-4" />
                {t.creator.warningsTitle}
              </div>
              {warnings.map((w) => (
                <p key={w} className="text-xs leading-relaxed text-amber-100/90">
                  • {w}
                </p>
              ))}
            </div>
          )}
        </StudioCard>

        {/* Output Generator A-H */}
        <StudioCard
          title={t.creator.outputTitle}
          subtitle={
            generatedOutput
              ? `Mode: ${
                  generatedOutput.engineMode === "ai"
                    ? `AI (${generatedOutput.modelUsedLabel})`
                    : generatedOutput.modelUsedLabel
                }`
              : t.creator.outputEmpty
          }
        >
          {!generatedOutput ? (
            <div className="rounded-xl border border-dashed border-zinc-800 p-8 text-center text-xs text-zinc-500">
              {t.creator.outputEmptyBox}
            </div>
          ) : (
            <div className="space-y-4 text-xs">
              {/* H. Final Video Generation Prompt */}
              <div className="rounded-xl border border-amber-500/50 bg-[#0b0e14] p-4 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span className="font-semibold tracking-wide text-amber-300 uppercase">
                      {t.creator.sectionHTitle}
                    </span>
                    <p className="mt-0.5 text-[11px] font-semibold tracking-wider text-emerald-300 uppercase">
                      {t.creator.sectionHSub}
                    </p>
                  </div>
                  <CopyButton
                    text={copyableFinalPrompt}
                    label={t.creator.btnCopyOmni}
                    variant="primary"
                    toastText={t.creator.copyOmniToast}
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2 text-[11px] text-zinc-400">
                  <span className="rounded bg-zinc-800/90 px-2 py-0.5 text-zinc-200">
                    {t.creator.modelLabel} {VIDEO_MODEL_PROFILES[config.targetModel].name}
                  </span>
                  <span className="rounded bg-zinc-800/90 px-2 py-0.5 text-zinc-200">
                    {t.creator.durationLabel}{" "}
                    {config.video.duration === "Custom" && config.video.customDuration.trim()
                      ? config.video.customDuration.trim()
                      : config.video.duration}
                  </span>
                  <span className="rounded bg-zinc-800/90 px-2 py-0.5 text-zinc-200">
                    {t.creator.aspectLabel}{" "}
                    {config.video.aspectRatio === "Custom" &&
                    config.video.customAspectRatio.trim()
                      ? config.video.customAspectRatio.trim()
                      : config.video.aspectRatio}
                  </span>
                </div>

                <label className="flex cursor-pointer items-center gap-2 text-[11px] text-zinc-400">
                  <input
                    type="checkbox"
                    checked={mergeNegativeIntoFinal}
                    onChange={(e) => setMergeNegativeIntoFinal(e.target.checked)}
                    className="h-3.5 w-3.5 accent-amber-500"
                  />
                  <span>{t.creator.mergeNegLabel}</span>
                </label>

                <pre className="whitespace-pre-wrap rounded-lg border border-zinc-800/80 bg-[#080a0f] p-3 font-mono text-xs leading-relaxed text-zinc-100">
                  {copyableFinalPrompt}
                </pre>
              </div>

              {/* G. Negative Prompt */}
              <div className="rounded-xl border border-zinc-800 bg-[#0b0e14] p-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="font-semibold tracking-wide text-rose-300 uppercase">
                    {t.creator.sectionGTitle}
                  </span>
                  <CopyButton
                    text={generatedOutput.negativePrompt}
                    label={t.creator.btnCopyNeg}
                  />
                </div>
                <p className="font-mono text-xs leading-relaxed text-zinc-300">
                  {generatedOutput.negativePrompt}
                </p>
              </div>

              {generatedOutput.optimizationReport && (
                <SceneOptimizationReportCard report={generatedOutput.optimizationReport} />
              )}

              {/* A - F Breakdown */}
              <div className="space-y-3 rounded-xl border border-zinc-800/80 bg-[#0d1017] p-4">
                <div>
                  <h4 className="font-semibold text-zinc-200 uppercase">{t.creator.secATitle}</h4>
                  <p className="mt-1 text-zinc-300">
                    <strong>{generatedOutput.projectIdentity.videoTitle}</strong> —{" "}
                    {generatedOutput.projectIdentity.sceneConcept}
                  </p>
                  <p className="text-zinc-400">
                    {t.creator.purposeLabel} {generatedOutput.projectIdentity.videoPurpose} ·{" "}
                    {generatedOutput.projectIdentity.visualObjective}
                  </p>
                </div>

                <div className="border-t border-zinc-800/80 pt-2.5">
                  <h4 className="font-semibold text-zinc-200 uppercase">
                    {t.creator.secBTitle}
                  </h4>
                  <p className="mt-1 text-zinc-400">
                    <strong>{t.creator.foreground}:</strong> {generatedOutput.environmentArchitecture.foreground}
                  </p>
                  <p className="text-zinc-400">
                    <strong>{t.creator.midground}:</strong> {generatedOutput.environmentArchitecture.midground}
                  </p>
                  <p className="text-zinc-400">
                    <strong>{t.creator.background}:</strong> {generatedOutput.environmentArchitecture.background}
                  </p>
                </div>

                <div className="border-t border-zinc-800/80 pt-2.5">
                  <h4 className="font-semibold text-zinc-200 uppercase">
                    {t.creator.secCTitle}
                  </h4>
                  <p className="mt-1 text-zinc-400">
                    {t.creator.elementsLabel} {generatedOutput.environmentalMotion.movingElements.join(", ")} (
                    {generatedOutput.environmentalMotion.motionIntensity})
                  </p>
                  <p className="text-zinc-400">
                    {generatedOutput.environmentalMotion.physicalInteractions}
                  </p>
                </div>

                <div className="border-t border-zinc-800/80 pt-2.5">
                  <h4 className="font-semibold text-zinc-200 uppercase">{t.creator.secDTitle}</h4>
                  <p className="mt-1 text-zinc-400">
                    {generatedOutput.cameraDirection.cameraMovement} (
                    {generatedOutput.cameraDirection.movementSpeed}) ·{" "}
                    {generatedOutput.cameraDirection.framing}
                  </p>
                </div>

                <div className="border-t border-zinc-800/80 pt-2.5">
                  <h4 className="font-semibold text-zinc-200 uppercase">
                    {t.creator.secETitle}
                  </h4>
                  <p className="mt-1 text-zinc-400">
                    {t.creator.durationWord} {generatedOutput.temporalStructure.duration} · {t.creator.strategyWord}{" "}
                    {generatedOutput.temporalStructure.loopStrategy}
                  </p>
                  <p className="text-zinc-400">
                    {generatedOutput.temporalStructure.continuity}
                  </p>
                </div>

                <div className="border-t border-zinc-800/80 pt-2.5">
                  <h4 className="font-semibold text-zinc-200 uppercase">
                    {t.creator.secFTitle}
                  </h4>
                  <p className="mt-1 text-zinc-400">
                    {generatedOutput.technicalSpecification.aspectRatio} ·{" "}
                    {generatedOutput.technicalSpecification.resolution} ·{" "}
                    {generatedOutput.technicalSpecification.visualStyle} · {t.creator.modelLabel}{" "}
                    {generatedOutput.technicalSpecification.targetModel}
                  </p>
                </div>
              </div>
            </div>
          )}
        </StudioCard>
      </div>
    </div>
  );
}
