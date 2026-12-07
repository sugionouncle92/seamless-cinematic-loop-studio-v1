import type {
  GeminiErrorDiagnostic,
  GeminiFeatureKey,
  GeminiFeatureRouting,
  GeminiInputType,
  GeminiModelCapability,
  GeminiModelInfo,
  GeminiRecommendations,
  GeminiSingleModelTestResult,
  GeminiTestStatus,
  GeminiTierCategory,
} from "@/types/studio";

interface RawGoogleModel {
  name?: string;
  version?: string;
  displayName?: string;
  description?: string;
  inputTokenLimit?: number;
  outputTokenLimit?: number;
  supportedGenerationMethods?: string[];
}

export async function fetchOfficialGeminiModels(apiKey: string): Promise<GeminiModelInfo[]> {
  const allRaw: RawGoogleModel[] = [];
  let pageToken: string | undefined = undefined;
  let pageCount = 0;

  do {
    const url = new URL("https://generativelanguage.googleapis.com/v1beta/models");
    url.searchParams.set("key", apiKey.trim());
    url.searchParams.set("pageSize", "100");
    if (pageToken) {
      url.searchParams.set("pageToken", pageToken);
    }

    const res = await fetch(url.toString(), { cache: "no-store" });
    if (!res.ok) {
      const errText = await res.text();
      const diag = classifyGeminiHttpError(res.status, errText, null);
      throw new Error(`${diag.category}: ${diag.message}`);
    }

    const json = (await res.json()) as {
      models?: RawGoogleModel[];
      nextPageToken?: string;
    };

    if (Array.isArray(json.models)) {
      allRaw.push(...json.models);
    }
    pageToken = json.nextPageToken;
    pageCount += 1;
  } while (pageToken && pageCount < 10);

  return allRaw
    .filter((m) => {
      if (!m.name) return false;
      const methods = m.supportedGenerationMethods ?? [];
      if (!methods.includes("generateContent")) return false;
      const lower = m.name.toLowerCase();
      if (!lower.includes("gemini")) return false;
      if (lower.includes("embedding") || lower.includes("tts") || lower.includes("aqa")) {
        return false;
      }
      return true;
    })
    .map((m) => mapGoogleModelToInfo(m));
}

export function mapGoogleModelToInfo(m: RawGoogleModel): GeminiModelInfo {
  const resourceName = m.name!;
  const actualModelId = resourceName.replace(/^models\//, "");
  const lower = actualModelId.toLowerCase();
  const descLower = (m.description || "").toLowerCase();
  const methods = m.supportedGenerationMethods ?? [];

  const isMultimodal =
    !lower.includes("text-only") &&
    !descLower.includes("text-only") &&
    (lower.includes("gemini-1.5") ||
      lower.includes("gemini-2") ||
      lower.includes("gemini-3") ||
      lower.includes("vision") ||
      descLower.includes("image") ||
      descLower.includes("multimodal"));

  const supportedInputTypes: GeminiInputType[] = isMultimodal
    ? ["text", "image"]
    : ["text"];

  const supportedCapabilities: GeminiModelCapability[] = ["generateContent", "structuredJson"];
  if (isMultimodal) supportedCapabilities.push("vision");
  if (lower.includes("pro") || lower.includes("thinking") || lower.includes("ultra")) {
    supportedCapabilities.push("reasoning");
  }
  if (lower.includes("flash") || lower.includes("lite")) {
    supportedCapabilities.push("fast");
  }
  if (lower.includes("lite") || lower.includes("flash-8b") || lower.includes("flash")) {
    supportedCapabilities.push("costEfficient");
  }

  const indicatesPaidOnly =
    descLower.includes("billing") ||
    descLower.includes("paid tier") ||
    lower.includes("ultra") ||
    (lower.includes("pro") && !lower.includes("flash"));

  const isFreeTierPreferred = !indicatesPaidOnly && (lower.includes("flash") || lower.includes("lite"));
  const tierCategory: GeminiTierCategory = indicatesPaidOnly
    ? "PAID / BILLING REQUIRED"
    : isFreeTierPreferred && getModelFamilyRank(actualModelId) >= 30
      ? "RECOMMENDED FREE TIER"
      : "FREE TIER AVAILABLE";

  return {
    id: actualModelId,
    actualModelId,
    resourceName,
    displayName: m.displayName || actualModelId,
    provider: "Google Gemini",
    apiCompatibility: "v1beta",
    modelVersion: m.version || extractVersionTag(actualModelId),
    description: m.description || "",
    inputTokenLimit: m.inputTokenLimit,
    outputTokenLimit: m.outputTokenLimit,
    supportedGenerationMethods: methods,
    supportedInputTypes,
    supportedCapabilities,
    freeTierPreferred: !indicatesPaidOnly,
    tierCategory,
    availabilityStatus: "available",
    selectionStatus: "available",
  };
}

function extractVersionTag(id: string): string {
  const match = id.match(/(\d+(?:\.\d+)?)/);
  return match ? match[1] : "latest";
}

function getModelFamilyRank(id: string): number {
  const lower = id.toLowerCase();
  let score = 0;

  // Prefer stable GA 2.5 family first, then 3.x / 2.0 / 1.5
  if (lower.includes("2.5")) score += 50;
  else if (lower.includes("3.5")) score += 38;
  else if (lower.includes("3.0") || lower.includes("gemini-3")) score += 36;
  else if (lower.includes("2.0")) score += 32;
  else if (lower.includes("1.5")) score += 20;

  // Prefer stable releases over experimental/preview when equal
  if (lower.includes("exp") || lower.includes("experimental")) score -= 12;
  if (lower.includes("preview")) score -= 8;
  if (lower.includes("latest")) score += 2;

  return score;
}

export function isModelCompatibleWithFeature(
  model: GeminiModelInfo,
  feature: GeminiFeatureKey
): boolean {
  if (model.availabilityStatus !== "available") return false;
  if (!model.supportedGenerationMethods.includes("generateContent")) return false;
  if (feature === "visionAnalysis") {
    return model.supportedInputTypes.includes("image");
  }
  return model.supportedInputTypes.includes("text");
}

function scoreModelForFeature(model: GeminiModelInfo, feature: GeminiFeatureKey): number {
  if (!isModelCompatibleWithFeature(model, feature)) return -1;
  const lower = model.actualModelId.toLowerCase();
  let score = getModelFamilyRank(model.actualModelId);

  // Free Tier Priority: strongly prefer Flash / Flash-Lite over paid/strict-quota Pro models
  if (model.freeTierPreferred) {
    score += 35;
  }

  switch (feature) {
    case "analyzeScene":
    case "sceneGeneration":
    case "promptOptimization":
    case "motionAnalysis":
      if (lower.includes("flash") && !lower.includes("lite")) score += 22;
      else if (lower.includes("flash-lite") || lower.includes("lite")) score += 18;
      else if (lower.includes("pro")) score += 6;
      break;

    case "loopEngineering":
    case "temporalAnalysis":
      if (lower.includes("flash") && !lower.includes("lite")) score += 20;
      else if (lower.includes("pro")) score += 14;
      else if (lower.includes("lite")) score += 12;
      break;

    case "visionAnalysis":
      if (model.supportedInputTypes.includes("image")) score += 15;
      if (lower.includes("flash") && !lower.includes("lite")) score += 20;
      else if (lower.includes("pro")) score += 14;
      break;
  }

  return score;
}

export function rankModelsForFeature(
  availableModels: GeminiModelInfo[],
  feature: GeminiFeatureKey
): GeminiModelInfo[] {
  return [...availableModels]
    .filter((m) => isModelCompatibleWithFeature(m, feature))
    .sort((a, b) => scoreModelForFeature(b, feature) - scoreModelForFeature(a, feature));
}

export function selectIntelligentFeatureRouting(
  availableModels: GeminiModelInfo[],
  overrides?: Partial<GeminiFeatureRouting>
): GeminiFeatureRouting {
  const features: GeminiFeatureKey[] = [
    "analyzeScene",
    "sceneGeneration",
    "promptOptimization",
    "loopEngineering",
    "visionAnalysis",
    "motionAnalysis",
    "temporalAnalysis",
  ];

  const routing = {} as GeminiFeatureRouting;

  for (const feature of features) {
    const ranked = rankModelsForFeature(availableModels, feature);
    const overrideId = overrides?.[feature];
    const validOverride = overrideId
      ? ranked.find((m) => m.actualModelId === overrideId || m.id === overrideId)
      : undefined;

    routing[feature] = validOverride?.actualModelId ?? ranked[0]?.actualModelId ?? "";
  }

  return routing;
}

export function buildModelRecommendations(
  availableModels: GeminiModelInfo[]
): GeminiRecommendations {
  if (availableModels.length === 0) {
    return {
      bestOverall: null,
      bestFast: null,
      bestCostEfficient: null,
      bestForImageAnalysis: null,
      bestForComplexReasoning: null,
    };
  }

  const bestOverall = rankModelsForFeature(availableModels, "sceneGeneration")[0]?.actualModelId ?? null;
  const bestForComplexReasoning =
    rankModelsForFeature(availableModels, "loopEngineering")[0]?.actualModelId ?? null;
  const bestForImageAnalysis =
    rankModelsForFeature(availableModels, "visionAnalysis")[0]?.actualModelId ?? null;

  const fastSorted = [...availableModels]
    .filter((m) => m.availabilityStatus === "available")
    .sort((a, b) => {
      const aFast = a.supportedCapabilities.includes("fast") ? 25 : 0;
      const bFast = b.supportedCapabilities.includes("fast") ? 25 : 0;
      return bFast + getModelFamilyRank(b.actualModelId) - (aFast + getModelFamilyRank(a.actualModelId));
    });

  const costSorted = [...availableModels]
    .filter((m) => m.availabilityStatus === "available")
    .sort((a, b) => {
      const aLite = a.actualModelId.toLowerCase().includes("lite") ? 30 : a.supportedCapabilities.includes("costEfficient") ? 18 : 0;
      const bLite = b.actualModelId.toLowerCase().includes("lite") ? 30 : b.supportedCapabilities.includes("costEfficient") ? 18 : 0;
      return bLite + getModelFamilyRank(b.actualModelId) - (aLite + getModelFamilyRank(a.actualModelId));
    });

  return {
    bestOverall,
    bestFast: fastSorted[0]?.actualModelId ?? null,
    bestCostEfficient: costSorted[0]?.actualModelId ?? null,
    bestForImageAnalysis,
    bestForComplexReasoning,
  };
}

export function annotateModelSelectionStatus(
  availableModels: GeminiModelInfo[],
  routing: GeminiFeatureRouting,
  overrides?: Partial<GeminiFeatureRouting>
): GeminiModelInfo[] {
  const usedIds = new Set(Object.values(routing).filter(Boolean));
  const overrideIds = new Set(Object.values(overrides ?? {}).filter(Boolean));

  return availableModels.map((m) => {
    let selectionStatus: GeminiModelInfo["selectionStatus"] = "available";
    if (overrideIds.has(m.actualModelId)) {
      selectionStatus = "manual-selected";
    } else if (usedIds.has(m.actualModelId)) {
      selectionStatus = "auto-selected";
    }
    return {
      ...m,
      selectionStatus,
    };
  });
}

export function classifyGeminiHttpError(
  status: number,
  rawBody: string,
  modelId: string | null
): GeminiErrorDiagnostic & { canFallback: boolean } {
  const lower = rawBody.toLowerCase();

  if (status === 401 || lower.includes("api_key_invalid") || lower.includes("api key not valid")) {
    return {
      category: lower.includes("api key") ? "API Key Invalid" : "Authentication Error",
      message: "API Key Gemini tidak valid atau ditolak oleh server Google.",
      modelId,
      recommendedAction: "Periksa kembali Gemini API Key Anda di Pengaturan Aplikasi.",
      canFallback: false,
    };
  }

  if (status === 403 || lower.includes("permission_denied")) {
    return {
      category: "Permission Error",
      message: "API Key tidak memiliki izin untuk mengakses layanan atau model Gemini ini.",
      modelId,
      recommendedAction: "Aktifkan Generative Language API pada project Google Cloud / AI Studio Anda.",
      canFallback: false,
    };
  }

  if (status === 404 || lower.includes("not found") || lower.includes("is not supported for generatecontent")) {
    const isCapability = lower.includes("not supported");
    return {
      category: isCapability ? "Unsupported Model Capability" : "Model Not Found",
      message: isCapability
        ? `Model ${modelId || ""} tidak mendukung kapabilitas yang diminta.`
        : `Model ${modelId || ""} tidak ditemukan atau tidak lagi tersedia untuk API Key ini.`,
      modelId,
      recommendedAction: "Muat ulang daftar model atau biarkan sistem beralih ke model alternatif yang tersedia.",
      canFallback: true,
    };
  }

  if (status === 429) {
    const isQuota = lower.includes("quota") || lower.includes("billing") || lower.includes("exceeded your current quota");
    return {
      category: isQuota ? "Quota Exceeded" : "Rate Limit",
      message: isQuota
        ? `Kuota untuk model ${modelId || ""} terlampaui; mencoba model alternatif Free Tier.`
        : "Terlalu banyak permintaan dalam waktu singkat (Rate Limit).",
      modelId,
      recommendedAction: isQuota
        ? "Gunakan model Free Tier (Flash/Flash-Lite) atau periksa kuota di Google AI Studio."
        : "Tunggu beberapa saat atau gunakan model alternatif yang lebih ringan.",
      canFallback: true,
    };
  }

  if (status === 400) {
    const isCapability = lower.includes("image") || lower.includes("multimodal") || lower.includes("mime");
    return {
      category: isCapability ? "Unsupported Model Capability" : "Invalid Request",
      message: isCapability
        ? `Model ${modelId || ""} tidak mendukung format input yang dikirim.`
        : "Permintaan atau parameter tidak valid untuk Gemini API.",
      modelId,
      recommendedAction: isCapability
        ? "Gunakan model yang mendukung input gambar/multimodal."
        : "Periksa kembali input teks atau ukuran gambar Anda.",
      canFallback: isCapability,
    };
  }

  if (status >= 500) {
    return {
      category: "Server Error",
      message: `Layanan Google Gemini sedang mengalami gangguan sementara (HTTP ${status}).`,
      modelId,
      recommendedAction: "Coba lagi beberapa saat atau gunakan model cadangan.",
      canFallback: true,
    };
  }

  return {
    category: "Network Error",
    message: `Gagal terhubung ke Gemini API (HTTP ${status}).`,
    modelId,
    recommendedAction: "Periksa koneksi internet dan coba lagi.",
    canFallback: false,
  };
}

export async function probeGeminiModelAccess(
  apiKey: string,
  modelId: string
): Promise<GeminiSingleModelTestResult> {
  const startedAt = Date.now();
  const testedAt = new Date().toISOString();
  const resourcePath = modelId.startsWith("models/") ? modelId : `models/${modelId}`;
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/${resourcePath}:generateContent?key=${encodeURIComponent(
    apiKey.trim()
  )}`;

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: "OK" }] }],
        generationConfig: {
          maxOutputTokens: 4,
          temperature: 0,
        },
      }),
    });

    const latencyMs = Date.now() - startedAt;

    if (!res.ok) {
      const rawErr = await res.text();
      const diag = classifyGeminiHttpError(res.status, rawErr, modelId);
      let status: GeminiTestStatus = "TEST FAILED";
      if (diag.category === "API Key Invalid" || diag.category === "Authentication Error") {
        status = "INVALID API KEY";
      } else if (diag.category === "Permission Error") {
        status = "PERMISSION DENIED";
      } else if (diag.category === "Quota Exceeded") {
        status = "QUOTA EXCEEDED";
      } else if (diag.category === "Rate Limit") {
        status = "RATE LIMITED";
      } else if (diag.category === "Network Error") {
        status = "CONNECTION ERROR";
      }

      return {
        modelId,
        passed: false,
        status,
        latencyMs,
        message: `${diag.category}: ${diag.message}`,
        testedAt,
      };
    }

    const payload = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const hasContent = Boolean(payload.candidates && payload.candidates.length > 0);
    if (!hasContent) {
      return {
        modelId,
        passed: false,
        status: "TEST FAILED",
        latencyMs,
        message: "Model merespons tanpa kandidat output yang valid.",
        testedAt,
      };
    }

    return {
      modelId,
      passed: true,
      status: "CONNECTED / VALID",
      latencyMs,
      message: `Model dapat diakses & menghasilkan respons valid (${latencyMs}ms).`,
      testedAt,
    };
  } catch {
    return {
      modelId,
      passed: false,
      status: "CONNECTION ERROR",
      latencyMs: Date.now() - startedAt,
      message: "Gagal terhubung ke endpoint Google Gemini.",
      testedAt,
    };
  }
}

export async function probeGeminiModelsWithFallback(
  apiKey: string,
  availableModels: GeminiModelInfo[],
  preferredModelId?: string | null,
  allowFallback = true
): Promise<{
  passed: boolean;
  activeModelId: string;
  probeResult: GeminiSingleModelTestResult;
  testedModels: Record<string, GeminiSingleModelTestResult>;
  failedModelIds: string[];
  fallbackFrom?: string;
}> {
  const rankedFree = rankModelsForFeature(availableModels, "sceneGeneration").filter(
    (m) => m.freeTierPreferred !== false
  );
  const rankedAll = rankModelsForFeature(availableModels, "sceneGeneration");

  const candidates: string[] = [];
  if (preferredModelId && availableModels.some((m) => m.actualModelId === preferredModelId)) {
    candidates.push(preferredModelId);
  }
  if (allowFallback) {
    for (const m of rankedFree) {
      if (!candidates.includes(m.actualModelId)) {
        candidates.push(m.actualModelId);
      }
      if (candidates.length >= 6) break;
    }
    if (candidates.length < 3) {
      for (const m of rankedAll) {
        if (!candidates.includes(m.actualModelId)) {
          candidates.push(m.actualModelId);
        }
        if (candidates.length >= 6) break;
      }
    }
  }

  if (candidates.length === 0 && availableModels.length > 0) {
    candidates.push(availableModels[0].actualModelId);
  }

  const testedModels: Record<string, GeminiSingleModelTestResult> = {};
  const failedModelIds: string[] = [];
  const firstCandidate = candidates[0] || "";
  let lastResult: GeminiSingleModelTestResult = {
    modelId: firstCandidate,
    passed: false,
    status: "NO AVAILABLE MODEL",
    latencyMs: 0,
    message: "Tidak ada model Gemini yang tersedia untuk diuji.",
    testedAt: new Date().toISOString(),
  };

  for (let i = 0; i < candidates.length; i += 1) {
    const candidateId = candidates[i];
    const result = await probeGeminiModelAccess(apiKey, candidateId);
    testedModels[candidateId] = result;
    lastResult = result;

    if (result.passed) {
      return {
        passed: true,
        activeModelId: candidateId,
        probeResult: result,
        testedModels,
        failedModelIds,
        fallbackFrom: i > 0 ? firstCandidate : undefined,
      };
    }

    failedModelIds.push(candidateId);

    // Stop immediately on key/permission errors; retrying other models won't help
    if (result.status === "INVALID API KEY" || result.status === "PERMISSION DENIED") {
      break;
    }
  }

  return {
    passed: false,
    activeModelId: firstCandidate,
    probeResult: lastResult,
    testedModels,
    failedModelIds,
  };
}
