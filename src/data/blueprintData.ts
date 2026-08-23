import { AuditItem, ArchitecturalTier, TechStackCategory, RoadmapPhase, IronLawItem, DisasterRecoveryItem } from '../types';

export const BLUEPRINT_META = {
  title: 'Project J.A.R.V.I.S. — Technical Specification v4.0',
  subtitle: 'Enterprise Architecture Review & Reconstruction',
  classification: 'EYES ONLY // Principal Engineering Authority',
  status: 'AUTHORIZED FOR PRODUCTION DEPLOYMENT',
  reviewCycle: 'Continuous Integration with Quarterly Board Review',
  targetCostPerMau: '$0.43 / MAU',
  targetP50Latency: '< 50ms',
  targetP99Latency: '< 200ms',
};

export const AUDIT_ITEMS: AuditItem[] = [
  {
    id: 'audit-1',
    category: 'Finding #1: Latency Budget Is Structurally Impossible (Additive Micro-Benchmarking)',
    v1MonolithicApproach: 'Summed best-case inference times (3ms Router + 20ms Planner) and declared a 50ms total cognitive budget without modeling tail latency.',
    riskAndTechnicalDebt: 'Cold-start KV cache penalties (47-120ms on idle), macOS thread jitter (5-15ms), Python GC stop-the-world pauses (30-150ms), and network tail latency push P99 to 240ms.',
    v2MicrokernelSolution: 'Adopt Law I: Latency as a statistical distribution (P50 < 50ms, P99 < 200ms). Decouple local Rust edge STT/wake-word from cloud inference, with ONNX 7B Router pre-warmed on ONNX Runtime.',
    architecturalBenefit: 'Sub-50ms P50 latency for speech perception and intent routing, with deterministic tail bounds under load.'
  },
  {
    id: 'audit-2',
    category: 'Finding #2: "No Bypass" Security Model Was A Fiction',
    v1MonolithicApproach: 'Claimed orthogonal security while permitting unverified HuggingFace model weight loading, unsanitized AppleScript strings, and un-attested memory environments.',
    riskAndTechnicalDebt: 'Prompt injection could generate raw AppleScript commands (`tell app "Finder" to delete POSIX file "/"`). Unmeasured host memory allowed root-level audit log tampering.',
    v2MicrokernelSolution: 'Tier -1 Hardware Root of Trust (TPM 2.0 / Intel TDX / AMD SEV-SNP / Apple Secure Enclave) + OPA Policy Engine + 3-of-5 Multi-Model Consensus Guardian + WORM NVMe/S3 Audit Ledger.',
    architecturalBenefit: 'Formally verified Trusted Computing Base (TCB < 5,000 LOC) with measured boot and cryptographic model weight provenance.'
  },
  {
    id: 'audit-3',
    category: 'Finding #3: Memory Hierarchy Lacks Coherence Protocol',
    v1MonolithicApproach: 'L1-L4 caches operated without invalidation strategies. When Neo4j procedural memory updated, Router L1 active context remained stale for 24h session TTL.',
    riskAndTechnicalDebt: 'Cumulative error amplification across multi-turn interactions causing progressive system degradation.',
    v2MicrokernelSolution: 'Consensus-based active memory sync with Redis Enterprise Active-Active CRDTs, Qdrant episodic vector cache invalidation pub/sub, and Neo4j causal read replicas.',
    architecturalBenefit: 'Sub-5ms active working memory with real-time cross-device state synchronization and zero stale intent routing.'
  },
  {
    id: 'audit-4',
    category: 'Finding #4: Cost Model Was Financially Non-Viable ($8.7M/yr Run Rate)',
    v1MonolithicApproach: 'Unfiltered Deepgram streaming + 11Labs TTS + Pinecone non-cached vector calls + unthrottled 32B MoE LLM calls for every query ($0.72/user/day).',
    riskAndTechnicalDebt: '$8.7M annual run rate for 10,000 DAU consumer product with no cost-of-intelligence optimization or tiered service limits.',
    v2MicrokernelSolution: 'Cost-aware Inference Router + Local ONNX 7B QLoRA for 80% simple queries + Qwen2.5-32B AWQ speculative decoding + FlagD budget enforcement caps.',
    architecturalBenefit: 'Reduced base cost to $0.43/MAU ($0.00042/intent), ensuring enterprise consumer viability with hard financial guardrails.'
  }
];

export const ARCHITECTURAL_TIERS: ArchitecturalTier[] = [
  {
    tierNumber: -1,
    name: 'Tier -1: Hardware Root of Trust',
    location: 'Silicon Security Enclave',
    latency: '< 1ms Hardware Bound',
    keyComponents: [
      { title: 'TPM 2.0 & Intel TDX', tech: 'Nuvoton TPM / Intel TDX FLC Policy', role: 'Measured boot PCR0-7, static attestation, hardware-enforced memory encryption.' },
      { title: 'Apple Secure Enclave / AMD SEV', tech: 'ARM SEP / AMD SEV-SNP', role: 'Cryptographic key derivation, biometric validation, signed model weight attestation.' }
    ]
  },
  {
    tierNumber: 0,
    name: 'Tier 0: Hypervisor & Kernel Isolation',
    location: 'Hardware MicroVM',
    latency: '1ms - 3ms',
    keyComponents: [
      { title: 'gVisor & Firecracker Sandbox', tech: 'Rust MicroVM / gVisor Userland', role: 'Isolated process containment with zero sysadmin SSH access and hardware resource caps.' },
      { title: 'Capability-Based Syscall Filter', tech: 'Seccomp-BPF / eBPF', role: 'Strict I/O filtering and syscall whitelisting for all execution runtimes.' }
    ]
  },
  {
    tierNumber: 1,
    name: 'Tier 1: Edge Runtime (Rust + WASM)',
    location: 'Local Edge Device',
    latency: '< 8ms (P99)',
    keyComponents: [
      { title: 'Audio DSP & Wake Word', tech: 'RNNoise (Fixed-C) + Picovoice (QNN WASM)', role: 'Continuous local wake word detection ("Jarvis") and audio noise suppression with zero network egress.' },
      { title: 'Edge Context & Cache', tech: 'RocksDB / Local Memory', role: 'Sub-millisecond local key-value state and AX Accessibility DOM tree extraction.' }
    ]
  },
  {
    tierNumber: 2,
    name: 'Tier 2: Cognitive Services (Enclave Mesh)',
    location: 'Cloud VPC / gRPC Enclave',
    latency: '40ms - 80ms (P99)',
    keyComponents: [
      { title: 'ONNX 7B Router & Planner', tech: 'ONNX Runtime + Qwen2.5-32B AWQ', role: 'Cost-latency Pareto-optimal model selection with <8ms intent classification.' },
      { title: '3-of-5 Consensus Guardian', tech: 'Multi-Model Voting Mesh (gRPC)', role: '5 independent critic models vote on execution proposals to prevent jailbreaks.' },
      { title: 'Temporal.io Orchestrator', tech: 'Temporal Sagas + NATS JetStream', role: 'Durable workflow execution with replay debugging and exactly-once event delivery.' }
    ]
  },
  {
    tierNumber: 3,
    name: 'Tier 3: Sandboxed Execution Runtime',
    location: 'Isolated Container',
    latency: '25ms (Deterministic)',
    keyComponents: [
      { title: 'Playwright Headful Actuator', tech: 'AX API / Playwright Engine', role: 'UI automation with visual target selector red-bounding box highlights and AX tree diffing.' },
      { title: 'WASM Capability Sandbox', tech: 'Wasmtime Capability Engine', role: 'Restricted execution environment for custom scripts and document processing.' }
    ]
  },
  {
    tierNumber: 4,
    name: 'Tier 4: Observability & Cost Telemetry',
    location: 'Sidecar Control Plane',
    latency: 'Real-time (< 5ms)',
    keyComponents: [
      { title: 'OTel & Prometheus Metrics', tech: 'OpenTelemetry + Jaeger + Loki', role: 'P50/P99/P99.9 latency tracking per user with cost-per-intent attribution.' },
      { title: 'Infracost & FlagD Guardrails', tech: 'FlagD Feature Flags + Infracost', role: 'Real-time cost guardrails with automated model downgrades when budget caps are reached.' }
    ]
  }
];

export const IRON_LAWS: IronLawItem[] = [
  {
    lawNumber: 'LAW I',
    title: 'Latency Is A Statistical Distribution, Not A Target',
    principle: 'P50 < 50ms, P99 < 200ms, P99.9 < 500ms. We design for tail-tolerance, not mean-optimism.',
    implementation: 'Decoupled edge wake-word processing, ONNX model pre-warming, and speculative decoding.'
  },
  {
    lawNumber: 'LAW II',
    title: 'Security Is A Proven TCB, Not A Code Comment',
    principle: 'Every component executes in a measured boot chain. Trusted Computing Base (TCB) is < 5,000 LOC, formally verified.',
    implementation: 'Hardware TPM 2.0 PCR attestation, 3-of-5 Consensus Guardian voting, and sandboxed WASM execution.'
  },
  {
    lawNumber: 'LAW III',
    title: 'Intelligence Is A Federated Service Mesh, Not A Monolith',
    principle: 'Each cognitive module is a separate microservice with independent scaling, versioning, and failure domains.',
    implementation: 'NATS JetStream event bus, Temporal sagas, and gRPC microservice interfaces.'
  },
  {
    lawNumber: 'LAW IV',
    title: 'Cost Is A First-Class Constraint',
    principle: 'Every decision includes a $/MAU impact analysis. If it exceeds $0.15/MAU per feature, it requires CFO signoff.',
    implementation: 'Pareto-optimal model routing, ONNX local edge classification, and FlagD automated spending limits.'
  }
];

export const TECH_STACK: TechStackCategory[] = [
  { layer: 'Edge Runtime', technology: 'Rust + Tokio + WASM', rationale: 'Memory safety, deterministic performance, capability sandboxing, zero GC pauses.', costImpactMau: '$0.02', performanceBenefit: '< 1ms local overhead' },
  { layer: 'Orchestration', technology: 'Temporal.io + NATS JetStream', rationale: 'Durable saga execution, replay debugging, true exactly-once event delivery across 3x AZ.', costImpactMau: '$0.05', performanceBenefit: 'Sub-10ms event transport' },
  { layer: 'Speech STT', technology: 'Deepgram Nova-2 + Whisper.cpp', rationale: 'Streaming <100ms P99, on-device local C++ fallback for offline privacy mode.', costImpactMau: '$0.07', performanceBenefit: '12ms local endpointing' },
  { layer: 'Voice TTS', technology: '11Labs Turbo v2.5 + Bark (Local)', rationale: 'Voice cloning with <120ms TTFB, local Bark fallback for sensitive administrative actions.', costImpactMau: '$0.05', performanceBenefit: '< 120ms audio response' },
  { layer: 'Semantic Router', technology: 'Custom 7B QLoRA + ONNX Runtime', rationale: '<8ms P99 inference, deterministic JSON output schema, no Python GIL blocking.', costImpactMau: '$0.01', performanceBenefit: '7.8ms intent routing' },
  { layer: 'Task Planner', technology: 'Qwen2.5-32B-AWQ + vLLM', rationale: 'Tool-use fine-tuned model with 40ms P99 speculative decoding.', costImpactMau: '$0.12', performanceBenefit: '40ms multi-step planning' },
  { layer: 'Critic / Guardian', technology: 'Llama Guard 3 + 5-Model Mesh', rationale: '3-of-5 consensus evaluation (Llama Guard, GPT-4o-mini, Haiku, Gemini, Rules).', costImpactMau: '$0.01', performanceBenefit: '15ms multi-critic consensus' },
  { layer: 'Vector Storage', technology: 'Pinecone Serverless + Local Cache', rationale: '50ms P99 with local RocksDB cache, metadata filtering, SOC 2 Type II compliance.', costImpactMau: '$0.03', performanceBenefit: '< 15ms cached RAG' },
  { layer: 'Graph Database', technology: 'Neo4j Aura Enterprise', rationale: 'Procedural skill graph memory, causal clustering, read replicas.', costImpactMau: '$0.02', performanceBenefit: 'Procedural graph traversal' },
  { layer: 'Working Memory', technology: 'Redis Enterprise Active-Active', rationale: '<5ms P99, CRDTs for multi-device sync, Flash storage tiering.', costImpactMau: '$0.01', performanceBenefit: '< 4ms active state sync' },
  { layer: 'Security Policy', technology: 'OPA Styra DAS + SPIFFE/SPIRE', rationale: 'Policy as code, mTLS identity, hardware attestation verification.', costImpactMau: '$0.01', performanceBenefit: '< 2ms policy evaluation' },
  { layer: 'Observability & FinOps', technology: 'OTel + Prometheus + Infracost', rationale: 'Real-time cost guardrails, budget enforcement, P50/P99 latency dashboards.', costImpactMau: '$0.03', performanceBenefit: 'Automated cost limits' }
];

export const ROADMAP_PHASES: RoadmapPhase[] = [
  {
    phase: 0,
    title: 'Phase 0: Foundational Trust (Weeks -4 to 0)',
    timeframe: 'Weeks -4 - 0',
    milestones: ['Hardware attestation testbed operational (Intel TDX / Apple T2 / TPM 2.0)', 'TPM PCRs measurable and verifiable remotely', 'Formal verification of TCB < 5,000 LOC'],
    deliverables: ['Hardware attestation verification library', 'Signed TCB bootloader image'],
    status: 'completed'
  },
  {
    phase: 1,
    title: 'Phase 1: Edge-First Perception (Weeks 1 to 6)',
    timeframe: 'Weeks 1 - 6',
    milestones: ['Deepgram Nova-2 + Whisper.cpp offline streaming fallback', 'Foveated vision camera with gaze tracking', 'Local app state monitoring via macOS AX / Windows UIA'],
    deliverables: ['P99 latency < 150ms with zero network audio buffering', 'Edge RocksDB context cache'],
    status: 'completed'
  },
  {
    phase: 2,
    title: 'Phase 2: Cognition Federation (Weeks 7 to 12)',
    timeframe: 'Weeks 7 - 12',
    milestones: ['ONNX Runtime 7B Router (<10ms P99)', '3-of-5 Consensus Guardian multi-model voting mesh', 'Active-Active Redis CRDT working memory'],
    deliverables: ['Consensus-gated action planning', 'Zero single-point model jailbreaks'],
    status: 'in_progress'
  },
  {
    phase: 3,
    title: 'Phase 3: Verified Execution (Weeks 13 to 18)',
    timeframe: 'Weeks 13 - 18',
    milestones: ['AppleScript -> macOS AX API migration without string concat', 'Playwright automation with SSIM visual diff verification', 'WASM capability-based sandbox'],
    deliverables: ['100% of actions verifiable via accessibility tree or screenshot diff', 'Automatic rollback plan generator'],
    status: 'planned'
  },
  {
    phase: 4,
    title: 'Phase 4: Intelligence Scale (Weeks 19 to 24)',
    timeframe: 'Weeks 19 - 24',
    milestones: ['Qwen2.5-32B AWQ speculative decoding pipeline', 'Full L1-L4 memory hierarchy with pub/sub cache invalidation', 'Temporal sagas for 10+ step plans'],
    deliverables: ['Multi-step plan success rate > 85% on benchmark suite'],
    status: 'planned'
  },
  {
    phase: 5,
    title: 'Phase 5: Production Hardening (Weeks 25 to 30)',
    timeframe: 'Weeks 25 - 30',
    milestones: ['Full OTel instrumentation & FinOps cost dashboards', 'Automated budget enforcement verified ($0.43/MAU)', 'Red team security exercise & bug bounty launch'],
    deliverables: ['Zero critical CVEs', '< 1% false positive Guardian rate'],
    status: 'planned'
  },
  {
    phase: 6,
    title: 'Phase 6: Polish & Accessibility (Weeks 31 to 34)',
    timeframe: 'Weeks 31 - 34',
    milestones: ['Voice cloning with emotional prosody (<120ms TTFB)', 'Visual Trust HUD animations & VoiceOver optimization', '12 language support with locale-specific models'],
    deliverables: ['WCAG 2.2 AAA compliance', 'Sub-100ms TTS latency'],
    status: 'planned'
  }
];

export const DISASTER_RECOVERY_ITEMS: DisasterRecoveryItem[] = [
  { failureMode: 'Single Node Crash', rto: '15 seconds', rpo: '0s (Zero data loss)', detectionMechanism: 'Prometheus heartbeat + NATS JetStream failover' },
  { failureMode: 'Regional Cloud Outage', rto: '5 minutes', rpo: '< 1s (L2 CRDT replication lag)', detectionMechanism: 'Multi-region health check + PagerDuty automation' },
  { failureMode: 'Database Corruption', rto: '30 minutes', rpo: '24h (L4 snapshot backup)', detectionMechanism: 'BLAKE3 checksum validation + Loki error alerts' },
  { failureMode: 'Security Breach Attempt', rto: 'Immediate', rpo: '0s (Immutable WORM audit log)', detectionMechanism: 'eBPF Falco runtime monitoring + TPM revocation' },
  { failureMode: 'Model Weight Poisoning', rto: '1 hour', rpo: '5 minutes (Model registry roll back)', detectionMechanism: 'Sigstore cryptographic signature audit' }
];

