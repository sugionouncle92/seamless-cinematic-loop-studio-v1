import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { MASTER_DIRECTOR_SYSTEM_PROMPT } from "@/data/knowledge-base";
import {
  annotateModelSelectionStatus,
  buildModelRecommendations,
  classifyGeminiHttpError,
  fetchOfficialGeminiModels,
  rankModelsForFeature,
  selectIntelligentFeatureRouting,
} from "@/lib/gemini-models";
import type {
  AIEngineDiagnosticState,
  AIStatusResponse,
  GeminiErrorDiagnostic,
  GeminiFallbackInfo,
  GeminiFeatureKey,
  GeminiFeatureRouting,
  GeminiModelInfo,
  GeminiStatusBadge,
} from "@/types/studio";

const PRIMARY_CONFIG_PATH = path.join(process.cwd(), ".scls-ai-config.json");
const TMP_CONFIG_PATH = path.join(os.tmpdir(), ".scls-ai-config.json");
let memoryServerConfig: ServerAIConfigFile | null = null;

interface ServerAIConfigFile {
  geminiApiKey?: string;
  validated?: boolean;
  apiKeyValid?: boolean;
  engineInitialized?: boolean;
  engineState?: AIEngineDiagnosticState;
  lastValidatedAt?: string | null;
  engineError?: string | null;
  temperature?: number;
  availableModels?: GeminiModelInfo[];
  featureRouting?: Partial<GeminiFeatureRouting>;
  lastError?: GeminiErrorDiagnostic | null;
}

function persistServerAIConfigFile(payload: ServerAIConfigFile): void {
  memoryServerConfig = payload;
  const serialized = JSON.stringify(payload, null, 2);
  try {
    fs.writeFileSync(PRIMARY_CONFIG_PATH, serialized, "utf-8");
    return;
  } catch {
    // Read-only deployment filesystems (e.g. Netlify /var/task) fall back to os.tmpdir()
  }
  try {
    fs.writeFileSync(TMP_CONFIG_PATH, serialized, "utf-8");
  } catch {
    // Keep memoryServerConfig as fallback if filesystem is completely locked
  }
}

export function readServerAIConfig(): ServerAIConfigFile | null {
  for (const candidate of [PRIMARY_CONFIG_PATH, TMP_CONFIG_PATH]) {
    try {
      if (fs.existsSync(candidate)) {
        const raw = fs.readFileSync(candidate, "utf-8");
        const parsed = JSON.parse(raw) as ServerAIConfigFile;
        memoryServerConfig = parsed;
        return parsed;
      }
    } catch {
      // try next candidate
    }
  }
  return memoryServerConfig;
}

export function writeServerAIConfig(data: {
  geminiApiKey: string;
  validated: boolean;
  apiKeyValid?: boolean;
  engineInitialized?: boolean;
  engineState?: AIEngineDiagnosticState;
  lastValidatedAt?: string | null;
  engineError?: string | null;
  temperature?: number;
  availableModels: GeminiModelInfo[];
  featureRouting: Partial<GeminiFeatureRouting>;
  lastError?: GeminiErrorDiagnostic | null;
}): void {
  const payload: ServerAIConfigFile = {
    geminiApiKey: data.geminiApiKey.trim(),
    validated: data.validated,
    apiKeyValid: data.apiKeyValid ?? data.validated,
    engineInitialized: data.engineInitialized ?? data.validated,
    engineState:
      data.engineState ??
      (data.validated ? "AI ENGINE CONNECTED / VALIDATED" : "MANUAL / DETERMINISTIC MODE"),
    lastValidatedAt: data.lastValidatedAt ?? new Date().toISOString(),
    engineError: data.engineError ?? null,
    temperature: typeof data.temperature === "number" ? data.temperature : 0.4,
    availableModels: data.availableModels,
    featureRouting: data.featureRouting,
    lastError: data.lastError ?? null,
  };
  persistServerAIConfigFile(payload);
}

export function updateServerFeatureRouting(
  routing: Partial<GeminiFeatureRouting>,
  engineStatus?: {
    validated: boolean;
    engineInitialized: boolean;
    engineState: AIEngineDiagnosticState;
    engineError?: string | null;
    lastValidatedAt?: string;
  }
): void {
  const existing = readServerAIConfig();
  if (!existing?.geminiApiKey) return;
  persistServerAIConfigFile({
    ...existing,
    featureRouting: routing,
    ...(engineStatus
      ? {
          validated: engineStatus.validated,
          engineInitialized: engineStatus.engineInitialized,
          engineState: engineStatus.engineState,
          engineError: engineStatus.engineError ?? null,
          lastValidatedAt: engineStatus.lastValidatedAt ?? new Date().toISOString(),
        }
      : {}),
  });
}

function markModelUnavailableInConfig(modelId: string, diag: GeminiErrorDiagnostic): void {
  const existing = readServerAIConfig();
  if (!existing) return;
  const updatedModels = (existing.availableModels ?? []).map((m) =>
    m.actualModelId === modelId || m.id === modelId
      ? { ...m, availabilityStatus: "unavailable" as const, selectionStatus: "unavailable" as const }
      : m
  );
  const availableOnly = updatedModels.filter((m) => m.availabilityStatus === "available");
  const nextRouting = selectIntelligentFeatureRouting(availableOnly, existing.featureRouting);
  persistServerAIConfigFile({
    ...existing,
    availableModels: updatedModels,
    featureRouting: nextRouting,
    lastError: diag,
  });
}

export function clearServerAIConfig(): void {
  memoryServerConfig = null;
  for (const candidate of [PRIMARY_CONFIG_PATH, TMP_CONFIG_PATH]) {
    try {
      if (fs.existsSync(candidate)) {
        fs.unlinkSync(candidate);
      }
    } catch {
      // ignore
    }
  }
}

function maskApiKey(key: string): string {
  const trimmed = key.trim();
  if (trimmed.length <= 10) return "••••••••";
  return `${trimmed.slice(0, 4)}••••${trimmed.slice(-4)}`;
}

export async function fetchAvailableGeminiModels(apiKey: string): Promise<GeminiModelInfo[]> {
  return fetchOfficialGeminiModels(apiKey);
}

export interface ClientGeminiOverride {
  apiKey?: string;
  temperature?: number;
  featureRouting?: Partial<GeminiFeatureRouting>;
  availableModels?: GeminiModelInfo[];
}

export function extractClientGeminiOverride(
  req: Request,
  body?: { geminiConfig?: ClientGeminiOverride } | null
): ClientGeminiOverride | undefined {
  const headerKey = req.headers.get("x-gemini-api-key")?.trim();
  const cfg = body?.geminiConfig;
  const apiKey = cfg?.apiKey?.trim() || headerKey;
  if (!apiKey) return undefined;
  return {
    apiKey,
    temperature: typeof cfg?.temperature === "number" ? cfg.temperature : undefined,
    featureRouting: cfg?.featureRouting,
    availableModels: Array.isArray(cfg?.availableModels) ? cfg.availableModels : undefined,
  };
}

function getEffectiveGeminiCredentials(clientOverride?: ClientGeminiOverride): {
  apiKey: string | null;
  validated: boolean;
  source: "env" | "user-config" | "none";
  availableModels: GeminiModelInfo[];
  featureRouting: GeminiFeatureRouting;
  overrides: Partial<GeminiFeatureRouting>;
  lastError: GeminiErrorDiagnostic | null;
} {
  const envKey = process.env.GEMINI_API_KEY?.trim();
  const fileCfg = readServerAIConfig();

  if (clientOverride?.apiKey?.trim()) {
    const availableModels =
      clientOverride.availableModels && clientOverride.availableModels.length > 0
        ? clientOverride.availableModels
        : fileCfg?.geminiApiKey?.trim() === clientOverride.apiKey.trim()
          ? fileCfg.availableModels ?? []
          : [];
    const overrides = clientOverride.featureRouting ?? fileCfg?.featureRouting ?? {};
    const featureRouting = selectIntelligentFeatureRouting(availableModels, overrides);
    return {
      apiKey: clientOverride.apiKey.trim(),
      validated: availableModels.length > 0,
      source: "user-config",
      availableModels,
      featureRouting,
      overrides,
      lastError: null,
    };
  }

  if (envKey) {
    const availableModels = fileCfg?.availableModels ?? [];
    const overrides = fileCfg?.featureRouting ?? {};
    const featureRouting = selectIntelligentFeatureRouting(availableModels, overrides);
    return {
      apiKey: envKey,
      validated: Boolean(fileCfg?.validated || availableModels.length > 0),
      source: "env",
      availableModels,
      featureRouting,
      overrides,
      lastError: fileCfg?.lastError ?? null,
    };
  }

  if (fileCfg?.geminiApiKey?.trim()) {
    const availableModels = fileCfg.availableModels ?? [];
    const overrides = fileCfg.featureRouting ?? {};
    const featureRouting = selectIntelligentFeatureRouting(availableModels, overrides);
    return {
      apiKey: fileCfg.geminiApiKey.trim(),
      validated: Boolean(fileCfg.validated && availableModels.length > 0),
      source: "user-config",
      availableModels,
      featureRouting,
      overrides,
      lastError: fileCfg.lastError ?? null,
    };
  }

  return {
    apiKey: null,
    validated: false,
    source: "none",
    availableModels: [],
    featureRouting: selectIntelligentFeatureRouting([]),
    overrides: {},
    lastError: fileCfg?.lastError ?? null,
  };
}

export function getAIStatus(): AIStatusResponse {
  const gemini = getEffectiveGeminiCredentials();
  const fileCfg = readServerAIConfig();

  if (gemini.apiKey && (gemini.validated || fileCfg?.apiKeyValid)) {
    const availableOnly = gemini.availableModels.filter(
      (m) => m.availabilityStatus === "available"
    );
    const annotated = annotateModelSelectionStatus(
      gemini.availableModels,
      gemini.featureRouting,
      gemini.overrides
    );
    const recommendations = buildModelRecommendations(availableOnly);
    const primaryModel = gemini.featureRouting.sceneGeneration || recommendations.bestOverall || null;
    const engineInitialized = Boolean(
      fileCfg?.engineInitialized ?? (gemini.validated && Boolean(primaryModel))
    );
    const apiKeyValid = Boolean(fileCfg?.apiKeyValid ?? gemini.validated);
    const engineState: AIEngineDiagnosticState =
      fileCfg?.engineState ??
      (engineInitialized ? "AI ENGINE CONNECTED / VALIDATED" : "ENGINE INITIALIZATION ERROR");

    const badges: GeminiStatusBadge[] = [];
    if (apiKeyValid && engineInitialized) badges.push("CONNECTED");
    if (availableOnly.length > 0) badges.push("MODEL DETECTED");
    if (primaryModel && engineInitialized) badges.push("MODEL COMPATIBLE");
    if (gemini.availableModels.some((m) => m.availabilityStatus === "unavailable")) {
      badges.push("MODEL UNAVAILABLE");
    }
    if (gemini.lastError || !engineInitialized) badges.push("API ERROR");

    return {
      connected: apiKeyValid && engineInitialized,
      validated: apiKeyValid && engineInitialized,
      apiKeyValid,
      engineInitialized,
      engineState,
      lastValidatedAt: fileCfg?.lastValidatedAt ?? null,
      engineError: fileCfg?.engineError ?? null,
      provider: "gemini",
      model: primaryModel,
      maskedKey: maskApiKey(gemini.apiKey),
      source: gemini.source,
      statusBadges: badges,
      availableModels: annotated,
      featureRouting: gemini.featureRouting,
      recommendations,
      lastError: gemini.lastError,
      message: engineInitialized
        ? `AI ENGINE CONNECTED / VALIDATED · ${availableOnly.length} model tersedia (Model aktif: ${primaryModel || "-"}).`
        : fileCfg?.engineError || "API Key valid, namun inisialisasi AI Engine belum selesai.",
    };
  }

  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  if (openaiKey) {
    return {
      connected: true,
      validated: true,
      apiKeyValid: true,
      engineInitialized: true,
      engineState: "AI ENGINE CONNECTED / VALIDATED",
      lastValidatedAt: new Date().toISOString(),
      provider: "openai-compatible",
      model: process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini",
      maskedKey: maskApiKey(openaiKey),
      source: "env",
      statusBadges: ["CONNECTED", "MODEL COMPATIBLE"],
      message: "Terhubung ke OpenAI-compatible API melalui environment server.",
    };
  }

  return {
    connected: false,
    validated: false,
    apiKeyValid: false,
    engineInitialized: false,
    engineState: gemini.lastError ? "CONNECTION ERROR" : "MANUAL / DETERMINISTIC MODE",
    lastValidatedAt: fileCfg?.lastValidatedAt ?? null,
    engineError: fileCfg?.engineError ?? null,
    provider: "none",
    model: null,
    maskedKey: null,
    source: "none",
    statusBadges: gemini.lastError ? ["API ERROR"] : [],
    availableModels: [],
    lastError: gemini.lastError,
    message:
      "AI Engine belum tervalidasi (Mode Manual / Deterministik Aktif). Masukkan & uji Gemini API Key untuk menginisialisasi AI Engine.",
  };
}

interface CallAIOptions {
  userPrompt: string;
  feature?: GeminiFeatureKey;
  imageBase64?: string;
  imageMimeType?: string;
  clientOverride?: ClientGeminiOverride;
}

export class StructuredAIError extends Error {
  diagnostic: GeminiErrorDiagnostic;
  httpStatus: number;

  constructor(diagnostic: GeminiErrorDiagnostic, httpStatus = 500) {
    super(`${diagnostic.category}: ${diagnostic.message}`);
    this.diagnostic = diagnostic;
    this.httpStatus = httpStatus;
  }
}

export async function callServerAIJson<T>({
  userPrompt,
  feature = "sceneGeneration",
  imageBase64,
  imageMimeType,
  clientOverride,
}: CallAIOptions): Promise<{
  data: T;
  modelLabel: string;
  fallbackInfo?: GeminiFallbackInfo;
}> {
  const status = getAIStatus();
  const overrideKey = clientOverride?.apiKey?.trim();

  if ((!status.connected || !status.validated) && !overrideKey) {
    throw new StructuredAIError(
      {
        category: "API Key Invalid",
        message:
          "Koneksi AI belum tervalidasi. Masukkan Gemini API Key yang valid di Pengaturan Aplikasi atau gunakan Mode Perakitan Manual.",
        modelId: null,
        recommendedAction: "Buka Application Settings dan validasi Gemini API Key Anda.",
      },
      503
    );
  }

  if (status.provider === "gemini" || overrideKey) {
    const gemini = getEffectiveGeminiCredentials(clientOverride);
    const fileCfg = readServerAIConfig();
    const activeTemp =
      typeof clientOverride?.temperature === "number"
        ? clientOverride.temperature
        : typeof fileCfg?.temperature === "number"
          ? fileCfg.temperature
          : 0.4;
    const apiKey = gemini.apiKey!;

    let availableModels = gemini.availableModels;
    if (availableModels.length === 0) {
      availableModels = await fetchOfficialGeminiModels(apiKey);
    }
    const availableOnly = availableModels.filter(
      (m) => m.availabilityStatus === "available"
    );

    const effectiveRouting = selectIntelligentFeatureRouting(
      availableOnly,
      clientOverride?.featureRouting ?? gemini.overrides
    );
    const rankedCandidates = rankModelsForFeature(availableOnly, feature);
    const primaryId = effectiveRouting[feature] || rankedCandidates[0]?.actualModelId;

    if (!primaryId) {
      throw new StructuredAIError(
        {
          category: "Unsupported Model Capability",
          message: `Tidak ada model Gemini yang kompatibel dengan fitur ${feature} pada API Key ini.`,
          modelId: null,
          recommendedAction: "Muat ulang daftar model di Pengaturan Aplikasi atau periksa izin API Key.",
        },
        400
      );
    }

    const freeFallbacks = rankedCandidates.filter(
      (m) =>
        m.actualModelId !== primaryId &&
        m.tierCategory !== "PAID / BILLING REQUIRED"
    );
    const getFamilyKey = (id: string) => {
      const m = id.match(/gemini-(\d+(?:\.\d+)?)/i);
      return m ? m[1] : id;
    };
    const seenFamilies = new Set<string>([getFamilyKey(primaryId)]);
    const diverseFallbacks: string[] = [];
    for (const m of freeFallbacks) {
      const fam = getFamilyKey(m.actualModelId);
      if (!seenFamilies.has(fam)) {
        seenFamilies.add(fam);
        diverseFallbacks.push(m.actualModelId);
      }
    }
    for (const m of freeFallbacks) {
      if (!diverseFallbacks.includes(m.actualModelId)) {
        diverseFallbacks.push(m.actualModelId);
      }
      if (diverseFallbacks.length >= 5) break;
    }

    const candidateQueue = [primaryId, ...diverseFallbacks.slice(0, 5)];

    let lastDiagnostic: (GeminiErrorDiagnostic & { canFallback: boolean }) | null = null;

    for (let idx = 0; idx < candidateQueue.length; idx += 1) {
      const candidateId = candidateQueue[idx];
      const resourcePath = candidateId.startsWith("models/")
        ? candidateId
        : `models/${candidateId}`;
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/${resourcePath}:generateContent?key=${encodeURIComponent(
        apiKey
      )}`;

      const parts: Array<Record<string, unknown>> = [{ text: userPrompt }];
      if (imageBase64 && imageMimeType) {
        parts.push({
          inline_data: {
            mime_type: imageMimeType,
            data: imageBase64,
          },
        });
      }

      let res: Response;
      try {
        res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            system_instruction: {
              parts: [{ text: MASTER_DIRECTOR_SYSTEM_PROMPT }],
            },
            contents: [{ role: "user", parts }],
            generationConfig: {
              responseMimeType: "application/json",
              temperature: activeTemp,
            },
          }),
        });
      } catch {
        throw new StructuredAIError(
          {
            category: "Network Error",
            message: "Gagal menghubungi server Google Gemini.",
            modelId: candidateId,
            recommendedAction: "Periksa koneksi internet Anda lalu coba lagi.",
          },
          503
        );
      }

      if (!res.ok) {
        const errText = await res.text();
        const diag = classifyGeminiHttpError(res.status, errText, candidateId);
        lastDiagnostic = diag;

        if (diag.category === "Model Not Found") {
          markModelUnavailableInConfig(candidateId, diag);
        }

        const hasNextCandidate = idx < candidateQueue.length - 1;
        if (!diag.canFallback || !hasNextCandidate) {
          throw new StructuredAIError(
            {
              category: diag.category,
              message: diag.message,
              modelId: candidateId,
              recommendedAction: diag.recommendedAction,
              fallbackStatus:
                idx > 0
                  ? `Fallback dari ${primaryId} ke ${candidateId} juga gagal.`
                  : diag.canFallback
                    ? "Tidak ada model alternatif kompatibel yang tersedia."
                    : "Error tidak dapat diselesaikan dengan mengganti model.",
            },
            res.status
          );
        }
        continue;
      }

      const payload = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const rawText = payload.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) {
        throw new StructuredAIError(
          {
            category: "Server Error",
            message: `Respons dari model ${candidateId} kosong.`,
            modelId: candidateId,
            recommendedAction: "Coba jalankan ulang permintaan.",
          },
          502
        );
      }

      const usedFallback = idx > 0;
      return {
        data: JSON.parse(rawText) as T,
        modelLabel: usedFallback
          ? `Gemini (${candidateId} · Fallback dari ${primaryId})`
          : `Gemini (${candidateId})`,
        fallbackInfo: usedFallback
          ? {
              usedFallback: true,
              originalModel: primaryId,
              fallbackModel: candidateId,
              reason: lastDiagnostic?.message || "Model utama tidak tersedia.",
            }
          : undefined,
      };
    }

    throw new StructuredAIError(
      lastDiagnostic ?? {
        category: "Server Error",
        message: "Gagal memanggil Gemini API.",
        modelId: primaryId,
        recommendedAction: "Periksa konfigurasi API Key dan coba lagi.",
      },
      500
    );
  }

  // OpenAI-compatible path
  const openaiKey = process.env.OPENAI_API_KEY!.trim();
  const baseUrl = (process.env.OPENAI_BASE_URL?.trim() || "https://api.openai.com/v1").replace(
    /\/$/,
    ""
  );
  const model = status.model!;

  const userContent: Array<Record<string, unknown>> = [{ type: "text", text: userPrompt }];
  if (imageBase64 && imageMimeType) {
    userContent.push({
      type: "image_url",
      image_url: { url: `data:${imageMimeType};base64,${imageBase64}` },
    });
  }

  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${openaiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.4,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: MASTER_DIRECTOR_SYSTEM_PROMPT },
        { role: "user", content: userContent },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`AI API error (${res.status}): ${errText.slice(0, 250)}`);
  }

  const payload = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const rawText = payload.choices?.[0]?.message?.content;
  if (!rawText) {
    throw new Error("Respons AI API kosong atau tidak memiliki konten JSON.");
  }

  return {
    data: JSON.parse(rawText) as T,
    modelLabel: `OpenAI-Compatible (${model})`,
  };
}
