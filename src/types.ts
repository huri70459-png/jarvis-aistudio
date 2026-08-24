export type SecurityTierLevel = 'TIER_1_SAFE' | 'TIER_2_VOICE_CONFIRM' | 'TIER_3_CRITICAL_ADMIN';

export type ExportFileFormat = 'MARKDOWN' | 'JSON' | 'PDF' | 'SHELL' | 'CSV';

export type DownloadFileCategory = 'BLUEPRINTS' | 'REPORTS' | 'LOGS' | 'TELEMETRY' | 'RUNBOOKS';

export interface DownloadHistoryItem {
  id: string;
  filename: string;
  format: ExportFileFormat;
  category?: DownloadFileCategory;
  title: string;
  cardId?: string;
  cardTitle: string;
  content: string;
  sizeBytes: number;
  timestamp: string;
  securityTier: SecurityTierLevel | string;
  integrityHash: string;
  authorModel: string;
}

export interface ExportProgressState {
  isExporting: boolean;
  progress: number;
  stepLabel: string;
  filename: string;
  status: 'IDLE' | 'PROGRESS' | 'COMPLETED' | 'ERROR';
}

export interface UserMacro {
  id: string;
  title: string;
  description: string;
  category: 'DIAGNOSTIC' | 'AUTOMATION' | 'SECURITY' | 'RESEARCH' | 'MAINTENANCE' | 'CUSTOM';
  primaryCommand: string;
  steps: string[];
  securityTier: SecurityTierLevel;
  icon: 'Zap' | 'Activity' | 'Shield' | 'Globe' | 'Trash' | 'Cpu' | 'Layers' | 'Sparkles' | 'Terminal';
  color: 'cyan' | 'purple' | 'emerald' | 'amber' | 'rose';
  isFavorite: boolean;
  isCustom?: boolean;
  lastExecutedAt?: string;
  executionCount?: number;
}

export interface CommandHistoryItem {
  id: string;
  command: string;
  timestamp: string;
  intent?: string;
  status: 'completed' | 'awaiting_confirmation' | 'authorized' | 'rejected' | 'failed' | 'in_progress';
  securityTier: SecurityTierLevel;
  outputSummary?: string;
  executionTimeMs?: number;
  isFavorite?: boolean;
  source?: 'VOICE' | 'TEXT' | 'TERMINAL' | 'SAMPLE_PRESET' | 'HISTORY_REPLAY';
  taskQueue?: ActionPlanStep[];
  reasoningChain?: string[];
  securityStatus?: any;
  guardianConsensus?: any;
}

export interface ActionPlanStep {
  id: string;
  stepNumber: number;
  actionType: 'OS_CONTROL' | 'BROWSER_CONTROL' | 'FILE_OPS' | 'SYSTEM_DIAGNOSTIC' | 'NOTIFICATION';
  targetApp: string;
  description: string;
  commandOrSelector: string;
  securityTier: SecurityTierLevel;
  status: 'pending' | 'in_progress' | 'awaiting_confirmation' | 'completed' | 'blocked' | 'failed';
  output?: string;
  highlightSelector?: string;
  verificationMethod?: 'AX_TREE_DIFF' | 'SSIM_FOVEATED_VISION';
  ssimScore?: number;
  rollbackReady?: boolean;
}

export interface GuardianVote {
  modelName: string;
  vote: 'APPROVE' | 'REJECT' | 'MODIFY' | 'ESCALATE';
  confidence: number;
  latencyMs: number;
  reasoning?: string;
}

export interface CognitiveState {
  sessionId: string;
  userPrompt: string;
  activeWindow: string;
  intent: string;
  confidence: number;
  perceivedContext: {
    audioTranscript: string;
    detectedSilenceMs: number;
    accessibilityTreeElements: string[];
    focusedElement?: string;
    hardwareAttestation?: string;
  };
  reasoningChain: string[];
  currentNode: 'PERCEPTION' | 'INTENT_ROUTER' | 'LANGGRAPH_PLANNER' | 'GUARDIAN_CONSENSUS' | 'SECURITY_MESH' | 'EXECUTION' | 'VERIFICATION_FEEDBACK';
  taskQueue: ActionPlanStep[];
  guardianConsensus: {
    verdict: 'APPROVE' | 'REJECT' | 'MODIFY' | 'ESCALATE';
    consensusScore: number; // e.g. 0.96 (4/5 or 5/5 agreement)
    votes: GuardianVote[];
    tcbMeasurementHash: string;
  };
  securityStatus: {
    requiresConfirmation: boolean;
    confirmationPrompt?: string;
    policyReason?: string;
    tier: SecurityTierLevel;
  };
  finalSpeechResponse: string;
  executionLogs: Array<{
    timestamp: string;
    source: 'PERCEPTION' | 'COGNITIVE' | 'GUARDIAN' | 'SECURITY' | 'EXECUTION' | 'SYSTEM';
    message: string;
    type: 'info' | 'success' | 'warn' | 'error';
  }>;
  genUi?: GenUiComponentSchema;
}

export interface SystemStats {
  cpuLoadPercent: number;
  memoryUsageMb: number;
  natsMessageRateSec: number;
  sttLatencyMs: number;
  routerLatencyMs: number;
  guardianLatencyMs: number;
  totalP50LatencyMs: number;
  totalP99LatencyMs: number;
  costPerMauUsd: number;
  hardwareTcbStatus: string;
  guardianConsensusScore: number;
  ssimVerificationAccuracy: number;
  activeSubagents: number;
  securityMeshEnforced: boolean;
  sandboxIsolated: boolean;
}

export interface AuditItem {
  id: string;
  category: string;
  v1MonolithicApproach: string;
  riskAndTechnicalDebt: string;
  v2MicrokernelSolution: string;
  architecturalBenefit: string;
}

export interface ArchitecturalTier {
  tierNumber: number;
  name: string;
  location: string;
  latency: string;
  keyComponents: Array<{
    title: string;
    tech: string;
    role: string;
  }>;
}

export interface TechStackCategory {
  layer: string;
  technology: string;
  rationale: string;
  costImpactMau: string;
  performanceBenefit: string;
}

export interface RoadmapPhase {
  phase: number;
  title: string;
  timeframe: string;
  milestones: string[];
  deliverables: string[];
  status: 'completed' | 'in_progress' | 'planned';
}

export interface IronLawItem {
  lawNumber: string;
  title: string;
  principle: string;
  implementation: string;
}

export interface DisasterRecoveryItem {
  failureMode: string;
  rto: string;
  rpo: string;
  detectionMechanism: string;
}

export type AIProvider = 'gemini' | 'openai' | 'anthropic' | 'ollama' | 'deepseek' | 'groq' | 'mistral';

export type ThemeMode = 'dark' | 'light' | 'amoled';

export type ColorPalette = 'cyan' | 'amber' | 'purple' | 'emerald' | 'crimson' | 'monochrome';

export interface HotkeyConfig {
  pushToTalk: string;
  emergencyHalt: string;
  toggleSettings: string;
  toggleLeftDrawer: string;
  toggleRightDrawer: string;
  focusCommandInput: string;
  clearConsole: string;
  toggleToolbox: string;
  toggleSnip: string;
  toggleNotes: string;
}

export interface VoiceSettings {
  voiceInputEnabled: boolean;
  sttEngine: 'deepgram' | 'whisper_local' | 'web_speech';
  wakeWordEnabled: boolean;
  wakeWordSensitivity: number; // 0.1 - 1.0
  ttsEnabled: boolean;
  speechVoice: string;
  speechRate: number; // 0.75 - 1.5
  speechPitch: number; // 0.8 - 1.3
  autoSpeakResponses: boolean;
  // MVP 1 Edge Voice & Full-Duplex Barge-In Engine Extensions
  vadEngine: 'silero_wasm' | 'energy_zcr' | 'continuous';
  vadSensitivity: number; // 0.1 - 0.95 (default 0.65)
  bargeInEnabled: boolean; // default true
  bargeInDuckingGain: number; // 0.0 - 0.3 (default 0.05)
  streamingSttLatencyMs: number; // default 14ms
  edgeSampleRate: number; // 16000 Hz
  showBargeInHud: boolean;
}

export interface StreamingTokenChunk {
  id: string;
  token: string;
  timestampMs: number;
  confidence: number;
  isPunctuation?: boolean;
}

// MVP 5: Persistent Local Memory Indexing Types (Episodic, Procedural, Working)
export type MemoryTier = 'WORKING' | 'EPISODIC' | 'PROCEDURAL';

export interface EpisodicMemoryRecord {
  id: string;
  sessionId: string;
  timestamp: string;
  userPrompt: string;
  intent: string;
  summary: string;
  entitiesExtracted: string[];
  actionPlanSummary: string[];
  success: boolean;
  satisfactionScore: number; // 1 to 5
  tags: string[];
  embeddingVector: number[]; // 16-dim normalized semantic vector
  importanceWeight: number; // 0.1 to 1.0
  lastRecalledAt?: string;
  recallCount: number;
}

export interface ProceduralMemoryRecord {
  id: string;
  skillName: string;
  description: string;
  triggerKeywords: string[];
  actionSequence: string[];
  requiredSecurityTier: SecurityTierLevel;
  executionStats: {
    count: number;
    avgLatencyMs: number;
    successRate: number;
  };
  isBuiltIn: boolean;
  parameters?: Record<string, string>;
}

export interface MemorySearchResult {
  record: EpisodicMemoryRecord | ProceduralMemoryRecord;
  tier: MemoryTier;
  similarityScore: number; // 0.00 to 1.00
  matchedTerms: string[];
}

export interface MemoryIndexStats {
  totalEpisodicMemories: number;
  totalProceduralSkills: number;
  workingMemoryKeys: number;
  averageCosineSimilarity: number;
  indexStorageSizeBytes: number;
  lastConsolidatedTimestamp: string;
}

// MVP 3: Dual-Loop LangGraph Cognitive Engine Types
export type LangGraphNodeId =
  | 'PERCEPTION'
  | 'INTENT_ROUTER'
  | 'MEMORY_RETRIEVAL'
  | 'LANGGRAPH_PLANNER'
  | 'GUARDIAN_CONSENSUS'
  | 'SECURITY_MESH'
  | 'EXECUTION'
  | 'VERIFICATION_FEEDBACK'
  | 'REPLAN_RECOVERY';

export interface DualLoopCognitiveTelemetry {
  loopType: 'FAST_REACTIVE' | 'DELIBERATIVE_LANGGRAPH';
  currentNode: LangGraphNodeId;
  fastLoopLatencyMs: number;
  deliberativeLoopLatencyMs: number;
  replanCount: number;
  isReplanning: boolean;
  retrievedMemories: Array<{
    memoryId: string;
    tier: MemoryTier;
    similarityScore: number;
    snippet: string;
  }>;
  vectorSearchLatencyMs: number;
  memoryConsolidationStatus: 'IDLE' | 'CONSOLIDATING' | 'COMMITTED';
  cycleHistory: Array<{
    node: LangGraphNodeId;
    durationMs: number;
    timestamp: string;
    status: 'ok' | 'replan' | 'blocked' | 'escalated';
  }>;
}

// MVP 2: Foveated Vision & Accessibility (AX) Tree Fusion Actuator Types
export interface AxNode {
  id: string;
  role: 'button' | 'input' | 'window' | 'menu' | 'pane' | 'tab' | 'dialog' | 'text' | 'checkbox' | 'treeitem' | 'link';
  label: string;
  value?: string;
  bounds: { x: number; y: number; width: number; height: number };
  confidence: number; // 0.0 to 1.0
  isInteractable: boolean;
  isFoveatedTarget?: boolean;
  xpath?: string;
  cssSelector?: string;
  parentWindow?: string;
  highDpiScale: number; // 1.0, 1.25, 1.5, 2.0
}

export interface FoveatedCropRegion {
  cropId: string;
  targetElementId: string;
  label: string;
  cropBounds: { x: number; y: number; width: number; height: number };
  fullResolution: { width: number; height: number }; // e.g. 3840x2160 (4K)
  foveatedResolution: { width: number; height: number }; // e.g. 320x180 (Sub-region)
  tokensUsedFull: number; // ~1600 tokens
  tokensUsedFoveated: number; // ~120 tokens
  tokenSavingsPercent: number; // 92.5%
  inferenceLatencyMs: number; // 18ms
  timestamp: string;
}

export interface SsimVerificationResult {
  stepId: string;
  actionType: string;
  preActionHash: string;
  postActionHash: string;
  ssimScore: number; // 0.0 to 1.0 (e.g. 0.984)
  stateStatus: 'TRANSITION_CONFIRMED' | 'STALLED_NO_CHANGE' | 'UNEXPECTED_RENDER' | 'ROLLBACK_TRIGGERED' | 'SELF_HEALED';
  deltaChangePercent: number; // e.g. 4.2%
  verificationTimeMs: number; // e.g. 9.4ms
  isSuccess: boolean;
  rollbackMacroReady: boolean;
  rollbackExecuted?: boolean;
  healingPatchApplied?: string;
}

export interface FoveatedAxEngineTelemetry {
  fusionMode: 'HYBRID_AX_VISION' | 'PURE_AX_TREE' | 'PURE_VISION_OCR';
  activeTarget: AxNode | null;
  discoveredAxNodes: AxNode[];
  foveatedCrops: FoveatedCropRegion[];
  lastSsimVerification: SsimVerificationResult | null;
  totalTokensSaved: number;
  averageExecutionLatencyMs: number;
  dpiScale: number;
  isLiveInspecting: boolean;
  inspectionFps: number;
  totalClicksVerified: number;
  rollbacksExecuted: number;
  selfHealingSuccessCount: number;
  lastRollbackActionSnippet?: string;
}

export interface EdgeVoiceTelemetry {
  isMicActive: boolean;
  vadProbability: number; // 0.00 to 1.00
  isSpeechDetected: boolean;
  audioDbLevel: number; // -90 to 0 dB
  snrRatioDb: number; // Signal to Noise Ratio
  bargeInTriggerCount: number;
  lastBargeInLatencyMs: number;
  duckingGainLevel: number; // 0.0 to 1.0
  sttState: 'IDLE' | 'LISTENING' | 'STREAMING_TOKENS' | 'TURN_COMPLETED' | 'BARGE_IN_TRIGGERED' | 'JARVIS_SPEAKING';
  partialTranscript: string;
  streamingTokens: StreamingTokenChunk[];
  vadEngineActive: string;
  sampleRateHz: number;
  frameBufferMs: number;
  streamingMode?: 'WEBSOCKET_PCM_FALLBACK' | 'WEBRTC_FULL_DUPLEX' | 'WEB_SPEECH_API';
  fallbackReason?: string;
  isWebSpeechAvailable?: boolean;
  pcmWaveform: number[];
}

export interface AISettings {
  provider: AIProvider;
  model: string;
  temperature: number; // 0.0 - 1.0
  maxTokens: number; // 1024, 2048, 4096, 8192
  reasoningEffort: 'low' | 'medium' | 'high' | 'off';
  localEndpointUrl?: string;
  systemPromptPreset: 'jarvis_standard' | 'jarvis_concise' | 'stark_playful' | 'enterprise_strict';
}

export interface ThemeSettings {
  mode: ThemeMode;
  palette: ColorPalette;
  glowIntensity: 'high' | 'balanced' | 'low';
  backgroundGrid: 'animated' | 'static' | 'none';
  arcReactorPulsing: boolean;
  highContrast: boolean;
}

export interface StartupSettings {
  autoLaunchOnBoot: boolean;
  defaultView: 'HUD' | 'BLUEPRINT';
  autoRunDiagnosticsOnBoot: boolean;
  playBootGreeting: boolean;
  restoreLastSession: boolean;
  soundEffectsEnabled: boolean;
}

export interface ToolboxSettings {
  theme: 'monokai' | 'github' | 'dracula';
  fontSize: number;
  wordWrap: boolean;
  lineNumbers: boolean;
  autoFormat: boolean;
  minimap: boolean;
  lintingEnabled: boolean;
  autoSaveIntervalMs: number;
  snipHotkey: string;
  notesHotkey: string;
  ocrModel: string;
}

export interface JarvisSettings {
  version: string;
  updatedAt: string;
  ai: AISettings;
  theme: ThemeSettings;
  voice: VoiceSettings;
  hotkeys: HotkeyConfig;
  startup: StartupSettings;
  toolbox: ToolboxSettings;
}


// MVP 4: 3-of-5 Guardian Consensus & Cryptographic Audit
export interface CryptographicAuditLog {
  id: string;
  timestamp: string;
  sessionId: string;
  actionIntent: string;
  targetApp: string;
  targetElement: string;
  requiredTier: SecurityTierLevel;
  guardianConsensus: {
    verdict: 'APPROVE' | 'REJECT' | 'ESCALATE';
    consensusScore: number;
    votes: GuardianVote[];
  };
  tcbAttestationHash: string;
  cryptographicSignature: string; // Fake SHA-256
  isTamperEvident: boolean;
}

export interface GuardianConsensusTelemetry {
  activeGuardians: string[];
  totalEvaluations: number;
  approvalRate: number;
  averageLatencyMs: number;
  tpmPcr0State: 'VERIFIED' | 'COMPROMISED' | 'UNKNOWN';
  recentAuditLogs: CryptographicAuditLog[];
  isVoting: boolean;
}

// MVP 6: Full-Duplex WebRTC Streaming Audio Types
export type WebRtcAudioState = 'CONNECTED' | 'CONNECTING' | 'DISCONNECTED' | 'STREAMING' | 'BARGE_IN_ACTIVE' | 'WEBSOCKET_FALLBACK_ACTIVE';

export interface WebRtcTelemetry {
  connectionState: WebRtcAudioState;
  roundTripLatencyMs: number; // e.g. 42ms
  packetLossPercent: number; // e.g. 0.02%
  jitterMs: number; // e.g. 2.4ms
  bitrateKbps: number; // e.g. 128 kbps OPUS
  codec: string; // "opus/16000/1"
  activePeerId: string;
  isBargeInActive: boolean;
  streamingMode?: 'WEBRTC_FULL_DUPLEX' | 'WEBSOCKET_PCM_FALLBACK' | 'WEB_SPEECH_API';
  fallbackReason?: string;
  isWebSpeechAvailable?: boolean;
}

// MVP 7: Dynamic Artifact Rendering Canvas Types
export type ArtifactType = 'CODE' | 'D3_CHART' | 'MARKDOWN' | 'HTML_PREVIEW' | 'JSON_DATA';

export interface ArtifactVersionHistory {
  version: number;
  content: string;
  timestamp: string;
  authorModel?: string;
  commitMessage?: string;
}

export interface WorkspaceFileDiff {
  id: string;
  filePath: string;
  status: 'MODIFIED' | 'CREATED' | 'DELETED';
  additions: number;
  deletions: number;
  oldContent: string;
  newContent: string;
  isStaged: boolean;
  language?: string;
}

export interface ArtifactItem {
  id: string;
  title: string;
  type: ArtifactType;
  content: string;
  language?: string;
  createdAt: string;
  version: number;
  isSandboxed: boolean;
  authorModel: string;
  history?: ArtifactVersionHistory[];
  workspaceDiffs?: WorkspaceFileDiff[];
}

// MVP 8: EQ-Adaptive Acoustic Modulator Types
export type AcousticMood = 'CALM_ANALYTICAL' | 'URGENT_DIRECT' | 'EMPATHETIC_SUPPORTIVE' | 'PLAYFUL_STARK';

export interface EqAcousticTelemetry {
  snrRatioDb: number; // e.g. 28.5 dB
  detectedVoiceStress: number; // 0.0 to 1.0
  cadenceWpm: number; // words per minute e.g. 142
  activeAcousticMood: AcousticMood;
  ttsModulation: {
    pitchMultiplier: number; // 0.8 to 1.3
    rateMultiplier: number; // 0.85 to 1.4
    emphasisGain: number; // dB boost
  };
}

// MVP 9: WebGPU Local SLM Engine Types
export type SlmModelType = 'Phi-3-Mini-4K-Instruct' | 'Llama-3-8B-Instruct-Q4' | 'Qwen-1.5-0.5B-Chat';

export interface WebGpuSlmTelemetry {
  isLoaded: boolean;
  activeModel: SlmModelType;
  vramUsageMb: number;
  tokensPerSecond: number;
  totalTokensGenerated: number;
  contextWindowUsed: number;
  averageLatencyMs: number;
  hardwareAcceleration: 'WebGPU' | 'WASM-SIMD' | 'CPU';
  isWebGpuSupported?: boolean;
  initializationGuardState?: 'CHECKING' | 'PASSED_WEBGPU' | 'FALLBACK_WASM_SIMD' | 'FALLBACK_CPU' | 'BLOCKED_THREAD_GUARD';
  adapterName?: string;
  guardReason?: string;
}

// MVP 10: Predictive Intent Pre-Computation & Speculative Pipeline Types
export type PredictiveTier = 'TIER_1_SPECULATIVE_PRE_EXEC' | 'TIER_2_CONTEXT_WARMUP' | 'TIER_3_GUARDED_PREP';
export type PredictionStatus = 'STAGED' | 'COMMITTED' | 'EVICTED_EPOCH_MISMATCH' | 'EVICTED_LRU_MEM_CAP' | 'EXECUTING';

export interface PlaybookPayload {
  playbookId: 'PRED-001' | 'PRED-002' | 'PRED-003' | 'PRED-004';
  title: string;
  triggerCondition: string;
  confidenceScore: number;
  safetyTier: 'TIER_1_SAFE' | 'TIER_2_VOICE_CONFIRM' | 'TIER_3_GUARDIAN_CONSENSUS';
  precomputedArtifacts: {
    shadowDomNode?: string;
    opaRegoPolicyResult?: { passed: boolean; evaluatedRules: number; violationCount: number };
    swarmWorkerSchema?: { activeWorkers: number; scaledWorkers: number; allocationWeights: Record<string, number> };
    guardianConsensusBallot?: { nonce: string; requiredVotes: number; totalGuardians: number; biometricKeyStaged: boolean; ballotHash: string };
    syntheticHealthPing?: { latencyMs: number; status: 'HEALTHY' | 'DEGRADED'; socketPoolReady: boolean };
  };
  executionTimestamp: number;
}

export interface PredictiveIntent {
  id: string;
  playbookId?: 'PRED-001' | 'PRED-002' | 'PRED-003' | 'PRED-004' | string;
  intent: string;
  confidenceScore: number;
  tier: PredictiveTier;
  targetBufferId?: string;
  targetEpoch: number;
  status: PredictionStatus;
  preFetchedDataKeys: string[];
  suggestedUI: string;
  warmupLatencyMs: number;
  kvCacheSizeMb: number;
  ephemeralMemoryMb: number;
  shadowDomCompiled: boolean;
  opaPolicyPreEvaluated: boolean;
  enclaveAttested: boolean;
  lastAccessedAt: number;
  evictionReason?: string;
  payload?: PlaybookPayload;
}

export interface VadCommitSignal {
  isActive: boolean;
  voiceDetected: boolean;
  voiceEndMarkerDetected: boolean;
  commitTriggered: boolean;
  lastCommitLatencyMs: number;
  activeCommittedIntentId?: string;
}

export interface EnclavePcrMeasurement {
  pcrIndex: number;
  registerName: string;
  sha256Digest: string;
  verified: boolean;
  measurementTarget: string;
}

export interface HardwareEnclaveAttestation {
  enclaveType: 'INTEL_TDX' | 'AMD_SEV_SNP' | 'TPM_2_0';
  attestationStatus: 'SEALED_VERIFIED' | 'CHALLENGE_PENDING' | 'ATTESTATION_FAILED';
  pcrBank: EnclavePcrMeasurement[];
  nonceChallenge: string;
  rootOfTrustCertificate: string;
  ephemeralKeyHandle: string;
  sealedPayloadCount: number;
  zeroTrustBiometricRequired: boolean;
  biometricStatus: 'AWAITING_CHALLENGE' | 'FIDO2_TOUCH_VERIFIED' | 'VOICE_PRINT_CONFIRMED' | 'BYPASSED_TIER1';
  lastAttestationTimestamp: number;
}

export interface CowShadowDomSwapEvent {
  shadowNodeId: string;
  fragmentHtml: string;
  swapLatencyMs: number;
  frameIndex: number;
  renderedAt: number;
  isMountedInViewport: boolean;
}

export interface PredictiveIntentTelemetry {
  isPrecomputing: boolean;
  activePredictions: PredictiveIntent[];
  evictedPredictions?: PredictiveIntent[];
  cacheHitRatio: number; // 0.0 to 1.0
  totalPrecomputedActions: number;
  lastPredictionLatencyMs: number;
  activeEpochs: Record<string, number>;
  epochInvalidationsCount: number;
  lastEvictionLatencyMs: number;
  speculativeMemoryUsedMb: number;
  speculativeMemoryCapMb: number;
  speculativeVramUsedMb: number;
  speculativeVramCapMb: number;
  memoryCapPercentage: number;
  totalLruEvictions: number;
  vadSignal: VadCommitSignal;
  activeTopBranch: 'TIER_1_SPECULATIVE_PRE_EXEC' | 'TIER_2_CONTEXT_WARMUP' | 'IDLE';
  natsQueueRate: number;
  activeGitBranch: string;
  enclaveAttestation: HardwareEnclaveAttestation;
  activeCowShadowSwaps: CowShadowDomSwapEvent[];
}

// MVP 11: Hierarchical Agent Swarm Topology Types
export type SubAgentRole = 'MANAGER' | 'DATA_RETRIEVER' | 'CODE_WRITER' | 'REFLECTIVE_CRITIC' | 'SECURITY_REVIEWER' | 'UX_RESEARCHER';

export interface AgentNode {
  id: string;
  role: SubAgentRole;
  model: string;
  status: 'IDLE' | 'THINKING' | 'EXECUTING' | 'COMPLETED' | 'ERROR';
  currentTask?: string;
  outputSnippet?: string;
  executionTimeMs?: number;
}

export interface AgentSwarmTelemetry {
  swarmId: string;
  status: 'IDLE' | 'ORCHESTRATING' | 'CONSOLIDATING' | 'COMPLETED';
  activeAgents: AgentNode[];
  managerPrompt: string;
  totalTokensConsumed: number;
  swarmLatencyMs: number;
}

// MVP 12: Native OS Actuator Bridge Types
export interface DesktopWindowInfo {
  id: string;
  title: string;
  appName: string;
  isActive: boolean;
  bounds?: { x: number; y: number; width: number; height: number };
}

export interface DesktopHotkeyInfo {
  hotkey: string;
  actionName: string;
  isEnabled: boolean;
}

export interface OsActuatorTelemetry {
  daemonStatus: 'DISCONNECTED' | 'CONNECTING' | 'ACTIVE' | 'ERROR';
  pid: number | null;
  activeHooks: string[];
  kernelBridgeLatencyMs: number;
  lastExecutedCommand?: string;
  totalSyscalls: number;
  isIpcEncrypted?: boolean;
  policyEnforced?: boolean;
  tauriBridgeActive?: boolean;
  daemonType?: 'PYTHON_DAEMON' | 'TAURI_IPC_BRIDGE' | 'NODE_DAEMON' | 'CONTAINER_MICROKERNEL';
  activeWindows?: DesktopWindowInfo[];
  registeredHotkeys?: DesktopHotkeyInfo[];
  lastDesktopAction?: string;
}

// MVP 13: Enterprise Graph Orchestration Types
export interface GraphEvent {
  id: string;
  title: string;
  provider: 'MICROSOFT_GRAPH' | 'GOOGLE_WORKSPACE';
  timestamp: string;
  relevanceScore: number;
}

export interface EnterpriseGraphTelemetry {
  connectionState: 'UNAUTHORIZED' | 'SYNCING' | 'CONNECTED';
  oauthTokensValid: boolean;
  activeProvider: 'MICROSOFT_GRAPH' | 'GOOGLE_WORKSPACE' | 'DUAL_SYNC';
  syncedItemsCount: number;
  lastSyncTime?: string;
  recentContextualEvents: GraphEvent[];
}

// MVP 14: Asynchronous CRON & Background Broker Types
export type CronTaskStatus = 'SCHEDULED' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'ANOMALY_DETECTED';

export interface CronTask {
  id: string;
  description: string;
  cronExpression: string;
  nextTick: string;
  status: CronTaskStatus;
  lastResult?: string;
}

export interface CronBrokerTelemetry {
  brokerStatus: 'IDLE' | 'POLLING' | 'ALERT';
  activeTasks: CronTask[];
  totalExecutions: number;
  anomaliesDetected: number;
}

// MVP 15: Zero-Trust Identity & RBAC Mesh Types
export type RbacRole = 'GUEST' | 'USER' | 'ADMIN' | 'SYSTEM_OWNER';

export interface ContextualRiskProfile {
  score: number; // 0 to 100
  level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  ipAddress: string;
  location: string;
  anomalyDetected: boolean;
  anomalyReason?: string;
}

export interface ZeroTrustTelemetry {
  activeRole: RbacRole;
  hardwareKeyStatus: 'DISCONNECTED' | 'AWAITING_TOUCH' | 'VERIFIED' | 'REJECTED';
  riskProfile: ContextualRiskProfile;
  lastVerifiedTimestamp?: string;
  failedAttempts: number;
  activeSessionId: string;
}

// MVP 1: Generative UI Assembly Engine Types
export interface GenUiComponentSchema {
  type: 'form' | 'table' | 'chart' | 'card_grid';
  title: string;
  fields?: {
    name: string;
    label: string;
    type: 'text' | 'number' | 'boolean' | 'select';
    placeholder?: string;
    options?: string[];
    defaultValue?: any;
  }[];
  columns?: {
    key: string;
    header: string;
  }[];
  data?: any[];
  chartType?: 'bar' | 'line' | 'pie';
  cards?: {
    title: string;
    description: string;
    badge?: string;
    value?: string;
  }[];
}

export interface OpaPolicyRule {
  id: string;
  name: string;
  targetActionPattern: string;
  regoPolicySnippet: string;
  tierRequired: 'TIER_1_SAFE' | 'TIER_2_VOICE_CONFIRM' | 'TIER_3_CRITICAL_ADMIN';
  status: 'ACTIVE' | 'AUDIT_ONLY' | 'DISABLED';
  evaluationsCount: number;
}

export interface Tier3ApprovalToken {
  tokenId: string;
  actionName: string;
  targetResource: string;
  requiredQuorum: number; // e.g. 2 of 3
  currentSignatures: {
    signerId: string;
    signerType: 'BIOMETRIC_TOUCH' | 'ADMIN_PIN' | 'GUARDIAN_CONSENSUS' | 'OPA_ENGINE';
    signedAt: string;
    tpmAttested: boolean;
  }[];
  tpmAttestationDigest: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'EXPIRED';
  expiresAt: string;
}

export interface OpaGovernanceTelemetry {
  policyEngineStatus: 'ENFORCING' | 'DRY_RUN' | 'DISABLED';
  activePolicies: OpaPolicyRule[];
  pendingMultiSigTokens: Tier3ApprovalToken[];
  totalEvaluations: number;
  blockedViolationsCount: number;
  hardwareTpmStatus: 'HARDWARE_TPM_20_ACTIVE' | 'SOFTWARE_EMULATED';
}


export interface McpServer {
  id: string;
  name: string;
  transport: 'SSE' | 'STDIO' | 'WEBSOCKET';
  endpoint: string;
  status: 'CONNECTED' | 'DISCONNECTED' | 'DISCOVERING' | 'ERROR';
  latencyMs: number;
  toolCount: number;
}

export interface McpTool {
  id: string;
  serverId: string;
  serverName: string;
  name: string;
  description: string;
  parametersSchema: Record<string, { type: string; description: string; required?: boolean }>;
  category: 'FILESYSTEM' | 'GITHUB' | 'DATABASE' | 'WEB_SEARCH' | 'SYSTEM' | 'CUSTOM';
}

export interface McpInvocationLog {
  id: string;
  toolName: string;
  serverId: string;
  arguments: Record<string, any>;
  resultSnippet: string;
  status: 'SUCCESS' | 'FAILED' | 'PENDING';
  durationMs: number;
  timestamp: string;
}

export interface McpClientBridgeTelemetry {
  bridgeStatus: 'READY' | 'DISCOVERING' | 'ERROR';
  activeServers: McpServer[];
  availableTools: McpTool[];
  recentLogs: McpInvocationLog[];
  totalInvocations: number;
  avgLatencyMs: number;
}

export interface AgentTaskRecord {
  id: string;
  title: string;
  status: 'COMPLETED' | 'RUNNING' | 'FAILED' | 'PENDING';
  progress: number;
  agentId: string;
  startTime: string;
}


