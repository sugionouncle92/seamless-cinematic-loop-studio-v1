"use client";

import React from "react";
import { Image as ImageIcon, Sparkles, Upload } from "lucide-react";
import { useTranslation } from "@/lib/i18n";
import { useStudioStore } from "@/store/useStudioStore";
import { CopyButton, FieldLabel, StudioCard, inputClass } from "@/components/ui/StudioPrimitives";
import { VideoConfigAndArtifactPanel } from "@/components/ui/VideoConfigAndArtifactPanel";

export function ReferenceAnalyzerView() {
  const { t } = useTranslation();
  const {
    imageAnalysis,
    isProcessing,
    analyzeReferenceImage,
    aiStatus,
    referenceVideoConfig,
    referenceCameraControl,
    referenceWeatherControl,
    setReferenceVideoConfig,
    setReferenceCameraControl,
    setReferenceWeatherControl,
  } = useStudioStore();
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
  const [imageBase64, setImageBase64] = React.useState<string>("");
  const [mimeType, setMimeType] = React.useState<string>("image/jpeg");
  const [imageName, setImageName] = React.useState<string>("");
  const [motionPreference, setMotionPreference] = React.useState<string>(
    "Gerak alami halus untuk seamless loop dengan mempertahankan komposisi asli."
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageName(file.name);
    setMimeType(file.type || "image/jpeg");

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      setPreviewUrl(result);
      const base64Part = result.split(",")[1] || "";
      setImageBase64(base64Part);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="grid gap-6 xl:grid-cols-12">
      <div className="space-y-5 xl:col-span-5">
        <StudioCard
          title={t.refAnalyzer.title}
          subtitle={t.refAnalyzer.sub}
          rightSlot={<ImageIcon className="h-4 w-4 text-cyan-400" />}
        >
          <div className="space-y-4">
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-zinc-700 bg-[#0b0e14] p-6 text-center transition hover:border-amber-500/60">
              <Upload className="h-6 w-6 text-zinc-400" />
              <span className="mt-2 text-xs font-medium text-zinc-200">
                {imageName ? imageName : t.refAnalyzer.pickImage}
              </span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            {previewUrl && (
              <div className="overflow-hidden rounded-xl border border-zinc-800 bg-black">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrl}
                  alt="Preview referensi"
                  className="max-h-64 w-full object-contain"
                />
              </div>
            )}

            <div>
              <FieldLabel label={t.refAnalyzer.motionPref} />
              <input
                type="text"
                value={motionPreference}
                onChange={(e) => setMotionPreference(e.target.value)}
                className={inputClass}
              />
            </div>

            <button
              type="button"
              disabled={isProcessing || !imageBase64}
              onClick={() =>
                analyzeReferenceImage({
                  imageBase64,
                  mimeType,
                  imageName,
                  motionPreference,
                })
              }
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-amber-500 px-4 py-2.5 text-xs font-semibold text-zinc-950 hover:bg-amber-400 disabled:opacity-40"
            >
              <Sparkles className="h-4 w-4" />
              {t.refAnalyzer.btnAnalyze}
            </button>

            {!aiStatus?.connected && (
              <p className="text-[11px] text-amber-300/90">
                {t.refAnalyzer.offlineNote}
              </p>
            )}
          </div>
        </StudioCard>

        <VideoConfigAndArtifactPanel
          video={referenceVideoConfig}
          onVideoChange={setReferenceVideoConfig}
          cameraControl={referenceCameraControl}
          onCameraControlChange={setReferenceCameraControl}
          weatherControl={referenceWeatherControl}
          onWeatherControlChange={setReferenceWeatherControl}
          compactGrid
          showArtifactPrevention={false}
          showVisualStyle={false}
        />
      </div>

      <div className="space-y-5 xl:col-span-7">
        <StudioCard
          title="Hasil Analisis Gambar &amp; Image-to-Video Prompt"
          subtitle="Mempertahankan objek dan struktur asli gambar."
        >
          {!imageAnalysis ? (
            <div className="rounded-xl border border-dashed border-zinc-800 p-8 text-center text-xs text-zinc-500">
              Unggah gambar referensi dan klik ANALYZE REFERENCE IMAGE untuk melihat pemisahan
              STATIC ELEMENTS vs DYNAMIC ELEMENTS serta prompt Image-to-Video.
            </div>
          ) : (
            <div className="space-y-4 text-xs">
              <div className="rounded-xl border border-amber-500/40 bg-[#0b0e14] p-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="font-semibold text-amber-300 uppercase">
                    Image-to-Video Prompt (English)
                  </span>
                  <CopyButton
                    text={imageAnalysis.generatedPrompt}
                    label="COPY MAIN PROMPT"
                    variant="primary"
                  />
                </div>
                <p className="font-mono leading-relaxed text-zinc-100">
                  {imageAnalysis.generatedPrompt}
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-zinc-800 bg-[#0d1017] p-4">
                  <h4 className="font-semibold text-emerald-300 uppercase">
                    STATIC ELEMENTS (Tetap Diam)
                  </h4>
                  <ul className="mt-2 space-y-1 text-zinc-400">
                    {imageAnalysis.staticElements.map((s) => (
                      <li key={s}>• {s}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl border border-zinc-800 bg-[#0d1017] p-4">
                  <h4 className="font-semibold text-cyan-300 uppercase">
                    DYNAMIC ELEMENTS (Bergerak Alami)
                  </h4>
                  <ul className="mt-2 space-y-1 text-zinc-400">
                    {imageAnalysis.dynamicElements.map((d) => (
                      <li key={d}>• {d}</li>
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
