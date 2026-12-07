import { NextResponse } from "next/server";
import {
  callServerAIJson,
  type ClientGeminiOverride,
  extractClientGeminiOverride,
  getAIStatus,
  StructuredAIError,
} from "@/lib/ai-server";
import type { ArchitectureVariation, StudioConfiguration, UILanguage } from "@/types/studio";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      config?: StudioConfiguration;
      uiLanguage?: UILanguage;
      geminiConfig?: ClientGeminiOverride;
    };

    if (!body?.config || !body.config.sceneDescription.trim()) {
      return NextResponse.json(
        { error: "Deskripsi adegan (bagian A & B) wajib diisi sebelum membuat variasi." },
        { status: 400 }
      );
    }

    const clientOverride = extractClientGeminiOverride(req, body);
    const status = getAIStatus();
    if ((!status.connected || !status.validated) && !clientOverride?.apiKey) {
      return NextResponse.json(
        { error: status.message, code: "AI_NOT_CONFIGURED" },
        { status: 503 }
      );
    }

    const config = body.config;
    const uiLang = body.uiLanguage === "en" ? "English" : "Indonesian";

    const promptInstruction = `Generate EXACTLY 5 genuinely distinct Creative Mode Environmental Architecture Variations based on the user's Scene Description, Scene Category, and Weather & Atmosphere.

STRICT CONTEXT PRESERVATION:
- Scene Category (DO NOT CHANGE): ${config.sceneCategory} ${config.customCategory ? `(${config.customCategory})` : ""}
- Weather & Atmosphere (DO NOT CHANGE): ${config.weather} ${config.customWeather ? `(${config.customWeather})` : ""}
- Scene Description (CORE IDENTITY): """${config.sceneDescription.trim()}"""
- DO NOT change the scene category, main location identity, or weather condition.
- DO NOT add irrelevant objects.
- DO NOT change camera or video settings.
- Ensure spatial & temporal consistency suitable for seamless looping.
- All 5 variations MUST have genuinely different spatial compositions (not just reworded synonyms) corresponding to these 5 approaches:
  1. "Creative Natural Composition"
  2. "Cinematic Spatial Depth"
  3. "Environmental Storytelling"
  4. "Atmospheric Immersion"
  5. "Experimental Creative Layout"

LANGUAGE RULE:
Write "title", "summary", and ALL 10 architecture fields in ${uiLang}.

Return ONLY valid JSON matching this exact shape:
{
  "variations": [
    {
      "id": "var-1",
      "index": 1,
      "approach": "Creative Natural Composition",
      "title": "string (${uiLang})",
      "summary": "string (${uiLang})",
      "architecture": {
        "foreground": "string (${uiLang})",
        "midground": "string (${uiLang})",
        "background": "string (${uiLang})",
        "depth": "string (${uiLang})",
        "spatialRelationships": "string (${uiLang})",
        "vegetationPlacement": "string (${uiLang})",
        "terrainCharacteristics": "string (${uiLang})",
        "waterBodies": "string (${uiLang})",
        "atmosphericLayers": "string (${uiLang})",
        "composition": "string (${uiLang})"
      }
    }
  ]
}`;

    const { data, modelLabel, fallbackInfo } = await callServerAIJson<{
      variations: ArchitectureVariation[];
    }>({
      userPrompt: promptInstruction,
      feature: "analyzeScene",
      clientOverride,
    });

    if (!Array.isArray(data?.variations) || data.variations.length !== 5) {
      return NextResponse.json(
        { error: "AI tidak mengembalikan tepat 5 variasi arsitektur yang valid." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      variations: data.variations,
      engineMode: "ai" as const,
      modelLabel,
      fallbackInfo,
    });
  } catch (error) {
    if (error instanceof StructuredAIError) {
      return NextResponse.json(
        { error: error.message, diagnostic: error.diagnostic },
        { status: error.httpStatus }
      );
    }
    const message =
      error instanceof Error ? error.message : "Gagal menghasilkan 5 variasi arsitektur.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
