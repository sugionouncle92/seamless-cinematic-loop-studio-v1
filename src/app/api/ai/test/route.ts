import { NextResponse } from "next/server";
import { writeServerAIConfig } from "@/lib/ai-server";
import {
  buildModelRecommendations,
  fetchOfficialGeminiModels,
  probeGeminiModelAccess,
  selectIntelligentFeatureRouting,
} from "@/lib/gemini-models";
import type {
  GeminiApiKeyTestReport,
  GeminiModelInfo,
  GeminiSingleModelTestResult,
  GeminiTestStatus,
} from "@/types/studio";

function maskKey(key: string): string {
  const trimmed = key.trim();
  if (trimmed.length <= 10) return "••••••••";
  return `${trimmed.slice(0, 4)}••••${trimmed.slice(-4)}`;
}

function isValidGeminiKeyFormat(key: string): boolean {
  const trimmed = key.trim();
  return trimmed.length >= 16 && /^[A-Za-z0-9._-]+$/.test(trimmed);
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      mode?: "key" | "model" | "all-models";
      apiKey?: string;
      keySlot?: "primary" | "backup";
      keyLabel?: string;
      modelId?: string;
      modelIds?: string[];
      syncActiveEngine?: boolean;
    };

    const apiKey = body?.apiKey?.trim() || "";
    const keySlot = body?.keySlot === "backup" ? "backup" : "primary";
    const keyLabel =
      body?.keyLabel || (keySlot === "backup" ? "API Key Cadangan" : "API Key Utama");
    const mode = body?.mode || "key";
    const testedAt = new Date().toISOString();

    if (!apiKey) {
      return NextResponse.json(
        {
          report: {
            keySlot,
            keyLabel,
            maskedKey: "—",
            status: "INVALID API KEY",
            testedAt,
            detectedCount: 0,
            availableModels: [],
            compatibleModels: [],
            recommendedModel: null,
            testedModels: {},
            errorMessage: "Kolom API Key masih kosong.",
          } satisfies GeminiApiKeyTestReport,
        },
        { status: 400 }
      );
    }

    if (!isValidGeminiKeyFormat(apiKey)) {
      return NextResponse.json(
        {
          report: {
            keySlot,
            keyLabel,
            maskedKey: maskKey(apiKey),
            status: "INVALID API KEY",
            testedAt,
            detectedCount: 0,
            availableModels: [],
            compatibleModels: [],
            recommendedModel: null,
            testedModels: {},
            errorMessage:
              "Format Gemini API Key tidak valid (minimal 16 karakter valid).",
          } satisfies GeminiApiKeyTestReport,
        },
        { status: 400 }
      );
    }

    if (mode === "model") {
      if (!body.modelId?.trim()) {
        return NextResponse.json({ error: "modelId wajib diisi." }, { status: 400 });
      }
      const result = await probeGeminiModelAccess(apiKey, body.modelId.trim());
      return NextResponse.json({ result });
    }

    if (mode === "all-models") {
      const targetIds =
        Array.isArray(body.modelIds) && body.modelIds.length > 0
          ? body.modelIds
          : (await fetchOfficialGeminiModels(apiKey)).map((m) => m.actualModelId);

      const results: Record<string, GeminiSingleModelTestResult> = {};
      for (const id of targetIds) {
        results[id] = await probeGeminiModelAccess(apiKey, id);
      }
      return NextResponse.json({ results });
    }

    // mode === "key": Full validation + lightweight probe
    let availableModels: GeminiModelInfo[] = [];
    try {
      availableModels = await fetchOfficialGeminiModels(apiKey);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gagal memeriksa daftar model.";
      let status: GeminiTestStatus = "TEST FAILED";
      if (msg.includes("API Key Invalid") || msg.includes("Authentication Error")) {
        status = "INVALID API KEY";
      } else if (msg.includes("Permission Error")) {
        status = "PERMISSION DENIED";
      } else if (msg.includes("Quota Exceeded")) {
        status = "QUOTA EXCEEDED";
      } else if (msg.includes("Rate Limit")) {
        status = "RATE LIMITED";
      } else if (msg.includes("Network Error")) {
        status = "CONNECTION ERROR";
      }

      return NextResponse.json({
        report: {
          keySlot,
          keyLabel,
          maskedKey: maskKey(apiKey),
          status,
          testedAt,
          detectedCount: 0,
          availableModels: [],
          compatibleModels: [],
          recommendedModel: null,
          testedModels: {},
          errorMessage: msg,
        } satisfies GeminiApiKeyTestReport,
      });
    }

    if (availableModels.length === 0) {
      return NextResponse.json({
        report: {
          keySlot,
          keyLabel,
          maskedKey: maskKey(apiKey),
          status: "NO AVAILABLE MODEL",
          testedAt,
          detectedCount: 0,
          availableModels: [],
          compatibleModels: [],
          recommendedModel: null,
          testedModels: {},
          errorMessage: "Tidak ditemukan model Gemini yang kompatibel dengan aplikasi.",
        } satisfies GeminiApiKeyTestReport,
      });
    }

    const recommendations = buildModelRecommendations(availableModels);
    const targetModelId =
      body.modelId && availableModels.some((m) => m.actualModelId === body.modelId)
        ? body.modelId
        : recommendations.bestOverall || availableModels[0].actualModelId;
    const compatibleModels = availableModels.map((m) => m.actualModelId);

    const probeResult = await probeGeminiModelAccess(apiKey, targetModelId);

    // Synchronize active server engine state ONLY when testing Primary Key (if requested)
    if (keySlot === "primary" && body.syncActiveEngine) {
      const routing = selectIntelligentFeatureRouting(availableModels, {
        sceneGeneration: targetModelId,
        analyzeScene: targetModelId,
      });
      writeServerAIConfig({
        geminiApiKey: apiKey,
        validated: probeResult.passed,
        apiKeyValid: true,
        engineInitialized: probeResult.passed,
        engineState: probeResult.passed
          ? "AI ENGINE CONNECTED / VALIDATED"
          : "MODEL ACCESS ERROR",
        lastValidatedAt: probeResult.testedAt,
        engineError: probeResult.passed ? null : probeResult.message,
        availableModels,
        featureRouting: routing,
        lastError: null,
      });
    }

    return NextResponse.json({
      report: {
        keySlot,
        keyLabel,
        maskedKey: maskKey(apiKey),
        status: probeResult.passed ? "CONNECTED / VALID" : probeResult.status,
        testedAt: probeResult.testedAt,
        detectedCount: availableModels.length,
        availableModels,
        compatibleModels,
        recommendedModel: targetModelId,
        testedModels: {
          [targetModelId]: probeResult,
        },
        errorMessage: probeResult.passed ? undefined : probeResult.message,
      } satisfies GeminiApiKeyTestReport,
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Pengujian gagal.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
