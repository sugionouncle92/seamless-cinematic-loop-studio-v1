import type {
  AspectRatioOption,
  CameraDirectionConfig,
  CameraMovement,
  DurationOption,
  LoopEngineerConfig,
  LoopMode,
  MotionIntensity,
  NaturalMotionElement,
  ReferenceCameraIntensity,
  ReferenceCameraMovement,
  ReferenceCameraSpeed,
  ReferenceWeatherOption,
  ResolutionOption,
  UILanguage,
  VideoModelId,
  VisualStyleOption,
  WeatherOption,
} from "@/types/studio";

type LocalizedText = Record<UILanguage, string>;

export const MODEL_DESCRIPTIONS: Record<VideoModelId, LocalizedText> = {
  auto: {
    id: "Menyesuaikan struktur dan panjang prompt secara universal agar kompatibel lintas berbagai generator video AI tanpa sintaks khusus vendor.",
    en: "Universally adapts prompt structure and length for cross-model compatibility without vendor-specific flags.",
  },
  "omni-1.2-flash": {
    id: "Dioptimalkan untuk generasi cepat dengan instruksi padat; unggul pada adegan alam, hujan, dan latar ambient dengan kamera stabil.",
    en: "Optimized for fast generation with concise instructions; strong on nature, rain, and ambient scenes with steady cameras.",
  },
  "google-veo": {
    id: "Menonjolkan bahasa sinematografi alami, koherensi cahaya atmosfer, dan simulasi fisika air, kabut, serta hujan yang realistis.",
    en: "Emphasizes natural cinematography language, atmospheric light coherence, and realistic water, fog, and rain physics.",
  },
  "kling-ai": {
    id: "Mendukung durasi 5–10 detik dan negative prompt eksplisit; sangat responsif terhadap vektor gerak dan kontrol kamera terarah.",
    en: "Supports 5–10s clips and explicit negative prompts; responsive to clear motion vectors and directional camera control.",
  },
  runway: {
    id: "Paling efektif dengan instruksi visual positif langsung tanpa kata larangan; kuat dalam menjaga komposisi pada alur gambar-ke-video.",
    en: "Best with direct positive visual phrasing; strong at preserving composition in image-to-video workflows.",
  },
  sora: {
    id: "Mengutamakan deskripsi ruang 3D naratif dan interaksi fisik antarelemen pada adegan berskala luas hingga durasi menengah.",
    en: "Excels at narrative 3D spatial descriptions and physical interactions across wide-scale scenes.",
  },
  other: {
    id: "Profil ringkas yang aman untuk berbagai model open-weight maupun komersial lain dengan fokus pada satu aksi utama.",
    en: "Compact, safe profile for open-weight or alternative video models focusing on a single primary motion.",
  },
  custom: {
    id: "Mengikuti kapabilitas pipeline kustom pengguna untuk durasi, rasio aspek, dan resolusi sesuai backend yang Anda gunakan.",
    en: "Follows your custom pipeline capabilities for duration, aspect ratio, and resolution.",
  },
};

export const WEATHER_DESCRIPTIONS: Record<WeatherOption, LocalizedText> = {
  "Clear Weather": {
    id: "Langit cerah dengan pencahayaan langsung yang tajam, bayangan tegas, dan visibilitas jarak jauh tanpa halangan partikel.",
    en: "Clear skies with direct crisp lighting, defined shadows, and unobstructed distant visibility.",
  },
  Cloudy: {
    id: "Langit tertutup awan merata menghasilkan cahaya terdifusi lembut, kontras halus, dan pantulan permukaan yang tenang.",
    en: "Evenly overcast sky producing soft diffused light, gentle contrast, and calm surface reflections.",
  },
  "Light Rain": {
    id: "Gerimis halus dengan tetesan tipis, permukaan mulai basah mengilap, dan riak air kecil yang sangat stabil untuk loop.",
    en: "Fine drizzle with subtle rain streaks, glossy damp surfaces, and gentle ripples ideal for seamless loops.",
  },
  "Moderate Rain": {
    id: "Curah hujan stabil yang terlihat jelas di latar, percikan di permukaan batu/air, dan kabut tipis akibat kelembapan.",
    en: "Steady visible rainfall with consistent surface splashes and light humidity haze.",
  },
  "Heavy Rain": {
    id: "Hujan deras beruntun dengan tirai air rapat, aliran limpasan di permukaan, dan atmosfer monsun yang dramatis.",
    en: "Dense continuous downpour with thick rain sheets, surface runoff, and dramatic monsoon atmosphere.",
  },
  "Tropical Rainstorm": {
    id: "Badai hujan tropis intens disertai embusan angin kuat pada dedaunan, kabut lembap tebal, dan langit gelap.",
    en: "Intense tropical storm with strong wind-swept foliage, heavy humid mist, and moody dark clouds.",
  },
  Fog: {
    id: "Kabut tebal menyeluruh yang menyamarkan latar belakang secara bertahap dan menciptakan kedalaman berlapis yang sunyi.",
    en: "Thick pervasive fog progressively softening background layers for quiet atmospheric depth.",
  },
  Mist: {
    id: "Kabut tipis melayang ringan di atas air atau lembah tanpa menghalangi detail utama di bidang tengah.",
    en: "Light buoyant mist drifting gently over water or valleys without obscuring midground detail.",
  },
  Wind: {
    id: "Menekankan pergerakan udara aktif yang menggoyangkan pepohonan, rumput, dan awan tanpa presipitasi hujan.",
    en: "Emphasizes active air currents swaying trees, grass, and clouds without precipitation.",
  },
  Snow: {
    id: "Butiran salju turun perlahan dengan akumulasi putih lembut dan pencahayaan dingin yang tenang.",
    en: "Gently falling snowflakes with soft white accumulation and cool tranquil lighting.",
  },
  "Custom Weather": {
    id: "Memungkinkan Anda mendefinisikan kombinasi cuaca unik sesuai kebutuhan adegan spesifik.",
    en: "Lets you define a custom weather combination tailored to your specific scene.",
  },
};

export const REFERENCE_WEATHER_DESCRIPTIONS: Record<
  ReferenceWeatherOption,
  LocalizedText
> = {
  "Auto (Menyesuaikan Foto Unggahan)": {
    id: "Menganalisis dan mempertahankan kondisi cuaca serta atmosfer alami langsung dari foto referensi yang diunggah.",
    en: "Automatically analyzes and preserves the natural weather and atmospheric conditions from the uploaded reference photo.",
  },
  ...WEATHER_DESCRIPTIONS,
};

export const MOTION_INTENSITY_DESCRIPTIONS: Record<MotionIntensity, LocalizedText> = {
  Minimal: {
    id: "Gerakan nyaris tak terasa (mikro-dinamika sangat halus); paling aman mencegah artefak morphing dan ideal untuk loop panjang.",
    en: "Barely perceptible micro-motion; safest against morphing artifacts and ideal for long ambient loops.",
  },
  Subtle: {
    id: "Gerakan alami lembut dan tenang (riak halus, ayunan daun pelan); keseimbangan terbaik antara hidupnya visual dan stabilitas loop.",
    en: "Gentle, calm natural motion; best balance between visual life and seamless loop stability.",
  },
  Moderate: {
    id: "Gerakan jelas namun terkendali (aliran sungai mantap, hujan sedang); membutuhkan kamera terkunci agar tetap stabil.",
    en: "Clear, controlled physical motion (steady river flow, moderate rain); works best with locked camera.",
  },
  Dynamic: {
    id: "Gerakan bertenaga dan ekspresif (badai, ombak besar); berisiko lebih tinggi memicu inkonsistensi frame saat di-loop.",
    en: "Energetic, expressive motion (storms, strong waves); higher risk of frame discontinuities on short loops.",
  },
  Custom: {
    id: "Menentukan ritme dan kekuatan gerak secara manual melalui catatan intensitas kustom.",
    en: "Defines custom motion pacing and strength via your own intensity note.",
  },
};

export const NATURAL_MOTION_DESCRIPTIONS: Record<NaturalMotionElement, LocalizedText> = {
  "Rainfall movement": {
    id: "Jatuhan tetesan hujan berkesinambungan searah gravitasi dengan kecepatan konstan.",
    en: "Continuous gravity-driven falling rain streaks at steady velocity.",
  },
  "River flow": {
    id: "Aliran air sungai laminar yang mengalir konsisten melewati bebatuan dan tepian.",
    en: "Steady laminar river current flowing past stones and banks.",
  },
  "Water ripples": {
    id: "Riak konsentris dan gelombang mikro di permukaan kolam, genangan, atau tepi sungai.",
    en: "Concentric ripples and micro-waves across pools, puddles, or river surfaces.",
  },
  "Waterfall movement": {
    id: "Tirai air terjun vertikal yang jatuh terus-menerus disertai semburan kabut di dasar kolam.",
    en: "Continuous vertical waterfall cascade with rising mist spray at the plunge base.",
  },
  "Ocean waves": {
    id: "Alunan ombak laut berirama menuju garis pantai dan buih surut di atas pasir basah.",
    en: "Rhythmic ocean swells rolling toward the shore with receding sea foam.",
  },
  "Tree movement": {
    id: "Ayunan lembut batang atas dan dahan pohon besar mengikuti hembusan angin.",
    en: "Gentle swaying of upper tree trunks and branches driven by wind.",
  },
  "Leaf movement": {
    id: "Getaran halus dedaunan dan ranting kecil tanpa perubahan bentuk objek.",
    en: "Subtle fluttering of leaves and small twigs while preserving foliage structure.",
  },
  "Grass movement": {
    id: "Gelombang halus pada hamparan rumput atau ilalang saat tertiup angin sepoi-sepoi.",
    en: "Soft wave-like sway across grass fields or tall reeds in a light breeze.",
  },
  "Flower movement": {
    id: "Goyangan ringan kelopak dan tangkai bunga di bidang depan atau padang terbuka.",
    en: "Delicate nodding motion of flower petals and stems in foreground or meadows.",
  },
  "Cloud movement": {
    id: "Pergeseran awan di langit secara sangat lambat untuk menjaga kontinuitas pencahayaan.",
    en: "Very slow cloud drift across the sky to preserve uniform lighting.",
  },
  "Fog and mist movement": {
    id: "Aliran kabut tipis yang melayang pelan di antara pepohonan atau di atas permukaan air.",
    en: "Slowly drifting ribbons of fog or mist weaving through trees or over water.",
  },
};

export const CAMERA_MOVEMENT_DESCRIPTIONS: Record<CameraMovement, LocalizedText> = {
  "Static Camera": {
    id: "Kamera terkunci 100% di tripod; strategi paling andal untuk seamless loop karena posisi latar tidak bergeser.",
    en: "100% locked tripod camera; the most reliable choice for seamless loops with zero background drift.",
  },
  "Slow Pan Left": {
    id: "Menggeser pandangan kamera perlahan ke kiri; memperluas lanskap namun tidak cocok untuk loop langsung tanpa crossfade.",
    en: "Slowly pans view left; expands landscape scope but shifts framing so direct looping requires crossfade.",
  },
  "Slow Pan Right": {
    id: "Menggeser pandangan kamera perlahan ke kanan; cocok untuk adegan naratif linear, kurang ideal untuk loop pendek.",
    en: "Slowly pans view right; suited for linear narrative shots rather than short seamless loops.",
  },
  "Tilt Up": {
    id: "Mendongakkan kamera ke atas untuk menonjolkan ketinggian pohon, tebing, atau air terjun; mengubah horizon.",
    en: "Tilts camera upward to reveal height of trees, cliffs, or waterfalls; alters horizon framing.",
  },
  "Tilt Down": {
    id: "Menundukkan kamera dari langit/kanopi menuju permukaan air atau tanah; bersifat progresif (non-siklik).",
    en: "Tilts camera downward from sky/canopy toward water or ground; progressive non-cyclic move.",
  },
  "Slow Dolly In": {
    id: "Mendorong kamera maju mendekati subjek secara halus; menciptakan kedalaman imersif namun memutus kesamaan frame awal-akhir.",
    en: "Moves camera forward toward subject; creates depth but breaks start/end scale matching for loops.",
  },
  "Slow Dolly Out": {
    id: "Menarik kamera mundur menjauhi subjek untuk memperlihatkan konteks lingkungan yang lebih luas.",
    en: "Pulls camera backward away from subject to reveal broader environmental context.",
  },
  "Tracking Shot": {
    id: "Kamera bergerak menyamping mengikuti jalur ruang baru; tidak kompatibel dengan seamless loop posisi tetap.",
    en: "Travels laterally across new space; incompatible with fixed-position seamless looping.",
  },
  Orbit: {
    id: "Kamera mengitari titik pusat; berisiko mengubah geometri latar pada durasi pendek jika tidak kembali tepat ke titik awal.",
    en: "Orbits around a focal point; risks geometry drift in short clips unless return path aligns.",
  },
  "Crane Movement": {
    id: "Gerakan naik/turun vertikal berskala sinematik menggunakan jib/crane untuk transisi elevasi dramatis.",
    en: "Cinematic vertical elevation sweep using a crane/jib for dramatic perspective shifts.",
  },
  "Cyclic Camera Path": {
    id: "Lintasan kamera tertutup yang dirancang kembali ke koordinat awal; memerlukan kecocokan frame ketat.",
    en: "Closed camera trajectory designed to return to its starting coordinates.",
  },
  "Custom Camera Movement": {
    id: "Gerakan kamera kustom yang Anda definisikan sendiri di kolom deskripsi kamera.",
    en: "Custom camera behavior defined manually in your camera description field.",
  },
};

export const CAMERA_SPEED_DESCRIPTIONS: Record<CameraDirectionConfig["speed"], LocalizedText> = {
  "Ultra Slow": {
    id: "Kecepatan nyaris imperseptibel; meminimalkan motion blur dan menjaga stabilitas detail tekstur.",
    en: "Nearly imperceptible speed; minimizes motion blur and preserves crisp texture stability.",
  },
  Slow: {
    id: "Kecepatan lambat sinematik yang tenang, memberi waktu mata menikmati detail lingkungan.",
    en: "Calm cinematic slow pace, letting viewers absorb environmental details.",
  },
  Moderate: {
    id: "Kecepatan sedang untuk adegan dinamis; berisiko memicu jitter bila digabung dengan partikel hujan padat.",
    en: "Moderate pace for dynamic shots; may increase jitter when combined with dense rain particles.",
  },
  Measured: {
    id: "Kecepatan terukur dengan akselerasi dan deselerasi konstan tanpa hentakan mendadak.",
    en: "Measured constant-velocity movement without sudden acceleration or stops.",
  },
};

export const CAMERA_INTENSITY_DESCRIPTIONS: Record<
  CameraDirectionConfig["intensity"],
  LocalizedText
> = {
  "Locked / Zero": {
    id: "Tanpa gerakan atau getaran kamera sama sekali; standar emas untuk video latar ambient dan loop.",
    en: "Zero camera movement or shake; gold standard for ambient backgrounds and seamless loops.",
  },
  Subtle: {
    id: "Pergeseran kamera sangat halus agar adegan terasa hidup tanpa mengganggu kestabilan bingkai.",
    en: "Very delicate camera presence to add subtle life without disturbing frame stability.",
  },
  Moderate: {
    id: "Intensitas gerak kamera terasa jelas sebagai bagian dari bahasa visual adegan.",
    en: "Clearly noticeable camera motion acting as an active visual storytelling element.",
  },
  Expressive: {
    id: "Gerakan kamera dominan dan dramatis; lebih cocok untuk klip non-loop atau transisi pendek.",
    en: "Dominant, dramatic camera motion; better suited for non-looping shots.",
  },
};

export const CAMERA_ANGLE_DESCRIPTIONS: Record<
  CameraDirectionConfig["angle"],
  LocalizedText
> = {
  "Eye-Level": {
    id: "Sudut sejajar pandangan mata manusia; terasa natural, tenang, dan mudah menyatu sebagai latar ambient.",
    en: "Natural human eye-level perspective; grounded, calm, and ideal for ambient immersion.",
  },
  "Low Angle": {
    id: "Sudut rendah mendongak ke atas untuk memberi kesan megah pada pepohonan tinggi, tebing, atau arsitektur.",
    en: "Low upward angle emphasizing towering scale of trees, cliffs, or architecture.",
  },
  "High Angle": {
    id: "Sudut tinggi memandang ke bawah untuk memperlihatkan pola aliran sungai, jalan desa, atau garis pantai.",
    en: "Elevated downward angle showcasing river paths, village lanes, or shoreline patterns.",
  },
  "Wide Establishing": {
    id: "Sudut lebar menyeluruh yang menempatkan latar depan, tengah, dan belakang secara seimbang.",
    en: "Expansive establishing angle balancing foreground, midground, and background depth.",
  },
  "Elevated Bird's Eye": {
    id: "Sudut pandang tinggi dari atas (seperti drone statis) untuk memetakan lanskap atau kanopi hutan.",
    en: "High overhead vantage (like a hovering drone) revealing landscape or canopy layouts.",
  },
};

export const LENS_PERSPECTIVE_DESCRIPTIONS: Record<
  CameraDirectionConfig["lensPerspective"],
  LocalizedText
> = {
  "24mm Wide": {
    id: "Lensa sudut lebar untuk menangkap bentang alam luas, tebing, atau interior terbuka dengan kedalaman ruang kuat.",
    en: "Wide-angle lens capturing expansive landscapes and strong foreground-to-background depth.",
  },
  "35mm Cinematic": {
    id: "Lensa sinematik serbaguna dengan distorsi minimal; paling natural untuk lanskap dan lingkungan hujan.",
    en: "Versatile cinematic focal length with minimal distortion; natural for landscapes and rain.",
  },
  "50mm Natural": {
    id: "Perspektif mendekati mata manusia yang seimbang antara subjek utama dan latar belakang.",
    en: "Standard perspective matching human vision with balanced subject-to-background scale.",
  },
  "85mm Telephoto": {
    id: "Lensa tele yang memadatkan jarak latar dan menciptakan efek ruang intim pada detail spesifik.",
    en: "Telephoto compression narrowing background field and isolating specific environmental details.",
  },
};

export const CAMERA_STABILITY_DESCRIPTIONS: Record<
  CameraDirectionConfig["stability"],
  LocalizedText
> = {
  "Tripod Locked": {
    id: "Terkunci penuh di atas tripod kokoh; mencegah goyangan mikro (jitter) agar sambungan loop tetap bersih.",
    en: "Firmly locked on a heavy tripod; prevents micro-jitter for clean loop boundaries.",
  },
  "Gimbal Stabilized": {
    id: "Stabilisasi elektronik 3-sumbu untuk gerakan meluncur halus tanpa getaran langkah.",
    en: "3-axis gimbal stabilization for smooth gliding motion without footsteps or shake.",
  },
  "Fluid Head": {
    id: "Kepala tripod fluida yang menghasilkan gerakan pan atau tilt sangat rata dan bebas tersendat.",
    en: "Fluid tripod head delivering silky-smooth, constant-speed pans or tilts.",
  },
  Steadicam: {
    id: "Stabilisasi mekanis sinematik dengan nuansa mengambang lembut saat kamera berpindah posisi.",
    en: "Cinematic mechanical stabilizer with subtle organic floating feel during movement.",
  },
};

export const DURATION_DESCRIPTIONS: Record<DurationOption, LocalizedText> = {
  "3 seconds": {
    id: "Klip sangat singkat; cocok untuk siklus cepat seperti percikan air atau pengujian gerak awal.",
    en: "Very short clip; suited for rapid cycles or quick motion prototyping.",
  },
  "5 seconds": {
    id: "Durasi standar terstabil di hampir semua model AI dengan risiko drift temporal paling rendah.",
    en: "Most stable standard duration across AI video models with minimal temporal drift.",
  },
  "8 seconds": {
    id: "Durasi ideal untuk loop lingkungan tenang (hujan, sungai, kabut) dengan ritme alami yang cukup panjang.",
    en: "Ideal length for calm environmental loops (rain, rivers, mist) with natural pacing.",
  },
  "10 seconds": {
    id: "Durasi menengah yang memberi ruang perkembangan ombak atau angin lebih utuh; didukung Kling, Runway, dan Omni.",
    en: "Medium length allowing fuller wave or wind progression; supported by Kling, Runway, and Omni.",
  },
  "15 seconds": {
    id: "Durasi panjang; hanya didukung model tertentu dan lebih rentan pergeseran pencahayaan atau latar.",
    en: "Extended clip; supported only by select models and more prone to lighting/background drift.",
  },
  "30 seconds": {
    id: "Durasi ekstra panjang; umumnya membutuhkan perpanjangan klip atau pengulangan pascaproduksi.",
    en: "Extra-long target; typically requires clip extension or post-production looping.",
  },
  Custom: {
    id: "Menentukan durasi klip secara manual sesuai kebutuhan pipeline atau model target Anda.",
    en: "Specify a custom clip duration matching your target model or workflow.",
  },
};

export const ASPECT_RATIO_DESCRIPTIONS: Record<AspectRatioOption, LocalizedText> = {
  "16:9": {
    id: "Layar lebar horizontal standar YouTube, TV, monitor desktop, dan latar ambient sinematik.",
    en: "Standard horizontal widescreen for YouTube, TV, desktop displays, and ambient backdrops.",
  },
  "9:16": {
    id: "Format vertikal penuh untuk Reels, Shorts, TikTok, dan layar ponsel.",
    en: "Full vertical portrait format for Reels, Shorts, TikTok, and mobile screens.",
  },
  "1:1": {
    id: "Format persegi seimbang untuk umpan media sosial, sampul, dan tampilan grid.",
    en: "Balanced square format for social feeds, covers, and grid layouts.",
  },
  "4:3": {
    id: "Rasio klasik yang memberi ruang vertikal lebih lega dibanding 16:9 untuk arsitektur atau air terjun.",
    en: "Classic ratio offering extra vertical headroom compared to 16:9 for tall scenes.",
  },
  "3:2": {
    id: "Rasio fotografi sinematik klasik dengan keseimbangan komposisi lanskap alami.",
    en: "Classic photographic ratio with balanced natural landscape framing.",
  },
  Custom: {
    id: "Menentukan rasio aspek khusus di luar preset standar.",
    en: "Define a custom aspect ratio outside standard presets.",
  },
};

export const VISUAL_STYLE_DESCRIPTIONS: Record<VisualStyleOption, LocalizedText> = {
  Photorealistic: {
    id: "Realisme fotografi tinggi dengan tekstur permukaan tajam, pencahayaan akurat, dan tanpa kesan CGI.",
    en: "High photographic realism with crisp surface textures, accurate lighting, and no CGI look.",
  },
  Cinematic: {
    id: "Estetika film layar lebar dengan gradasi warna terkurasi, kedalaman atmosfer, dan kontras dramatis.",
    en: "Feature-film aesthetic with curated color grading, atmospheric depth, and rich contrast.",
  },
  Documentary: {
    id: "Tampilan observasional jujur dan apa adanya seperti rekaman dokumenter alam profesional.",
    en: "Honest, unembellished observational look like professional nature documentary footage.",
  },
  Naturalistic: {
    id: "Warna dan pencahayaan alami tanpa pemrosesan berlebih agar lingkungan terasa sejuk dan autentik.",
    en: "True-to-life colors and lighting without heavy grading for an authentic organic feel.",
  },
  "Ultra Realistic": {
    id: "Detail mikro ekstrem pada tetesan air, lumut, dan material basah dengan kejernihan optik tinggi.",
    en: "Extreme micro-detail on water droplets, moss, and wet surfaces with high optical clarity.",
  },
  "Commercial Stock Footage": {
    id: "Komposisi bersih, pencahayaan netral serbaguna, dan stabilitas tinggi siap pakai untuk proyek komersial.",
    en: "Clean framing, versatile neutral lighting, and high stability ready for commercial use.",
  },
  Custom: {
    id: "Menentukan karakter gaya visual khusus sesuai arahan kreatif Anda.",
    en: "Define a custom visual style tailored to your creative direction.",
  },
};

export const RESOLUTION_DESCRIPTIONS: Record<ResolutionOption, LocalizedText> = {
  "360p": {
    id: "Resolusi rendah super ringan; sangat cepat untuk pratinjau konsep awal atau pengujian gerak dengan konsumsi sumber daya minimal.",
    en: "Lightweight low resolution; ultra-fast for early concept previews and motion testing with minimal resource usage.",
  },
  "720p": {
    id: "Resolusi HD standar; seimbang antara kecepatan generasi dan kejernihan gambar untuk pratinjau maupun konten web ringan.",
    en: "Standard HD resolution; balanced generation speed and clarity for previews or lightweight web content.",
  },
  "1080p": {
    id: "Resolusi Full HD standar; cepat diproses dan ringan untuk iterasi atau media sosial.",
    en: "Standard Full HD resolution; fast to process and ideal for iteration or social media.",
  },
  "2K": {
    id: "Resolusi menengah dengan ketajaman ekstra untuk layar monitor modern.",
    en: "Intermediate high-definition clarity for modern desktop monitors.",
  },
  "4K": {
    id: "Resolusi Ultra HD untuk detail dedaunan, riak air, dan latar ambient layar besar.",
    en: "Ultra HD resolution preserving fine foliage, water ripples, and large-display clarity.",
  },
  "8K": {
    id: "Target ketajaman maksimal; hanya relevan jika model atau upscaler tujuan benar-benar mendukungnya.",
    en: "Maximum sharpness target; only relevant if your target model or upscaler supports it.",
  },
  "Model Dependent": {
    id: "Menyerahkan resolusi sepenuhnya pada output bawaan model AI agar tidak memicu konflik parameter.",
    en: "Defers resolution to the AI model's native output to avoid unsupported parameter conflicts.",
  },
};

export const LOOP_MODE_DESCRIPTIONS: Record<LoopMode, LocalizedText> = {
  "Static Camera Loop": {
    id: "Mengunci kamera 100% di tempat sementara hujan, air, atau daun bergerak berkesinambungan — peluang loop paling tinggi.",
    en: "Locks camera 100% in place while rain, water, or leaves move continuously — highest loop reliability.",
  },
  "Cyclic Environmental Motion": {
    id: "Merancang gerak alam berulang (ombak berirama, ayunan daun lembut) agar fase awal dan akhir selaras.",
    en: "Designs repeating natural cycles (rhythmic waves, gentle foliage sway) so start and end phases align.",
  },
  "Cyclic Camera Motion": {
    id: "Menggunakan jalur kamera yang kembali ke posisi awal; memerlukan kontrol presisi agar tidak bergeser.",
    en: "Uses a closed camera path returning to origin; requires tight control to prevent drift.",
  },
  "Seamless Cinematic Loop": {
    id: "Menggabungkan stabilitas kamera, keseragaman cahaya, dan alur gerak konstan untuk pemutaran berulang yang halus.",
    en: "Combines camera stability, uniform lighting, and steady motion for smooth continuous playback.",
  },
  "Post-Production Loop": {
    id: "Menyiapkan klip dengan kamera/cahaya stabil agar mudah disambung menggunakan crossfade atau optical flow di editor video.",
    en: "Prepares stable footage optimized for seamless crossfade or optical-flow blending in post-production.",
  },
  "Custom Loop Strategy": {
    id: "Menentukan strategi pengulangan khusus sesuai alur kerja penyuntingan atau model target Anda.",
    en: "Define a custom looping strategy tailored to your editing pipeline or target model.",
  },
};

export const LOOP_CYCLE_TYPE_DESCRIPTIONS: Record<
  LoopEngineerConfig["targetCycleType"],
  LocalizedText
> = {
  "Continuous Stochastic (Rain/Water)": {
    id: "Gerak acak berkesinambungan seperti hujan, air terjun, dan arus sungai yang mudah menyatu saat di-crossfade.",
    en: "Continuous stochastic flow (rain, waterfalls, rivers) that blends cleanly across loop boundaries.",
  },
  "Periodic Sway (Foliage)": {
    id: "Ayunan berulang pepohonan, rumput, atau bunga; intensitas dijaga halus agar arah ayunan tidak berbalik patah.",
    en: "Periodic swaying of trees, grass, or flowers; kept subtle so motion direction never snaps.",
  },
  "Orbital / Return Path": {
    id: "Gerak melingkar atau kembali ke titik awal; paling menuntut konsistensi geometri 3D di seluruh durasi.",
    en: "Circular or return-path motion; demands highest 3D geometry consistency across the clip.",
  },
  "Post-Production Blend": {
    id: "Mengandalkan teknik overlap blend di editor video untuk menyatukan frame akhir dan awal secara mulus.",
    en: "Relies on overlap blending in video editing software to seamlessly join end and start frames.",
  },
};

export const REFERENCE_CAMERA_MOVEMENT_DESCRIPTIONS: Record<
  ReferenceCameraMovement,
  LocalizedText
> = {
  "Static Camera": {
    id: "Kamera terkunci penuh di tripod tanpa pan, tilt, zoom, atau pergeseran perspektif; terbaik untuk menjaga komposisi asli.",
    en: "Camera locked completely steady with zero pan, tilt, zoom, or perspective shift; best for preserving original composition.",
  },
  "Pan Left": {
    id: "Kamera berputar horizontal perlahan ke arah kiri dari titik tumpu tetap.",
    en: "Horizontal camera rotation panning smoothly toward the left from a fixed pivot.",
  },
  "Pan Right": {
    id: "Kamera berputar horizontal perlahan ke arah kanan dari titik tumpu tetap.",
    en: "Horizontal camera rotation panning smoothly toward the right from a fixed pivot.",
  },
  "Tilt Up": {
    id: "Kamera mendongak secara vertikal ke atas untuk menampakkan puncak objek atau langit.",
    en: "Vertical upward tilt revealing upper structures, treetops, or sky.",
  },
  "Tilt Down": {
    id: "Kamera menunduk secara vertikal ke bawah menuju area depan atau permukaan tanah/air.",
    en: "Vertical downward tilt guiding focus toward foreground surfaces or water.",
  },
  "Zoom In": {
    id: "Perbesaran optik perlahan mendekati titik fokus tanpa mengubah posisi fisik kamera.",
    en: "Gradual optical zoom toward the focal subject without moving the physical camera position.",
  },
  "Zoom Out": {
    id: "Pelebaran optik perlahan menjauh untuk memperlihatkan konteks lingkungan lebih luas.",
    en: "Gradual optical zoom out revealing broader environmental context.",
  },
  "Dolly In": {
    id: "Kamera bergerak maju secara fisik menembus ruang untuk kedalaman paralaks yang alami.",
    en: "Physical forward camera push through 3D space creating natural parallax depth.",
  },
  "Dolly Out": {
    id: "Kamera bergerak mundur secara fisik menjauhi subjek untuk membuka ruang sekitar.",
    en: "Physical backward camera pull revealing surrounding foreground and space.",
  },
  "Tracking Shot": {
    id: "Kamera meluncur sejajar mengikuti arah bidang pemandangan atau subjek secara halus.",
    en: "Smooth lateral tracking glide moving parallel across the scene.",
  },
  "Orbit Camera": {
    id: "Kamera mengitari titik fokus secara melingkar dengan menjaga subjek tetap di pusat frame.",
    en: "Arcing orbital camera motion circling smoothly around the focal subject.",
  },
  "Handheld Camera": {
    id: "Gerak kamera organik dengan micro-sway ringan ala pengambilan genggam sinematik.",
    en: "Subtle organic handheld micro-sway for a grounded, human-operated camera feel.",
  },
};

export const REFERENCE_CAMERA_SPEED_DESCRIPTIONS: Record<
  ReferenceCameraSpeed,
  LocalizedText
> = {
  "Ultra Slow": {
    id: "Kecepatan nyaris tak terasa; menjaga stabilitas tinggi dan koherensi frame untuk Image-to-Video.",
    en: "Barely perceptible pace maximizing frame stability and Image-to-Video coherence.",
  },
  "Very Slow": {
    id: "Gerakan sangat lambat dan tenang dengan transisi perspektif yang lembut.",
    en: "Very slow, tranquil pace with gentle perspective transitions.",
  },
  Slow: {
    id: "Kecepatan lambat sinematik yang terasa jelas namun tetap terkendali.",
    en: "Controlled cinematic slow pace that reads clearly without rushing.",
  },
  Normal: {
    id: "Kecepatan kamera standar yang natural dan seimbang.",
    en: "Balanced, natural standard camera movement speed.",
  },
  Fast: {
    id: "Kecepatan gerak kamera dinamis; gunakan hati-hati agar struktur gambar referensi tidak terdistorsi.",
    en: "Dynamic camera speed; best used with clear spatial depth to avoid warping reference geometry.",
  },
};

export const REFERENCE_CAMERA_INTENSITY_DESCRIPTIONS: Record<
  ReferenceCameraIntensity,
  LocalizedText
> = {
  "Locked / Zero": {
    id: "Intensitas gerak kamera nol; kamera benar-benar diam tanpa goyangan, zoom, atau pergeseran.",
    en: "Zero camera motion intensity; completely locked-off with no shake, zoom, or drift.",
  },
  "Very Low": {
    id: "Amplitudo gerak sangat kecil agar komposisi gambar asli tetap terjaga ketat.",
    en: "Minimal movement amplitude keeping the original image composition tightly preserved.",
  },
  Low: {
    id: "Amplitudo gerak ringan yang halus dan tidak mengganggu elemen statis.",
    en: "Light, subtle movement amplitude that respects static scene elements.",
  },
  Medium: {
    id: "Amplitudo gerak sedang yang memberikan kesan ruang dan kedalaman lebih terasa.",
    en: "Moderate movement amplitude adding noticeable spatial depth and motion.",
  },
  High: {
    id: "Amplitudo gerak kuat dan ekspresif untuk pergerakan kamera yang dominan.",
    en: "Strong, expressive movement amplitude for prominent camera motion.",
  },
};
