export type NavSection =
  | "dashboard"
  | "creator"
  | "loop-engineer"
  | "optimizer"
  | "reference-analyzer"
  | "library"
  | "model-settings"
  | "app-settings";

export type SceneCategory =
  | "Cinematic Landscape"
  | "Tropical Environment"
  | "Nature & Wildlife"
  | "Rainstorm & Weather"
  | "Riverside Environment"
  | "Waterfall Environment"
  | "Forest & Vegetation"
  | "Ocean & Coastal Environment"
  | "Mountain & Valley"
  | "Rural Village"
  | "Urban Environment"
  | "Architectural Environment"
  | "Atmospheric Environment"
  | "Relaxing Nature"
  | "Ambient Background"
  | "Commercial Stock Footage"
  | "Custom Environment";

export type WeatherOption =
  | "Clear Weather"
  | "Cloudy"
  | "Light Rain"
  | "Moderate Rain"
  | "Heavy Rain"
  | "Tropical Rainstorm"
  | "Fog"
  | "Mist"
  | "Wind"
  | "Snow"
  | "Custom Weather";

export type MotionIntensity =
  | "Minimal"
  | "Subtle"
  | "Moderate"
  | "Dynamic"
  | "Custom";

export type NaturalMotionElement =
  | "Rainfall movement"
  | "River flow"
  | "Water ripples"
  | "Waterfall movement"
  | "Ocean waves"
  | "Tree movement"
  | "Leaf movement"
  | "Grass movement"
  | "Flower movement"
  | "Cloud movement"
  | "Fog and mist movement";

export type LoopMode =
  | "Static Camera Loop"
  | "Cyclic Environmental Motion"
  | "Cyclic Camera Motion"
  | "Seamless Cinematic Loop"
  | "Post-Production Loop"
  | "Custom Loop Strategy";

export type CameraMovement =
  | "Static Camera"
  | "Slow Pan Left"
  | "Slow Pan Right"
  | "Tilt Up"
  | "Tilt Down"
  | "Slow Dolly In"
  | "Slow Dolly Out"
  | "Tracking Shot"
  | "Orbit"
  | "Crane Movement"
  | "Cyclic Camera Path"
  | "Custom Camera Movement";

export type DurationOption =
  | "3 seconds"
  | "5 seconds"
  | "8 seconds"
  | "10 seconds"
  | "15 seconds"
  | "30 seconds"
  | "Custom";

export type AspectRatioOption =
  | "16:9"
  | "9:16"
  | "1:1"
  | "4:3"
  | "3:2"
  | "Custom";

export type VisualStyleOption =
  | "Photorealistic"
  | "Cinematic"
  | "Documentary"
  | "Naturalistic"
  | "Ultra Realistic"
  | "Commercial Stock Footage"
  | "Custom";

export type ResolutionOption =
  | "360p"
  | "720p"
  | "1080p"
  | "2K"
  | "4K"
  | "8K"
  | "Model Dependent";

export type VideoModelId =
  | "auto"
  | "omni-1.2-flash"
  | "google-veo"
  | "kling-ai"
  | "runway"
  | "sora"
  | "other"
  | "custom";

export type ArtifactRisk =
  | "Flickering"
  | "Jitter"
  | "Ghosting"
  | "Morphing"
  | "Object duplication"
  | "Texture instability"
  | "Geometry deformation"
  | "Unnatural movement"
  | "Lighting fluctuations"
  | "Background reconstruction"
  | "Camera instability"
  | "Water deformation";

export type ArchitectureVariationApproach =
  | "Creative Natural Composition"
  | "Cinematic Spatial Depth"
  | "Environmental Storytelling"
  | "Atmospheric Immersion"
  | "Experimental Creative Layout";

export interface ArchitectureVariation {
  id: string;
  index: number;
  approach: ArchitectureVariationApproach;
  title: string;
  summary: string;
  architecture: EnvironmentArchitecture;
}

export interface EnvironmentArchitecture {
  foreground: string;
  midground: string;
  background: string;
  depth: string;
  spatialRelationships: string;
  vegetationPlacement: string;
  terrainCharacteristics: string;
  waterBodies: string;
  atmosphericLayers: string;
  composition: string;
}

export interface NaturalMotionConfig {
  enabledElements: NaturalMotionElement[];
  intensity: MotionIntensity;
  customIntensityNote: string;
}

export interface CameraDirectionConfig {
  movement: CameraMovement;
  customMovement: string;
  speed: "Ultra Slow" | "Slow" | "Moderate" | "Measured";
  intensity: "Locked / Zero" | "Subtle" | "Moderate" | "Expressive";
  position: string;
  angle: "Eye-Level" | "Low Angle" | "High Angle" | "Wide Establishing" | "Elevated Bird's Eye";
  framing: string;
  lensPerspective: "24mm Wide" | "35mm Cinematic" | "50mm Natural" | "85mm Telephoto";
  stability: "Tripod Locked" | "Gimbal Stabilized" | "Fluid Head" | "Steadicam";
}

export interface VideoConfiguration {
  duration: DurationOption;
  customDuration: string;
  aspectRatio: AspectRatioOption;
  customAspectRatio: string;
  visualStyle: VisualStyleOption;
  customVisualStyle: string;
  resolution: ResolutionOption;
}

export interface LoopEngineerConfig {
  mode: LoopMode;
  customStrategy: string;
  prioritizeStaticCamera: boolean;
  crossfadeWindowSeconds: string;
  targetCycleType: "Continuous Stochastic (Rain/Water)" | "Periodic Sway (Foliage)" | "Orbital / Return Path" | "Post-Production Blend";
}

export interface VideoModelProfile {
  id: VideoModelId;
  name: string;
  provider: string;
  maxRecommendedDurationSeconds: number;
  supportedDurations: DurationOption[];
  supportedAspectRatios: AspectRatioOption[];
  supportsNegativePrompt: boolean;
  supportsResolutionParam: boolean;
  nativeSeamlessLoopReliability: "Low" | "Moderate" | "Uncertain / Post-Prod Recommended";
  promptLengthGuideline: string;
  instructionHierarchy: string;
  strengths: string[];
  limitations: string[];
}

export interface StudioConfiguration {
  sceneCategory: SceneCategory;
  customCategory: string;
  sceneDescription: string;
  videoPurpose: string;
  lighting: string;
  architecture: EnvironmentArchitecture;
  weather: WeatherOption;
  customWeather: string;
  motion: NaturalMotionConfig;
  camera: CameraDirectionConfig;
  video: VideoConfiguration;
  loop: LoopEngineerConfig;
  targetModel: VideoModelId;
  customModelName: string;
  artifactRisks: ArtifactRisk[];
}

export type OptimizationCheckCategory =
  | "Spatial Consistency"
  | "Environmental Motion"
  | "Physical Realism"
  | "Lighting Consistency"
  | "Temporal Consistency"
  | "Seamless Loop Validation";

export type OptimizationCheckStatus =
  | "VALID"
  | "CORRECTED"
  | "WARNING"
  | "NOT APPLICABLE";

export interface OptimizationCategoryCheck {
  category: OptimizationCheckCategory;
  status: OptimizationCheckStatus;
  conflictsFound: string[];
  correctedPart: string;
  correctionReason: string;
  revalidationResult: string;
}

export interface SceneOptimizationReport {
  engineMode: "ai" | "deterministic";
  overallStatus: OptimizationCheckStatus;
  analysisFailed: boolean;
  failureReason?: string;
  preservedOriginalConcept: boolean;
  checks: OptimizationCategoryCheck[];
  generatedAt: string;
}

export interface GeneratedPromptOutput {
  id: string;
  createdAt: string;
  engineMode: "ai" | "deterministic";
  modelUsedLabel: string;
  projectIdentity: {
    videoTitle: string;
    sceneConcept: string;
    visualObjective: string;
    videoPurpose: string;
  };
  environmentArchitecture: {
    foreground: string;
    midground: string;
    background: string;
  };
  environmentalMotion: {
    movingElements: string[];
    motionDirection: string;
    motionIntensity: string;
    physicalInteractions: string;
  };
  cameraDirection: {
    cameraPosition: string;
    cameraMovement: string;
    movementSpeed: string;
    framing: string;
  };
  temporalStructure: {
    duration: string;
    motionProgression: string;
    continuity: string;
    loopStrategy: string;
  };
  technicalSpecification: {
    aspectRatio: string;
    resolution: string;
    lighting: string;
    visualStyle: string;
    targetModel: string;
  };
  negativePrompt: string;
  finalGenerationPrompt: string;
  warnings: string[];
  optimizationReport?: SceneOptimizationReport;
}

export interface LoopEngineeringReport {
  engineMode: "ai" | "deterministic";
  loopMode: LoopMode;
  loopFeasibility: "High (Static Camera + Cyclic Motion)" | "Moderate (Requires Careful Continuity)" | "Low (Camera Conflict / Post-Prod Required)";
  firstFrameAnalysis: {
    cameraPosition: string;
    cameraOrientation: string;
    composition: string;
    majorObjectPositions: string;
    environmentalStructure: string;
    lighting: string;
    atmosphericConditions: string;
  };
  lastFrameAnalysis: {
    canConnectNaturally: boolean;
    assessment: string;
    residualRisk: string;
  };
  motionContinuity: {
    rainfallConsistency: string;
    waterFlowContinuity: string;
    leafAndVegetationCycles: string;
    cloudAndMistMovement: string;
    cameraMovementContinuity: string;
  };
  loopBoundaryEngineering: {
    boundaryInstructions: string[];
    preventedArtifacts: string[];
    honestRecommendation: string;
  };
  loopPromptAddendum: string;
}

export interface PromptOptimizationReport {
  engineMode: "ai" | "deterministic";
  originalPrompt: string;
  missingVisualInfo: string[];
  conflictingInstructions: string[];
  unrealisticMovement: string[];
  cameraConflicts: string[];
  environmentalConsistencyNotes: string[];
  potentialArtifacts: string[];
  temporalConsistencyImprovements: string[];
  loopImprovements: string[];
  optimizedNegativePrompt: string;
  optimizedPrompt: string;
}

export interface ReferenceImageAnalysis {
  engineMode: "ai" | "deterministic";
  imageName: string;
  mainEnvironment: string;
  foreground: string;
  midground: string;
  background: string;
  lighting: string;
  weather: string;
  vegetation: string;
  architecture: string;
  waterBodies: string;
  spatialRelationships: string;
  staticElements: string[];
  dynamicElements: string[];
  generatedPrompt: string;
  negativePrompt: string;
  preservationNotes: string;
}

export interface PromptLibraryItem {
  id: string;
  title: string;
  category: SceneCategory;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
  tags: string[];
  configuration: StudioConfiguration;
  output: GeneratedPromptOutput;
}

export type UILanguage = "id" | "en";

export interface ApplicationSettings {
  uiLanguage: UILanguage;
  promptOutputLanguage: "en";
  analyticTemperature: number;
  automaticModelSelection: boolean;
  uiDensity: "comfortable" | "compact";
  autoCheckModelConflicts: boolean;
  preferStaticCameraForShortLoops: boolean;
  aiSceneConsistencyOptimizer: boolean;
  automaticConflictDetection: boolean;
  automaticPromptCorrection: boolean;
  automaticRevalidation: boolean;
  showOptimizationReport: boolean;
  preserveOriginalConcept: true;
  defaultTargetModel: VideoModelId;
  defaultAspectRatio: AspectRatioOption;
  defaultDuration: DurationOption;
  defaultVisualStyle: VisualStyleOption;
  includeNegativePromptByDefault: boolean;
}

export type GeminiFeatureKey =
  | "analyzeScene"
  | "sceneGeneration"
  | "promptOptimization"
  | "loopEngineering"
  | "visionAnalysis"
  | "motionAnalysis"
  | "temporalAnalysis";

export type GeminiInputType = "text" | "image" | "audio" | "video";

export type GeminiModelCapability =
  | "generateContent"
  | "structuredJson"
  | "vision"
  | "reasoning"
  | "fast"
  | "costEfficient";

export type GeminiStatusBadge =
  | "CONNECTED"
  | "MODEL DETECTED"
  | "MODEL COMPATIBLE"
  | "MODEL UNAVAILABLE"
  | "FALLBACK ACTIVE"
  | "API ERROR";

export type GeminiErrorCategory =
  | "API Key Invalid"
  | "Authentication Error"
  | "Permission Error"
  | "Model Not Found"
  | "Unsupported Model Capability"
  | "Quota Exceeded"
  | "Rate Limit"
  | "Invalid Request"
  | "Network Error"
  | "Server Error";

export interface GeminiErrorDiagnostic {
  category: GeminiErrorCategory;
  message: string;
  modelId: string | null;
  recommendedAction: string;
  fallbackStatus?: string;
}

export type GeminiTierCategory =
  | "RECOMMENDED FREE TIER"
  | "FREE TIER AVAILABLE"
  | "PAID / BILLING REQUIRED";

export interface GeminiModelInfo {
  id: string;
  actualModelId: string;
  resourceName: string;
  displayName: string;
  provider: "Google Gemini";
  apiCompatibility: "v1beta";
  modelVersion: string;
  description: string;
  inputTokenLimit?: number;
  outputTokenLimit?: number;
  supportedGenerationMethods: string[];
  supportedInputTypes: GeminiInputType[];
  supportedCapabilities: GeminiModelCapability[];
  freeTierPreferred?: boolean;
  tierCategory?: GeminiTierCategory;
  availabilityStatus: "available" | "unavailable";
  selectionStatus: "auto-selected" | "manual-selected" | "available" | "unavailable";
}

export interface GeminiRecommendations {
  bestOverall: string | null;
  bestFast: string | null;
  bestCostEfficient: string | null;
  bestForImageAnalysis: string | null;
  bestForComplexReasoning: string | null;
}

export type GeminiFeatureRouting = Record<GeminiFeatureKey, string>;

export interface GeminiFallbackInfo {
  usedFallback: boolean;
  originalModel: string;
  fallbackModel: string;
  reason: string;
}

export type GeminiTestStatus =
  | "CONNECTED / VALID"
  | "INVALID API KEY"
  | "PERMISSION DENIED"
  | "NO AVAILABLE MODEL"
  | "QUOTA EXCEEDED"
  | "RATE LIMITED"
  | "CONNECTION ERROR"
  | "TEST FAILED";

export interface GeminiSingleModelTestResult {
  modelId: string;
  passed: boolean;
  status: GeminiTestStatus;
  latencyMs: number;
  message: string;
  testedAt: string;
}

export interface GeminiApiKeyTestReport {
  keySlot: "primary" | "backup";
  keyLabel: string;
  maskedKey: string;
  status: GeminiTestStatus;
  testedAt: string;
  detectedCount: number;
  availableModels: GeminiModelInfo[];
  compatibleModels: string[];
  recommendedModel: string | null;
  testedModels: Record<string, GeminiSingleModelTestResult>;
  errorMessage?: string;
}

export type AIEngineDiagnosticState =
  | "CONNECTED / VALID"
  | "MODEL DETECTED"
  | "AI ENGINE INITIALIZING"
  | "AI ENGINE CONNECTED / VALIDATED"
  | "CONNECTION ERROR"
  | "MODEL ACCESS ERROR"
  | "ENGINE INITIALIZATION ERROR"
  | "MANUAL / DETERMINISTIC MODE";

export interface AIStatusResponse {
  connected: boolean;
  validated: boolean;
  apiKeyValid?: boolean;
  engineInitialized?: boolean;
  engineState?: AIEngineDiagnosticState;
  lastValidatedAt?: string | null;
  engineError?: string | null;
  provider: "gemini" | "openai-compatible" | "none";
  model: string | null;
  message: string;
  maskedKey?: string | null;
  source?: "env" | "user-config" | "none";
  statusBadges?: GeminiStatusBadge[];
  availableModels?: GeminiModelInfo[];
  featureRouting?: GeminiFeatureRouting;
  recommendations?: GeminiRecommendations;
  lastError?: GeminiErrorDiagnostic | null;
}

export type ReferenceCameraMovement =
  | "Static Camera"
  | "Pan Left"
  | "Pan Right"
  | "Tilt Up"
  | "Tilt Down"
  | "Zoom In"
  | "Zoom Out"
  | "Dolly In"
  | "Dolly Out"
  | "Tracking Shot"
  | "Orbit Camera"
  | "Handheld Camera";

export type ReferenceCameraSpeed =
  | "Ultra Slow"
  | "Very Slow"
  | "Slow"
  | "Normal"
  | "Fast";

export type ReferenceCameraIntensity =
  | "Locked / Zero"
  | "Very Low"
  | "Low"
  | "Medium"
  | "High";

export interface ReferenceCameraControl {
  movement: ReferenceCameraMovement;
  speed: ReferenceCameraSpeed;
  intensity: ReferenceCameraIntensity;
}

export type ReferenceWeatherOption =
  | "Auto (Menyesuaikan Foto Unggahan)"
  | WeatherOption;

export interface ReferenceWeatherControl {
  weather: ReferenceWeatherOption;
  customWeather: string;
}
