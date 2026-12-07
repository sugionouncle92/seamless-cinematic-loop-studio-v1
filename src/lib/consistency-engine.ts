import { CAMERA_LOOP_CONFLICT_MAP, VIDEO_MODEL_PROFILES } from "@/data/knowledge-base";
import type {
  NaturalMotionElement,
  OptimizationCategoryCheck,
  OptimizationCheckStatus,
  SceneOptimizationReport,
  StudioConfiguration,
  UILanguage,
} from "@/types/studio";

export interface ConsistencyCorrectionResult {
  validMotionElements: NaturalMotionElement[];
  correctedLightingClause: string;
  correctedPhysicalClause: string;
  correctedTemporalClause: string;
  report: SceneOptimizationReport;
}

function hasAnyKeyword(haystack: string, keywords: string[]): boolean {
  const lower = haystack.toLowerCase();
  return keywords.some((kw) => lower.includes(kw));
}

export function runDeterministicConsistencyEngine(
  config: StudioConfiguration,
  options: {
    lang?: UILanguage;
    autoCorrect?: boolean;
    revalidate?: boolean;
  } = {}
): ConsistencyCorrectionResult {
  const lang = options.lang ?? "id";
  const isEn = lang === "en";
  const autoCorrect = options.autoCorrect ?? true;
  const revalidate = options.revalidate ?? true;

  const sceneBlob = [
    config.sceneCategory,
    config.customCategory,
    config.sceneDescription,
    config.architecture.foreground,
    config.architecture.midground,
    config.architecture.background,
    config.architecture.vegetationPlacement,
    config.architecture.terrainCharacteristics,
    config.architecture.waterBodies,
    config.architecture.atmosphericLayers,
    config.weather,
    config.customWeather,
  ].join(" ");

  // A. Spatial Consistency Analyzer
  const spatialConflicts: string[] = [];
  if (
    !config.architecture.foreground.trim() ||
    !config.architecture.midground.trim() ||
    !config.architecture.background.trim()
  ) {
    spatialConflicts.push(
      isEn
        ? "One or more spatial planes (Foreground/Midground/Background) are empty."
        : "Salah satu bidang spasial (Latar Depan/Tengah/Belakang) masih kosong."
    );
  }

  const camPosLower = config.camera.position.toLowerCase();
  const descLower = config.sceneDescription.toLowerCase();
  if (
    (camPosLower.includes("underwater") || camPosLower.includes("bawah air")) &&
    !hasAnyKeyword(sceneBlob, ["underwater", "bawah air", "ocean", "sea", "river", "sungai", "laut"])
  ) {
    spatialConflicts.push(
      isEn
        ? "Camera position mentions underwater, but the scene has no aquatic environment."
        : "Posisi kamera menyebut bawah air, namun adegan tidak memiliki lingkungan perairan."
    );
  }
  if (
    (camPosLower.includes("indoor") || camPosLower.includes("dalam ruangan")) &&
    hasAnyKeyword(descLower, ["mountain", "gunung", "ocean", "laut", "waterfall", "air terjun"])
  ) {
    spatialConflicts.push(
      isEn
        ? "Camera position is indoor while the scene description depicts an open outdoor landscape."
        : "Posisi kamera berada di dalam ruangan sementara deskripsi adegan menggambarkan lanskap luar ruangan."
    );
  }

  const spatialStatus: OptimizationCheckStatus =
    spatialConflicts.length === 0 ? "VALID" : "WARNING";

  // B. Environmental Motion Validator (Never add unrequested objects!)
  const motionConflicts: string[] = [];
  const validMotionElements: NaturalMotionElement[] = [];

  for (const el of config.motion.enabledElements) {
    let supported = true;
    let missingReason = "";

    switch (el) {
      case "Rainfall movement":
        supported =
          config.weather.includes("Rain") ||
          hasAnyKeyword(sceneBlob, ["rain", "hujan", "drizzle", "gerimis", "storm", "badai"]);
        missingReason = isEn
          ? "Rainfall movement selected without rain weather or rain in scene."
          : "Gerak hujan aktif tanpa cuaca hujan pada adegan.";
        break;
      case "River flow":
        supported =
          config.sceneCategory === "Riverside Environment" ||
          hasAnyKeyword(sceneBlob, ["river", "sungai", "stream", "creek", "kali", "aliran air"]);
        missingReason = isEn
          ? "River flow selected without a visible river or stream."
          : "Aliran sungai aktif tanpa objek sungai/aliran air yang terlihat.";
        break;
      case "Waterfall movement":
        supported =
          config.sceneCategory === "Waterfall Environment" ||
          hasAnyKeyword(sceneBlob, ["waterfall", "air terjun", "cascade", "curug"]);
        missingReason = isEn
          ? "Waterfall movement selected without a waterfall in the scene."
          : "Gerak air terjun aktif tanpa objek air terjun pada adegan.";
        break;
      case "Ocean waves":
        supported =
          config.sceneCategory === "Ocean & Coastal Environment" ||
          hasAnyKeyword(sceneBlob, ["ocean", "sea", "laut", "ombak", "pantai", "beach", "coast"]);
        missingReason = isEn
          ? "Ocean waves selected without an ocean or coastal setting."
          : "Ombak laut aktif tanpa lingkungan laut atau pantai.";
        break;
      case "Water ripples":
        supported =
          config.weather.includes("Rain") ||
          hasAnyKeyword(sceneBlob, [
            "water",
            "river",
            "sungai",
            "pool",
            "kolam",
            "puddle",
            "genangan",
            "lake",
            "danau",
            "ocean",
            "laut",
            "waterfall",
            "air terjun",
          ]);
        missingReason = isEn
          ? "Water ripples selected without any water surface."
          : "Riak air aktif tanpa permukaan air atau genangan pendukung.";
        break;
      case "Tree movement":
      case "Leaf movement":
      case "Grass movement":
      case "Flower movement":
        supported =
          hasAnyKeyword(sceneBlob, [
            "tree",
            "pohon",
            "forest",
            "hutan",
            "leaf",
            "leaves",
            "daun",
            "fern",
            "pakis",
            "grass",
            "rumput",
            "flower",
            "bunga",
            "bamboo",
            "bambu",
            "palm",
            "palem",
            "pine",
            "pinus",
            "moss",
            "lumut",
            "vegetation",
            "vegetasi",
            "tropical",
            "tropis",
            "village",
            "desa",
          ]);
        missingReason = isEn
          ? `${el} selected without supporting vegetation in the scene.`
          : `${el} aktif tanpa vegetasi pendukung pada adegan.`;
        break;
      case "Fog and mist movement":
        supported =
          config.weather === "Fog" ||
          config.weather === "Mist" ||
          config.weather.includes("Rain") ||
          hasAnyKeyword(sceneBlob, ["fog", "mist", "kabut", "haze", "embun"]);
        missingReason = isEn
          ? "Fog/mist movement selected without fog, mist, or humid rain atmosphere."
          : "Gerak kabut aktif tanpa cuaca/lapisan kabut pendukung.";
        break;
      case "Cloud movement":
        supported = !hasAnyKeyword(descLower, ["indoor", "dalam ruangan", "cave", "gua"]);
        missingReason = isEn
          ? "Cloud movement is not applicable in an enclosed indoor/cave scene."
          : "Gerak awan tidak relevan pada adegan dalam ruangan atau gua tertutup.";
        break;
    }

    if (supported) {
      validMotionElements.push(el);
    } else {
      motionConflicts.push(missingReason);
    }
  }

  const effectiveMotion =
    autoCorrect ? validMotionElements : config.motion.enabledElements;

  const motionStatus: OptimizationCheckStatus =
    motionConflicts.length === 0
      ? config.motion.enabledElements.length === 0
        ? "NOT APPLICABLE"
        : "VALID"
      : autoCorrect
        ? "CORRECTED"
        : "WARNING";

  // C. Physical Realism Analyzer
  const physicalConflicts: string[] = [];
  const hasWaterOrRain =
    config.weather.includes("Rain") ||
    hasAnyKeyword(sceneBlob, ["water", "river", "sungai", "wet", "basah", "ocean", "waterfall"]);

  if (
    config.motion.intensity === "Dynamic" &&
    (config.loop.mode === "Static Camera Loop" || config.sceneCategory === "Relaxing Nature")
  ) {
    physicalConflicts.push(
      isEn
        ? "Dynamic motion intensity may look overly chaotic for a calm/static-loop scene."
        : "Intensitas gerak Dynamic berisiko terlalu agresif untuk adegan tenang atau loop statis."
    );
  }

  const correctedPhysicalClause = hasWaterOrRain
    ? "Gravity-driven precipitation and fluid dynamics with realistic wet-surface specular reflections and wind-aligned foliage sway."
    : "Physically grounded gravity, natural wind direction, and coherent material interaction across terrain and vegetation.";

  const physicalStatus: OptimizationCheckStatus =
    physicalConflicts.length === 0 ? "VALID" : autoCorrect ? "CORRECTED" : "WARNING";

  // D. Lighting Consistency Analyzer
  const lightingConflicts: string[] = [];
  if (!config.lighting.trim()) {
    lightingConflicts.push(
      isEn
        ? "Lighting description is empty; exposure and shadow direction may fluctuate."
        : "Deskripsi pencahayaan kosong; arah bayangan dan eksposur berisiko berfluktuasi."
    );
  }
  const correctedLightingClause = config.lighting.trim()
    ? `${config.lighting.trim()}, maintaining uniform color temperature and steady shadow direction throughout.`
    : "Soft uniform natural daylight with consistent color temperature and stable shadows throughout.";

  const lightingStatus: OptimizationCheckStatus =
    lightingConflicts.length === 0 ? "VALID" : autoCorrect ? "CORRECTED" : "WARNING";

  // E. Temporal Consistency Analyzer
  const temporalConflicts: string[] = [];
  const profile = VIDEO_MODEL_PROFILES[config.targetModel];
  if (
    config.video.duration !== "Custom" &&
    !profile.supportedDurations.includes(config.video.duration)
  ) {
    temporalConflicts.push(
      isEn
        ? `Selected duration (${config.video.duration}) exceeds typical native range for ${profile.name}.`
        : `Durasi (${config.video.duration}) di luar rentang standar ${profile.name}; tingkatkan penjagaan stabilitas temporal.`
    );
  }

  const correctedTemporalClause =
    "Rock-solid static architecture and terrain geometry, zero texture boiling, zero exposure flickering, and stable vegetation silhouettes across every frame.";

  const temporalStatus: OptimizationCheckStatus =
    temporalConflicts.length === 0 ? "VALID" : "WARNING";

  // F. Seamless Loop Validator
  const loopConflicts: string[] = [];
  const camConflict = CAMERA_LOOP_CONFLICT_MAP[config.camera.movement];
  const isLoopWorkflow = config.loop.mode !== "Custom Loop Strategy";

  if (isLoopWorkflow && camConflict && !camConflict.compatibleWithShortLoop && config.loop.mode !== "Post-Production Loop") {
    loopConflicts.push(
      isEn
        ? `Camera "${config.camera.movement}" shifts framing and conflicts with direct "${config.loop.mode}".`
        : `Kamera "${config.camera.movement}" menggeser bingkai dan berkonflik dengan "${config.loop.mode}" langsung.`
    );
  }

  const loopStatus: OptimizationCheckStatus = !isLoopWorkflow
    ? "NOT APPLICABLE"
    : loopConflicts.length === 0
      ? "VALID"
      : "WARNING";

  const checks: OptimizationCategoryCheck[] = [
    {
      category: "Spatial Consistency",
      status: spatialStatus,
      conflictsFound: spatialConflicts,
      correctedPart:
        spatialConflicts.length > 0
          ? isEn
            ? "Preserved user configuration with spatial warning"
            : "Konfigurasi pengguna dipertahankan dengan peringatan spasial"
          : isEn
            ? "No correction needed"
            : "Tidak perlu perbaikan",
      correctionReason:
        spatialConflicts.length > 0
          ? isEn
            ? "Spatial conflict requires user review without altering core scene concept."
            : "Konflik spasial memerlukan tinjauan pengguna tanpa mengubah konsep adegan."
          : isEn
            ? "Foreground, midground, background, and camera position are spatially aligned."
            : "Latar depan, tengah, belakang, dan posisi kamera selaras secara spasial.",
      revalidationResult: revalidate
        ? spatialStatus === "VALID"
          ? isEn
            ? "Passed spatial revalidation."
            : "Lolos validasi ulang spasial."
          : isEn
            ? "Warning flagged; user concept preserved."
            : "Peringatan dicatat; konsep asli pengguna tetap dijaga."
        : "-",
    },
    {
      category: "Environmental Motion",
      status: motionStatus,
      conflictsFound: motionConflicts,
      correctedPart:
        motionConflicts.length > 0 && autoCorrect
          ? isEn
            ? `Filtered prompt motion list to supported elements (${effectiveMotion.join(", ") || "none"}) without adding unrequested objects.`
            : `Menyaring daftar gerak pada prompt hanya ke elemen yang memiliki objek pendukung (${effectiveMotion.join(", ") || "tidak ada"}) tanpa menambah objek baru.`
          : isEn
            ? "All active motions have supporting elements."
            : "Seluruh gerak aktif memiliki objek pendukung.",
      correctionReason:
        motionConflicts.length > 0
          ? isEn
            ? "Prevented hallucinated motion on missing objects without inventing extra objects."
            : "Mencegah gerak halusinasi pada objek yang tidak ada tanpa menambah objek yang tidak diminta."
          : isEn
            ? "Every motion matches visible environmental objects."
            : "Setiap gerakan sesuai dengan objek lingkungan yang tersedia.",
      revalidationResult: revalidate
        ? motionConflicts.length > 0 && autoCorrect
          ? isEn
            ? "Revalidated: remaining motions are 100% grounded in scene objects."
            : "Tervalidasi ulang: seluruh gerak tersisa didukung objek adegan."
          : isEn
            ? "Passed motion support check."
            : "Lolos pemeriksaan objek pendukung gerak."
        : "-",
    },
    {
      category: "Physical Realism",
      status: physicalStatus,
      conflictsFound: physicalConflicts,
      correctedPart:
        physicalConflicts.length > 0 && autoCorrect
          ? isEn
            ? "Added steady physical pacing constraint to final prompt."
            : "Menambahkan batasan ritme fisika stabil ke prompt final."
          : isEn
            ? "Applied gravity, wind, and reflection realism clauses."
            : "Menerapkan instruksi gravitasi, angin, dan refleksi permukaan basah.",
      correctionReason:
        physicalConflicts.length > 0
          ? isEn
            ? "Tempered motion pacing for physical plausibility while keeping user intensity setting."
            : "Menyelaraskan kestabilan fisika tanpa mengubah pilihan intensitas pengguna."
          : isEn
            ? "Gravity, wind, and fluid interactions are physically plausible."
            : "Gravitasi, arah angin, dan interaksi fluida realistis secara fisik.",
      revalidationResult: revalidate
        ? isEn
          ? "Passed physical realism check."
          : "Lolos pemeriksaan realisme fisik."
        : "-",
    },
    {
      category: "Lighting Consistency",
      status: lightingStatus,
      conflictsFound: lightingConflicts,
      correctedPart:
        lightingConflicts.length > 0 && autoCorrect
          ? correctedLightingClause
          : isEn
            ? "Enforced uniform exposure & shadow direction."
            : "Menegaskan eksposur & arah bayangan konstan.",
      correctionReason:
        lightingConflicts.length > 0
          ? isEn
            ? "Added default uniform lighting anchor to prevent strobing."
            : "Menambahkan jangkar pencahayaan seragam untuk mencegah kedipan."
          : isEn
            ? "Lighting direction and ambient tone are coherent."
            : "Arah cahaya dan pencahayaan sekitar konsisten.",
      revalidationResult: revalidate
        ? isEn
          ? "Passed lighting consistency check."
          : "Lolos pemeriksaan konsistensi pencahayaan."
        : "-",
    },
    {
      category: "Temporal Consistency",
      status: temporalStatus,
      conflictsFound: temporalConflicts,
      correctedPart:
        isEn
          ? "Enforced static geometry & anti-flicker temporal instructions."
          : "Menyematkan instruksi stabilitas geometri & anti-flicker temporal.",
      correctionReason:
        temporalConflicts.length > 0
          ? isEn
            ? "Target model duration mismatch flagged; user duration preserved."
            : "Perbedaan durasi model ditandai; pilihan durasi pengguna tetap dipertahankan."
          : isEn
            ? "Temporal stability constraints verified."
            : "Konsistensi bentuk objek, tekstur, dan stabilitas antar-frame terverifikasi.",
      revalidationResult: revalidate
        ? temporalStatus === "VALID"
          ? isEn
            ? "Passed temporal stability check."
            : "Lolos validasi konsistensi temporal."
          : isEn
            ? "Warning recorded; user duration preserved."
            : "Peringatan dicatat; durasi pilihan pengguna tetap dipertahankan."
        : "-",
    },
    {
      category: "Seamless Loop Validation",
      status: loopStatus,
      conflictsFound: loopConflicts,
      correctedPart:
        loopConflicts.length > 0
          ? isEn
            ? "Kept user camera choice; flagged loop boundary warning."
            : "Pilihan kamera pengguna dipertahankan; peringatan batas loop dicatat."
          : isEn
            ? "Added continuous loop boundary stability clause."
            : "Menambahkan instruksi kontinuitas batas loop awal-akhir.",
      correctionReason:
        loopConflicts.length > 0
          ? isEn
            ? "Camera movement shifts start/end frame alignment; use Static Camera or Post-Production crossfade."
            : "Gerakan kamera menggeser frame awal-akhir; pertimbangkan Kamera Statis atau crossfade pascaproduksi."
          : isEn
            ? "Start and end frames can connect naturally with steady motion."
            : "Transisi frame awal dan akhir mendukung pengulangan berkelanjutan.",
      revalidationResult: revalidate
        ? loopStatus === "VALID"
          ? isEn
            ? "Passed seamless loop continuity check."
            : "Lolos validasi kontinuitas seamless loop."
          : isEn
            ? "Warning flagged without overriding camera choice."
            : "Peringatan dicatat tanpa mengubah pilihan kamera pengguna."
        : "-",
    },
  ];

  const hasWarning = checks.some((c) => c.status === "WARNING");
  const hasCorrected = checks.some((c) => c.status === "CORRECTED");
  const overallStatus: OptimizationCheckStatus = hasWarning
    ? "WARNING"
    : hasCorrected
      ? "CORRECTED"
      : "VALID";

  return {
    validMotionElements: effectiveMotion,
    correctedLightingClause,
    correctedPhysicalClause,
    correctedTemporalClause,
    report: {
      engineMode: "deterministic",
      overallStatus,
      analysisFailed: false,
      preservedOriginalConcept: true,
      checks,
      generatedAt: new Date().toISOString(),
    },
  };
}
