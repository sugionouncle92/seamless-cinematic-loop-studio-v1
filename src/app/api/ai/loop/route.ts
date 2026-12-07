import { NextResponse } from "next/server";
import { VIDEO_MODEL_PROFILES } from "@/data/knowledge-base";
import {
  callServerAIJson,
  type ClientGeminiOverride,
  extractClientGeminiOverride,
  getAIStatus,
  StructuredAIError,
} from "@/lib/ai-server";
import type { LoopEngineeringReport, StudioConfiguration } from "@/types/studio";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      config?: StudioConfiguration;
      uiLanguage?: "id" | "en";
      geminiConfig?: ClientGeminiOverride;
    };
    if (!body?.config) {
      return NextResponse.json({ error: "Konfigurasi studio wajib diisi." }, { status: 400 });
    }

    const clientOverride = extractClientGeminiOverride(req, body);
    const status = getAIStatus();
    if (!status.connected && !clientOverride?.apiKey) {
      return NextResponse.json({ error: status.message, code: "AI_NOT_CONFIGURED" }, { status: 503 });
    }

    const profile = VIDEO_MODEL_PROFILES[body.config.targetModel];
    const uiLang = body.uiLanguage === "en" ? "English" : "Indonesian";
    const instruction = `Perform a rigorous Seamless Loop Engineering analysis for this configuration.
Write all analytical explanations in ${uiLang}, while keeping loopPromptAddendum in polished English.
Never claim mathematically perfect looping unless frame continuity is verified; if the model or camera movement cannot reliably loop, recommend static camera or post-production crossfade.
Model Profile: ${JSON.stringify(profile)}
Configuration: ${JSON.stringify(body.config)}

Return ONLY valid JSON matching:
{
  "loopMode": "${body.config.loop.mode}",
  "loopFeasibility": "High (Static Camera + Cyclic Motion)" | "Moderate (Requires Careful Continuity)" | "Low (Camera Conflict / Post-Prod Required)",
  "firstFrameAnalysis": {
    "cameraPosition": "string",
    "cameraOrientation": "string",
    "composition": "string",
    "majorObjectPositions": "string",
    "environmentalStructure": "string",
    "lighting": "string",
    "atmosphericConditions": "string"
  },
  "lastFrameAnalysis": {
    "canConnectNaturally": boolean,
    "assessment": "string (Indonesian)",
    "residualRisk": "string (Indonesian)"
  },
  "motionContinuity": {
    "rainfallConsistency": "string (Indonesian)",
    "waterFlowContinuity": "string (Indonesian)",
    "leafAndVegetationCycles": "string (Indonesian)",
    "cloudAndMistMovement": "string (Indonesian)",
    "cameraMovementContinuity": "string (Indonesian)"
  },
  "loopBoundaryEngineering": {
    "boundaryInstructions": ["string (Indonesian)"],
    "preventedArtifacts": ["string"],
    "honestRecommendation": "string (Indonesian)"
  },
  "loopPromptAddendum": "string (polished English clause for loop continuity)"
}`;

    const { data, fallbackInfo } = await callServerAIJson<Omit<LoopEngineeringReport, "engineMode">>({
      userPrompt: instruction,
      feature: "loopEngineering",
      clientOverride,
    });

    return NextResponse.json({
      report: {
        engineMode: "ai",
        ...data,
      } satisfies LoopEngineeringReport,
      fallbackInfo,
    });
  } catch (error) {
    if (error instanceof StructuredAIError) {
      return NextResponse.json(
        { error: error.message, diagnostic: error.diagnostic },
        { status: error.httpStatus }
      );
    }
    const message = error instanceof Error ? error.message : "Gagal melakukan rekayasa loop AI.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
