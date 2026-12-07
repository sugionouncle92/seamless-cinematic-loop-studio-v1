import { NextResponse } from "next/server";
import {
  clearServerAIConfig,
  fetchAvailableGeminiModels,
  getAIStatus,
  readServerAIConfig,
  updateServerFeatureRouting,
  writeServerAIConfig,
} from "@/lib/ai-server";
import {
  probeGeminiModelAccess,
  probeGeminiModelsWithFallback,
  selectIntelligentFeatureRouting,
} from "@/lib/gemini-models";
import type { GeminiFeatureRouting } from "@/types/studio";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      apiKey?: string;
      temperature?: number;
      featureRouting?: Partial<GeminiFeatureRouting>;
    };
    const apiKey = body?.apiKey?.trim();

    if (!apiKey || apiKey.length < 16) {
      clearServerAIConfig();
      return NextResponse.json(
        {
          error: "API Key Invalid: Gemini API Key tidak valid atau terlalu pendek.",
          status: getAIStatus(),
        },
        { status: 400 }
      );
    }

    const availableModels = await fetchAvailableGeminiModels(apiKey);
    if (availableModels.length === 0) {
      clearServerAIConfig();
      return NextResponse.json(
        {
          error:
            "Model Not Found: API Key valid, namun tidak ada model Gemini generateContent yang tersedia.",
          status: getAIStatus(),
        },
        { status: 400 }
      );
    }

    const hasExplicitOverrides = Boolean(
      body?.featureRouting && Object.keys(body.featureRouting).length > 0
    );
    const initialRouting = selectIntelligentFeatureRouting(
      availableModels,
      body?.featureRouting
    );
    const preferredModel = initialRouting.sceneGeneration || availableModels[0].actualModelId;

    // Verify actual access (with automatic Free-Tier fallback when auto-selecting)
    const probeOutcome = await probeGeminiModelsWithFallback(
      apiKey,
      availableModels,
      preferredModel,
      !hasExplicitOverrides
    );
    const probe = probeOutcome.probeResult;

    const healthyModels = availableModels.filter(
      (m) => !probeOutcome.failedModelIds.includes(m.actualModelId)
    );
    const routingPool = healthyModels.length > 0 ? healthyModels : availableModels;
    const featureRouting = hasExplicitOverrides
      ? initialRouting
      : selectIntelligentFeatureRouting(routingPool);

    if (!probe.passed) {
      const isModelAccessErr =
        probe.status === "NO AVAILABLE MODEL" || probe.status === "TEST FAILED";
      writeServerAIConfig({
        geminiApiKey: apiKey,
        validated: false,
        apiKeyValid: true,
        engineInitialized: false,
        engineState: isModelAccessErr ? "MODEL ACCESS ERROR" : "ENGINE INITIALIZATION ERROR",
        lastValidatedAt: probe.testedAt,
        engineError: probe.message,
        temperature: body?.temperature,
        availableModels,
        featureRouting,
        lastError: null,
      });

      return NextResponse.json(
        {
          error: probe.message,
          status: getAIStatus(),
        },
        { status: 400 }
      );
    }

    writeServerAIConfig({
      geminiApiKey: apiKey,
      validated: true,
      apiKeyValid: true,
      engineInitialized: true,
      engineState: "AI ENGINE CONNECTED / VALIDATED",
      lastValidatedAt: probe.testedAt,
      engineError: null,
      temperature: body?.temperature,
      availableModels,
      featureRouting,
      lastError: null,
    });

    return NextResponse.json({ status: getAIStatus() });
  } catch (error) {
    clearServerAIConfig();
    const message =
      error instanceof Error ? error.message : "Gagal memvalidasi & menyimpan Gemini API Key.";
    return NextResponse.json({ error: message, status: getAIStatus() }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = (await req.json()) as {
      featureRouting?: Partial<GeminiFeatureRouting>;
      resetAuto?: boolean;
    };
    const current = getAIStatus();
    const fileCfg = readServerAIConfig();
    const apiKey = process.env.GEMINI_API_KEY?.trim() || fileCfg?.geminiApiKey?.trim();

    if (!apiKey || (!current.apiKeyValid && !current.connected) || current.provider !== "gemini") {
      return NextResponse.json(
        { error: "Gemini API Key belum tervalidasi." },
        { status: 400 }
      );
    }

    const availableOnly = (current.availableModels ?? []).filter(
      (m) => m.availabilityStatus === "available"
    );
    const nextRouting = body?.resetAuto
      ? selectIntelligentFeatureRouting(availableOnly)
      : {
          ...(current.featureRouting ?? {}),
          ...(body?.featureRouting ?? {}),
        };

    const targetModel =
      nextRouting.sceneGeneration || availableOnly[0]?.actualModelId || current.model;

    if (targetModel) {
      const probe = await probeGeminiModelAccess(apiKey, targetModel);
      if (!probe.passed) {
        updateServerFeatureRouting(nextRouting, {
          validated: false,
          engineInitialized: false,
          engineState: "MODEL ACCESS ERROR",
          engineError: probe.message,
          lastValidatedAt: probe.testedAt,
        });
        return NextResponse.json(
          { error: probe.message, status: getAIStatus() },
          { status: 400 }
        );
      }

      updateServerFeatureRouting(nextRouting, {
        validated: true,
        engineInitialized: true,
        engineState: "AI ENGINE CONNECTED / VALIDATED",
        engineError: null,
        lastValidatedAt: probe.testedAt,
      });
    } else {
      updateServerFeatureRouting(nextRouting);
    }

    return NextResponse.json({ status: getAIStatus() });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal memperbarui routing model.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    clearServerAIConfig();
    return NextResponse.json({ status: getAIStatus() });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal menghapus Gemini API Key di server.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
