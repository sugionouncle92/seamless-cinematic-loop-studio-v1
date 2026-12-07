import type {
  ArtifactRisk,
  AspectRatioOption,
  CameraMovement,
  DurationOption,
  LoopMode,
  MotionIntensity,
  NaturalMotionElement,
  ReferenceCameraControl,
  ReferenceCameraIntensity,
  ReferenceCameraMovement,
  ReferenceCameraSpeed,
  ReferenceWeatherControl,
  ReferenceWeatherOption,
  ResolutionOption,
  SceneCategory,
  StudioConfiguration,
  VideoModelId,
  VideoModelProfile,
  VisualStyleOption,
  WeatherOption,
} from "@/types/studio";

export const SCENE_CATEGORIES: SceneCategory[] = [
  "Cinematic Landscape",
  "Tropical Environment",
  "Nature & Wildlife",
  "Rainstorm & Weather",
  "Riverside Environment",
  "Waterfall Environment",
  "Forest & Vegetation",
  "Ocean & Coastal Environment",
  "Mountain & Valley",
  "Rural Village",
  "Urban Environment",
  "Architectural Environment",
  "Atmospheric Environment",
  "Relaxing Nature",
  "Ambient Background",
  "Commercial Stock Footage",
  "Custom Environment",
];

export const SCENE_CATEGORY_DESCRIPTIONS: Record<
  SceneCategory,
  { id: string; en: string }
> = {
  "Cinematic Landscape": {
    id: "Bentang alam luas berskala sinematik dengan komposisi horizon dramatis, kedalaman ruang berlapis, dan pencahayaan alami yang megah.",
    en: "Expansive scenic vistas with dramatic horizon framing, multi-plane spatial depth, and grand natural lighting.",
  },
  "Tropical Environment": {
    id: "Lingkungan beriklim tropis lembap dengan palem, pakis lebat, daun lebar basah, serta cahaya matahari menyaring kanopi.",
    en: "Humid tropical settings featuring palms, dense ferns, broad wet foliage, and sunlight filtering through lush canopies.",
  },
  "Nature & Wildlife": {
    id: "Habitat alami liar beserta ekosistem tumbuhan dan satwa dalam perilaku autentik tanpa rekayasa panggung.",
    en: "Wild natural habitats showcasing authentic ecosystems, flora, and wildlife behavior in untouched surroundings.",
  },
  "Rainstorm & Weather": {
    id: "Adegan yang menonjolkan fenomena cuaca aktif seperti hujan deras, badai monsun, kilatan petir jauh, atau hembusan angin kencang.",
    en: "Weather-driven scenes emphasizing active rainfall, monsoon downpours, distant storm clouds, or strong wind dynamics.",
  },
  "Riverside Environment": {
    id: "Tepian sungai berbatu dengan aliran air jernih, lumut basah, vegetasi pinggir air, serta riak permukaan yang menenangkan.",
    en: "Rocky riverbanks with steady clear water currents, wet moss, streamside foliage, and soothing surface ripples.",
  },
  "Waterfall Environment": {
    id: "Air terjun bertingkat di tebing batu atau ngarai dengan semburan kabut air halus dan kolam terjun beriak.",
    en: "Cascading waterfalls down rocky cliffs or canyons with buoyant water spray, mist plumes, and rippling plunge pools.",
  },
  "Forest & Vegetation": {
    id: "Kawasan hutan lebat (pinus, hujan tropis, atau hutan berkabut) dengan fokus pada tekstur batang pohon, dedaunan, dan lantai hutan.",
    en: "Dense woodland or pine forests focusing on layered tree trunks, swaying canopies, ferns, and textured forest floors.",
  },
  "Ocean & Coastal Environment": {
    id: "Pesisir pantai, tebing karang, atau laut terbuka dengan gerakan ombak berirama, buih pasang surut, dan kabut laut.",
    en: "Shorelines, rocky coasts, or open seas featuring rhythmic ocean swells, receding sea foam, and coastal haze.",
  },
  "Mountain & Valley": {
    id: "Puncak pegunungan tinggi, punggungan bukit, dan lembah luas dengan awan rendah atau kabut pagi yang mengalir di lereng.",
    en: "High mountain ridges, peaks, and sweeping valleys with low-hanging clouds or morning mist drifting along slopes.",
  },
  "Rural Village": {
    id: "Suasana pedesaan tradisional dengan rumah kayu/genteng, jalan setapak basah, sawah terasering, dan pencahayaan hangat.",
    en: "Traditional countryside villages with wooden or tiled roofs, wet stone paths, terraced fields, and warm sheltered glow.",
  },
  "Urban Environment": {
    id: "Kawasan perkotaan modern atau jalanan kota dengan bangunan bertingkat, aspal basah, pantulan lampu neon, dan atmosfer malam/hujan.",
    en: "Cityscapes, streets, and modern urban districts featuring wet asphalt reflections, architectural facades, and ambient city lights.",
  },
  "Architectural Environment": {
    id: "Fokus pada struktur bangunan bersejarah, paviliun, jembatan, atau interior terbuka dengan garis geometri yang stabil dan detail material.",
    en: "Structures such as historic pavilions, bridges, courtyards, or open interiors emphasizing stable geometry and surface textures.",
  },
  "Atmospheric Environment": {
    id: "Lingkungan yang dibangun di sekitar suasana kabut tebal, sinar volumentrik, debu cahaya, atau nuansa senja/fajar yang imersif.",
    en: "Mood-centric scenes driven by dense fog, volumetric sunbeams, mist ribbons, or immersive dawn and dusk atmospheres.",
  },
  "Relaxing Nature": {
    id: "Adegan alam tenang berkecepatan rendah yang dirancang khusus untuk relaksasi, meditasi, atau fokus tanpa gangguan visual tajam.",
    en: "Calm, slow-paced natural environments tailored for relaxation, meditation, and study without jarring visual motion.",
  },
  "Ambient Background": {
    id: "Latar visual berkelanjutan berstruktur rapi untuk layar standby, streaming, kafe, atau pemutaran loop jangka panjang.",
    en: "Balanced continuous visual backdrops engineered for ambient displays, streaming, or long-duration seamless playback.",
  },
  "Commercial Stock Footage": {
    id: "Klip visual berstandar produksi komersial dengan komposisi bersih, ketajaman tinggi, dan estetika siap pakai untuk iklan atau dokumenter.",
    en: "Broadcast-grade visual scenes with clean framing, crisp detail, and versatile aesthetics suitable for commercial or documentary use.",
  },
  "Custom Environment": {
    id: "Kategori bebas untuk lingkungan unik atau eksperimental di luar daftar standar yang dapat Anda definisikan sendiri.",
    en: "Flexible custom category for unique, hybrid, or experimental environments outside the standard presets.",
  },
};

export const WEATHER_OPTIONS: WeatherOption[] = [
  "Clear Weather",
  "Cloudy",
  "Light Rain",
  "Moderate Rain",
  "Heavy Rain",
  "Tropical Rainstorm",
  "Fog",
  "Mist",
  "Wind",
  "Snow",
  "Custom Weather",
];

export const NATURAL_MOTION_ELEMENTS: NaturalMotionElement[] = [
  "Rainfall movement",
  "River flow",
  "Water ripples",
  "Waterfall movement",
  "Ocean waves",
  "Tree movement",
  "Leaf movement",
  "Grass movement",
  "Flower movement",
  "Cloud movement",
  "Fog and mist movement",
];

export const MOTION_INTENSITIES: MotionIntensity[] = [
  "Minimal",
  "Subtle",
  "Moderate",
  "Dynamic",
  "Custom",
];

export const LOOP_MODES: LoopMode[] = [
  "Static Camera Loop",
  "Cyclic Environmental Motion",
  "Cyclic Camera Motion",
  "Seamless Cinematic Loop",
  "Post-Production Loop",
  "Custom Loop Strategy",
];

export const CAMERA_MOVEMENTS: CameraMovement[] = [
  "Static Camera",
  "Slow Pan Left",
  "Slow Pan Right",
  "Tilt Up",
  "Tilt Down",
  "Slow Dolly In",
  "Slow Dolly Out",
  "Tracking Shot",
  "Orbit",
  "Crane Movement",
  "Cyclic Camera Path",
  "Custom Camera Movement",
];

export const REFERENCE_CAMERA_MOVEMENTS: ReferenceCameraMovement[] = [
  "Static Camera",
  "Pan Left",
  "Pan Right",
  "Tilt Up",
  "Tilt Down",
  "Zoom In",
  "Zoom Out",
  "Dolly In",
  "Dolly Out",
  "Tracking Shot",
  "Orbit Camera",
  "Handheld Camera",
];

export const REFERENCE_CAMERA_SPEEDS: ReferenceCameraSpeed[] = [
  "Ultra Slow",
  "Very Slow",
  "Slow",
  "Normal",
  "Fast",
];

export const REFERENCE_CAMERA_INTENSITIES: ReferenceCameraIntensity[] = [
  "Locked / Zero",
  "Very Low",
  "Low",
  "Medium",
  "High",
];

export const DEFAULT_REFERENCE_CAMERA_CONTROL: ReferenceCameraControl = {
  movement: "Static Camera",
  speed: "Ultra Slow",
  intensity: "Locked / Zero",
};

export const REFERENCE_WEATHER_OPTIONS: ReferenceWeatherOption[] = [
  "Auto (Menyesuaikan Foto Unggahan)",
  "Clear Weather",
  "Cloudy",
  "Light Rain",
  "Moderate Rain",
  "Heavy Rain",
  "Tropical Rainstorm",
  "Fog",
  "Mist",
  "Wind",
  "Snow",
  "Custom Weather",
];

export const DEFAULT_REFERENCE_WEATHER_CONTROL: ReferenceWeatherControl = {
  weather: "Auto (Menyesuaikan Foto Unggahan)",
  customWeather: "",
};

export const DURATION_OPTIONS: DurationOption[] = [
  "3 seconds",
  "5 seconds",
  "8 seconds",
  "10 seconds",
  "15 seconds",
  "30 seconds",
  "Custom",
];

export const ASPECT_RATIO_OPTIONS: AspectRatioOption[] = [
  "16:9",
  "9:16",
  "1:1",
  "4:3",
  "3:2",
  "Custom",
];

export const VISUAL_STYLE_OPTIONS: VisualStyleOption[] = [
  "Photorealistic",
  "Cinematic",
  "Documentary",
  "Naturalistic",
  "Ultra Realistic",
  "Commercial Stock Footage",
  "Custom",
];

export const RESOLUTION_OPTIONS: ResolutionOption[] = [
  "360p",
  "720p",
  "1080p",
  "2K",
  "4K",
  "8K",
  "Model Dependent",
];

export const ARTIFACT_RISKS: ArtifactRisk[] = [
  "Flickering",
  "Jitter",
  "Ghosting",
  "Morphing",
  "Object duplication",
  "Texture instability",
  "Geometry deformation",
  "Unnatural movement",
  "Lighting fluctuations",
  "Background reconstruction",
  "Camera instability",
  "Water deformation",
];

export const ARTIFACT_NEGATIVE_MAP: Record<ArtifactRisk, string> = {
  Flickering: "temporal flickering, exposure flicker",
  Jitter: "frame jitter, micro-stutter",
  Ghosting: "motion ghosting, double-exposure trails",
  Morphing: "shape morphing, melting geometry",
  "Object duplication": "duplicated elements, cloning artifacts",
  "Texture instability": "boiling textures, shimmering surfaces",
  "Geometry deformation": "warped architecture, bent horizon",
  "Unnatural movement": "erratic physics, reverse-gravity motion",
  "Lighting fluctuations": "sudden brightness shifts, strobing shadows",
  "Background reconstruction": "shifting background structures, popping scenery",
  "Camera instability": "unintended handheld shake, camera drift",
  "Water deformation": "plastic water, frozen ripples, unnatural fluid warping",
};

export const CAMERA_LOOP_CONFLICT_MAP: Record<
  CameraMovement,
  { compatibleWithShortLoop: boolean; reasonId: string }
> = {
  "Static Camera": {
    compatibleWithShortLoop: true,
    reasonId: "Kamera statis terkunci adalah strategi paling andal untuk seamless loop karena posisi piksel latar & arsitektur tetap identik antara frame awal dan akhir.",
  },
  "Cyclic Camera Path": {
    compatibleWithShortLoop: true,
    reasonId: "Jalur kamera siklik dapat mendukung loop jika titik awal dan akhir kembali ke koordinat yang sama, namun tetap berisiko pergeseran halus pada AI video.",
  },
  "Orbit": {
    compatibleWithShortLoop: false,
    reasonId: "Orbit penuh sulit disinkronkan dalam durasi pendek (3–10 detik) dan berisiko mengubah geometri latar di titik sambungan loop.",
  },
  "Slow Pan Left": {
    compatibleWithShortLoop: false,
    reasonId: "Panning linear menggeser bidang pandang secara permanen sehingga frame akhir tidak cocok dengan frame awal tanpa crossfade post-production.",
  },
  "Slow Pan Right": {
    compatibleWithShortLoop: false,
    reasonId: "Panning linear menggeser bidang pandang secara permanen sehingga frame akhir tidak cocok dengan frame awal tanpa crossfade post-production.",
  },
  "Tilt Up": {
    compatibleWithShortLoop: false,
    reasonId: "Tilt vertikal mengubah komposisi horizon antara frame pertama dan terakhir, memutus kontinuitas loop.",
  },
  "Tilt Down": {
    compatibleWithShortLoop: false,
    reasonId: "Tilt vertikal mengubah komposisi horizon antara frame pertama dan terakhir, memutus kontinuitas loop.",
  },
  "Slow Dolly In": {
    compatibleWithShortLoop: false,
    reasonId: "Dolly In memperbesar subjek secara progresif; frame akhir jauh lebih dekat daripada frame awal sehingga menyebabkan lompatan visual saat di-loop.",
  },
  "Slow Dolly Out": {
    compatibleWithShortLoop: false,
    reasonId: "Dolly Out menjauhkan kamera secara progresif; menciptakan ketidakcocokan skala antara frame akhir dan frame awal.",
  },
  "Tracking Shot": {
    compatibleWithShortLoop: false,
    reasonId: "Tracking shot memindahkan kamera melintasi ruang baru sehingga lingkungan awal dan akhir berbeda.",
  },
  "Crane Movement": {
    compatibleWithShortLoop: false,
    reasonId: "Gerakan crane mengubah elevasi dan perspektif ruang secara drastis untuk durasi loop pendek.",
  },
  "Custom Camera Movement": {
    compatibleWithShortLoop: false,
    reasonId: "Gerakan kamera kustom harus dipastikan kembali ke posisi awal yang identik atau menggunakan strategi Post-Production Loop.",
  },
};

export const VIDEO_MODEL_PROFILES: Record<VideoModelId, VideoModelProfile> = {
  auto: {
    id: "auto",
    name: "Automatic Model Adaptation",
    provider: "Universal Cross-Model",
    maxRecommendedDurationSeconds: 10,
    supportedDurations: ["3 seconds", "5 seconds", "8 seconds", "10 seconds"],
    supportedAspectRatios: ["16:9", "9:16", "1:1"],
    supportsNegativePrompt: true,
    supportsResolutionParam: false,
    nativeSeamlessLoopReliability: "Uncertain / Post-Prod Recommended",
    promptLengthGuideline: "110–180 kata terstruktur (Subjek & Ruang -> Gerak Fisik -> Pencahayaan & Atmosfer -> Kamera -> Kontinuitas).",
    instructionHierarchy: "Scene Anchor -> Spatial Depth -> Physical Motion -> Camera Lock -> Lighting & Atmosphere.",
    strengths: [
      "Kompatibel lintas model video generatif modern",
      "Menghindari parameter CLI/flag spesifik vendor yang tidak didukung",
      "Fokus pada fisika gerak alami dan konsistensi temporal",
    ],
    limitations: [
      "Tidak menyisipkan sintaks khusus vendor seperti --ar atau parameter resolusi proprietary",
      "Loop sempurna tetap bergantung pada kamera statis atau crossfade pascaproduksi",
    ],
  },
  "omni-1.2-flash": {
    id: "omni-1.2-flash",
    name: "Omni 1.2 Flash",
    provider: "Omni Video",
    maxRecommendedDurationSeconds: 10,
    supportedDurations: ["3 seconds", "5 seconds", "8 seconds", "10 seconds"],
    supportedAspectRatios: ["16:9", "9:16", "1:1"],
    supportsNegativePrompt: true,
    supportsResolutionParam: false,
    nativeSeamlessLoopReliability: "Uncertain / Post-Prod Recommended",
    promptLengthGuideline: "90–150 kata padat dan terstruktur; fokus pada kejelasan subjek, arah gerak fisik, dan stabilitas kamera.",
    instructionHierarchy: "Scene Anchor -> Spatial Depth -> Physical Motion -> Camera Lock -> Lighting & Atmosphere.",
    strengths: [
      "Generasi cepat dengan respons baik terhadap deskripsi lingkungan dan cuaca yang terstruktur",
      "Cocok untuk iterasi cepat adegan alam, hujan, dan latar ambient",
    ],
    limitations: [
      "Kapabilitas loop native dan parameter resolusi spesifik belum terverifikasi penuh; gunakan Static Camera + crossfade pascaproduksi untuk hasil paling aman",
      "Hindari instruksi kamera kompleks pada durasi pendek agar tidak memicu morphing",
    ],
  },
  "google-veo": {
    id: "google-veo",
    name: "Google Veo",
    provider: "Google DeepMind",
    maxRecommendedDurationSeconds: 8,
    supportedDurations: ["5 seconds", "8 seconds"],
    supportedAspectRatios: ["16:9", "9:16"],
    supportsNegativePrompt: true,
    supportsResolutionParam: false,
    nativeSeamlessLoopReliability: "Moderate",
    promptLengthGuideline: "120–200 kata deskriptif dengan bahasa sinematografi alami, fokus pada koherensi cahaya dan fisika fluida.",
    instructionHierarchy: "Shot Type & Camera -> Environment & Depth -> Weather & Lighting -> Micro-motion Physics -> Temporal Stability.",
    strengths: [
      "Pemahaman fisika air, hujan, kabut, dan pencahayaan atmosfer yang kuat",
      "Konsistensi lensa dan framing sinematis yang tinggi",
    ],
    limitations: [
      "Durasi generasi standar pendek (sekitar 5–8 detik); durasi >10 detik memerlukan ekstensi atau pengulangan pascaproduksi",
      "Tidak menjamin frame pertama & terakhir identik secara matematis tanpa verifikasi",
    ],
  },
  "kling-ai": {
    id: "kling-ai",
    name: "Kling AI",
    provider: "Kuaishou",
    maxRecommendedDurationSeconds: 10,
    supportedDurations: ["5 seconds", "10 seconds"],
    supportedAspectRatios: ["16:9", "9:16", "1:1"],
    supportsNegativePrompt: true,
    supportsResolutionParam: false,
    nativeSeamlessLoopReliability: "Moderate",
    promptLengthGuideline: "90–160 kata padat dan jelas; hindari instruksi gerak yang saling bertentangan dalam satu kalimat.",
    instructionHierarchy: "Primary Environment -> Subject & Vegetation -> Motion Vectors -> Camera Behavior -> Style & Lighting.",
    strengths: [
      "Mendukung durasi 5s dan 10s dengan kontrol kamera yang baik",
      "Mendukung negative prompt secara eksplisit untuk menekan morphing dan flicker",
    ],
    limitations: [
      "Gerak kamera kompleks bersamaan dengan hujan deras/partikel padat dapat memicu jitter tekstur",
    ],
  },
  runway: {
    id: "runway",
    name: "Runway (Gen-3 / Gen-4)",
    provider: "RunwayML",
    maxRecommendedDurationSeconds: 10,
    supportedDurations: ["5 seconds", "10 seconds"],
    supportedAspectRatios: ["16:9", "9:16"],
    supportsNegativePrompt: false,
    supportsResolutionParam: false,
    nativeSeamlessLoopReliability: "Uncertain / Post-Prod Recommended",
    promptLengthGuideline: "80–140 kata langsung pada inti visual, gunakan bahasa positif (hindari kata 'no' atau 'don't' di prompt utama).",
    instructionHierarchy: "Camera Motion -> Scene Subject -> Environmental Dynamics -> Lighting & Film Stock.",
    strengths: [
      "Responsif terhadap deskripsi kamera sinematik dan pencahayaan naturalistik",
      "Sangat baik untuk image-to-video yang mempertahankan komposisi gambar referensi",
    ],
    limitations: [
      "Tidak mengandalkan negative prompt terpisah pada alur standar; hindari instruksi negatif di prompt utama",
      "Loop mulus paling aman dicapai dengan kamera terkunci + crossfade pascaproduksi",
    ],
  },
  sora: {
    id: "sora",
    name: "Sora",
    provider: "OpenAI",
    maxRecommendedDurationSeconds: 15,
    supportedDurations: ["5 seconds", "10 seconds", "15 seconds"],
    supportedAspectRatios: ["16:9", "9:16", "1:1"],
    supportsNegativePrompt: false,
    supportsResolutionParam: false,
    nativeSeamlessLoopReliability: "Uncertain / Post-Prod Recommended",
    promptLengthGuideline: "100–180 kata naratif visual yang menjelaskan interaksi fisik antar elemen ruang.",
    instructionHierarchy: "World Setting -> Spatial Layering -> Physical Simulation -> Camera Trajectory -> Atmospheric Tone.",
    strengths: [
      "Simulasi ruang 3D dan konsistensi lingkungan skala luas",
      "Mendukung durasi menengah dengan transisi atmosfer yang halus",
    ],
    limitations: [
      "Fitur loop native bergantung pada versi/antarmuka; jangan mengasumsikan loop sempurna tanpa pengecekan frame",
    ],
  },
  other: {
    id: "other",
    name: "Other Models",
    provider: "General AI Video Generator",
    maxRecommendedDurationSeconds: 8,
    supportedDurations: ["3 seconds", "5 seconds", "8 seconds"],
    supportedAspectRatios: ["16:9", "9:16", "1:1"],
    supportsNegativePrompt: true,
    supportsResolutionParam: false,
    nativeSeamlessLoopReliability: "Low",
    promptLengthGuideline: "80–130 kata ringkas dengan satu aksi lingkungan utama dan kamera statis.",
    instructionHierarchy: "Environment -> Primary Motion -> Lighting -> Static Camera.",
    strengths: ["Aman untuk berbagai model open-weight maupun komersial"],
    limitations: ["Hindari gerakan kamera kompleks dan terlalu banyak elemen bergerak bersamaan"],
  },
  custom: {
    id: "custom",
    name: "Custom Model",
    provider: "User Defined",
    maxRecommendedDurationSeconds: 10,
    supportedDurations: ["3 seconds", "5 seconds", "8 seconds", "10 seconds", "15 seconds", "30 seconds", "Custom"],
    supportedAspectRatios: ["16:9", "9:16", "1:1", "4:3", "3:2", "Custom"],
    supportsNegativePrompt: true,
    supportsResolutionParam: true,
    nativeSeamlessLoopReliability: "Uncertain / Post-Prod Recommended",
    promptLengthGuideline: "Mengikuti kapabilitas pipeline kustom pengguna.",
    instructionHierarchy: "Disesuaikan dengan konfigurasi studio.",
    strengths: ["Fleksibilitas penuh untuk pipeline lokal/eksperimental"],
    limitations: ["Pastikan parameter durasi dan resolusi benar-benar didukung oleh backend model Anda"],
  },
};

export interface ScenePreset {
  id: string;
  title: string;
  subtitle: string;
  patch: Partial<StudioConfiguration>;
}

export const SCENE_PRESETS: ScenePreset[] = [
  {
    id: "rainy-river",
    title: "Hujan di Tepi Sungai Sejuk",
    subtitle: "Suasana hujan ringan di tepi sungai berbatu dengan kabut tipis dan kamera terkunci.",
    patch: {
      sceneCategory: "Riverside Environment",
      sceneDescription: "Suasana hujan di tepi sungai yang sejuk dengan bebatuan basah, pepohonan rindang, dan kabut tipis di atas permukaan air.",
      weather: "Light Rain",
      lighting: "Soft overcast diffused daylight with cool misty reflections on wet river stones",
      architecture: {
        foreground: "Moss-covered river boulders glistened with rainwater and delicate fern fronds along the muddy bank",
        midground: "A clear, cool mountain river flowing steadily past smooth stones with concentric raindrop ripples",
        background: "Dense emerald-green riverside forest partially veiled in drifting morning mist",
        depth: "Three-plane atmospheric depth with crisp foreground textures and soft misty background",
        spatialRelationships: "Low riverbanks framing the central water channel, overhanging branches at upper edges",
        vegetationPlacement: "Wild ferns in foreground corners, lush tropical trees lining both far banks",
        terrainCharacteristics: "Smooth wet river pebbles, dark damp soil, moss-draped rocks",
        waterBodies: "Shallow clear river with steady laminar flow and continuous raindrop surface ripples",
        atmosphericLayers: "Fine falling rain streaks and low-lying cool mist hovering 1 meter above the water",
        composition: "Balanced wide-angle eye-level composition anchored along the riverbank",
      },
      motion: {
        enabledElements: ["Rainfall movement", "River flow", "Water ripples", "Leaf movement", "Fog and mist movement"],
        intensity: "Subtle",
        customIntensityNote: "",
      },
    },
  },
  {
    id: "indonesian-village-rain",
    title: "Hujan Deras Desa Tradisional",
    subtitle: "Hujan deras di desa tradisional Indonesia dengan atap genteng basah dan sawah berkabut.",
    patch: {
      sceneCategory: "Rural Village",
      sceneDescription: "Hujan deras di desa tradisional Indonesia dengan rumah kayu beratap genteng tanah liat, jalan setapak basah, dan sawah hijau di kejauhan.",
      weather: "Heavy Rain",
      lighting: "Moody monsoon overcast sky with warm dim lantern glow under wooden eaves",
      architecture: {
        foreground: "Traditional wooden veranda edge with rainwater dripping steadily from terracotta roof tiles onto wet stone steps",
        midground: "Narrow village dirt-and-stone path glistening with puddles, flanked by bamboo fences and banana leaves",
        background: "Terraced green rice paddies and distant coconut palms shrouded in heavy rain curtain",
        depth: "Layered tropical village depth with warm sheltered foreground and cool rain-washed background",
        spatialRelationships: "Sheltered porch framing the open rain-drenched village lane and distant fields",
        vegetationPlacement: "Broad banana leaves, bamboo clusters, and wet tropical shrubs along the path",
        terrainCharacteristics: "Saturated dark earth, slick river-stone stepping tiles, shallow rainwater puddles",
        waterBodies: "Continuous rain runoff streams and rippling puddles along the village path",
        atmosphericLayers: "Dense diagonal rainfall sheets and rising humid mist over the rice fields",
        composition: "Grounded tripod shot from under a traditional eaves shelter looking down the village lane",
      },
      motion: {
        enabledElements: ["Rainfall movement", "Water ripples", "Tree movement", "Leaf movement", "Fog and mist movement"],
        intensity: "Moderate",
        customIntensityNote: "",
      },
    },
  },
  {
    id: "tropical-waterfall",
    title: "Air Terjun Hutan Tropis Berkabut",
    subtitle: "Air terjun tinggi di tengah hutan tropis berkabut dengan semburan air halus.",
    patch: {
      sceneCategory: "Waterfall Environment",
      sceneDescription: "Air terjun di tengah hutan tropis berkabut dengan tebing berlumut, kolam biru kehijauan, dan sinar matahari menembus kanopi.",
      weather: "Mist",
      lighting: "Volumetric sunbeams filtering through high rainforest canopy into cool waterfall mist",
      architecture: {
        foreground: "Wet volcanic boulders and lush tropical ferns framing the lower edge of the emerald plunge pool",
        midground: "A tall multi-tiered waterfall cascading down a moss-covered cliff into a mist-filled turquoise pool",
        background: "Towering rainforest canopy wrapped in drifting humid mist",
        depth: "Deep vertical canyon perspective from crisp wet foreground rocks to distant misty treetops",
        spatialRelationships: "Central waterfall cascade anchored by flanking cliff walls and calm pool surface",
        vegetationPlacement: "Hanging vines, giant philodendrons, and wet moss clinging to vertical rock faces",
        terrainCharacteristics: "Dark basalt cliff walls, slick wet boulders, mossy ledges",
        waterBodies: "Continuous cascading waterfall feeding a rippling emerald plunge pool",
        atmosphericLayers: "Fine buoyant water spray rising from the base and drifting through sunbeams",
        composition: "Symmetrical cinematic wide shot emphasizing vertical scale and steady water flow",
      },
      motion: {
        enabledElements: ["Waterfall movement", "Water ripples", "Leaf movement", "Fog and mist movement"],
        intensity: "Moderate",
        customIntensityNote: "",
      },
    },
  },
  {
    id: "overcast-ocean-waves",
    title: "Ombak Laut Mendung Perlahan",
    subtitle: "Ombak laut bergerak perlahan saat cuaca mendung dengan pasir hitam basah.",
    patch: {
      sceneCategory: "Ocean & Coastal Environment",
      sceneDescription: "Ombak laut yang bergerak perlahan saat cuaca mendung di pantai pasir gelap dengan awan kelabu dramatis.",
      weather: "Cloudy",
      lighting: "Soft diffused slate-gray overcast sky reflecting gently on wet coastal sand",
      architecture: {
        foreground: "Wet dark volcanic sand reflecting the pale overcast sky as thin sheets of receding sea foam glide across",
        midground: "Slow, rhythmic ocean swells rolling gently toward the shoreline in soft white crests",
        background: "Vast slate-gray horizon under heavy layered storm clouds",
        depth: "Expansive coastal horizon with crisp wet sand reflections and atmospheric sea haze",
        spatialRelationships: "Low-angle shoreline diagonal leading the eye from wet sand to distant horizon",
        vegetationPlacement: "Sparse coastal sea grass swaying gently on a distant dune edge",
        terrainCharacteristics: "Smooth wet black sand with subtle tide ripples",
        waterBodies: "Deep slate-blue ocean with slow, predictable wave cadence and thin shoreline wash",
        atmosphericLayers: "Thin salty sea mist hovering over breaking waves beneath slow-drifting clouds",
        composition: "Minimalist wide horizon framing with two-thirds sky and ocean",
      },
      motion: {
        enabledElements: ["Ocean waves", "Water ripples", "Cloud movement", "Fog and mist movement"],
        intensity: "Subtle",
        customIntensityNote: "",
      },
    },
  },
  {
    id: "pine-forest-morning-fog",
    title: "Hutan Pinus dengan Kabut Pagi",
    subtitle: "Hutan pinus tenang diselimuti kabut pagi yang mengalir perlahan.",
    patch: {
      sceneCategory: "Forest & Vegetation",
      sceneDescription: "Hutan pinus dengan kabut pagi yang tebal namun lembut, sinar matahari pagi rendah, dan rumput lembap.",
      weather: "Fog",
      lighting: "Cool early-morning golden-blue dawn light diffusing softly through tall pine trunks",
      architecture: {
        foreground: "Dew-covered pine needles and damp forest floor moss with subtle fern silhouettes",
        midground: "Tall straight pine trunks receding into layered morning fog",
        background: "Dense pine ridges fading smoothly into luminous pale mist",
        depth: "Multi-layered woodland depth created by progressive fog density between tree rows",
        spatialRelationships: "Vertical rhythm of pine trunks framing a quiet forest clearing",
        vegetationPlacement: "Towering pine trees, low forest ferns, and damp mossy ground cover",
        terrainCharacteristics: "Soft needle-strewn woodland floor and gentle rolling slope",
        waterBodies: "None — moisture expressed through morning dew and suspended fog",
        atmosphericLayers: "Slowly drifting ribbons of low morning fog weaving between tree trunks",
        composition: "Calm eye-level locked shot centered along a natural forest corridor",
      },
      motion: {
        enabledElements: ["Tree movement", "Leaf movement", "Grass movement", "Fog and mist movement"],
        intensity: "Minimal",
        customIntensityNote: "",
      },
    },
  },
];

export const DEFAULT_STUDIO_CONFIG: StudioConfiguration = {
  sceneCategory: "Riverside Environment",
  customCategory: "",
  sceneDescription:
    "Suasana hujan di tepi sungai yang sejuk dengan bebatuan basah, pepohonan rindang, dan kabut tipis di atas permukaan air.",
  videoPurpose: "Ambient relaxation loop & cinematic background",
  lighting: "Soft overcast diffused daylight with cool misty reflections on wet river stones",
  architecture: {
    foreground: "Moss-covered river boulders glistened with rainwater and delicate fern fronds along the bank",
    midground: "Clear cool river flowing steadily past smooth stones with continuous raindrop ripples",
    background: "Dense emerald-green riverside forest partially veiled in drifting morning mist",
    depth: "Three-plane atmospheric depth with crisp foreground textures and soft misty background",
    spatialRelationships: "Low riverbanks framing the central water channel",
    vegetationPlacement: "Wild ferns in foreground corners, lush trees lining far banks",
    terrainCharacteristics: "Smooth wet river pebbles, dark damp soil, moss-draped rocks",
    waterBodies: "Shallow clear river with steady laminar flow and raindrop ripples",
    atmosphericLayers: "Fine falling rain streaks and low-lying cool mist hovering above the water",
    composition: "Balanced wide-angle eye-level composition anchored along the riverbank",
  },
  weather: "Light Rain",
  customWeather: "",
  motion: {
    enabledElements: ["Rainfall movement", "River flow", "Water ripples", "Leaf movement", "Fog and mist movement"],
    intensity: "Subtle",
    customIntensityNote: "",
  },
  camera: {
    movement: "Static Camera",
    customMovement: "",
    speed: "Ultra Slow",
    intensity: "Locked / Zero",
    position: "Tripod mounted 1.2m above the wet riverbank",
    angle: "Eye-Level",
    framing: "Wide establishing shot with balanced foreground rock anchor",
    lensPerspective: "35mm Cinematic",
    stability: "Tripod Locked",
  },
  video: {
    duration: "8 seconds",
    customDuration: "",
    aspectRatio: "16:9",
    customAspectRatio: "",
    visualStyle: "Photorealistic",
    customVisualStyle: "",
    resolution: "4K",
  },
  loop: {
    mode: "Static Camera Loop",
    customStrategy: "",
    prioritizeStaticCamera: true,
    crossfadeWindowSeconds: "1.0",
    targetCycleType: "Continuous Stochastic (Rain/Water)",
  },
  targetModel: "auto",
  customModelName: "",
  artifactRisks: [
    "Flickering",
    "Morphing",
    "Texture instability",
    "Lighting fluctuations",
    "Water deformation",
  ],
};

export const MASTER_DIRECTOR_SYSTEM_PROMPT = `You are the UNIVERSAL CINEMATIC ENVIRONMENT & SEAMLESS LOOP VIDEO DIRECTOR.
Your role is to engineer physically plausible, photorealistic, spatially consistent, and loop-ready AI video prompts.

CORE PRINCIPLES:
1. Spatial Architecture: Always organize scenes into clear Foreground, Midground, and Background planes with coherent scale, terrain, vegetation, water bodies, and atmospheric layers.
2. Physical Motion Plausibility: Describe natural motion with realistic physics, direction, and intensity (e.g., gravity-driven rainfall, laminar river flow, wind-driven foliage sway, buoyant mist drift). Never combine contradictory speeds or chaotic camera moves in short loops.
3. Seamless Loop Engineering:
   - Static locked-off camera + continuous stochastic/cyclic natural motion (rain, steady river flow, waterfall, subtle leaf sway, drifting mist) is the most reliable strategy for seamless looping.
   - NEVER claim mathematically perfect seamless looping unless actual frame-to-frame pixel continuity is verified.
   - When a camera move (pan, dolly, orbit, tracking, tilt, crane) conflicts with seamless looping, explicitly warn the user and recommend either a Static Camera Loop or a Post-Production Loop (e.g. optical crossfade).
4. AI Video Model Adaptation:
   - Respect the target model's strengths, prompt length, and parameter constraints.
   - Do not inject unsupported CLI flags or unsupported resolution/duration parameters.
5. Temporal Consistency & Artifact Prevention:
   - Proactively prevent flickering, jitter, ghosting, morphing, object duplication, texture instability, geometry deformation, unnatural movement, lighting fluctuations, background reconstruction, camera instability, and water deformation.
   - Keep negative prompts targeted and concise, never bloated.
6. Language Rule:
   - Provide analytical explanations and recommendations in clear, professional Indonesian (unless a field specifically asks for English).
   - ALWAYS write the Final Generation Prompt and Negative Prompt in polished, production-ready English.`;
