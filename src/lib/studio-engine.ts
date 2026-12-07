import {
  ARTIFACT_NEGATIVE_MAP,
  CAMERA_LOOP_CONFLICT_MAP,
  VIDEO_MODEL_PROFILES,
} from "@/data/knowledge-base";
import { runDeterministicConsistencyEngine } from "@/lib/consistency-engine";
import type {
  ArchitectureVariation,
  GeneratedPromptOutput,
  LoopEngineeringReport,
  PromptOptimizationReport,
  StudioConfiguration,
  UILanguage,
} from "@/types/studio";

export function validateStudioConfiguration(
  config: StudioConfiguration,
  lang: UILanguage = "id"
): string[] {
  const warnings: string[] = [];
  const profile = VIDEO_MODEL_PROFILES[config.targetModel];

  if (!config.sceneDescription.trim()) {
    warnings.push(
      lang === "en"
        ? "Scene description is empty. Enter a description to provide a clear visual anchor."
        : "Deskripsi adegan masih kosong. Isi deskripsi agar prompt memiliki jangkar visual yang jelas."
    );
  }

  const cameraConflict = CAMERA_LOOP_CONFLICT_MAP[config.camera.movement];
  if (cameraConflict && !cameraConflict.compatibleWithShortLoop && config.loop.mode !== "Post-Production Loop") {
    warnings.push(
      lang === "en"
        ? `Camera & Loop Conflict: "${config.camera.movement}" is not ideal for "${config.loop.mode}". Consider Static Camera or Post-Production Loop.`
        : `Konflik Kamera & Loop: "${config.camera.movement}" tidak ideal untuk "${config.loop.mode}". ${cameraConflict.reasonId}`
    );
  }

  if (
    config.video.duration !== "Custom" &&
    !profile.supportedDurations.includes(config.video.duration)
  ) {
    warnings.push(
      lang === "en"
        ? `Duration "${config.video.duration}" may not be natively supported by ${profile.name} (typical: ${profile.supportedDurations.join(", ")}).`
        : `Durasi "${config.video.duration}" mungkin tidak didukung langsung oleh ${profile.name} (opsi umum: ${profile.supportedDurations.join(", ")}).`
    );
  }

  if (
    config.video.aspectRatio !== "Custom" &&
    !profile.supportedAspectRatios.includes(config.video.aspectRatio)
  ) {
    warnings.push(
      lang === "en"
        ? `Aspect ratio "${config.video.aspectRatio}" is not among standard ratios for ${profile.name}.`
        : `Aspect ratio "${config.video.aspectRatio}" tidak termasuk rasio standar ${profile.name}.`
    );
  }

  if (!profile.supportsResolutionParam && config.video.resolution !== "Model Dependent") {
    warnings.push(
      lang === "en"
        ? `Resolution "${config.video.resolution}" will not be forced as a text flag because ${profile.name} does not support resolution flags in prompts.`
        : `Resolusi "${config.video.resolution}" tidak akan disisipkan sebagai parameter paksa karena ${profile.name} tidak mendukung flag resolusi di prompt teks.`
    );
  }

  if (!profile.supportsNegativePrompt && config.artifactRisks.length > 0) {
    warnings.push(
      lang === "en"
        ? `${profile.name} does not use a separate negative prompt field; artifact prevention is translated into positive stability instructions.`
        : `${profile.name} tidak memakai negative prompt terpisah secara standar; pencegahan artefak akan diterjemahkan menjadi instruksi stabilitas positif di prompt utama.`
    );
  }

  return warnings;
}

export function buildTargetedNegativePrompt(config: StudioConfiguration): string {
  const selected = config.artifactRisks
    .map((risk) => ARTIFACT_NEGATIVE_MAP[risk])
    .filter(Boolean);

  if (selected.length === 0) {
    return "temporal flickering, frame jitter, morphing geometry, unnatural motion";
  }

  return selected.join(", ");
}

function getEffectiveCategory(config: StudioConfiguration): string {
  return config.sceneCategory === "Custom Environment" && config.customCategory.trim()
    ? config.customCategory.trim()
    : config.sceneCategory;
}

function getEffectiveWeather(config: StudioConfiguration): string {
  return config.weather === "Custom Weather" && config.customWeather.trim()
    ? config.customWeather.trim()
    : config.weather;
}

function getEffectiveCamera(config: StudioConfiguration): string {
  return config.camera.movement === "Custom Camera Movement" && config.camera.customMovement.trim()
    ? config.camera.customMovement.trim()
    : config.camera.movement;
}

function getEffectiveDuration(config: StudioConfiguration): string {
  return config.video.duration === "Custom" && config.video.customDuration.trim()
    ? config.video.customDuration.trim()
    : config.video.duration;
}

function getEffectiveAspectRatio(config: StudioConfiguration): string {
  return config.video.aspectRatio === "Custom" && config.video.customAspectRatio.trim()
    ? config.video.customAspectRatio.trim()
    : config.video.aspectRatio;
}

function getEffectiveStyle(config: StudioConfiguration): string {
  return config.video.visualStyle === "Custom" && config.video.customVisualStyle.trim()
    ? config.video.customVisualStyle.trim()
    : config.video.visualStyle;
}

export function buildDeterministicPromptOutput(
  config: StudioConfiguration,
  lang: UILanguage = "id",
  enableConsistencyOptimizer = true
): GeneratedPromptOutput {
  const profile = VIDEO_MODEL_PROFILES[config.targetModel];
  const warnings = validateStudioConfiguration(config, lang);
  const category = getEffectiveCategory(config);
  const weather = getEffectiveWeather(config);
  const cameraMove = getEffectiveCamera(config);
  const duration = getEffectiveDuration(config);
  const aspectRatio = getEffectiveAspectRatio(config);
  const style = getEffectiveStyle(config);
  const negativePrompt = buildTargetedNegativePrompt(config);

  const consistency = runDeterministicConsistencyEngine(config, {
    lang,
    autoCorrect: enableConsistencyOptimizer,
    revalidate: true,
  });

  const motionElements =
    consistency.validMotionElements.length > 0
      ? consistency.validMotionElements
      : config.motion.enabledElements.length > 0 && !enableConsistencyOptimizer
        ? config.motion.enabledElements
        : ["Subtle atmospheric air movement"];

  const intensityLabel =
    config.motion.intensity === "Custom" && config.motion.customIntensityNote.trim()
      ? config.motion.customIntensityNote.trim()
      : config.motion.intensity;

  const cameraInstruction =
    config.camera.movement === "Static Camera"
      ? `Locked-off static camera on a ${config.camera.stability.toLowerCase()}, ${config.camera.angle.toLowerCase()} ${config.camera.lensPerspective} perspective, ${config.camera.framing}`
      : `${cameraMove} at ${config.camera.speed.toLowerCase()} speed (${config.camera.intensity.toLowerCase()} intensity), ${config.camera.stability.toLowerCase()}, ${config.camera.angle.toLowerCase()} ${config.camera.lensPerspective}, ${config.camera.framing}`;

  const loopEnabled = config.loop.mode !== "Post-Production Loop" || config.loop.prioritizeStaticCamera;
  const loopContinuityClause = loopEnabled
    ? config.loop.mode === "Static Camera Loop" || config.camera.movement === "Static Camera"
      ? "Maintains locked-off spatial framing with continuous, steady, cyclic natural motion and uniform lighting for seamless loop continuity."
      : `Engineered with ${config.loop.mode.toLowerCase()} continuity; avoid abrupt visual resets, exposure shifts, or background reconstruction across the ${duration} clip.`
    : `Smooth temporal progression across the ${duration} clip with consistent lighting and stable spatial geometry.`;

  const positiveStabilityClause = !profile.supportsNegativePrompt
    ? "Maintain rock-solid architectural and terrain geometry, consistent natural lighting, and smooth physically accurate fluid and foliage dynamics."
    : "Consistent exposure, stable surface textures, and physically coherent natural motion throughout.";

  const finalGenerationPrompt = [
    `${style} ${category.toLowerCase()} scene in ${aspectRatio} framing (${duration}): ${config.sceneDescription.trim() || "Serene natural environment"}.`,
    `Spatial architecture — Foreground: ${config.architecture.foreground}. Midground: ${config.architecture.midground}. Background: ${config.architecture.background}. Composition: ${config.architecture.composition}.`,
    `Weather & Lighting — ${weather} conditions with ${consistency.correctedLightingClause} Atmospheric depth: ${config.architecture.atmosphericLayers}.`,
    `Natural Motion (${intensityLabel} intensity) — ${motionElements.join(", ")}. ${consistency.correctedPhysicalClause}`,
    `Camera Direction — ${cameraInstruction}.`,
    `Temporal Continuity — ${loopContinuityClause} ${consistency.correctedTemporalClause} ${positiveStabilityClause}`,
  ]
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();

  const targetModelLabel =
    config.targetModel === "custom" && config.customModelName.trim()
      ? config.customModelName.trim()
      : profile.name;

  return {
    id: `out-${Date.now()}`,
    createdAt: new Date().toISOString(),
    engineMode: "deterministic",
    modelUsedLabel: `${targetModelLabel} (Perakitan Deterministik Lokal)`,
    projectIdentity: {
      videoTitle: `${category} — ${weather} Loop`,
      sceneConcept: config.sceneDescription.trim() || "Lingkungan sinematik natural",
      visualObjective: `Menghasilkan adegan ${style.toLowerCase()} dengan kedalaman spasial berlapis dan gerak fisik alami.`,
      videoPurpose: config.videoPurpose || "Cinematic ambient loop",
    },
    environmentArchitecture: {
      foreground: config.architecture.foreground,
      midground: config.architecture.midground,
      background: config.architecture.background,
    },
    environmentalMotion: {
      movingElements: motionElements,
      motionDirection: "Gravitasi alami ke bawah untuk presipitasi/air terjun, aliran laminar searah arus, dan ayunan vegetasi halus mengikuti angin.",
      motionIntensity: intensityLabel,
      physicalInteractions: `Interaksi fisik antara ${weather.toLowerCase()}, permukaan basah/medan (${config.architecture.terrainCharacteristics}), dan badan air (${config.architecture.waterBodies}).`,
    },
    cameraDirection: {
      cameraPosition: config.camera.position,
      cameraMovement: cameraMove,
      movementSpeed: config.camera.speed,
      framing: `${config.camera.angle} · ${config.camera.lensPerspective} · ${config.camera.framing}`,
    },
    temporalStructure: {
      duration,
      motionProgression: "Aliran konstan berkecepatan stabil tanpa akselerasi mendadak.",
      continuity: "Pencahayaan konstan, geometri statis terkunci, tekstur konsisten antar frame.",
      loopStrategy: `${config.loop.mode} (${config.loop.targetCycleType})`,
    },
    technicalSpecification: {
      aspectRatio,
      resolution: config.video.resolution,
      lighting: config.lighting,
      visualStyle: style,
      targetModel: targetModelLabel,
    },
    negativePrompt: profile.supportsNegativePrompt ? negativePrompt : "(Dialihkan ke instruksi stabilitas positif karena model tidak memakai negative prompt terpisah)",
    finalGenerationPrompt,
    warnings,
    optimizationReport: consistency.report,
  };
}

function formatAspectRatioLabel(ratio: string): string {
  switch (ratio) {
    case "16:9":
      return "ASPECT RATIO: 16:9 (LANDSCAPE)";
    case "9:16":
      return "ASPECT RATIO: 9:16 (PORTRAIT)";
    case "1:1":
      return "ASPECT RATIO: 1:1 (SQUARE)";
    case "4:3":
      return "ASPECT RATIO: 4:3";
    case "3:2":
      return "ASPECT RATIO: 3:2";
    default:
      return `ASPECT RATIO: ${ratio}`;
  }
}

export function assembleCompleteOmniPrompt(
  config: StudioConfiguration,
  output: GeneratedPromptOutput | null,
  mergeNegativeConstraints: boolean
): string {
  const profile = VIDEO_MODEL_PROFILES[config.targetModel];
  const category = getEffectiveCategory(config);
  const weather = getEffectiveWeather(config);
  const cameraMove = getEffectiveCamera(config);
  const duration = getEffectiveDuration(config);
  const aspectRatio = getEffectiveAspectRatio(config);
  const style = getEffectiveStyle(config);

  const title =
    output?.projectIdentity.videoTitle?.trim() || `${category} — ${weather} Loop`;

  const motionElements =
    output?.environmentalMotion.movingElements &&
    output.environmentalMotion.movingElements.length > 0
      ? output.environmentalMotion.movingElements
      : config.motion.enabledElements.length > 0
        ? config.motion.enabledElements
        : ["Subtle atmospheric air movement"];

  const intensityLabel =
    config.motion.intensity === "Custom" && config.motion.customIntensityNote.trim()
      ? config.motion.customIntensityNote.trim()
      : config.motion.intensity;

  const sceneBody =
    output?.engineMode === "ai" && output.finalGenerationPrompt.trim()
      ? output.finalGenerationPrompt.trim()
      : `${style} ${category.toLowerCase()} scene: ${
          config.sceneDescription.trim() || "Serene natural environment"
        }. Foreground: ${config.architecture.foreground}. Midground: ${
          config.architecture.midground
        }. Background: ${config.architecture.background}. Spatial composition: ${
          config.architecture.composition
        }. Weather & atmosphere: ${weather}, ${config.architecture.atmosphericLayers}.`;

  const cameraLine =
    config.camera.movement === "Static Camera"
      ? `Static locked-off camera (${config.camera.stability}), ${config.camera.position}, ${config.camera.angle}, ${config.camera.lensPerspective}, ${config.camera.framing}.`
      : `${cameraMove} at ${config.camera.speed} speed (${config.camera.intensity} intensity), ${config.camera.stability}, ${config.camera.position}, ${config.camera.angle}, ${config.camera.lensPerspective}, ${config.camera.framing}.`;

  const loopEnabled =
    config.loop.mode !== "Post-Production Loop" || config.loop.prioritizeStaticCamera;
  const loopText = loopEnabled
    ? `${config.loop.mode} (${config.loop.targetCycleType}): continuous steady natural motion, uniform lighting, locked spatial structure, and smooth loop boundary continuity without abrupt resets.`
    : `Continuous smooth temporal progression across ${duration} with uniform exposure and stable spatial geometry.`;

  const videoConfigLines = [
    `- Duration: VIDEO DURATION: ${duration.toUpperCase()}`,
    `- Aspect Ratio: ${formatAspectRatioLabel(aspectRatio)}`,
  ];
  if (profile.supportsResolutionParam && config.video.resolution !== "Model Dependent") {
    videoConfigLines.push(`- Resolution: ${config.video.resolution}`);
  }

  const sections = [
    `TITLE:\n${title}`,
    `SCENE & ENVIRONMENT:\n${sceneBody}`,
    `ENVIRONMENTAL MOTION:\n${motionElements.join(", ")} (${intensityLabel} intensity), moving with physically realistic gravity, wind, and fluid dynamics.`,
    `CAMERA DIRECTION:\n${cameraLine}`,
    `LIGHTING & VISUAL STYLE:\n${config.lighting}; ${style} visual aesthetic with photorealistic surface detail.`,
    `VIDEO CONFIGURATION:\n${videoConfigLines.join("\n")}`,
    `TEMPORAL CONSISTENCY & SEAMLESS LOOP:\n${loopText}`,
  ];

  if (mergeNegativeConstraints) {
    const rawNeg =
      output?.negativePrompt && !output.negativePrompt.startsWith("(")
        ? output.negativePrompt
        : buildTargetedNegativePrompt(config);
    sections.push(`NEGATIVE CONSTRAINTS:\nAvoid ${rawNeg}.`);
  }

  return sections.join("\n\n").trim();
}

export function buildDeterministicLoopReport(
  config: StudioConfiguration,
  lang: UILanguage = "id"
): LoopEngineeringReport {
  const isStatic = config.camera.movement === "Static Camera";
  const conflict = CAMERA_LOOP_CONFLICT_MAP[config.camera.movement];
  const profile = VIDEO_MODEL_PROFILES[config.targetModel];

  const feasibility: LoopEngineeringReport["loopFeasibility"] = isStatic
    ? "High (Static Camera + Cyclic Motion)"
    : conflict.compatibleWithShortLoop
      ? "Moderate (Requires Careful Continuity)"
      : "Low (Camera Conflict / Post-Prod Required)";

  return {
    engineMode: "deterministic",
    loopMode: config.loop.mode,
    loopFeasibility: feasibility,
    firstFrameAnalysis: {
      cameraPosition: config.camera.position,
      cameraOrientation: `${config.camera.angle}, ${config.camera.lensPerspective}`,
      composition: config.architecture.composition,
      majorObjectPositions: `Foreground: ${config.architecture.foreground} | Midground: ${config.architecture.midground}`,
      environmentalStructure: `${config.architecture.terrainCharacteristics}; ${config.architecture.vegetationPlacement}`,
      lighting: config.lighting,
      atmosphericConditions: `${getEffectiveWeather(config)} — ${config.architecture.atmosphericLayers}`,
    },
    lastFrameAnalysis: {
      canConnectNaturally: isStatic,
      assessment: isStatic
        ? "Dengan kamera terkunci penuh, struktur statis antara frame awal dan akhir berpeluang tinggi sejajar secara spasial. Namun, model AI generatif tidak menjamin kesamaan piksel 100% tanpa verifikasi atau crossfade singkat."
        : `Gerakan "${getEffectiveCamera(config)}" menggeser perspektif antara frame awal dan akhir sehingga sambungan langsung akan terlihat melompat.`,
      residualRisk: isStatic
        ? "Perbedaan fase riak air, posisi tetesan hujan, atau intensitas kabut di ujung klip."
        : "Diskontinuitas posisi kamera, perubahan horizon, dan rekonstruksi latar di titik sambungan.",
    },
    motionContinuity: {
      rainfallConsistency: config.motion.enabledElements.includes("Rainfall movement")
        ? "Pertahankan kepadatan dan sudut jatuh hujan konstan dari detik pertama hingga akhir."
        : "Tidak aktif pada konfigurasi saat ini.",
      waterFlowContinuity:
        config.motion.enabledElements.includes("River flow") ||
        config.motion.enabledElements.includes("Waterfall movement") ||
        config.motion.enabledElements.includes("Ocean waves")
          ? "Gunakan aliran laminar/ombak berirama konstan tanpa lonjakan debit di akhir durasi."
          : "Tidak aktif pada konfigurasi saat ini.",
      leafAndVegetationCycles:
        config.motion.enabledElements.includes("Leaf movement") ||
        config.motion.enabledElements.includes("Tree movement")
          ? "Batasi intensitas ke Subtle/Minimal agar ayunan daun tidak berbelok tajam di batas klip."
          : "Vegetasi dijaga nyaris statis untuk stabilitas frame.",
      cloudAndMistMovement:
        config.motion.enabledElements.includes("Fog and mist movement") ||
        config.motion.enabledElements.includes("Cloud movement")
          ? "Pergeseran kabut/awan sangat lambat agar transisi crossfade tidak meninggalkan bayangan ganda (ghosting)."
          : "Lapisan atmosfer statis.",
      cameraMovementContinuity: isStatic
        ? "Kamera terkunci 100% (Tripod Locked) — optimal untuk loop."
        : `Konflik terdeteksi: ${conflict.reasonId}`,
    },
    loopBoundaryEngineering: {
      boundaryInstructions: [
        "Kunci posisi kamera dan panjang fokus lensa dari frame 0 hingga frame akhir.",
        "Pertahankan eksposur dan temperatur warna konstan sepanjang klip.",
        `Jika menggunakan pascaproduksi, siapkan jendela crossfade ${config.loop.crossfadeWindowSeconds} detik atau teknik overlap blend.`,
      ],
      preventedArtifacts: [
        "Sudden visual resets",
        "Camera position discontinuities",
        "Lighting fluctuations",
        "Background reconstruction",
      ],
      honestRecommendation:
        profile.nativeSeamlessLoopReliability === "Low" || !isStatic
          ? `Model ${profile.name} / konfigurasi kamera saat ini tidak dapat menjamin loop sempurna secara native. Gunakan Static Camera Loop dan selesaikan penyambungan dengan crossfade ${config.loop.crossfadeWindowSeconds}s di editor video.`
          : `Kombinasi Static Camera + gerak stokastik alami memberikan peluang terbaik untuk ${profile.name}, namun tetap lakukan verifikasi visual pada frame awal-akhir sebelum dipublikasikan.`,
    },
    loopPromptAddendum:
      "Locked-off tripod camera, zero camera drift, uniform constant lighting, steady cyclic natural motion without sudden resets or abrupt motion changes, seamless loop-friendly temporal continuity.",
  };
}

export function buildDeterministicOptimization(
  rawPrompt: string,
  config: StudioConfiguration,
  lang: UILanguage = "id"
): PromptOptimizationReport {
  const trimmed = rawPrompt.trim();
  const lower = trimmed.toLowerCase();

  const missing: string[] = [];
  if (!/(foreground|midground|background|depan|tengah|latar)/.test(lower)) {
    missing.push("Tidak ada pemisahan kedalaman spasial (Foreground / Midground / Background).");
  }
  if (!/(camera|static|tripod|pan|dolly|lens|mm|kamera)/.test(lower)) {
    missing.push("Instruksi kamera & stabilitas belum spesifik (berisiko kamera goyang/drift).");
  }
  if (!/(light|lighting|overcast|sunlight|dawn|dusk|cahaya|mendung)/.test(lower)) {
    missing.push("Kondisi pencahayaan & atmosfer belum didefinisikan secara jelas.");
  }
  if (!/(loop|continuous|steady|consistent|seamless)/.test(lower)) {
    missing.push("Instruksi kontinuitas temporal / loop belum dicantumkan.");
  }

  const conflicts: string[] = [];
  if (/(fast|rapid|chaotic)/.test(lower) && /(loop|seamless|relaxing|calm)/.test(lower)) {
    conflicts.push("Konflik kecepatan gerak: kata 'fast/rapid/chaotic' bertentangan dengan tujuan loop tenang.");
  }
  if (/(static|locked)/.test(lower) && /(pan|dolly|orbit|tracking|handheld)/.test(lower)) {
    conflicts.push("Konflik kamera: mencampur instruksi 'static/locked' dengan gerakan kamera aktif.");
  }

  const optimizedPrompt = [
    trimmed,
    missing.length > 0
      ? "Organized with clear foreground, midground, and background spatial depth under consistent natural lighting."
      : "",
    "Locked-off tripod camera stability, physically plausible steady motion, uniform exposure, and smooth temporal continuity.",
  ]
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();

  return {
    engineMode: "deterministic",
    originalPrompt: trimmed,
    missingVisualInfo: missing.length > 0 ? missing : ["Struktur dasar sudah cukup lengkap; disempurnakan untuk stabilitas temporal."],
    conflictingInstructions: conflicts,
    unrealisticMovement: [],
    cameraConflicts: conflicts.filter((c) => c.includes("kamera")),
    environmentalConsistencyNotes: [
      "Pastikan sumber cahaya konsisten dan tidak berubah arah selama durasi klip.",
      "Jaga agar objek arsitektur/batuan tetap statis sementara elemen fluida bergerak alami.",
    ],
    potentialArtifacts: ["Flickering pencahayaan", "Morphing tekstur dedaunan/air", "Camera drift"],
    temporalConsistencyImprovements: [
      "Menambahkan jangkar stabilitas kamera (locked-off tripod) dan keseragaman eksposur.",
    ],
    loopImprovements: [
      "Menambahkan arahan gerak stabil tanpa akselerasi mendadak di awal/akhir klip.",
    ],
    optimizedNegativePrompt: buildTargetedNegativePrompt(config),
    optimizedPrompt,
  };
}

export function buildDeterministicArchitectureVariations(
  config: StudioConfiguration,
  lang: UILanguage = "id"
): ArchitectureVariation[] {
  const desc = config.sceneDescription.trim() || "Lingkungan alam sinematik";
  const category = getEffectiveCategory(config);
  const weather = getEffectiveWeather(config);
  const isEn = lang === "en";

  return [
    {
      id: "var-1",
      index: 1,
      approach: "Creative Natural Composition",
      title: isEn
        ? `Organic Rule-of-Thirds Balance (${category})`
        : `Keseimbangan Alami Organik (${category})`,
      summary: isEn
        ? `Natural asymmetric balance preserving "${desc}" under ${weather} conditions.`
        : `Komposisi asimetris organik yang menjaga keaslian "${desc}" dalam kondisi ${weather}.`,
      architecture: {
        foreground: isEn
          ? `Natural wet ground textures, moss-covered stones, and low foliage anchoring the lower-left third of ${desc}`
          : `Tekstur permukaan basah alami, bebatuan berlumut, dan dedaunan rendah di sepertiga kiri bawah pada ${desc}`,
        midground: isEn
          ? `Primary focal zone of ${desc} arranged along a gentle diagonal flow under ${weather}`
          : `Zona fokus utama ${desc} yang tersusun mengikuti alur diagonal alami di bawah ${weather}`,
        background: isEn
          ? `Softly receding natural horizon and silhouettes of ${category} framing the upper third`
          : `Garis cakrawala alami dan siluet ${category} yang mundur lembut membingkai sepertiga atas`,
        depth: isEn
          ? "Balanced three-plane natural depth with clear foreground-to-midground separation"
          : "Kedalaman ruang tiga bidang alami yang seimbang dengan pemisahan jelas latar depan ke tengah",
        spatialRelationships: isEn
          ? "Asymmetric diagonal anchor guiding the eye naturally from foreground texture into midground motion"
          : "Jangkar diagonal asimetris yang mengarahkan pandangan secara alami dari latar depan ke gerak latar tengah",
        vegetationPlacement: isEn
          ? "Clustered organically along edges without blocking the central line of sight"
          : "Tersebar organik di tepi bingkai tanpa menutupi garis pandang utama",
        terrainCharacteristics: isEn
          ? "Uneven natural contours, damp soil, and weathered surface textures"
          : "Kontur alami bergelombang, tanah lembap, dan tekstur permukaan berbatu alami",
        waterBodies: config.architecture.waterBodies,
        atmosphericLayers: isEn
          ? `Consistent ${weather} layer with subtle depth haze between midground and background`
          : `Lapisan ${weather} konsisten dengan kabut tipis pemisah antara latar tengah dan latar belakang`,
        composition: isEn
          ? "Rule-of-thirds natural framing anchored for locked-off seamless loop stability"
          : "Pembingkaian alami sepertiga bidang yang stabil untuk pemutaran seamless loop",
      },
    },
    {
      id: "var-2",
      index: 2,
      approach: "Cinematic Spatial Depth",
      title: isEn
        ? `Deep Multi-Layer Corridor (${category})`
        : `Lorong Kedalaman Sinematik Berlapis (${category})`,
      summary: isEn
        ? `Strong foreground framing and deep receding perspective for ${desc}.`
        : `Pembingkaian latar depan kuat dengan perspektif mendalam ke kejauhan pada ${desc}.`,
      architecture: {
        foreground: isEn
          ? `Close dark framing elements (overhanging wet branches and boulders) at both edges creating a natural proscenium`
          : `Elemen pembingkai dekat (dahan basah menjuntai dan batu besar) di tepi kiri-kanan membentuk bingkai alami`,
        midground: isEn
          ? `Open central corridor of ${desc} illuminated softly under ${weather} light`
          : `Koridor tengah terbuka dari ${desc} yang diterangi cahaya lembut ${weather}`,
        background: isEn
          ? `Distant layered ridges and atmospheric veil creating deep Z-axis scale`
          : `Lapisan punggungan jauh dan tirai atmosfer yang menciptakan kesan jarak Z-axis sangat dalam`,
        depth: isEn
          ? "Deep five-layer atmospheric perspective with strong near-to-far contrast"
          : "Perspektif atmosfer lima lapis dengan kontras tajam antara bidang dekat dan jauh",
        spatialRelationships: isEn
          ? "Central vanishing corridor flanked by symmetrical foreground framing anchors"
          : "Koridor pusat mengarah ke kejauhan diapit jangkar latar depan di kedua sisi",
        vegetationPlacement: isEn
          ? "Dense framing foliage at extreme left/right foreground; receding tree rhythm along the corridor"
          : "Vegetasi rapat di tepi ekstrem kiri/kanan depan; barisan pohon berirama menuju kejauhan",
        terrainCharacteristics: isEn
          ? "Stepped elevation leading inward with glistening wet stone surfaces"
          : "Kontur bertingkat mengarah ke dalam dengan permukaan batu basah memantulkan cahaya",
        waterBodies: config.architecture.waterBodies,
        atmosphericLayers: isEn
          ? `Progressive ${weather} density increasing gradually toward the distant horizon`
          : `Kepadatan ${weather} bertingkat yang menebal perlahan menuju cakrawala jauh`,
        composition: isEn
          ? "Deep central perspective tunnel engineered for zero-drift static camera depth"
          : "Komposisi terowongan perspektif terpusat untuk kedalaman maksimal pada kamera statis",
      },
    },
    {
      id: "var-3",
      index: 3,
      approach: "Environmental Storytelling",
      title: isEn
        ? `Sheltered Vantage & Living Traces (${category})`
        : `Sudut Pandang Bercerita & Jejak Alam (${category})`,
      summary: isEn
        ? `Tells a quiet environmental story within "${desc}" through surface wear and shelter contrast.`
        : `Menghadirkan narasi ruang tenang pada "${desc}" lewat kontras area terlindung dan jejak cuaca.`,
      architecture: {
        foreground: isEn
          ? `Sheltered edge or worn stone ledge showing rain runoff and aged moss details`
          : `Tepian terlindung atau undakan batu usang dengan aliran tetesan air dan detail lumut tua`,
        midground: isEn
          ? `Heart of ${desc} where ${weather} interacts visibly with terrain and natural structures`
          : `Pusat adegan ${desc} tempat ${weather} berinteraksi nyata dengan kontur dan elemen sekitar`,
        background: isEn
          ? `Quiet expansive backdrop of ${category} grounding the location's geographic identity`
          : `Latar belakang luas khas ${category} yang menegaskan identitas geografis lokasi`,
        depth: isEn
          ? "Narrative foreground-to-background progression contrasting dry/sheltered vs exposed zones"
          : "Progresi naratif depan-ke-belakang yang mengontraskan area terlindung dengan area terbuka",
        spatialRelationships: isEn
          ? "Intimate foreground perch overlooking the wider active weather zone in midground"
          : "Titik pandang intim di latar depan yang menghadap ke zona cuaca aktif di latar tengah",
        vegetationPlacement: isEn
          ? "Weathered roots, creeping moss, and wind-shaped plants clinging to natural crevices"
          : "Akar tua, lumut merambat, dan tumbuhan yang mengikuti celah batu serta arah angin",
        terrainCharacteristics: isEn
          ? "Eroded natural pathways, wet slick stones, and saturated earth depressions"
          : "Jalur alami tergerus air, batu licin basah, dan cekungan tanah jenuh air",
        waterBodies: config.architecture.waterBodies,
        atmosphericLayers: isEn
          ? `Visible ${weather} interaction with rising dampness and soft ambient mist`
          : `Interaksi ${weather} yang nyata dengan uap lembap naik dan kabut tipis di permukaan`,
        composition: isEn
          ? "Story-driven observational framing highlighting human-scale environmental presence"
          : "Pembingkaian observasional bercerita yang menonjolkan kehadiran ruang berskala manusia",
      },
    },
    {
      id: "var-4",
      index: 4,
      approach: "Atmospheric Immersion",
      title: isEn
        ? `Veiled Atmospheric Sanctuary (${category})`
        : `Ruang Atmosferik Terselubung (${category})`,
      summary: isEn
        ? `Prioritizes enveloping ${weather} mood, soft light diffusion, and tranquil sensory immersion.`
        : `Memprioritaskan suasana ${weather} yang menyelubungi, difusi cahaya lembut, dan imersi tenang.`,
      architecture: {
        foreground: isEn
          ? `Softly focused wet botanical silhouettes and shimmering water-slicked surfaces`
          : `Siluet vegetasi basah berfokus lembut dan permukaan berkilau tersiram air`,
        midground: isEn
          ? `Diffused central scene of ${desc} wrapped in buoyant ${weather} atmosphere`
          : `Adegan utama ${desc} yang terselubung lembut oleh atmosfer ${weather}`,
        background: isEn
          ? `Luminous mist-softened horizon dissolving harsh edges into tranquil tone`
          : `Cakrawala lembut berpendar kabut yang melarutkan garis keras menjadi nuansa tenang`,
        depth: isEn
          ? "Soft atmospheric gradient depth where contrast gently fades with distance"
          : "Kedalaman gradien atmosfer lembut di mana kontras memudar halus seiring jarak",
        spatialRelationships: isEn
          ? "Enveloping radial enclosure keeping viewer attention centered in calm motion"
          : "Lingkupan ruang melingkar yang menjaga fokus penonton pada gerak tenang di pusat",
        vegetationPlacement: isEn
          ? "Layered canopy and soft fern clusters filtering ambient light evenly"
          : "Kanopi berlapis dan rumpun pakis lembut yang menyaring cahaya sekitar secara merata",
        terrainCharacteristics: isEn
          ? "Smooth dark wet surfaces maximizing soft specular reflections of the sky"
          : "Permukaan gelap basah yang memaksimalkan pantulan lembut cahaya langit",
        waterBodies: config.architecture.waterBodies,
        atmosphericLayers: isEn
          ? `Multi-strata ${weather} mist ribbons drifting slowly across all depth planes`
          : `Pita kabut dan ${weather} berlapis yang mengalir perlahan melintasi seluruh bidang kedalaman`,
        composition: isEn
          ? "Minimal-contrast meditative framing optimized for long-form ambient seamless loops"
          : "Komposisi meditatif berkontras halus yang dioptimalkan untuk loop ambient jangka panjang",
      },
    },
    {
      id: "var-5",
      index: 5,
      approach: "Experimental Creative Layout",
      title: isEn
        ? `Layered Split-Plane Geometry (${category})`
        : `Tata Letak Bidang Terbelah Eksperimental (${category})`,
      summary: isEn
        ? `Creative geometric split between reflective foreground plane and vertical ${category} rhythm.`
        : `Pembagian geometris kreatif antara bidang pantul depan dan ritme vertikal ${category}.`,
      architecture: {
        foreground: isEn
          ? `Low-slung mirror-like wet surface or shallow water plane occupying the lower 40% for sky reflection`
          : `Bidang permukaan basah atau air dangkal menyerupai cermin di 40% bawah bingkai untuk pantulan langit`,
        midground: isEn
          ? `Strong vertical rhythm of natural forms in ${desc} bisecting the horizon cleanly`
          : `Ritme vertikal kuat dari elemen alami ${desc} yang membelah garis horizon secara tegas`,
        background: isEn
          ? `Expansive negative-space sky and ${weather} cloud/mist texture balancing the lower reflection`
          : `Ruang negatif langit luas dan tekstur awan/kabut ${weather} yang menyeimbangkan pantulan bawah`,
        depth: isEn
          ? "Architectural split-plane depth pairing crisp reflection plane with vertical midground rhythm"
          : "Kedalaman bidang terbelah yang memadukan bidang pantul tajam dengan ritme vertikal latar tengah",
        spatialRelationships: isEn
          ? "Horizontal reflection axis contrasting against vertical natural elements"
          : "Sumbu pantulan horizontal yang berlawanan secara harmonis dengan elemen vertikal alami",
        vegetationPlacement: isEn
          ? "Rhythmic vertical clusters offset to one side to preserve open reflective negative space"
          : "Kelompok vegetasi vertikal berirama di satu sisi agar ruang pantul terbuka tetap lega",
        terrainCharacteristics: isEn
          ? "Flat wet reflective shore/ledge meeting steep vertical rock or tree-line contrast"
          : "Tepian datar basah reflektif yang bertemu kontras tebing atau barisan pohon tegak",
        waterBodies: config.architecture.waterBodies,
        atmosphericLayers: isEn
          ? `Crisp ${weather} streaks and drifting mist hovering just above the reflective boundary`
          : `Garis ${weather} tegas dan kabut tipis melayang tepat di atas garis batas pantulan`,
        composition: isEn
          ? "Creative high-contrast geometric split layout engineered for striking static-camera loops"
          : "Tata letak geometris kreatif berkontras tinggi yang dirancang untuk loop kamera statis memukau",
      },
    },
  ];
}
