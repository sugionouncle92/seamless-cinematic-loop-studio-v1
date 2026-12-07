"use client";

import React from "react";
import {
  Cpu,
  Eye,
  EyeOff,
  FlaskConical,
  KeyRound,
  Loader2,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { useTranslation } from "@/lib/i18n";
import { useStudioStore } from "@/store/useStudioStore";
import { selectClass } from "@/components/ui/StudioPrimitives";
import type {
  AIStatusResponse,
  GeminiApiKeyTestReport,
  GeminiFeatureRouting,
  GeminiModelInfo,
} from "@/types/studio";

export function GeminiKeyValidatorCard() {
  const { lang } = useTranslation();
  const isEn = lang === "en";

  const {
    settings,
    updateSettings,
    aiStatus,
    lastFallbackInfo,
    savedGeminiApiKey,
    savedGeminiModel,
    primaryKeyTestReport,
    setSavedGeminiCredentials,
    setKeyTestReport,
    setIsInitializingEngine,
    setSavedFeatureRouting,
    setAIStatus,
    checkAIStatus,
    showToast,
  } = useStudioStore();

  const storedKey = savedGeminiApiKey;
  const report = primaryKeyTestReport;

  const [inputVal, setInputVal] = React.useState(storedKey || "");
  const [showKey, setShowKey] = React.useState(false);
  const [selectedModel, setSelectedModel] = React.useState(savedGeminiModel || "");
  const [autoSelect, setAutoSelect] = React.useState<boolean>(
    settings.automaticModelSelection ?? true
  );
  const [temperature, setTemperature] = React.useState<number>(
    typeof settings.analyticTemperature === "number" ? settings.analyticTemperature : 0.4
  );

  const [testingKey, setTestingKey] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [localError, setLocalError] = React.useState<string | null>(null);

  React.useEffect(() => {
    setInputVal(storedKey || "");
    setLocalError(null);
  }, [storedKey]);

  React.useEffect(() => {
    if (report?.recommendedModel && !selectedModel) {
      setSelectedModel(report.recommendedModel);
    } else if (aiStatus?.model && !selectedModel) {
      setSelectedModel(aiStatus.model);
    }
  }, [report, aiStatus?.model, selectedModel]);

  const rawModels: GeminiModelInfo[] =
    report?.availableModels && report.availableModels.length > 0
      ? report.availableModels
      : aiStatus?.availableModels ?? [];

  const detectedModels = rawModels.filter((m) => m.availabilityStatus === "available");

  const recommendedFreeModels = detectedModels.filter(
    (m) =>
      m.tierCategory === "RECOMMENDED FREE TIER" ||
      (!m.tierCategory && m.freeTierPreferred)
  );
  const availableFreeModels = detectedModels.filter(
    (m) =>
      m.tierCategory === "FREE TIER AVAILABLE" ||
      (!m.tierCategory && !m.freeTierPreferred && !m.actualModelId.toLowerCase().includes("pro"))
  );
  const paidModels = detectedModels.filter(
    (m) =>
      m.tierCategory === "PAID / BILLING REQUIRED" ||
      (!m.tierCategory && m.actualModelId.toLowerCase().includes("pro"))
  );

  const freeTierCount = recommendedFreeModels.length + availableFreeModels.length;
  const paidCount = paidModels.length;
  const recommendedId =
    report?.recommendedModel ||
    aiStatus?.recommendations?.bestOverall ||
    recommendedFreeModels[0]?.actualModelId ||
    detectedModels[0]?.actualModelId ||
    "";

  const isConnected = Boolean(aiStatus?.connected && aiStatus?.validated);

  const handleInputChange = (val: string) => {
    setInputVal(val);
    setLocalError(null);
    if (report) {
      setKeyTestReport("primary", null);
    }
  };

  const runConnectionTest = async () => {
    setLocalError(null);
    const trimmed = inputVal.trim();
    if (!trimmed) {
      setLocalError(
        isEn
          ? "Please enter an API Key before testing."
          : "Kolom API Key wajib diisi sebelum menguji koneksi."
      );
      return;
    }

    setTestingKey(true);
    setIsInitializingEngine(true);
    try {
      const res = await fetch("/api/ai/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "key",
          apiKey: trimmed,
          keySlot: "primary",
          modelId: autoSelect ? undefined : selectedModel || undefined,
          syncActiveEngine: true,
          keyLabel: "Google Gemini BYOK",
        }),
      });
      const data = (await res.json()) as {
        report?: GeminiApiKeyTestReport;
        status?: AIStatusResponse;
        error?: string;
      };
      if (!data.report) {
        throw new Error(
          data.error || (isEn ? "Connection test failed." : "Pengujian koneksi gagal.")
        );
      }
      setKeyTestReport("primary", data.report);
      if (data.report.recommendedModel && autoSelect) {
        setSelectedModel(data.report.recommendedModel);
      }
      if (data.report.status !== "CONNECTED / VALID" && data.report.errorMessage) {
        setLocalError(`${data.report.status}: ${data.report.errorMessage}`);
      }
      if (data.status) {
        setAIStatus(data.status);
      } else {
        await checkAIStatus();
      }
      showToast(
        data.report.status === "CONNECTED / VALID"
          ? `${isEn ? "Connected" : "Terhubung"} · ${data.report.detectedCount} model terdeteksi (${data.report.recommendedModel || "-"}).`
          : data.report.status
      );
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : "Gagal menguji koneksi.");
    } finally {
      setTestingKey(false);
      setIsInitializingEngine(false);
    }
  };

  const handleSaveSettings = async () => {
    setLocalError(null);
    const trimmed = inputVal.trim();
    if (!trimmed) {
      setLocalError(
        isEn ? "Enter an API Key before saving." : "Masukkan API Key sebelum menyimpan."
      );
      return;
    }

    setSaving(true);
    setIsInitializingEngine(true);
    try {
      updateSettings({
        analyticTemperature: temperature,
        automaticModelSelection: autoSelect,
      });

      let nextRouting: Partial<GeminiFeatureRouting> = {};
      if (!autoSelect && selectedModel) {
        nextRouting = {
          analyzeScene: selectedModel,
          sceneGeneration: selectedModel,
          promptOptimization: selectedModel,
          loopEngineering: selectedModel,
          visionAnalysis: selectedModel,
          motionAnalysis: selectedModel,
          temporalAnalysis: selectedModel,
        };
      }

      setSavedFeatureRouting(nextRouting);

      const res = await fetch("/api/ai/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          apiKey: trimmed,
          temperature,
          featureRouting: nextRouting,
        }),
      });
      const data = (await res.json()) as { status?: AIStatusResponse; error?: string };
      if (!res.ok || !data.status) {
        if (data.status) {
          setAIStatus(data.status);
        } else {
          await checkAIStatus();
        }
        throw new Error(
          data.error ||
            (isEn
              ? "Failed to validate and save API settings."
              : "Gagal memvalidasi & menyimpan pengaturan API.")
        );
      }

      const activeModel =
        (!autoSelect && selectedModel) || data.status.model || "";
      if (autoSelect && data.status.model) {
        setSelectedModel(data.status.model);
      }
      setSavedGeminiCredentials(
        trimmed,
        activeModel,
        autoSelect ? data.status.featureRouting ?? {} : nextRouting
      );
      setAIStatus(data.status);
      showToast(
        isEn
          ? `Settings saved (${data.status.availableModels?.length ?? 0} models ready).`
          : `Pengaturan disimpan (${data.status.availableModels?.length ?? 0} model siap digunakan).`
      );
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : "Gagal menyimpan pengaturan.");
    } finally {
      setSaving(false);
      setIsInitializingEngine(false);
    }
  };

  const handleResetToDefault = async () => {
    setLocalError(null);
    setAutoSelect(true);
    setTemperature(0.4);
    updateSettings({
      analyticTemperature: 0.4,
      automaticModelSelection: true,
    });
    setSavedFeatureRouting({});

    if (aiStatus?.apiKeyValid && inputVal.trim()) {
      setIsInitializingEngine(true);
      try {
        const res = await fetch("/api/ai/config", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ resetAuto: true }),
        });
        const data = (await res.json()) as { status?: AIStatusResponse };
        if (data.status) {
          setAIStatus(data.status);
        } else {
          await checkAIStatus();
        }
      } finally {
        setIsInitializingEngine(false);
      }
    }
    showToast(
      isEn
        ? "API & model settings reset to defaults."
        : "Pengaturan API & model dikembalikan ke default."
    );
  };

  const handleCancel = () => {
    setInputVal(storedKey || "");
    setAutoSelect(settings.automaticModelSelection ?? true);
    setTemperature(
      typeof settings.analyticTemperature === "number" ? settings.analyticTemperature : 0.4
    );
    setSelectedModel(savedGeminiModel || recommendedId);
    setLocalError(null);
    showToast(isEn ? "Changes cancelled." : "Perubahan dibatalkan.");
  };

  return (
    <section className="rounded-2xl border border-zinc-800/90 bg-[#0d1118]/95 p-5 shadow-[0_14px_40px_rgba(0,0,0,0.45)] sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800/80 pb-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-blue-500/30 bg-blue-500/15">
            <KeyRound className="h-5 w-5 text-blue-400" />
          </div>
          <div>
            <h3 className="text-base font-bold tracking-wide text-white uppercase">
              {isEn ? "API & SETTINGS" : "API & PENGATURAN"}
            </h3>
            <p className="mt-0.5 text-xs text-zinc-400">
              {isEn
                ? "Google Gemini Key Management (BYOK) & Model Configuration"
                : "Manajemen Kunci Google Gemini (BYOK) & Konfigurasi Model"}
            </p>
          </div>
        </div>

        <span
          className={`rounded-lg border px-3 py-1 text-xs font-semibold ${
            isConnected
              ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
              : "border-zinc-700 bg-zinc-800/80 text-zinc-400"
          }`}
        >
          {isConnected
            ? isEn
              ? "Connected"
              : "Terhubung"
            : isEn
              ? "Not Connected"
              : "Tidak Terhubung"}
        </span>
      </div>

      <div className="mt-5 space-y-6">
        {/* A. GOOGLE GEMINI API KEY (BYOK) */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-semibold tracking-wider text-zinc-200 uppercase">
              A. GOOGLE GEMINI API KEY (BYOK)
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={testingKey || !inputVal.trim()}
                onClick={runConnectionTest}
                className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-blue-300 disabled:opacity-40"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${testingKey ? "animate-spin" : ""}`} />
                {isEn ? "Re-detect" : "Deteksi Ulang"}
              </button>
              <button
                type="button"
                disabled={testingKey || saving}
                onClick={runConnectionTest}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-blue-500/40 bg-blue-500/15 px-3 py-1 text-xs font-semibold text-blue-300 hover:bg-blue-500/25 disabled:opacity-50"
              >
                {testingKey ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <FlaskConical className="h-3.5 w-3.5" />
                )}
                {isEn ? "Test Connection" : "Uji Koneksi"}
              </button>
            </div>
          </div>

          <div className="relative">
            <input
              type={showKey ? "text" : "password"}
              value={inputVal}
              onChange={(e) => handleInputChange(e.target.value)}
              placeholder="AIzaSy..."
              autoComplete="off"
              className="w-full rounded-xl border border-zinc-700/80 bg-[#080b10] px-4 py-3 pr-11 font-mono text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/40"
            />
            <button
              type="button"
              onClick={() => setShowKey((s) => !s)}
              className="absolute top-3 right-3 cursor-pointer rounded p-1 text-zinc-400 hover:text-zinc-200"
              aria-label={showKey ? "Hide API Key" : "Show API Key"}
            >
              {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
              {isEn
                ? "Prioritizes Free Tier models automatically. Stored locally in your browser."
                : "Memprioritaskan model Free Tier secara otomatis. Disimpan lokal di browser Anda."}
            </span>
            <span className="font-medium text-blue-300">
              {detectedModels.length > 0
                ? isEn
                  ? `${detectedModels.length} models detected (${freeTierCount} Free Tier)`
                  : `${detectedModels.length} model terdeteksi (${freeTierCount} Free Tier)`
                : isEn
                  ? "0 models detected"
                  : "0 model terdeteksi"}
            </span>
          </div>
        </div>

        {/* B. MODEL GEMINI TERSEDIA */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-blue-400" />
              <label className="text-xs font-semibold tracking-wider text-zinc-200 uppercase">
                {isEn
                  ? `B. AVAILABLE GEMINI MODELS (${detectedModels.length})`
                  : `B. MODEL GEMINI TERSEDIA (${detectedModels.length})`}
              </label>
            </div>
            <span className="text-[11px] font-mono text-zinc-400">
              {isEn ? "Active:" : "Aktif:"}{" "}
              <strong className="text-blue-300">
                {autoSelect ? aiStatus?.model || recommendedId || "-" : selectedModel || recommendedId || "-"}
              </strong>
            </span>
          </div>

          <select
            value={selectedModel || recommendedId}
            onChange={(e) => {
              const nextModel = e.target.value;
              setSelectedModel(nextModel);
            }}
            disabled={detectedModels.length === 0 || autoSelect}
            className={`${selectClass} rounded-xl border-zinc-700/80 bg-[#080b10] py-2.5 disabled:opacity-60`}
          >
            {detectedModels.length === 0 ? (
              <option value="">
                {isEn
                  ? "Test connection to detect available models..."
                  : "Klik Uji Koneksi untuk mendeteksi model tersedia..."}
              </option>
            ) : (
              <>
                {recommendedFreeModels.length > 0 && (
                  <optgroup label="A. ⭐ RECOMMENDED FREE TIER">
                    {recommendedFreeModels.map((m) => (
                      <option key={m.actualModelId} value={m.actualModelId}>
                        ★ RECOMMENDED · FREE TIER — {m.displayName} ({m.actualModelId})
                      </option>
                    ))}
                  </optgroup>
                )}
                {availableFreeModels.length > 0 && (
                  <optgroup label="B. FREE TIER AVAILABLE">
                    {availableFreeModels.map((m) => (
                      <option key={m.actualModelId} value={m.actualModelId}>
                        FREE TIER — {m.displayName} ({m.actualModelId})
                      </option>
                    ))}
                  </optgroup>
                )}
                {paidModels.length > 0 && (
                  <optgroup label="C. PAID / BILLING REQUIRED">
                    {paidModels.map((m) => (
                      <option key={m.actualModelId} value={m.actualModelId}>
                        PAID — {m.displayName} ({m.actualModelId})
                      </option>
                    ))}
                  </optgroup>
                )}
              </>
            )}
          </select>

          {/* Compact Status & Tier Summary */}
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <span className="rounded-md border border-zinc-800 bg-[#080b10] px-2 py-1 text-zinc-300">
              Total: <strong>{detectedModels.length}</strong>
            </span>
            <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 text-emerald-300">
              Free Tier: <strong>{freeTierCount}</strong>
            </span>
            <span className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-1 text-amber-300">
              Paid / Billing: <strong>{paidCount}</strong>
            </span>
            <span className="rounded-md border border-blue-500/30 bg-blue-500/10 px-2 py-1 text-blue-300">
              Auto Selection: <strong>{autoSelect ? (isEn ? "ON" : "Aktif") : (isEn ? "OFF" : "Nonaktif")}</strong>
            </span>
            <span className="rounded-md border border-zinc-800 bg-[#080b10] px-2 py-1 text-zinc-300">
              Fallback:{" "}
              <strong>
                {lastFallbackInfo?.usedFallback
                  ? `${lastFallbackInfo.originalModel} → ${lastFallbackInfo.fallbackModel}`
                  : isEn
                    ? "Ready (Free Tier)"
                    : "Siaga (Prioritas Free Tier)"}
              </strong>
            </span>
          </div>
        </div>

        {/* C. KONFIGURASI OTOMATIS MODEL */}
        <div className="flex items-center justify-between gap-4 rounded-xl border border-zinc-800/80 bg-[#080b10] px-4 py-3.5">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-blue-400" />
              <span className="text-xs font-semibold tracking-wider text-zinc-200 uppercase">
                {isEn ? "C. AUTOMATIC MODEL CONFIGURATION" : "C. KONFIGURASI OTOMATIS MODEL"}
              </span>
            </div>
            <p className="text-xs text-zinc-400">
              {autoSelect
                ? isEn
                  ? "Active: Automatically selects the best Free-Tier model per feature with quota fallback."
                  : "Aktif: Memilih model Free Tier terbaik per fitur secara otomatis & fallback jika kuota habis."
                : isEn
                  ? "Inactive: Uses the manually selected model from the dropdown above."
                  : "Nonaktif: Menggunakan model yang Anda pilih secara manual pada dropdown di atas."}
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={autoSelect}
            onClick={() => setAutoSelect((v) => !v)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
              autoSelect ? "bg-blue-600" : "bg-zinc-700"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                autoSelect ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>

        {/* D. ANALYTIC TEMPERATURE */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-blue-400" />
              <label className="text-xs font-semibold tracking-wider text-zinc-200 uppercase">
                D. ANALYTIC TEMPERATURE
              </label>
            </div>
            <span className="font-mono text-sm font-semibold text-blue-400">
              {temperature.toFixed(2)}
            </span>
          </div>

          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={temperature}
            onChange={(e) => setTemperature(parseFloat(e.target.value))}
            className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-zinc-800 accent-blue-500"
          />

          <div className="flex justify-between text-[11px] text-zinc-500">
            <span>{isEn ? "0.0 (High Precision)" : "0.0 (Presisi & Objektif Tinggi)"}</span>
            <span>{isEn ? "0.2 (Recommended)" : "0.2 (Direkomendasikan)"}</span>
            <span>{isEn ? "1.0 (More Exploratory)" : "1.0 (Lebih Eksploratif)"}</span>
          </div>
        </div>

        {localError && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
            {localError}
          </div>
        )}

        {/* Action Buttons: Reset ke Default, Batal, Simpan Pengaturan */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800/80 pt-4">
          <button
            type="button"
            disabled={saving || testingKey}
            onClick={handleResetToDefault}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-zinc-700 bg-[#151b26] px-4 py-2.5 text-xs font-medium text-zinc-200 transition hover:bg-[#1d2534] disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {isEn ? "Reset to Default" : "Reset ke Default"}
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleCancel}
              className="cursor-pointer rounded-xl border border-zinc-800 px-4 py-2.5 text-xs font-medium text-zinc-300 transition hover:bg-zinc-800/70"
            >
              {isEn ? "Cancel" : "Batal"}
            </button>

            <button
              type="button"
              disabled={saving || testingKey}
              onClick={handleSaveSettings}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-500 disabled:opacity-50"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
              {isEn ? "Save Settings" : "Simpan Pengaturan"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
