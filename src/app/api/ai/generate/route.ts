import { NextResponse } from "next/server";
import { VIDEO_MODEL_PROFILES } from "@/data/knowledge-base";
import {
  callServerAIJson,
  type ClientGeminiOverride,
  extractClientGeminiOverride,
  getAIStatus,
  StructuredAIError,
} from "@/lib/ai-server";
import { runDeterministicConsistencyEngine } from "@/lib/consistency-engine";
import { validateStudioConfiguration } from "@/lib/studio-engine";
import type { GeneratedPromptOutput, StudioConfiguration } from "@/types/studio";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      action?: "analyze-scene" | "generate-prompt";
      config?: StudioConfiguration;
      uiLanguage?: "id" | "en";
      geminiConfig?: ClientGeminiOverride;
    };

    if (!body?.config) {
      return NextResponse.json(
        { error: "Konfigurasi studio tidak ditemukan dalam permintaan." },
        { status: 400 }
      );
    }

    const clientOverride = extractClientGeminiOverride(req, body);
    const status = getAIStatus();
    if (!status.connected && !clientOverride?.apiKey) {
      return NextResponse.json(
        {
          error: status.message,
          code: "AI_NOT_CONFIGURED",
        },
        { status: 503 }
      );
    }

    const config = body.config;
    const lang = body.uiLanguage || "id";
    const uiLang = lang === "en" ? "English" : "Indonesian";
    const profile = VIDEO_MODEL_PROFILES[config.targetModel];
    const warnings = validateStudioConfiguration(config, lang);
    const baselineConsistency = runDeterministicConsistencyEngine(config, {
      lang,
      autoCorrect: true,
      revalidate: true,
    });

    const promptInstruction = `Analyze and engineer a complete cinematic video prompt package from this configuration using the AI SCENE CONSISTENCY & PHOTOREALISM ENGINE.
Action: ${body.action || "generate-prompt"}.
UI Explanation Language: ${uiLang}.
CRITICAL RULES:
1. finalGenerationPrompt and negativePrompt MUST ALWAYS be written in polished, professional English regardless of UI Explanation Language.
2. Preserve the user's original creative concept, Scene Category, Duration (${config.video.duration}), Aspect Ratio (${config.video.aspectRatio}), Resolution (${config.video.resolution}), and Camera Direction (${config.camera.movement}).
3. Perform all 6 mandatory consistency checks (Spatial Consistency, Environmental Motion, Physical Realism, Lighting Consistency, Temporal Consistency, Seamless Loop Validation), apply Automatic Prompt Correction ONLY to problematic prompt phrasing (never invent unrequested objects to justify unsupported motion), and revalidate.
4. Target AI Video Model Profile: ${JSON.stringify(profile)}
5. Studio Configuration: ${JSON.stringify(config)}

Return ONLY valid JSON matching this exact TypeScript shape:
{
  "projectIdentity": {
    "videoTitle": "string (${uiLang})",
    "sceneConcept": "string (${uiLang})",
    "visualObjective": "string (${uiLang})",
    "videoPurpose": "string (${uiLang})"
  },
  "environmentArchitecture": {
    "foreground": "string (${uiLang})",
    "midground": "string (${uiLang})",
    "background": "string (${uiLang})"
  },
  "environmentalMotion": {
    "movingElements": ["string (${uiLang})"],
    "motionDirection": "string (${uiLang})",
    "motionIntensity": "string (${uiLang})",
    "physicalInteractions": "string (${uiLang})"
  },
  "cameraDirection": {
    "cameraPosition": "string (${uiLang})",
    "cameraMovement": "string (${uiLang})",
    "movementSpeed": "string (${uiLang})",
    "framing": "string (${uiLang})"
  },
  "temporalStructure": {
    "duration": "string",
    "motionProgression": "string (${uiLang})",
    "continuity": "string (${uiLang})",
    "loopStrategy": "string (${uiLang})"
  },
  "technicalSpecification": {
    "aspectRatio": "string",
    "resolution": "string",
    "lighting": "string",
    "visualStyle": "string",
    "targetModel": "string"
  },
  "negativePrompt": "string (targeted concise English negative prompt, or positive stability note if model doesn't support negative prompt)",
  "finalGenerationPrompt": "string (polished, production-ready English prompt adapted to target model with consistency corrections applied)",
  "optimizationReport": {
    "overallStatus": "VALID" | "CORRECTED" | "WARNING",
    "checks": [
      {
        "category": "Spatial Consistency" | "Environmental Motion" | "Physical Realism" | "Lighting Consistency" | "Temporal Consistency" | "Seamless Loop Validation",
        "status": "VALID" | "CORRECTED" | "WARNING" | "NOT APPLICABLE",
        "conflictsFound": ["string (${uiLang})"],
        "correctedPart": "string (${uiLang})",
        "correctionReason": "string (${uiLang})",
        "revalidationResult": "string (${uiLang})"
      }
    ]
  }
}`;

    const { data, modelLabel, fallbackInfo } = await callServerAIJson<
      Omit<GeneratedPromptOutput, "id" | "createdAt" | "engineMode" | "modelUsedLabel" | "warnings">
    >({
      userPrompt: promptInstruction,
      feature: body.action === "analyze-scene" ? "analyzeScene" : "sceneGeneration",
      clientOverride,
    });

    const optimizationReport = data.optimizationReport?.checks?.length
      ? {
          engineMode: "ai" as const,
          overallStatus: data.optimizationReport.overallStatus || "VALID",
          analysisFailed: false,
          preservedOriginalConcept: true,
          checks: data.optimizationReport.checks,
          generatedAt: new Date().toISOString(),
        }
      : baselineConsistency.report;

    const output: GeneratedPromptOutput = {
      id: `out-${Date.now()}`,
      createdAt: new Date().toISOString(),
      engineMode: "ai",
      modelUsedLabel: modelLabel,
      ...data,
      optimizationReport,
      warnings,
    };

    return NextResponse.json({ output, fallbackInfo });
  } catch (error) {
    if (error instanceof StructuredAIError) {
      return NextResponse.json(
        { error: error.message, diagnostic: error.diagnostic },
        { status: error.httpStatus }
      );
    }
    const message = error instanceof Error ? error.message : "Terjadi kesalahan saat memproses AI.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
