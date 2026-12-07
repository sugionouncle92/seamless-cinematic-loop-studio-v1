import { NextResponse } from "next/server";
import {
  DEFAULT_REFERENCE_CAMERA_CONTROL,
  DEFAULT_REFERENCE_WEATHER_CONTROL,
  DEFAULT_STUDIO_CONFIG,
  VIDEO_MODEL_PROFILES,
} from "@/data/knowledge-base";
import {
  callServerAIJson,
  type ClientGeminiOverride,
  extractClientGeminiOverride,
  getAIStatus,
  StructuredAIError,
} from "@/lib/ai-server";
import type {
  ReferenceCameraControl,
  ReferenceImageAnalysis,
  ReferenceWeatherControl,
  VideoConfiguration,
  VideoModelId,
} from "@/types/studio";

const DYNAMIC_ELEMENT_SYNONYMS: Array<{
  patterns: RegExp;
  promptCheck: RegExp;
  motionPhrase: string;
}> = [
  {
    patterns: /hujan|rain|gerimis|drizzle/i,
    promptCheck: /rain|drizzle|raindrop/i,
    motionPhrase: "consistent gravity-driven rainfall",
  },
  {
    patterns: /kabut|mist|fog|embun|haze/i,
    promptCheck: /mist|fog|haze/i,
    motionPhrase: "slow organic mist drifting",
  },
  {
    patterns: /air terjun|waterfall|cascade/i,
    promptCheck: /waterfall|cascade/i,
    motionPhrase: "continuous natural waterfall flow",
  },
  {
    patterns: /sungai|river|stream|aliran air|riak|water|ombak|wave|ocean/i,
    promptCheck: /river|stream|water|ripple|wave|flow|current/i,
    motionPhrase: "continuous natural water flow along its original course",
  },
  {
    patterns: /daun|dedaunan|foliage|leaf|leaves|ranting|canopy|rumput|grass|bunga|flower/i,
    promptCheck: /leaf|leaves|foliage|canopy|grass|flower|sway|breeze/i,
    motionPhrase: "gentle wind-driven foliage sway while keeping trunks and branches fixed",
  },
  {
    patterns: /awan|cloud/i,
    promptCheck: /cloud/i,
    motionPhrase: "slow natural cloud drift",
  },
  {
    patterns: /asap|smoke|uap|steam/i,
    promptCheck: /smoke|steam/i,
    motionPhrase: "gentle continuous rising vapor or smoke",
  },
];

function reconcileReferenceAnalysis(
  data: Omit<ReferenceImageAnalysis, "engineMode">,
  videoConfig: VideoConfiguration,
  isLockedStaticCamera: boolean
): Omit<ReferenceImageAnalysis, "engineMode"> {
  const staticElements = Array.isArray(data.staticElements)
    ? data.staticElements.map((s) => s.trim()).filter(Boolean)
    : [];
  const dynamicElements = Array.isArray(data.dynamicElements)
    ? data.dynamicElements.map((d) => d.trim()).filter(Boolean)
    : [];

  let generatedPrompt = (data.generatedPrompt || "").trim();

  // Ensure every detected dynamic element category is reflected in generatedPrompt
  const missingMotions: string[] = [];
  for (const item of dynamicElements) {
    for (const rule of DYNAMIC_ELEMENT_SYNONYMS) {
      if (rule.patterns.test(item) && !rule.promptCheck.test(generatedPrompt)) {
        if (!missingMotions.includes(rule.motionPhrase)) {
          missingMotions.push(rule.motionPhrase);
        }
      }
    }
  }
  if (missingMotions.length > 0 && generatedPrompt) {
    generatedPrompt = `${generatedPrompt.replace(/[.\s]+$/, "")}. Maintain ${missingMotions.join(", ")}.`;
  }

  // Ensure locked static camera is explicitly stated if selected
  if (
    isLockedStaticCamera &&
    generatedPrompt &&
    !/\b(static|locked-off|locked off|stationary)\b/i.test(generatedPrompt)
  ) {
    generatedPrompt = `Locked-off static camera with zero camera movement. ${generatedPrompt}`;
  }

  // Ensure user's chosen video technical configuration is reflected
  const specParts: string[] = [];
  if (!generatedPrompt.toLowerCase().includes(videoConfig.duration.toLowerCase())) {
    specParts.push(videoConfig.duration);
  }
  if (!generatedPrompt.includes(videoConfig.aspectRatio)) {
    specParts.push(`${videoConfig.aspectRatio} aspect ratio`);
  }
  if (!generatedPrompt.toLowerCase().includes(videoConfig.resolution.toLowerCase())) {
    specParts.push(videoConfig.resolution);
  }
  if (specParts.length > 0 && generatedPrompt) {
    generatedPrompt = `${generatedPrompt.replace(/[.\s]+$/, "")}. Technical specs: ${specParts.join(", ")}.`;
  }

  // Ensure negativePrompt protects static structure and prevents artifacts
  const requiredNegatives = [
    "flickering",
    "morphing",
    "warping",
    "geometry deformation",
    "object distortion",
    "position shifting",
    ...(isLockedStaticCamera
      ? ["camera movement", "panning", "tilting", "zooming", "rotation", "perspective shift"]
      : []),
  ];
  const existingNeg = (data.negativePrompt || "").trim();
  const missingNegatives = requiredNegatives.filter(
    (term) => !existingNeg.toLowerCase().includes(term)
  );
  const negativePrompt = [existingNeg, ...missingNegatives].filter(Boolean).join(", ");

  return {
    ...data,
    staticElements,
    dynamicElements,
    generatedPrompt,
    negativePrompt,
  };
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      imageBase64?: string;
      mimeType?: string;
      imageName?: string;
      targetModel?: VideoModelId;
      motionPreference?: string;
      uiLanguage?: "id" | "en";
      videoConfig?: Partial<VideoConfiguration>;
      cameraControl?: Partial<ReferenceCameraControl>;
      weatherControl?: Partial<ReferenceWeatherControl>;
      geminiConfig?: ClientGeminiOverride;
    };

    if (!body?.imageBase64 || !body?.mimeType) {
      return NextResponse.json(
        { error: "Gambar referensi wajib diunggah sebelum dianalisis." },
        { status: 400 }
      );
    }

    const clientOverride = extractClientGeminiOverride(req, body);
    const status = getAIStatus();
    if (!status.connected && !clientOverride?.apiKey) {
      return NextResponse.json({ error: status.message, code: "AI_NOT_CONFIGURED" }, { status: 503 });
    }

    const profile = VIDEO_MODEL_PROFILES[body.targetModel || "auto"];
    const uiLang = body.uiLanguage === "en" ? "English" : "Indonesian";
    const videoConfig: VideoConfiguration = {
      ...DEFAULT_STUDIO_CONFIG.video,
      ...(body.videoConfig ?? {}),
    };
    const rawCameraControl: ReferenceCameraControl = {
      ...DEFAULT_REFERENCE_CAMERA_CONTROL,
      ...(body.cameraControl ?? {}),
    };
    const cameraControl: ReferenceCameraControl =
      rawCameraControl.movement === "Static Camera"
        ? { ...rawCameraControl, intensity: "Locked / Zero" }
        : rawCameraControl;
    const weatherControl: ReferenceWeatherControl = {
      ...DEFAULT_REFERENCE_WEATHER_CONTROL,
      ...(body.weatherControl ?? {}),
    };
    const WEATHER_PROMPT_MAP: Record<string, string> = {
      "Clear Weather":
        "Clear sky, crisp natural lighting, clean unclouded atmosphere. Do NOT add rain, fog, mist, or snow.",
      Cloudy:
        "Overcast cloudy sky with soft diffused natural lighting. Do NOT add rain or snow.",
      "Light Rain":
        "Gentle light rainfall with natural falling droplets and subtle damp surfaces.",
      "Moderate Rain":
        "Steady moderate rainfall with consistent intensity and visible rain streaks.",
      "Heavy Rain":
        "Heavy rain downpour with dense rain sheets and intensified natural water runoff.",
      "Tropical Rainstorm":
        "Intense tropical rainstorm with humid atmosphere, dense rainfall, and natural mist.",
      Fog: "Thick fog enveloping the environment with soft atmospheric depth.",
      Mist: "Thin, delicate mist layers drifting slowly across the scene.",
      Wind: "Steady natural wind currents gently swaying foliage and light environmental elements without adding unrequested rain or snow.",
      Snow: "Gently falling natural snowflakes with consistent gravity-driven drift.",
    };
    const isAutoWeather =
      weatherControl.weather === "Auto (Menyesuaikan Foto Unggahan)";
    const weatherInstruction =
      weatherControl.weather === "Custom Weather" &&
      weatherControl.customWeather.trim()
        ? `PRIORITY WEATHER & ATMOSPHERE (USER CUSTOM): ${weatherControl.customWeather.trim()}. Enforce this exact weather/atmosphere consistently without altering original objects, structure, or composition.`
        : !isAutoWeather
          ? `PRIORITY WEATHER & ATMOSPHERE (USER MANUAL CHOICE — ${weatherControl.weather}): ${WEATHER_PROMPT_MAP[weatherControl.weather] || weatherControl.weather} Do NOT override this manual choice with conflicting weather effects, and preserve original objects, structure, and composition.`
          : `WEATHER & ATMOSPHERE (AUTO FROM PHOTO): Analyze and preserve the natural weather and atmospheric conditions visible in the uploaded reference photo without inventing contradictory effects.`;
    const INTENSITY_PROMPT_MAP: Record<ReferenceCameraControl["intensity"], string> = {
      "Locked / Zero": "Absolutely no camera movement.",
      "Very Low": "Extremely subtle camera movement.",
      Low: "Subtle camera movement.",
      Medium: "Moderate camera movement.",
      High: "Pronounced camera movement.",
    };
    const isLockedStaticCamera =
      cameraControl.movement === "Static Camera" ||
      cameraControl.intensity === "Locked / Zero";
    const cameraInstruction = isLockedStaticCamera
      ? `A. CAMERA CONTROL (COMPLETELY LOCKED-OFF CAMERA):
- Camera Movement: ${cameraControl.movement}
- Selected Speed Setting: ${cameraControl.speed}
- Camera Movement Intensity: ${cameraControl.intensity} (${INTENSITY_PROMPT_MAP["Locked / Zero"]})
MANDATORY CAMERA RULE:
- Instruct a completely locked-off, tripod-stationary camera with ZERO camera movement (no pan, no tilt, no zoom, no dolly, no orbit, no rotation, no handheld shake, and no perspective shift).
- Because the camera is static/locked, apply the "${cameraControl.speed}" pace ONLY to the gentle pacing of dynamic environmental elements in the scene — NEVER to any camera motion.`
      : `A. CAMERA CONTROL (CAMERA ONLY):
- Camera Movement: ${cameraControl.movement}
- Camera Speed: ${cameraControl.speed}
- Camera Movement Intensity: ${cameraControl.intensity} (${INTENSITY_PROMPT_MAP[cameraControl.intensity]})
CAMERA RULE:
- Translate this exact camera direction (${cameraControl.movement}, ${cameraControl.speed} pace, ${INTENSITY_PROMPT_MAP[cameraControl.intensity]}) into clear, natural English camera instructions in generatedPrompt that harmonize with the scene composition and user motion preference.`;

    const instruction = `Analyze this reference image for Image-to-Video prompt engineering.
Write analytical descriptions in ${uiLang}. ALWAYS write generatedPrompt and negativePrompt in polished English.
Strictly preserve the original composition, perspective, object identity, architecture, lighting, and image structure. Do NOT invent or add new objects.
Clearly separate STATIC ELEMENTS from DYNAMIC ELEMENTS:
- STATIC ELEMENTS (MUST maintain original position, shape, size, texture, and structure with ZERO deformation, distortion, shifting, morphing, or motion instructions): rigid tree trunks, main tree structures, buildings, architectural structures, rocks, terrain, pathways, and ground surfaces.
- DYNAMIC ELEMENTS (ONLY elements detected in the reference image that naturally move): e.g., falling rain (consistent gravity-driven fall), mist/fog (slow organic drift), leaves/foliage tips (gentle wind-driven sway), flowing water/rivers/waterfalls/ripples (continuous flow along natural course), clouds (slow natural drift). Do NOT assume absent elements exist; use ONLY elements actually detected in the image.
- MANDATORY DYNAMIC ELEMENT SYNC: Every single item listed in dynamicElements MUST have an explicit, physically natural motion instruction inside generatedPrompt. Never omit any detected dynamic element from generatedPrompt.
- NEVER assign movement, swaying, shifting, or animation instructions in generatedPrompt to any element classified under staticElements.
Target Model: ${profile.name}
User Motion Note: ${body.motionPreference || "Subtle realistic environmental motion suitable for seamless looping."}
Video Technical Configuration (MUST be reflected naturally in generatedPrompt):
- Duration: ${videoConfig.duration}
- Aspect Ratio: ${videoConfig.aspectRatio}
- Resolution: ${videoConfig.resolution}
- ${weatherInstruction}
${cameraInstruction}

B. STRICT SEPARATION OF CAMERA MOTION VS. OBJECT / ENVIRONMENTAL MOTION:
- Keep Camera Movement (camera trajectory/framing) strictly separate from Object / Environmental Motion (water flow, mist drift, foliage sway, clouds, etc.).
- Camera Movement Intensity ("${cameraControl.intensity}") MUST NEVER alter, amplify, or suppress the natural physical motion intensity of water, mist, leaves, or other scene objects.

C. SEAMLESS LOOP, INTERNAL VALIDATION & VISUAL CONTINUITY (MUST BE EMBEDDED IN generatedPrompt):
- Continuous cyclic natural motion where every dynamic element forms a smooth, self-sustaining continuous cycle.
- Seamless first-frame and last-frame visual continuity.
- Consistent object positioning, shape, texture, and spatial geometry across the entire duration.
- Stable lighting and consistent environmental/atmospheric conditions.
- No sudden motion, scene transitions, cuts, or unexpected camera displacement.
- Smooth, natural motion without abrupt starting or stopping.
- INTERNAL PRE-OUTPUT CHECK: Cross-check all staticElements (protected & stationary), all dynamicElements (100% covered with natural motion), and user video/camera settings (no conflicts).

Ensure generatedPrompt incorporates the target duration (${videoConfig.duration}), aspect ratio (${videoConfig.aspectRatio}), resolution (${videoConfig.resolution}), the exact camera rule above, and the seamless loop continuity rules in polished, photorealistic English.
${isLockedStaticCamera ? "Ensure negativePrompt explicitly prohibits camera movement, panning, tilting, zooming, rotation, perspective shift, flickering, morphing, warping, geometry deformation, abrupt motion, sudden starts or stops, scene transitions, and camera displacement." : "Ensure negativePrompt prohibits flickering, morphing, warping, geometry deformation, abrupt motion, sudden starts or stops, scene transitions, unexpected camera displacement, and temporal instability without adding unrelated objects."}

Return ONLY valid JSON matching:
{
  "imageName": "${body.imageName || "reference-image"}",
  "mainEnvironment": "string (Indonesian)",
  "foreground": "string (Indonesian)",
  "midground": "string (Indonesian)",
  "background": "string (Indonesian)",
  "lighting": "string (Indonesian)",
  "weather": "string (Indonesian)",
  "vegetation": "string (Indonesian)",
  "architecture": "string (Indonesian)",
  "waterBodies": "string (Indonesian)",
  "spatialRelationships": "string (Indonesian)",
  "staticElements": ["string (${uiLang})"],
  "dynamicElements": ["string (${uiLang})"],
  "generatedPrompt": "string (polished English Image-to-Video prompt preserving original scene)",
  "negativePrompt": "string (targeted English negative prompt)",
  "preservationNotes": "string (Indonesian)"
}`;

    const { data, fallbackInfo } = await callServerAIJson<Omit<ReferenceImageAnalysis, "engineMode">>({
      userPrompt: instruction,
      feature: "visionAnalysis",
      imageBase64: body.imageBase64,
      imageMimeType: body.mimeType,
      clientOverride,
    });

    const reconciled = reconcileReferenceAnalysis(data, videoConfig, isLockedStaticCamera);

    return NextResponse.json({
      analysis: {
        engineMode: "ai",
        ...reconciled,
      } satisfies ReferenceImageAnalysis,
      fallbackInfo,
    });
  } catch (error) {
    if (error instanceof StructuredAIError) {
      return NextResponse.json(
        { error: error.message, diagnostic: error.diagnostic },
        { status: error.httpStatus }
      );
    }
    const message = error instanceof Error ? error.message : "Gagal menganalisis gambar referensi.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
