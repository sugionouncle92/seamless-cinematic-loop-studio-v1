"use client";

import React from "react";
import { ShieldAlert } from "lucide-react";
import {
  ARTIFACT_RISKS,
  ASPECT_RATIO_OPTIONS,
  DURATION_OPTIONS,
  REFERENCE_CAMERA_INTENSITIES,
  REFERENCE_CAMERA_MOVEMENTS,
  REFERENCE_CAMERA_SPEEDS,
  REFERENCE_WEATHER_OPTIONS,
  RESOLUTION_OPTIONS,
  VISUAL_STYLE_OPTIONS,
} from "@/data/knowledge-base";
import {
  ASPECT_RATIO_DESCRIPTIONS,
  DURATION_DESCRIPTIONS,
  REFERENCE_CAMERA_INTENSITY_DESCRIPTIONS,
  REFERENCE_CAMERA_MOVEMENT_DESCRIPTIONS,
  REFERENCE_CAMERA_SPEED_DESCRIPTIONS,
  REFERENCE_WEATHER_DESCRIPTIONS,
  RESOLUTION_DESCRIPTIONS,
  VISUAL_STYLE_DESCRIPTIONS,
} from "@/data/dropdown-descriptions";
import { useTranslation } from "@/lib/i18n";
import { FieldLabel, StudioCard, inputClass } from "@/components/ui/StudioPrimitives";
import { TooltipDropdown } from "@/components/ui/TooltipDropdown";
import type {
  ArtifactRisk,
  ReferenceCameraControl,
  ReferenceWeatherControl,
  VideoConfiguration,
} from "@/types/studio";

export function VideoConfigAndArtifactPanel({
  video,
  artifactRisks = [],
  onVideoChange,
  onToggleArtifactRisk,
  cameraControl,
  onCameraControlChange,
  weatherControl,
  onWeatherControlChange,
  compactGrid = false,
  showArtifactPrevention = true,
  showVisualStyle = true,
}: {
  video: VideoConfiguration;
  artifactRisks?: ArtifactRisk[];
  onVideoChange: (updater: (prev: VideoConfiguration) => VideoConfiguration) => void;
  onToggleArtifactRisk?: (risk: ArtifactRisk) => void;
  cameraControl?: ReferenceCameraControl;
  onCameraControlChange?: (updater: (prev: ReferenceCameraControl) => ReferenceCameraControl) => void;
  weatherControl?: ReferenceWeatherControl;
  onWeatherControlChange?: (updater: (prev: ReferenceWeatherControl) => ReferenceWeatherControl) => void;
  compactGrid?: boolean;
  showArtifactPrevention?: boolean;
  showVisualStyle?: boolean;
}) {
  const { t, lang } = useTranslation();

  const cardTitle = showArtifactPrevention
    ? t.creator.vidTitle
    : lang === "en"
      ? "Video Configuration"
      : "Konfigurasi Video";
  const cardSubtitle = showArtifactPrevention
    ? t.creator.vidSub
    : lang === "en"
      ? "Technical video parameters for Image-to-Video generation."
      : "Parameter teknis video untuk generasi Image-to-Video.";

  return (
    <StudioCard
      title={cardTitle}
      subtitle={cardSubtitle}
      rightSlot={showArtifactPrevention ? <ShieldAlert className="h-4 w-4 text-rose-400" /> : undefined}
    >
      <div
        className={
          compactGrid
            ? showVisualStyle
              ? "grid gap-3.5 sm:grid-cols-2"
              : "grid gap-3.5 sm:grid-cols-2 2xl:grid-cols-3"
            : showVisualStyle
              ? "grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4"
              : "grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3"
        }
      >
        <div>
          <FieldLabel label={t.creator.duration} />
          <TooltipDropdown
            ariaLabel={t.creator.duration}
            value={video.duration}
            options={DURATION_OPTIONS.map((d) => ({
              value: d,
              label: d,
              description: DURATION_DESCRIPTIONS[d][lang],
            }))}
            onChange={(d) => onVideoChange((prev) => ({ ...prev, duration: d }))}
          />
        </div>
        <div>
          <FieldLabel label={t.creator.aspectRatio} />
          <TooltipDropdown
            ariaLabel={t.creator.aspectRatio}
            value={video.aspectRatio}
            options={ASPECT_RATIO_OPTIONS.map((ar) => ({
              value: ar,
              label: ar,
              description: ASPECT_RATIO_DESCRIPTIONS[ar][lang],
            }))}
            onChange={(ar) => onVideoChange((prev) => ({ ...prev, aspectRatio: ar }))}
          />
        </div>
        {showVisualStyle && (
          <div>
            <FieldLabel label={t.creator.visualStyle} />
            <TooltipDropdown
              ariaLabel={t.creator.visualStyle}
              tooltipSide="left"
              value={video.visualStyle}
              options={VISUAL_STYLE_OPTIONS.map((vs) => ({
                value: vs,
                label: vs,
                description: VISUAL_STYLE_DESCRIPTIONS[vs][lang],
              }))}
              onChange={(vs) => onVideoChange((prev) => ({ ...prev, visualStyle: vs }))}
            />
          </div>
        )}
        <div className={!showVisualStyle && compactGrid ? "sm:col-span-2 2xl:col-span-1" : undefined}>
          <FieldLabel label={t.creator.resolution} />
          <TooltipDropdown
            ariaLabel={t.creator.resolution}
            tooltipSide="left"
            value={video.resolution}
            options={RESOLUTION_OPTIONS.map((r) => ({
              value: r,
              label: r,
              description: RESOLUTION_DESCRIPTIONS[r][lang],
            }))}
            onChange={(r) => onVideoChange((prev) => ({ ...prev, resolution: r }))}
          />
        </div>
      </div>

      {weatherControl && onWeatherControlChange && (
        <div className="mt-4 space-y-3.5">
          <div>
            <FieldLabel
              label={lang === "en" ? "Weather & Atmosphere" : "Cuaca & Atmosfer"}
            />
            <TooltipDropdown
              ariaLabel={lang === "en" ? "Weather & Atmosphere" : "Cuaca & Atmosfer"}
              value={weatherControl.weather}
              options={REFERENCE_WEATHER_OPTIONS.map((w) => ({
                value: w,
                label: w,
                description: REFERENCE_WEATHER_DESCRIPTIONS[w][lang],
              }))}
              onChange={(weather) =>
                onWeatherControlChange((prev) => ({ ...prev, weather }))
              }
            />
          </div>
          {weatherControl.weather === "Custom Weather" && (
            <div>
              <FieldLabel label="Custom Weather Description" />
              <input
                type="text"
                value={weatherControl.customWeather}
                onChange={(e) =>
                  onWeatherControlChange((prev) => ({
                    ...prev,
                    customWeather: e.target.value,
                  }))
                }
                placeholder="Describe your desired weather and atmospheric conditions..."
                className={inputClass}
              />
            </div>
          )}
        </div>
      )}

      {cameraControl && onCameraControlChange && (
        <div className="mt-4 grid gap-3.5 sm:grid-cols-2 2xl:grid-cols-3">
          <div>
            <FieldLabel
              label={lang === "en" ? "Camera Movement" : "Gerakan Kamera"}
            />
            <TooltipDropdown
              ariaLabel={lang === "en" ? "Camera Movement" : "Gerakan Kamera"}
              value={cameraControl.movement}
              options={REFERENCE_CAMERA_MOVEMENTS.map((m) => ({
                value: m,
                label: m,
                description: REFERENCE_CAMERA_MOVEMENT_DESCRIPTIONS[m][lang],
              }))}
              onChange={(movement) =>
                onCameraControlChange((prev) => ({ ...prev, movement }))
              }
            />
          </div>
          <div>
            <FieldLabel
              label={lang === "en" ? "Camera Speed" : "Kecepatan Kamera"}
            />
            <TooltipDropdown
              ariaLabel={lang === "en" ? "Camera Speed" : "Kecepatan Kamera"}
              tooltipSide="left"
              value={cameraControl.speed}
              options={REFERENCE_CAMERA_SPEEDS.map((s) => ({
                value: s,
                label: s,
                description: REFERENCE_CAMERA_SPEED_DESCRIPTIONS[s][lang],
              }))}
              onChange={(speed) =>
                onCameraControlChange((prev) => ({ ...prev, speed }))
              }
            />
          </div>
          <div className="sm:col-span-2 2xl:col-span-1">
            <FieldLabel
              label={
                lang === "en"
                  ? "Camera Movement Intensity"
                  : "Intensitas Gerak Kamera"
              }
              hint={
                cameraControl.movement === "Static Camera"
                  ? lang === "en"
                    ? "Locked by Static Camera"
                    : "Terkunci (Static Camera)"
                  : undefined
              }
            />
            <TooltipDropdown
              ariaLabel={
                lang === "en"
                  ? "Camera Movement Intensity"
                  : "Intensitas Gerak Kamera"
              }
              tooltipSide="left"
              disabled={cameraControl.movement === "Static Camera"}
              disabledReason={
                lang === "en"
                  ? "Static Camera locks intensity to Locked / Zero. Choose another Camera Movement to adjust intensity."
                  : "Static Camera mengunci intensitas ke Locked / Zero. Pilih Gerakan Kamera lain untuk mengubah intensitas."
              }
              value={cameraControl.intensity}
              options={REFERENCE_CAMERA_INTENSITIES.map((i) => ({
                value: i,
                label: i,
                description: REFERENCE_CAMERA_INTENSITY_DESCRIPTIONS[i][lang],
              }))}
              onChange={(intensity) =>
                onCameraControlChange((prev) => ({ ...prev, intensity }))
              }
            />
          </div>
        </div>
      )}

      {showArtifactPrevention && onToggleArtifactRisk && (
        <div className="mt-4">
          <FieldLabel
            label={t.creator.artifactLabel}
            hint={t.creator.artifactHint}
          />
          <div className="flex flex-wrap gap-2">
            {ARTIFACT_RISKS.map((risk) => {
              const active = artifactRisks.includes(risk);
              return (
                <button
                  key={risk}
                  type="button"
                  onClick={() => onToggleArtifactRisk(risk)}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs transition ${
                    active
                      ? "border-rose-500/60 bg-rose-500/15 text-rose-200"
                      : "border-zinc-800 bg-[#0b0e14] text-zinc-400 hover:border-zinc-700"
                  }`}
                >
                  {risk}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </StudioCard>
  );
}
