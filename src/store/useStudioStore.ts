"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import {
  DEFAULT_REFERENCE_CAMERA_CONTROL,
  DEFAULT_REFERENCE_WEATHER_CONTROL,
  DEFAULT_STUDIO_CONFIG,
  SCENE_PRESETS,
} from "@/data/knowledge-base";
import {
  buildDeterministicArchitectureVariations,
  buildDeterministicLoopReport,
  buildDeterministicOptimization,
  buildDeterministicPromptOutput,
} from "@/lib/studio-engine";
import type {
  AIStatusResponse,
  ApplicationSettings,
  ArchitectureVariation,
  EnvironmentArchitecture,
  GeminiApiKeyTestReport,
  GeminiErrorDiagnostic,
  GeminiFallbackInfo,
  GeminiFeatureRouting,
  GeminiSingleModelTestResult,
  GeneratedPromptOutput,
  LoopEngineeringReport,
  NavSection,
  PromptLibraryItem,
  PromptOptimizationReport,
  ReferenceCameraControl,
  ReferenceImageAnalysis,
  ReferenceWeatherControl,
  StudioConfiguration,
  VideoConfiguration,
} from "@/types/studio";

const DEFAULT_SETTINGS: ApplicationSettings = {
  uiLanguage: "id",
  promptOutputLanguage: "en",
  analyticTemperature: 0.4,
  automaticModelSelection: true,
  uiDensity: "comfortable",
  autoCheckModelConflicts: true,
  preferStaticCameraForShortLoops: true,
  aiSceneConsistencyOptimizer: true,
  automaticConflictDetection: true,
  automaticPromptCorrection: true,
  automaticRevalidation: true,
  showOptimizationReport: true,
  preserveOriginalConcept: true,
  defaultTargetModel: "auto",
  defaultAspectRatio: "16:9",
  defaultDuration: "8 seconds",
  defaultVisualStyle: "Photorealistic",
  includeNegativePromptByDefault: true,
};

interface StudioState {
  activeNav: NavSection;
  config: StudioConfiguration;
  referenceVideoConfig: VideoConfiguration;
  referenceCameraControl: ReferenceCameraControl;
  referenceWeatherControl: ReferenceWeatherControl;
  generatedOutput: GeneratedPromptOutput | null;
  loopReport: LoopEngineeringReport | null;
  optimizationReport: PromptOptimizationReport | null;
  imageAnalysis: ReferenceImageAnalysis | null;
  architectureVariations: ArchitectureVariation[];
  architectureVariationsMode: "ai" | "deterministic" | null;
  originalArchitectureSnapshot: EnvironmentArchitecture | null;
  appliedVariationId: string | null;
  library: PromptLibraryItem[];
  settings: ApplicationSettings;
  savedGeminiApiKey: string;
  savedBackupGeminiApiKey: string;
  savedGeminiModel: string;
  savedFeatureRouting: Partial<GeminiFeatureRouting>;
  primaryKeyTestReport: GeminiApiKeyTestReport | null;
  backupKeyTestReport: GeminiApiKeyTestReport | null;
  aiStatus: AIStatusResponse | null;
  isInitializingEngine: boolean;
  lastFallbackInfo: GeminiFallbackInfo | null;
  lastDiagnostic: GeminiErrorDiagnostic | null;
  isProcessing: boolean;
  processingLabel: string;
  errorMessage: string | null;
  toastMessage: string | null;

  setActiveNav: (nav: NavSection) => void;
  setConfig: (updater: (prev: StudioConfiguration) => StudioConfiguration) => void;
  setReferenceVideoConfig: (updater: (prev: VideoConfiguration) => VideoConfiguration) => void;
  setReferenceCameraControl: (
    updater: (prev: ReferenceCameraControl) => ReferenceCameraControl
  ) => void;
  setReferenceWeatherControl: (
    updater: (prev: ReferenceWeatherControl) => ReferenceWeatherControl
  ) => void;
  applyPreset: (presetId: string) => void;
  resetConfig: () => void;
  clearError: () => void;
  showToast: (msg: string) => void;
  checkAIStatus: () => Promise<void>;
  setAIStatus: (status: AIStatusResponse | null) => void;
  setIsInitializingEngine: (val: boolean) => void;
  setSavedGeminiCredentials: (
    apiKey: string,
    model: string,
    featureRouting?: Partial<GeminiFeatureRouting>
  ) => void;
  setBackupGeminiApiKey: (apiKey: string) => void;
  setKeyTestReport: (slot: "primary" | "backup", report: GeminiApiKeyTestReport | null) => void;
  updateModelTestResult: (slot: "primary" | "backup", result: GeminiSingleModelTestResult) => void;
  updateAllModelTestResults: (
    slot: "primary" | "backup",
    results: Record<string, GeminiSingleModelTestResult>
  ) => void;
  setSavedFeatureRouting: (routing: Partial<GeminiFeatureRouting>) => void;
  syncSavedGeminiKeyToServer: () => Promise<void>;

  generateWithAI: (action: "analyze-scene" | "generate-prompt") => Promise<void>;
  assembleManualPrompt: () => void;

  engineerLoopWithAI: () => Promise<void>;
  engineerLoopManual: () => void;

  optimizePromptWithAI: (rawPrompt: string) => Promise<void>;
  optimizePromptManual: (rawPrompt: string) => void;

  analyzeReferenceImage: (payload: {
    imageBase64: string;
    mimeType: string;
    imageName: string;
    motionPreference: string;
  }) => Promise<void>;

  generateArchitectureVariationsWithAI: () => Promise<void>;
  generateArchitectureVariationsManual: () => void;
  applyArchitectureVariation: (variationId: string) => void;
  restoreOriginalArchitecture: () => void;

  saveCurrentToLibrary: (customTitle?: string) => void;
  updateLibraryItem: (id: string, patch: Partial<PromptLibraryItem>) => void;
  deleteLibraryItem: (id: string) => void;
  duplicateLibraryItem: (id: string) => void;
  toggleFavorite: (id: string) => void;
  loadLibraryItem: (id: string) => void;

  updateSettings: (patch: Partial<ApplicationSettings>) => void;
}

export const useStudioStore = create<StudioState>()(
  persist(
    (set, get) => ({
      activeNav: "dashboard",
      config: DEFAULT_STUDIO_CONFIG,
      referenceVideoConfig: { ...DEFAULT_STUDIO_CONFIG.video },
      referenceCameraControl: { ...DEFAULT_REFERENCE_CAMERA_CONTROL },
      referenceWeatherControl: { ...DEFAULT_REFERENCE_WEATHER_CONTROL },
      generatedOutput: null,
      loopReport: null,
      optimizationReport: null,
      imageAnalysis: null,
      architectureVariations: [],
      architectureVariationsMode: null,
      originalArchitectureSnapshot: null,
      appliedVariationId: null,
      library: [],
      settings: DEFAULT_SETTINGS,
      savedGeminiApiKey: "",
      savedBackupGeminiApiKey: "",
      savedGeminiModel: "",
      savedFeatureRouting: {},
      primaryKeyTestReport: null,
      backupKeyTestReport: null,
      aiStatus: null,
      isInitializingEngine: false,
      lastFallbackInfo: null,
      lastDiagnostic: null,
      isProcessing: false,
      processingLabel: "",
      errorMessage: null,
      toastMessage: null,

      setActiveNav: (nav) => set({ activeNav: nav, errorMessage: null }),

      setConfig: (updater) =>
        set((state) => {
          const nextConfig = updater(state.config);
          return {
            config: nextConfig,
            generatedOutput:
              state.generatedOutput?.engineMode === "deterministic"
                ? buildDeterministicPromptOutput(nextConfig, state.settings.uiLanguage)
                : state.generatedOutput,
          };
        }),

      setReferenceVideoConfig: (updater) =>
        set((state) => ({
          referenceVideoConfig: updater(state.referenceVideoConfig),
        })),

      setReferenceCameraControl: (updater) =>
        set((state) => {
          const next = updater(state.referenceCameraControl);
          return {
            referenceCameraControl:
              next.movement === "Static Camera"
                ? { ...next, intensity: "Locked / Zero" }
                : next,
          };
        }),

      setReferenceWeatherControl: (updater) =>
        set((state) => ({
          referenceWeatherControl: updater(state.referenceWeatherControl),
        })),

      applyPreset: (presetId) => {
        const preset = SCENE_PRESETS.find((p) => p.id === presetId);
        if (!preset) return;
        set((state) => {
          const nextConfig: StudioConfiguration = {
            ...state.config,
            ...preset.patch,
            architecture: {
              ...state.config.architecture,
              ...(preset.patch.architecture ?? {}),
            },
            motion: {
              ...state.config.motion,
              ...(preset.patch.motion ?? {}),
            },
          };
          return {
            config: nextConfig,
            generatedOutput:
              state.generatedOutput?.engineMode === "deterministic"
                ? buildDeterministicPromptOutput(nextConfig, state.settings.uiLanguage)
                : state.generatedOutput,
            errorMessage: null,
          };
        });
        get().showToast(`Preset "${preset.title}" dimuat ke Studio.`);
      },

      resetConfig: () => {
        const { settings } = get();
        set({
          config: {
            ...DEFAULT_STUDIO_CONFIG,
            targetModel: settings.defaultTargetModel,
            video: {
              ...DEFAULT_STUDIO_CONFIG.video,
              aspectRatio: settings.defaultAspectRatio,
              duration: settings.defaultDuration,
              visualStyle: settings.defaultVisualStyle,
            },
          },
          generatedOutput: null,
          errorMessage: null,
        });
        get().showToast("Konfigurasi studio direset ke default.");
      },

      clearError: () => set({ errorMessage: null }),

      showToast: (msg) => {
        set({ toastMessage: msg });
        setTimeout(() => {
          if (get().toastMessage === msg) {
            set({ toastMessage: null });
          }
        }, 3200);
      },

      checkAIStatus: async () => {
        try {
          const res = await fetch("/api/ai/status", { cache: "no-store" });
          const data = (await res.json()) as AIStatusResponse;
          set({ aiStatus: data });
        } catch {
          set({
            aiStatus: {
              connected: false,
              validated: false,
              apiKeyValid: false,
              engineInitialized: false,
              engineState: "CONNECTION ERROR",
              provider: "none",
              model: null,
              message: "Gagal memeriksa status server AI.",
            },
          });
        }
      },

      setAIStatus: (status) => set({ aiStatus: status }),

      setIsInitializingEngine: (val) => set({ isInitializingEngine: val }),

      setSavedGeminiCredentials: (apiKey, model, featureRouting) =>
        set((state) => ({
          savedGeminiApiKey: apiKey.trim(),
          savedGeminiModel: model.trim(),
          savedFeatureRouting: featureRouting ?? state.savedFeatureRouting,
          primaryKeyTestReport:
            apiKey.trim() === state.savedGeminiApiKey ? state.primaryKeyTestReport : null,
        })),

      setBackupGeminiApiKey: (apiKey) =>
        set((state) => ({
          savedBackupGeminiApiKey: apiKey.trim(),
          backupKeyTestReport:
            apiKey.trim() === state.savedBackupGeminiApiKey ? state.backupKeyTestReport : null,
        })),

      setKeyTestReport: (slot, report) =>
        set(
          slot === "primary"
            ? { primaryKeyTestReport: report }
            : { backupKeyTestReport: report }
        ),

      updateModelTestResult: (slot, result) =>
        set((state) => {
          const current =
            slot === "primary" ? state.primaryKeyTestReport : state.backupKeyTestReport;
          if (!current) return {};
          const updated: GeminiApiKeyTestReport = {
            ...current,
            testedModels: {
              ...current.testedModels,
              [result.modelId]: result,
            },
          };
          return slot === "primary"
            ? { primaryKeyTestReport: updated }
            : { backupKeyTestReport: updated };
        }),

      updateAllModelTestResults: (slot, results) =>
        set((state) => {
          const current =
            slot === "primary" ? state.primaryKeyTestReport : state.backupKeyTestReport;
          if (!current) return {};
          const updated: GeminiApiKeyTestReport = {
            ...current,
            testedModels: {
              ...current.testedModels,
              ...results,
            },
          };
          return slot === "primary"
            ? { primaryKeyTestReport: updated }
            : { backupKeyTestReport: updated };
        }),

      setSavedFeatureRouting: (routing) =>
        set({
          savedFeatureRouting: routing,
        }),

      syncSavedGeminiKeyToServer: async () => {
        const { savedGeminiApiKey, savedFeatureRouting } = get();
        if (!savedGeminiApiKey.trim()) {
          await get().checkAIStatus();
          return;
        }
        set({ isInitializingEngine: true });
        try {
          const statusRes = await fetch("/api/ai/status", { cache: "no-store" });
          const currentStatus = (await statusRes.json()) as AIStatusResponse;
          if (!currentStatus.connected || currentStatus.source === "user-config") {
            const cfgRes = await fetch("/api/ai/config", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                apiKey: savedGeminiApiKey.trim(),
                temperature: get().settings.analyticTemperature ?? 0.4,
                featureRouting: savedFeatureRouting,
              }),
            });
            const cfgData = (await cfgRes.json()) as { status?: AIStatusResponse };
            if (cfgData.status) {
              set({ aiStatus: cfgData.status });
              return;
            }
          }
          set({ aiStatus: currentStatus });
        } catch {
          await get().checkAIStatus();
        } finally {
          set({ isInitializingEngine: false });
        }
      },

      generateWithAI: async (action) => {
        const { config } = get();
        if (!config.sceneDescription.trim()) {
          set({ errorMessage: "Deskripsi adegan wajib diisi sebelum melakukan analisis atau generasi prompt." });
          return;
        }
        set({
          isProcessing: true,
          processingLabel:
            action === "analyze-scene"
              ? "Menganalisis arsitektur ruang & fisika gerak..."
              : "Menyusun prompt video sinematik dengan AI...",
          errorMessage: null,
        });

        try {
          const res = await fetch("/api/ai/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action,
              config,
              uiLanguage: get().settings.uiLanguage,
              geminiConfig: get().savedGeminiApiKey.trim()
                ? {
                    apiKey: get().savedGeminiApiKey.trim(),
                    temperature: get().settings.analyticTemperature ?? 0.4,
                    featureRouting: get().savedFeatureRouting,
                    availableModels:
                      get().primaryKeyTestReport?.availableModels ??
                      get().aiStatus?.availableModels,
                  }
                : undefined,
            }),
          });
          const data = (await res.json()) as {
            output?: GeneratedPromptOutput;
            fallbackInfo?: GeminiFallbackInfo;
            diagnostic?: GeminiErrorDiagnostic;
            error?: string;
          };
          if (!res.ok || !data.output) {
            set({ lastDiagnostic: data.diagnostic ?? null, lastFallbackInfo: null });
            throw new Error(data.error || "Gagal menghasilkan prompt AI.");
          }
          set({
            generatedOutput: data.output,
            lastFallbackInfo: data.fallbackInfo ?? null,
            lastDiagnostic: null,
            isProcessing: false,
            processingLabel: "",
          });
          get().showToast(
            data.fallbackInfo?.usedFallback
              ? `FALLBACK ACTIVE: ${data.fallbackInfo.originalModel} -> ${data.fallbackInfo.fallbackModel}`
              : "Prompt AI berhasil dibuat."
          );
        } catch (err) {
          set({
            isProcessing: false,
            processingLabel: "",
            errorMessage: err instanceof Error ? err.message : "Terjadi kesalahan saat memanggil AI.",
          });
        }
      },

      assembleManualPrompt: () => {
        const { config, settings } = get();
        const lang = settings.uiLanguage;
        if (!config.sceneDescription.trim()) {
          set({
            errorMessage:
              lang === "en"
                ? "Scene description is required to assemble a prompt."
                : "Deskripsi adegan wajib diisi untuk merakit prompt.",
          });
          return;
        }
        const output = buildDeterministicPromptOutput(config, lang);
        set({ generatedOutput: output, errorMessage: null });
        get().showToast(
          lang === "en"
            ? "Prompt assembled in Deterministic Manual Mode."
            : "Prompt berhasil dirakit dalam Mode Deterministik Manual."
        );
      },

      engineerLoopWithAI: async () => {
        const { config } = get();
        set({
          isProcessing: true,
          processingLabel: "Mengevaluasi kontinuitas frame awal-akhir & batas loop...",
          errorMessage: null,
        });
        try {
          const res = await fetch("/api/ai/loop", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              config,
              uiLanguage: get().settings.uiLanguage,
              geminiConfig: get().savedGeminiApiKey.trim()
                ? {
                    apiKey: get().savedGeminiApiKey.trim(),
                    temperature: get().settings.analyticTemperature ?? 0.4,
                    featureRouting: get().savedFeatureRouting,
                    availableModels:
                      get().primaryKeyTestReport?.availableModels ??
                      get().aiStatus?.availableModels,
                  }
                : undefined,
            }),
          });
          const data = (await res.json()) as {
            report?: LoopEngineeringReport;
            fallbackInfo?: GeminiFallbackInfo;
            diagnostic?: GeminiErrorDiagnostic;
            error?: string;
          };
          if (!res.ok || !data.report) {
            set({ lastDiagnostic: data.diagnostic ?? null, lastFallbackInfo: null });
            throw new Error(data.error || "Gagal menjalankan Seamless Loop Engineer AI.");
          }
          set({
            loopReport: data.report,
            lastFallbackInfo: data.fallbackInfo ?? null,
            lastDiagnostic: null,
            isProcessing: false,
            processingLabel: "",
          });
          get().showToast(
            data.fallbackInfo?.usedFallback
              ? `FALLBACK ACTIVE: ${data.fallbackInfo.originalModel} -> ${data.fallbackInfo.fallbackModel}`
              : "Analisis Seamless Loop AI selesai."
          );
        } catch (err) {
          set({
            isProcessing: false,
            processingLabel: "",
            errorMessage: err instanceof Error ? err.message : "Gagal menjalankan Loop Engineer.",
          });
        }
      },

      engineerLoopManual: () => {
        const { config, settings } = get();
        const report = buildDeterministicLoopReport(config, settings.uiLanguage);
        set({ loopReport: report, errorMessage: null });
        get().showToast(
          settings.uiLanguage === "en"
            ? "Deterministic Seamless Loop evaluation complete."
            : "Evaluasi Seamless Loop deterministik selesai."
        );
      },

      optimizePromptWithAI: async (rawPrompt) => {
        if (!rawPrompt.trim()) {
          set({ errorMessage: "Tempel prompt video yang ingin dioptimasi terlebih dahulu." });
          return;
        }
        set({
          isProcessing: true,
          processingLabel: "Mengaudit konflik kamera, konsistensi temporal & artefak...",
          errorMessage: null,
        });
        try {
          const res = await fetch("/api/ai/optimize", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              rawPrompt,
              config: get().config,
              uiLanguage: get().settings.uiLanguage,
              geminiConfig: get().savedGeminiApiKey.trim()
                ? {
                    apiKey: get().savedGeminiApiKey.trim(),
                    temperature: get().settings.analyticTemperature ?? 0.4,
                    featureRouting: get().savedFeatureRouting,
                    availableModels:
                      get().primaryKeyTestReport?.availableModels ??
                      get().aiStatus?.availableModels,
                  }
                : undefined,
            }),
          });
          const data = (await res.json()) as {
            report?: PromptOptimizationReport;
            fallbackInfo?: GeminiFallbackInfo;
            diagnostic?: GeminiErrorDiagnostic;
            error?: string;
          };
          if (!res.ok || !data.report) {
            set({ lastDiagnostic: data.diagnostic ?? null, lastFallbackInfo: null });
            throw new Error(data.error || "Gagal mengoptimasi prompt.");
          }
          set({
            optimizationReport: data.report,
            lastFallbackInfo: data.fallbackInfo ?? null,
            lastDiagnostic: null,
            isProcessing: false,
            processingLabel: "",
          });
          get().showToast(
            data.fallbackInfo?.usedFallback
              ? `FALLBACK ACTIVE: ${data.fallbackInfo.originalModel} -> ${data.fallbackInfo.fallbackModel}`
              : "Prompt berhasil dioptimasi dengan AI."
          );
        } catch (err) {
          set({
            isProcessing: false,
            processingLabel: "",
            errorMessage: err instanceof Error ? err.message : "Gagal mengoptimasi prompt.",
          });
        }
      },

      optimizePromptManual: (rawPrompt) => {
        const { config, settings } = get();
        if (!rawPrompt.trim()) {
          set({
            errorMessage:
              settings.uiLanguage === "en"
                ? "Paste a video prompt to audit first."
                : "Tempel prompt video yang ingin diaudit terlebih dahulu.",
          });
          return;
        }
        const report = buildDeterministicOptimization(rawPrompt, config, settings.uiLanguage);
        set({ optimizationReport: report, errorMessage: null });
        get().showToast(
          settings.uiLanguage === "en"
            ? "Deterministic audit & optimization complete."
            : "Audit & optimasi deterministik selesai."
        );
      },

      analyzeReferenceImage: async (payload) => {
        set({
          isProcessing: true,
          processingLabel: "Menganalisis komposisi, elemen statis & dinamis dari gambar referensi...",
          errorMessage: null,
        });
        try {
          const res = await fetch("/api/ai/analyze-image", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...payload,
              targetModel: get().config.targetModel,
              uiLanguage: get().settings.uiLanguage,
              videoConfig: get().referenceVideoConfig,
              cameraControl: get().referenceCameraControl,
              weatherControl: get().referenceWeatherControl,
              geminiConfig: get().savedGeminiApiKey.trim()
                ? {
                    apiKey: get().savedGeminiApiKey.trim(),
                    temperature: get().settings.analyticTemperature ?? 0.4,
                    featureRouting: get().savedFeatureRouting,
                    availableModels:
                      get().primaryKeyTestReport?.availableModels ??
                      get().aiStatus?.availableModels,
                  }
                : undefined,
            }),
          });
          const data = (await res.json()) as {
            analysis?: ReferenceImageAnalysis;
            fallbackInfo?: GeminiFallbackInfo;
            diagnostic?: GeminiErrorDiagnostic;
            error?: string;
          };
          if (!res.ok || !data.analysis) {
            set({ lastDiagnostic: data.diagnostic ?? null, lastFallbackInfo: null });
            throw new Error(data.error || "Gagal menganalisis gambar referensi.");
          }
          set({
            imageAnalysis: data.analysis,
            lastFallbackInfo: data.fallbackInfo ?? null,
            lastDiagnostic: null,
            isProcessing: false,
            processingLabel: "",
          });
          get().showToast(
            data.fallbackInfo?.usedFallback
              ? `FALLBACK ACTIVE: ${data.fallbackInfo.originalModel} -> ${data.fallbackInfo.fallbackModel}`
              : "Analisis gambar referensi selesai."
          );
        } catch (err) {
          set({
            isProcessing: false,
            processingLabel: "",
            errorMessage: err instanceof Error ? err.message : "Gagal menganalisis gambar.",
          });
        }
      },

      generateArchitectureVariationsWithAI: async () => {
        const { config, settings } = get();
        const lang = settings.uiLanguage;
        if (!config.sceneDescription.trim()) {
          set({
            errorMessage:
              lang === "en"
                ? "Scene description is required before generating architecture variations."
                : "Deskripsi adegan (bagian A & B) wajib diisi sebelum membuat 5 variasi.",
          });
          return;
        }

        set({
          isProcessing: true,
          processingLabel:
            lang === "en"
              ? "Generating 5 Creative Mode Environmental Architecture Variations..."
              : "Menghasilkan 5 Variasi Arsitektur Lingkungan (Creative Mode)...",
          errorMessage: null,
        });

        try {
          const res = await fetch("/api/ai/architecture-variations", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              config,
              uiLanguage: lang,
              geminiConfig: get().savedGeminiApiKey.trim()
                ? {
                    apiKey: get().savedGeminiApiKey.trim(),
                    temperature: get().settings.analyticTemperature ?? 0.4,
                    featureRouting: get().savedFeatureRouting,
                    availableModels:
                      get().primaryKeyTestReport?.availableModels ??
                      get().aiStatus?.availableModels,
                  }
                : undefined,
            }),
          });
          const data = (await res.json()) as {
            variations?: ArchitectureVariation[];
            fallbackInfo?: GeminiFallbackInfo;
            diagnostic?: GeminiErrorDiagnostic;
            error?: string;
          };
          if (!res.ok || !data.variations) {
            set({ lastDiagnostic: data.diagnostic ?? null, lastFallbackInfo: null });
            throw new Error(data.error || "Gagal menghasilkan 5 variasi arsitektur.");
          }
          set({
            architectureVariations: data.variations,
            architectureVariationsMode: "ai",
            lastFallbackInfo: data.fallbackInfo ?? null,
            lastDiagnostic: null,
            isProcessing: false,
            processingLabel: "",
          });
          get().showToast(
            lang === "en"
              ? "5 Creative Mode architecture variations generated."
              : "5 variasi arsitektur lingkungan (Creative Mode) berhasil dibuat."
          );
        } catch (err) {
          set({
            isProcessing: false,
            processingLabel: "",
            errorMessage:
              err instanceof Error ? err.message : "Gagal membuat variasi arsitektur.",
          });
        }
      },

      generateArchitectureVariationsManual: () => {
        const { config, settings } = get();
        const lang = settings.uiLanguage;
        if (!config.sceneDescription.trim()) {
          set({
            errorMessage:
              lang === "en"
                ? "Scene description is required to create variations."
                : "Deskripsi adegan wajib diisi untuk membuat variasi.",
          });
          return;
        }
        const variations = buildDeterministicArchitectureVariations(config, lang);
        set({
          architectureVariations: variations,
          architectureVariationsMode: "deterministic",
          errorMessage: null,
        });
        get().showToast(
          lang === "en"
            ? "5 local Creative Mode architecture variations assembled."
            : "5 variasi arsitektur lokal (Creative Mode) berhasil dirakit."
        );
      },

      applyArchitectureVariation: (variationId) => {
        const {
          architectureVariations,
          config,
          originalArchitectureSnapshot,
          generatedOutput,
          settings,
        } = get();
        const target = architectureVariations.find((v) => v.id === variationId);
        if (!target) return;

        const snapshot =
          originalArchitectureSnapshot ??
          (JSON.parse(JSON.stringify(config.architecture)) as EnvironmentArchitecture);

        const nextConfig: StudioConfiguration = {
          ...config,
          architecture: { ...target.architecture },
        };

        set({
          originalArchitectureSnapshot: snapshot,
          appliedVariationId: target.id,
          config: nextConfig,
          generatedOutput:
            generatedOutput?.engineMode === "deterministic"
              ? buildDeterministicPromptOutput(nextConfig, settings.uiLanguage)
              : generatedOutput,
        });

        get().showToast(
          settings.uiLanguage === "en"
            ? `Applied variation: ${target.title}`
            : `Variasi "${target.title}" diterapkan ke 10 parameter Arsitektur Lingkungan.`
        );
      },

      restoreOriginalArchitecture: () => {
        const { originalArchitectureSnapshot, config, generatedOutput, settings } = get();
        if (!originalArchitectureSnapshot) return;
        const nextConfig: StudioConfiguration = {
          ...config,
          architecture: { ...originalArchitectureSnapshot },
        };
        set({
          config: nextConfig,
          originalArchitectureSnapshot: null,
          appliedVariationId: null,
          generatedOutput:
            generatedOutput?.engineMode === "deterministic"
              ? buildDeterministicPromptOutput(nextConfig, settings.uiLanguage)
              : generatedOutput,
        });
        get().showToast(
          settings.uiLanguage === "en"
            ? "Restored original Environmental Architecture."
            : "Arsitektur Lingkungan dikembalikan ke nilai Original."
        );
      },

      saveCurrentToLibrary: (customTitle) => {
        const { config, generatedOutput, library } = get();
        const outputToSave = generatedOutput ?? buildDeterministicPromptOutput(config);
        const now = new Date().toISOString();
        const item: PromptLibraryItem = {
          id: `lib-${Date.now()}`,
          title: customTitle?.trim() || outputToSave.projectIdentity.videoTitle,
          category: config.sceneCategory,
          isFavorite: false,
          createdAt: now,
          updatedAt: now,
          tags: [config.weather, config.camera.movement, config.loop.mode],
          configuration: JSON.parse(JSON.stringify(config)) as StudioConfiguration,
          output: outputToSave,
        };
        set({ library: [item, ...library] });
        get().showToast(`"${item.title}" disimpan ke Prompt Library.`);
      },

      updateLibraryItem: (id, patch) => {
        set((state) => ({
          library: state.library.map((item) =>
            item.id === id ? { ...item, ...patch, updatedAt: new Date().toISOString() } : item
          ),
        }));
        get().showToast("Item Prompt Library diperbarui.");
      },

      deleteLibraryItem: (id) => {
        set((state) => ({
          library: state.library.filter((item) => item.id !== id),
        }));
        get().showToast("Prompt dihapus dari Library.");
      },

      duplicateLibraryItem: (id) => {
        const target = get().library.find((i) => i.id === id);
        if (!target) return;
        const now = new Date().toISOString();
        const copy: PromptLibraryItem = {
          ...JSON.parse(JSON.stringify(target)),
          id: `lib-${Date.now()}`,
          title: `${target.title} (Salinan)`,
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({ library: [copy, ...state.library] }));
        get().showToast("Prompt berhasil diduplikasi.");
      },

      toggleFavorite: (id) => {
        set((state) => ({
          library: state.library.map((item) =>
            item.id === id ? { ...item, isFavorite: !item.isFavorite } : item
          ),
        }));
      },

      loadLibraryItem: (id) => {
        const target = get().library.find((i) => i.id === id);
        if (!target) return;
        set({
          config: JSON.parse(JSON.stringify(target.configuration)) as StudioConfiguration,
          generatedOutput: target.output,
          activeNav: "creator",
          errorMessage: null,
        });
        get().showToast(`"${target.title}" dimuat ke Studio Creator.`);
      },

      updateSettings: (patch) => {
        set((state) => ({
          settings: { ...state.settings, ...patch },
        }));
        get().showToast("Pengaturan aplikasi disimpan.");
      },
    }),
    {
      name: "scls_studio_storage_v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        config: state.config,
        referenceVideoConfig: state.referenceVideoConfig,
        referenceCameraControl: state.referenceCameraControl,
        referenceWeatherControl: state.referenceWeatherControl,
        generatedOutput: state.generatedOutput,
        library: state.library,
        settings: state.settings,
        savedGeminiApiKey: state.savedGeminiApiKey,
        savedBackupGeminiApiKey: state.savedBackupGeminiApiKey,
        savedGeminiModel: state.savedGeminiModel,
        savedFeatureRouting: state.savedFeatureRouting,
        primaryKeyTestReport: state.primaryKeyTestReport,
        backupKeyTestReport: state.backupKeyTestReport,
      }),
    }
  )
);
