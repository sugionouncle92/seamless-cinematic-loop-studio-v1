import { NextResponse } from "next/server";
import { VIDEO_MODEL_PROFILES } from "@/data/knowledge-base";
import {
  callServerAIJson,
  type ClientGeminiOverride,
  extractClientGeminiOverride,
  getAIStatus,
  StructuredAIError,
} from "@/lib/ai-server";
import type { PromptOptimizationReport, StudioConfiguration } from "@/types/studio";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      rawPrompt?: string;
      config?: StudioConfiguration;
      uiLanguage?: "id" | "en";
      geminiConfig?: ClientGeminiOverride;
    };

    if (!body?.rawPrompt?.trim()) {
      return NextResponse.json({ error: "Prompt yang akan dioptimasi tidak boleh kosong." }, { status: 400 });
    }

    const clientOverride = extractClientGeminiOverride(req, body);
    const status = getAIStatus();
    if (!status.connected && !clientOverride?.apiKey) {
      return NextResponse.json({ error: status.message, code: "AI_NOT_CONFIGURED" }, { status: 503 });
    }

    const profile = body.config ? VIDEO_MODEL_PROFILES[body.config.targetModel] : VIDEO_MODEL_PROFILES.auto;
    const uiLang = body.uiLanguage === "en" ? "English" : "Indonesian";

    const instruction = `Optimize the following existing AI video prompt while strictly preserving the user's original creative concept.
Write diagnostic notes in ${uiLang}. ALWAYS write optimizedPrompt and optimizedNegativePrompt in polished English.
Target Model Profile: ${JSON.stringify(profile)}
Original Prompt: """${body.rawPrompt.trim()}"""

Return ONLY valid JSON matching:
{
  "originalPrompt": "string",
  "missingVisualInfo": ["string (Indonesian)"],
  "conflictingInstructions": ["string (Indonesian)"],
  "unrealisticMovement": ["string (Indonesian)"],
  "cameraConflicts": ["string (Indonesian)"],
  "environmentalConsistencyNotes": ["string (Indonesian)"],
  "potentialArtifacts": ["string (Indonesian)"],
  "temporalConsistencyImprovements": ["string (Indonesian)"],
  "loopImprovements": ["string (Indonesian)"],
  "optimizedNegativePrompt": "string (concise targeted English negative prompt)",
  "optimizedPrompt": "string (polished, production-ready English prompt)"
}`;

    const { data, fallbackInfo } = await callServerAIJson<Omit<PromptOptimizationReport, "engineMode">>({
      userPrompt: instruction,
      feature: "promptOptimization",
      clientOverride,
    });

    return NextResponse.json({
      report: {
        engineMode: "ai",
        ...data,
      } satisfies PromptOptimizationReport,
      fallbackInfo,
    });
  } catch (error) {
    if (error instanceof StructuredAIError) {
      return NextResponse.json(
        { error: error.message, diagnostic: error.diagnostic },
        { status: error.httpStatus }
      );
    }
    const message = error instanceof Error ? error.message : "Gagal mengoptimasi prompt.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
