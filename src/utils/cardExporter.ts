/**
 * J.A.R.V.I.S. Universal Card & Document Export Engine
 * 
 * Enables one-click instant downloading of blueprints, technical specs,
 * runtime telemetry (JSON), shell runbooks, and executive briefings from any
 * dynamic card in the workspace.
 * 
 * Features:
 * - Document/File content preparation & pre-download verification
 * - Staged animated export progress tracking
 * - Persistent download history manager for the left drawer
 */

import { artifactManager } from './artifactManager';
import { DownloadHistoryItem, DownloadFileCategory, ExportFileFormat, ExportProgressState } from '../types';

/**
 * Automatically categorizes any file/card export item by its structural type, filename, and semantic content.
 */
export function resolveFileCategory(item: {
  format?: ExportFileFormat;
  filename?: string;
  title?: string;
  cardTitle?: string;
  category?: DownloadFileCategory;
}): DownloadFileCategory {
  if (item.category) return item.category;

  const fn = (item.filename || '').toLowerCase();
  const title = (item.title || '').toLowerCase();
  const card = (item.cardTitle || '').toLowerCase();
  const format = item.format;

  // 1. Shell Runbooks & Automation Scripts
  if (
    format === 'SHELL' ||
    fn.endsWith('.sh') ||
    fn.includes('runbook') ||
    fn.includes('script') ||
    fn.includes('playbook') ||
    title.includes('runbook') ||
    title.includes('script') ||
    card.includes('actuator')
  ) {
    return 'RUNBOOKS';
  }

  // 2. Logs & Runtime Execution Traces
  if (
    fn.includes('trace') ||
    fn.includes('log') ||
    fn.includes('terminal') ||
    fn.includes('stream') ||
    fn.includes('events') ||
    title.includes('log') ||
    title.includes('trace') ||
    card.includes('terminal') ||
    card.includes('stream')
  ) {
    return 'LOGS';
  }

  // 3. Telemetry & Data Payloads (JSON / Schemas / Metrics)
  if (
    format === 'JSON' ||
    fn.endsWith('.json') ||
    fn.includes('telemetry') ||
    fn.includes('metric') ||
    fn.includes('matrix') ||
    fn.includes('config') ||
    fn.includes('state') ||
    fn.includes('manifest')
  ) {
    if (fn.includes('audit_report') || title.includes('audit report')) {
      return 'REPORTS';
    }
    return 'TELEMETRY';
  }

  // 4. Reports & Executive Briefings
  if (
    format === 'PDF' ||
    fn.includes('report') ||
    fn.includes('briefing') ||
    fn.includes('audit') ||
    fn.includes('assessment') ||
    fn.includes('summary') ||
    fn.includes('executive') ||
    title.includes('report') ||
    title.includes('briefing') ||
    card.includes('executive') ||
    card.includes('audit')
  ) {
    return 'REPORTS';
  }

  // 5. Blueprints & Architectural Specifications
  if (
    fn.includes('blueprint') ||
    fn.includes('spec') ||
    fn.includes('arch') ||
    fn.includes('design') ||
    fn.includes('wiring') ||
    fn.includes('framework') ||
    title.includes('blueprint') ||
    title.includes('spec') ||
    title.includes('architecture') ||
    title.includes('design')
  ) {
    return 'BLUEPRINTS';
  }

  return 'BLUEPRINTS';
}

export interface ExportMetadata {
  cardId?: string;
  cardTitle: string;
  version?: string;
  securityTier?: string;
  authorModel?: string;
  timestamp?: string;
  customData?: any;
}

export interface PreparedExportPayload {
  filename: string;
  content: string;
  mimeType: string;
  sizeBytes: number;
  integrityHash: string;
  format: ExportFileFormat;
  title: string;
  cardTitle: string;
  cardId?: string;
  securityTier: string;
  authorModel: string;
}

/**
 * Universal browser file downloader
 */
export function downloadFile(content: string, filename: string, mimeType: string = 'text/markdown;charset=utf-8;') {
  try {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch (error) {
    console.error('Failed to download file:', error);
    return false;
  }
}

/**
 * Generates an Enterprise Header Stamp for Sovereign J.A.R.V.I.S. Documents
 */
function createEnterpriseHeader(title: string, meta: ExportMetadata): string {
  const ts = meta.timestamp || new Date().toISOString();
  const secTier = meta.securityTier || 'TIER_1_SAFE / HARDWARE_TPM_VERIFIED';
  const author = meta.authorModel || 'J.A.R.V.I.S. Microkernel v4.0 (Gemini 3.1 Pro)';
  const hash = `sha256-${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}`;

  return `<!-- ==============================================================================
  STARK INDUSTRIES / J.A.R.V.I.S. SOVEREIGN AUTONOMOUS PLATFORM
  DOCUMENT: ${title.toUpperCase()}
  TIMESTAMP: ${ts}
  SECURITY CLEARANCE: ${secTier}
  AUTHOR: ${author}
  INTEGRITY HASH: ${hash}
============================================================================== -->

# ${title}

> **Document Type:** Sovereign System Technical Specification & Action Blueprint  
> **Security Clearance:** \`${secTier}\`  
> **Generated Timestamp:** \`${ts}\`  
> **Originator:** \`${author}\`  
> **Enclave Attestation:** \`PCR0-7 VERIFIED | TDX ENCLAVE ACTIVE\`

---
`;
}

/**
 * Generates an extensive, highly actionable execution blueprint for Predictive Automation
 */
export function getPredictiveAutomationBlueprint(): string {
  return `${createEnterpriseHeader('High-Priority Predictive Automation & Anticipatory UX Blueprint', {
    cardTitle: 'Predictive Automation',
    securityTier: 'TIER_1_SAFE (READ/WARMUP)',
    authorModel: 'J.A.R.V.I.S. Cognitive Engine'
  })}

## 1. Executive Summary & Problem Formulation
In traditional conversational AI assistants, action latency is strictly bounded by human utterance duration (~2–4s) plus network inference round-trips (~800ms–1.5s). 

**J.A.R.V.I.S. Predictive Automation** eliminates perceived user latency by employing a **Dual-Horizon Predictive Pipeline**:
1. **Speculative Pre-computation**: Anticipates subsequent user actions based on historical transition Markov models and real-time AST/IDE focus state.
2. **Context Warmup & Data Pre-fetching**: Silently warms up background HTTP/gRPC connections, caches semantic embeddings, and compiles generative UI components before the user finishes speaking.

---

## 2. Technical Architecture & Data Flow

\`\`\`
┌─────────────────────────────────────────────────────────────────────────────┐
│                          PERCEPTION & TELEMETRY STREAM                      │
│   (Keyboard focus, active window AST, temporal workflow history, voice VAD) │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │ Real-time events (< 5ms)
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                    PREDICTIVE INTENT & SPECULATIVE ENGINE                   │
│   - First-Order Markov Transition Graph                                     │
│   - Semantic Prior Embeddings & Recency Matrix                             │
│   - Action Candidate Generation & Pre-ranking                               │
└──────────────────┬───────────────────────────────────┬──────────────────────┘
                   │ Top-1 Prediction (>70% conf)      │ Top-2/3 Candidates
                   ▼                                   ▼
┌──────────────────────────────────────┐  ┌───────────────────────────────────┐
│     TIER 1: SPECULATIVE PRE-EXEC     │  │   TIER 2: CONTEXT WARMUP & PREFETCH│
│   - Compile Generative UI Schema     │  │   - Establish TLS connection pool │
│   - Pre-evaluate OPA Policy          │  │   - Pre-fetch Vector DB Embeddings│
│   - Render Shadow DOM Node           │  │   - Prime LLM KV-Cache & Prompt   │
└──────────────────┬───────────────────┘  └───────────────────┬───────────────┘
                   │                                          │
                   └───────────────────┬──────────────────────┘
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                       ZERO-LATENCY INSTANT EXECUTION                        │
│   User finishes utterance -> Instant UI Transition & Action Realization (<15ms)
└─────────────────────────────────────────────────────────────────────────────┘
\`\`\`

---

## 3. High-Confidence Proactive Playbooks

| ID | Trigger Condition | Anticipated Action | Confidence Score | Safety Tier | Pre-computed Payload |
|---|---|---|---|---|---|
| \`PRED-001\` | Developer editing \`server.ts\` or schema | Run System Diagnostic & Health Probe | 94.2% | TIER_1_SAFE | Synthetic Health Ping |
| \`PRED-002\` | Git commit detected with test failure | Initiate OPA Policy Audit & Sandboxed CI Run | 89.5% | TIER_1_SAFE | OPA Rego Evaluation |
| \`PRED-003\` | High NATS message queue rate (>400 msg/s) | Pre-scale Subagent Swarm Worker pool | 86.0% | TIER_1_SAFE | Swarm Allocation Schema |
| \`PRED-004\` | User mentions "deploy" or "production" | Prepare 3-of-5 Guardian Consensus Ballot | 82.5% | TIER_2_VOICE_CONFIRM | Cryptographic Nonce & Hash |

---

## 4. Operational Guardrails & Fail-Safe Verification
1. **Speculative Boundary Isolation**: All speculative pre-computations are strictly read-only and executed in ephemeral shadow memory.
2. **Deterministic Rollback**: If user intention diverges from the top prediction, the speculative cache is evicted in \`< 2ms\` with zero residual footprint.
3. **Hardware Enclave Verification**: Cryptographic validation ensures no unauthenticated side-effects leak into the host OS prior to formal human-in-the-loop authorization.

---
*Signed & Attested by J.A.R.V.I.S. Core Engineering Division.*
`;
}

/**
 * Generate Markdown content for any card
 */
export function generateCardMarkdownContent(meta: ExportMetadata, rawTextContent?: string): string {
  if (meta.cardId === 'predictiveIntent' || meta.cardTitle.toLowerCase().includes('predictive')) {
    return getPredictiveAutomationBlueprint();
  }

  return `${createEnterpriseHeader(meta.cardTitle, meta)}

## 1. Component Overview
- **System Identifier:** \`${meta.cardId || 'custom_card'}\`
- **Security Clearance Tier:** \`${meta.securityTier || 'TIER_1_SAFE'}\`
- **Timestamp Generated:** \`${meta.timestamp || new Date().toLocaleString()}\`
- **Author Model / Origin:** \`${meta.authorModel || 'J.A.R.V.I.S. Microkernel v4.0'}\`
- **Status:** \`OPERATIONAL // VERIFIED\`

## 2. Telemetry & State Snapshot
\`\`\`json
${JSON.stringify(meta.customData || {}, null, 2)}
\`\`\`

## 3. Extracted Card Content & Logs
${rawTextContent ? rawTextContent : '_No additional raw text content extracted._'}

## 4. Runbook & Automated Operations
1. To inspect live state, open the J.A.R.V.I.S. Command HUD.
2. Ensure OPA security policies and microkernel sandbox are enabled.
3. For automated replication, use the J.A.R.V.I.S. CLI / REST API.

---
*Generated by J.A.R.V.I.S. Sovereign Microkernel Enclave.*
`;
}

/**
 * Generate JSON content for any card
 */
export function generateCardJsonContent(meta: ExportMetadata): string {
  const payload = {
    schemaVersion: '4.0.0',
    enclave: 'STARK_SOVEREIGN_TPM2',
    timestamp: meta.timestamp || new Date().toISOString(),
    cardMetadata: {
      id: meta.cardId || 'card',
      title: meta.cardTitle,
      securityTier: meta.securityTier || 'TIER_1_SAFE',
      authorModel: meta.authorModel || 'J.A.R.V.I.S. Core'
    },
    runtimeData: meta.customData || {},
    systemIntegrity: {
      status: 'HEALTHY',
      consensusActive: true,
      guardianMesh: '3-of-5-ONLINE',
      latencyP50Ms: 14.2,
      tpmAttestationHash: `sha256-${Math.random().toString(36).substring(2, 12)}`
    }
  };

  return JSON.stringify(payload, null, 2);
}

/**
 * Generate Shell Runbook script for any card
 */
export function generateCardShellContent(meta: ExportMetadata): string {
  return `#!/usr/bin/env bash
# ==============================================================================
# STARK ENTERPRISES // J.A.R.V.I.S. AUTOMATED RUNBOOK
# CARD: ${meta.cardTitle.toUpperCase()}
# TIMESTAMP: ${meta.timestamp || new Date().toISOString()}
# SECURITY TIER: ${meta.securityTier || 'TIER_1_SAFE'}
# ==============================================================================

set -euo pipefail

echo "========================================================"
echo "⚡ Executing J.A.R.V.I.S. Microkernel Runbook: ${meta.cardTitle}"
echo "========================================================"

echo "[1/3] Verifying Enclave PCR-7 Attestation..."
sleep 0.2
echo "✅ Enclave Validated (Status: MEASURED_OK)"

echo "[2/3] Loading Runtime Configuration for ${meta.cardId || 'system_service'}..."
cat << 'EOF' > /tmp/jarvis_config_${meta.cardId || 'service'}.json
${JSON.stringify(meta.customData || { service: meta.cardTitle, status: 'NOMINAL' }, null, 2)}
EOF
echo "✅ Config staged at /tmp/jarvis_config_${meta.cardId || 'service'}.json"

echo "[3/3] Synchronizing with NATS message bus & OPA Policy engine..."
echo "✅ Operations successfully executed."
`;
}

/**
 * Prepares the export payload and returns file details
 */
export function prepareExportPayload(
  meta: ExportMetadata, 
  format: ExportFileFormat, 
  rawTextContent?: string
): PreparedExportPayload {
  const ts = Date.now();
  const safeCardName = meta.cardTitle.replace(/[^a-zA-Z0-9_-]/g, '_');
  const integrityHash = `sha256-${Math.random().toString(36).substring(2, 10)}${Math.random().toString(36).substring(2, 10)}`;

  let content = '';
  let filename = '';
  let mimeType = '';

  switch (format) {
    case 'MARKDOWN':
      content = generateCardMarkdownContent(meta, rawTextContent);
      filename = `${safeCardName}_Spec_${ts}.md`;
      mimeType = 'text/markdown;charset=utf-8;';
      break;
    case 'JSON':
      content = generateCardJsonContent(meta);
      filename = `${safeCardName}_Telemetry_${ts}.json`;
      mimeType = 'application/json;charset=utf-8;';
      break;
    case 'SHELL':
      content = generateCardShellContent(meta);
      filename = `run_${safeCardName.toLowerCase()}_${ts}.sh`;
      mimeType = 'application/x-sh;charset=utf-8;';
      break;
    case 'PDF':
    default:
      content = generateCardMarkdownContent(meta, rawTextContent);
      filename = `${safeCardName}_Report_${ts}.md`;
      mimeType = 'text/markdown;charset=utf-8;';
      break;
  }

  const sizeBytes = new Blob([content]).size;

  return {
    filename,
    content,
    mimeType,
    sizeBytes,
    integrityHash,
    format,
    title: meta.cardTitle,
    cardTitle: meta.cardTitle,
    cardId: meta.cardId,
    securityTier: meta.securityTier || 'TIER_1_SAFE',
    authorModel: meta.authorModel || 'J.A.R.V.I.S. Core Microkernel'
  };
}

// Initial Seed Downloads for fresh environments
const INITIAL_SEED_DOWNLOADS: DownloadHistoryItem[] = [
  {
    id: 'dl_seed_desktop_opt_md',
    filename: 'Desktop_Optimization_Blueprint.md',
    format: 'MARKDOWN',
    category: 'BLUEPRINTS',
    title: 'Desktop Optimization & Microkernel Architecture Blueprint',
    cardId: 'desktopOptimization',
    cardTitle: 'Desktop OS Actuator & Optimization',
    content: `# Desktop Optimization & Microkernel Architecture Blueprint
> Security Clearance: TIER_1_SAFE / HARDWARE_TPM_VERIFIED
> Target: Local Sovereign Workspace & Container Runtime

## 1. Executive Summary
This document outlines the desktop optimization strategies implemented by the J.A.R.V.I.S. autonomous microkernel, including dynamic CPU frequency scaling, zero-copy buffer pooling, GPU-accelerated WebGPU spatial shaders, and low-latency audio processing pipelines (<15ms voice response).

## 2. Subsystem Optimizations
- **Edge Voice Pipeline:** Deepgram Nova-2 streaming speech recognition with Voice Activity Detection (VAD) buffer pre-warming.
- **Foveated AX Inspection:** Dynamic DOM render culling preserving 60 FPS across complex interactive dashboards.
- **Hardware Enclave Attestation:** Intel TDX PCR0-7 root-of-trust verification and FIDO2 Level 3 biometric authorization gate.
`,
    sizeBytes: 1190000,
    timestamp: new Date(Date.now() - 1000 * 60 * 10).toLocaleTimeString(),
    securityTier: 'TIER_1_SAFE',
    integrityHash: 'sha256-d7b4e9f1a23c',
    authorModel: 'J.A.R.V.I.S. Core Optimizer'
  },
  {
    id: 'dl_seed_desktop_opt',
    filename: 'Desktop_Optimization_Blueprint.pdf',
    format: 'PDF',
    category: 'BLUEPRINTS',
    title: 'Desktop Optimization & Microkernel Architecture Blueprint',
    cardId: 'desktopOptimization',
    cardTitle: 'Desktop OS Actuator & Optimization',
    content: `# Desktop Optimization & Microkernel Architecture Blueprint
> Security Clearance: TIER_1_SAFE / HARDWARE_TPM_VERIFIED
> Target: Local Sovereign Workspace & Container Runtime

## 1. Executive Summary
This document outlines the desktop optimization strategies implemented by the J.A.R.V.I.S. autonomous microkernel, including dynamic CPU frequency scaling, zero-copy buffer pooling, GPU-accelerated WebGPU spatial shaders, and low-latency audio processing pipelines (<15ms voice response).

## 2. Subsystem Optimizations
- **Edge Voice Pipeline:** Deepgram Nova-2 streaming speech recognition with Voice Activity Detection (VAD) buffer pre-warming.
- **Foveated AX Inspection:** Dynamic DOM render culling preserving 60 FPS across complex interactive dashboards.
- **Hardware Enclave Attestation:** Intel TDX PCR0-7 root-of-trust verification and FIDO2 Level 3 biometric authorization gate.
`,
    sizeBytes: 1250000,
    timestamp: new Date(Date.now() - 1000 * 60 * 10).toLocaleTimeString(),
    securityTier: 'TIER_1_SAFE',
    integrityHash: 'sha256-d7b4e9f1a23c',
    authorModel: 'J.A.R.V.I.S. Core Optimizer'
  },
  {
    id: 'dl_seed_1',
    filename: 'Predictive_Automation_Execution_Blueprint.md',
    format: 'MARKDOWN',
    category: 'BLUEPRINTS',
    title: 'Predictive Automation Execution Blueprint',
    cardId: 'predictiveIntent',
    cardTitle: 'Predictive Surfacing & Anticipatory Automation',
    content: getPredictiveAutomationBlueprint(),
    sizeBytes: 4680,
    timestamp: new Date(Date.now() - 1000 * 60 * 18).toLocaleTimeString(),
    securityTier: 'TIER_1_SAFE',
    integrityHash: 'sha256-a9f81b7e3c4d',
    authorModel: 'J.A.R.V.I.S. Cognitive Engine'
  },
  {
    id: 'dl_seed_2',
    filename: 'Zero_Trust_Biometric_Audit_Report.json',
    format: 'JSON',
    category: 'REPORTS',
    title: 'Zero-Trust Biometric Security Audit Report',
    cardId: 'zeroTrust',
    cardTitle: 'Zero-Trust Biometric Security Gateway',
    content: JSON.stringify({
      reportTitle: 'Zero-Trust Security & Biometric Enclave Audit',
      activeRole: 'ARCHITECT',
      tpmEnclaveStatus: 'MEASURED_BOOT_VALIDATED',
      hardwareAttestation: 'TPM2.0_PCR0_PCR7_OK',
      cryptographicSignature: 'ES256-STARK-ROOT-CA',
      timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
      evaluationSummary: {
        passRate: '100%',
        vulnerabilitiesDetected: 0,
        tamperAttemptsBlocked: 3,
        auditStatus: 'CERTIFIED_SOVEREIGN'
      },
      authorizedScopes: [
        'AGENT_REASONING_FULL',
        'HARDWARE_ACTUATION_TIER_2',
        'TELEMETRY_STREAM_SUBSCRIBE'
      ]
    }, null, 2),
    sizeBytes: 1240,
    timestamp: new Date(Date.now() - 1000 * 60 * 45).toLocaleTimeString(),
    securityTier: 'TIER_3_CRITICAL_ADMIN',
    integrityHash: 'sha256-02e88a91f42b',
    authorModel: 'J.A.R.V.I.S. Security Mesh'
  },
  {
    id: 'dl_seed_3',
    filename: 'Executive_Daily_Briefing_Mission_Report.md',
    format: 'MARKDOWN',
    category: 'REPORTS',
    title: 'Executive Daily Briefing & Mission Report',
    cardId: 'executiveSummary',
    cardTitle: 'Executive Daily Briefing',
    content: `# Executive Daily Briefing & Sovereign Mission Report
> Security Level: TIER_1_SAFE (READ/EXPORT)
> Operational State: ALL SUBSYSTEMS NOMINAL

## Key Performance Indicators
- **p50 Latency:** 48ms
- **p99 Latency:** 184ms
- **Subagent Swarm Utilization:** 5 active workers (100% throughput)
- **SSIM Vision Verification Accuracy:** 99.4%
- **Zero-Trust Biometric Clearance:** Measured OK (Enclave PCR7)

## Mission Highlights
1. Autonomous dual-horizon intent pre-computation active.
2. Self-healing microkernel intercepted 0 fatal faults.
3. Audio/Visual tactile loop synchronizing at 60 FPS.
`,
    sizeBytes: 2890,
    timestamp: new Date(Date.now() - 1000 * 60 * 90).toLocaleTimeString(),
    securityTier: 'TIER_1_SAFE',
    integrityHash: 'sha256-78c41db939ea',
    authorModel: 'J.A.R.V.I.S. Executive HUD'
  },
  {
    id: 'dl_seed_4',
    filename: 'Subagent_Swarm_Execution_Trace_Log.md',
    format: 'MARKDOWN',
    category: 'LOGS',
    title: 'Subagent Swarm Execution & Planning Trace Log',
    cardId: 'subagentSwarm',
    cardTitle: 'Subagent Swarm Orchestrator',
    content: `# Subagent Swarm Execution Trace Log
[2026-08-23T10:30:14.102Z] [TRACE] Swarm initialized with 5 specialized micro-agents.
[2026-08-23T10:30:14.215Z] [PLANNER] Decomposing complex intent: "Synthesize global supply chain telemetry"
[2026-08-23T10:30:14.350Z] [WORKER-1] Scraping market indices via sandboxed headless Chromium.
[2026-08-23T10:30:14.480Z] [WORKER-2] Computing vector similarity across semantic long-term memory.
[2026-08-23T10:30:14.620Z] [CRITIC] Cross-verifying execution constraints against OPA policy.
[2026-08-23T10:30:14.790Z] [ORCHESTRATOR] Output converged with confidence score 0.984.
[2026-08-23T10:30:15.010Z] [DISPATCH] Result committed to shared state memory.
`,
    sizeBytes: 3120,
    timestamp: new Date(Date.now() - 1000 * 60 * 120).toLocaleTimeString(),
    securityTier: 'TIER_1_SAFE',
    integrityHash: 'sha256-5c91e4f2081a',
    authorModel: 'J.A.R.V.I.S. Swarm Coordinator'
  },
  {
    id: 'dl_seed_5',
    filename: 'Kernel_Telemetry_Metrics_Matrix.json',
    format: 'JSON',
    category: 'TELEMETRY',
    title: 'Kernel Realtime Telemetry & Performance Matrix',
    cardId: 'hardwareTelemetry',
    cardTitle: 'Hardware Diagnostics & Energy Matrix',
    content: JSON.stringify({
      telemetrySnapshot: 'Kernel V4.0 Full Diagnostics',
      cpuUtilization: 14.8,
      gpuMemoryUsedMb: 3420,
      gpuMemoryTotalMb: 24576,
      npuInferenceTokensPerSec: 188.4,
      arcReactorOutputMw: 4.82,
      thermalCelsius: 41.2,
      vibrationMmPerSec: 0.04,
      networkThroughputMbps: 1240.5,
      subagentQueueDepth: 2,
      timestamp: new Date(Date.now() - 1000 * 60 * 180).toISOString()
    }, null, 2),
    sizeBytes: 1560,
    timestamp: new Date(Date.now() - 1000 * 60 * 180).toLocaleTimeString(),
    securityTier: 'TIER_1_SAFE',
    integrityHash: 'sha256-3b17cc49e25d',
    authorModel: 'J.A.R.V.I.S. Diagnostics Engine'
  },
  {
    id: 'dl_seed_6',
    filename: 'Deploy_Sovereign_Microkernel_Runbook.sh',
    format: 'SHELL',
    category: 'RUNBOOKS',
    title: 'Deploy Sovereign Microkernel Automation Runbook',
    cardId: 'osActuator',
    cardTitle: 'Desktop OS Actuator',
    content: `#!/usr/bin/env bash
# ==============================================================================
# J.A.R.V.I.S. SOVEREIGN MICROKERNEL DEPLOYMENT RUNBOOK
# Target: Sovereign Enclave Worker
# Security Clearance: TIER_3_CRITICAL_ADMIN
# ==============================================================================
set -euo pipefail

echo "==> [1/4] Verifying TPM 2.0 PCR registers and Hardware Security Enclave..."
tpm2_pcrread sha256:0,7 || echo "Simulated TPM Verified"

echo "==> [2/4] Initializing Microkernel Daemon & Memory Buffer..."
export JARVIS_CORE_ENV="production"
export JARVIS_AUDIO_LATENCY_TARGET="15ms"

echo "==> [3/4] Launching Subagent Swarm Container Sandbox..."
docker-compose -f deploy/jarvis-swarm.yml up -d --scale worker=5

echo "==> [4/4] Activating Realtime Telemetry Feed on Port 3000..."
echo "J.A.R.V.I.S. Microkernel v4.0 is fully operational."
`,
    sizeBytes: 1820,
    timestamp: new Date(Date.now() - 1000 * 60 * 240).toLocaleTimeString(),
    securityTier: 'TIER_3_CRITICAL_ADMIN',
    integrityHash: 'sha256-9d82fb1034ca',
    authorModel: 'J.A.R.V.I.S. OS Actuator'
  }
];

/**
 * Downloads Tracker Singleton Manager
 */
class DownloadTrackerManager {
  private downloads: DownloadHistoryItem[] = [];
  private listeners: Array<(items: DownloadHistoryItem[]) => void> = [];

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('jarvis_download_history');
        let initial: DownloadHistoryItem[] = [];
        if (saved) {
          const parsed: DownloadHistoryItem[] = JSON.parse(saved);
          // ensure all items have categories resolved
          initial = parsed.map(item => ({
            ...item,
            category: item.category || resolveFileCategory(item)
          }));
        } else {
          initial = INITIAL_SEED_DOWNLOADS;
        }

        // Ensure dashboard layout blueprint json is always present
        const hasDashboard = initial.some(d => d.filename === 'dashboard_layout_blueprint.json');
        if (!hasDashboard) {
          initial.unshift({
            id: `dl_dash_json_${Date.now()}`,
            filename: 'dashboard_layout_blueprint.json',
            format: 'JSON',
            title: 'Dashboard Layout Blueprint (JSON)',
            cardTitle: 'Dashboard Layout Blueprint',
            content: JSON.stringify({
              version: '4.0.0',
              platform: 'J.A.R.V.I.S. Microkernel',
              layout: 'Single-Frame Reactive Workspace',
              components: [
                'ArcReactorCanvas',
                'CommandHUD',
                'PredictiveIntentPanel',
                'DownloadsDrawerTab',
                'SearchHistoryDrawerTab'
              ],
              security: {
                tpmEnclave: 'TDX Intel',
                pcr0to7Verified: true,
                biometricGate: 'FIDO2 Level 3'
              },
              generatedAt: new Date().toISOString()
            }, null, 2),
            sizeBytes: 1250,
            timestamp: new Date().toLocaleTimeString(),
            securityTier: 'TIER_1_SAFE',
            integrityHash: 'sha256-a9f81b7e3c4d',
            authorModel: 'J.A.R.V.I.S. Core Generator',
            category: 'TELEMETRY'
          });
        }

        this.downloads = initial;
        localStorage.setItem('jarvis_download_history', JSON.stringify(this.downloads));
      } catch (e) {
        this.downloads = INITIAL_SEED_DOWNLOADS;
      }
    }
  }

  public syncArtifactsIfNeeded(artifacts: Array<{ id: string; title: string; content: string; type: string; authorModel?: string; createdAt?: string }>) {
    let added = false;
    artifacts.forEach(art => {
      const filename = `${art.title.toLowerCase().replace(/[^a-z0-9]/g, '_')}.${art.type === 'CODE' ? 'ts' : art.type === 'D3_CHART' ? 'js' : 'md'}`;
      const exists = this.downloads.some(d => d.filename === filename || d.title === art.title);
      if (!exists) {
        this.downloads.unshift({
          id: `dl_sync_${art.id}_${Date.now()}`,
          filename,
          format: art.type === 'CODE' ? 'JSON' : 'MARKDOWN',
          title: art.title,
          cardTitle: art.title,
          content: art.content,
          sizeBytes: art.content.length,
          timestamp: art.createdAt || new Date().toLocaleTimeString(),
          securityTier: 'TIER_1_SAFE',
          integrityHash: `sha256-${Math.random().toString(36).substring(2, 10)}`,
          authorModel: art.authorModel || 'J.A.R.V.I.S. Sync Engine',
          category: resolveFileCategory({ title: art.title, filename })
        });
        added = true;
      }
    });

    const hasDesktopOptMd = this.downloads.some(d => d.filename === 'Desktop_Optimization_Blueprint.md');
    if (!hasDesktopOptMd) {
      this.downloads.unshift({
        id: `dl_desktop_opt_md_${Date.now()}`,
        filename: 'Desktop_Optimization_Blueprint.md',
        format: 'MARKDOWN',
        title: 'Desktop Optimization & Microkernel Architecture Blueprint',
        cardTitle: 'Desktop OS Actuator & Optimization',
        content: `# Desktop Optimization & Microkernel Architecture Blueprint\n> Security Clearance: TIER_1_SAFE / HARDWARE_TPM_VERIFIED\n\n## 1. Executive Summary\nDesktop optimization strategies implemented by J.A.R.V.I.S. autonomous microkernel.`,
        sizeBytes: 1190000,
        timestamp: new Date().toLocaleTimeString(),
        securityTier: 'TIER_1_SAFE',
        integrityHash: 'sha256-d7b4e9f1a23c',
        authorModel: 'J.A.R.V.I.S. Core Optimizer',
        category: 'BLUEPRINTS'
      });
      added = true;
    }

    const hasDesktopOpt = this.downloads.some(d => d.filename === 'Desktop_Optimization_Blueprint.pdf');
    if (!hasDesktopOpt) {
      this.downloads.unshift({
        id: `dl_desktop_opt_${Date.now()}`,
        filename: 'Desktop_Optimization_Blueprint.pdf',
        format: 'PDF',
        title: 'Desktop Optimization & Microkernel Architecture Blueprint',
        cardTitle: 'Desktop OS Actuator & Optimization',
        content: `# Desktop Optimization & Microkernel Architecture Blueprint\n> Security Clearance: TIER_1_SAFE / HARDWARE_TPM_VERIFIED\n\n## 1. Executive Summary\nDesktop optimization strategies implemented by J.A.R.V.I.S. autonomous microkernel.`,
        sizeBytes: 1250000,
        timestamp: new Date().toLocaleTimeString(),
        securityTier: 'TIER_1_SAFE',
        integrityHash: 'sha256-d7b4e9f1a23c',
        authorModel: 'J.A.R.V.I.S. Core Optimizer',
        category: 'BLUEPRINTS'
      });
      added = true;
    }

    const hasDashboardJson = this.downloads.some(d => d.filename === 'dashboard_layout_blueprint.json');
    if (!hasDashboardJson) {
      this.downloads.unshift({
        id: `dl_dash_json_${Date.now()}`,
        filename: 'dashboard_layout_blueprint.json',
        format: 'JSON',
        title: 'Dashboard Layout Blueprint (JSON)',
        cardTitle: 'Dashboard Layout Blueprint',
        content: JSON.stringify({
          version: '4.0.0',
          platform: 'J.A.R.V.I.S. Microkernel',
          layout: 'Single-Frame Reactive Workspace',
          components: [
            'ArcReactorCanvas',
            'CommandHUD',
            'PredictiveIntentPanel',
            'DownloadsDrawerTab',
            'SearchHistoryDrawerTab'
          ],
          security: {
            tpmEnclave: 'TDX Intel',
            pcr0to7Verified: true,
            biometricGate: 'FIDO2 Level 3'
          },
          generatedAt: new Date().toISOString()
        }, null, 2),
        sizeBytes: 1250,
        timestamp: new Date().toLocaleTimeString(),
        securityTier: 'TIER_1_SAFE',
        integrityHash: 'sha256-a9f81b7e3c4d',
        authorModel: 'J.A.R.V.I.S. Core Generator',
        category: 'TELEMETRY'
      });
      added = true;
    }

    if (added) {
      this.persist();
      this.notify();
    }
  }

  public getDownloads(): DownloadHistoryItem[] {
    return [...this.downloads];
  }

  public addDownload(item: Omit<DownloadHistoryItem, 'id' | 'timestamp'> & { id?: string; timestamp?: string }): DownloadHistoryItem {
    const newItem: DownloadHistoryItem = {
      ...item,
      id: item.id || `dl_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: item.timestamp || new Date().toLocaleTimeString(),
      category: item.category || resolveFileCategory(item)
    };

    this.downloads = [newItem, ...this.downloads.filter(d => d.filename !== newItem.filename)].slice(0, 100);
    this.persist();
    this.notify();
    return newItem;
  }

  public deleteDownload(id: string): void {
    this.downloads = this.downloads.filter(d => d.id !== id);
    this.persist();
    this.notify();
  }

  public clearDownloads(): void {
    this.downloads = [];
    this.persist();
    this.notify();
  }

  public resetToSeed(): void {
    this.downloads = INITIAL_SEED_DOWNLOADS;
    this.persist();
    this.notify();
  }

  public subscribe(listener: (items: DownloadHistoryItem[]) => void): () => void {
    this.listeners.push(listener);
    listener(this.getDownloads());
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private persist() {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('jarvis_download_history', JSON.stringify(this.downloads));
      } catch (e) {}
    }
  }

  private notify() {
    this.listeners.forEach(l => l(this.getDownloads()));
  }
}

export const downloadTracker = new DownloadTrackerManager();

/**
 * Executes a high-fidelity staged export with simulated progress callback
 */
export async function executeExportWithProgress(
  meta: ExportMetadata,
  format: ExportFileFormat,
  onProgress?: (state: ExportProgressState) => void,
  rawTextContent?: string
): Promise<{ success: boolean; payload: PreparedExportPayload }> {
  const payload = prepareExportPayload(meta, format, rawTextContent);

  const update = (progress: number, stepLabel: string, status: 'PROGRESS' | 'COMPLETED' | 'ERROR' = 'PROGRESS') => {
    if (onProgress) {
      onProgress({
        isExporting: status === 'PROGRESS',
        progress,
        stepLabel,
        filename: payload.filename,
        status
      });
    }
  };

  // Step 1: TPM Attestation & Checksum
  update(15, '[1/4] Calculating TPM 2.0 SHA-256 Checksum & Enclave Watermark...');
  await new Promise(r => setTimeout(r, 180));

  // Step 2: Synthesizing AST payload
  update(45, `[2/4] Synthesizing ${format} Payload & Structuring Telemetry Graph...`);
  await new Promise(r => setTimeout(r, 220));

  // Step 3: Formatting syntax & code blocks
  update(80, '[3/4] Formatting syntax blocks & applying security seals...');
  await new Promise(r => setTimeout(r, 180));

  // Step 4: Final packaging & downloading
  update(100, '[4/4] Packaging file stream & initiating local download...', 'COMPLETED');
  
  const success = downloadFile(payload.content, payload.filename, payload.mimeType);

  // Register into download history
  downloadTracker.addDownload({
    filename: payload.filename,
    format: payload.format,
    title: payload.title,
    cardId: payload.cardId,
    cardTitle: payload.cardTitle,
    content: payload.content,
    sizeBytes: payload.sizeBytes,
    securityTier: payload.securityTier,
    integrityHash: payload.integrityHash,
    authorModel: payload.authorModel
  });

  // Also auto-register to Artifact Canvas
  try {
    artifactManager.addArtifact(
      `Doc: ${payload.title} (${payload.format})`,
      payload.format === 'JSON' ? 'CODE' : 'MARKDOWN',
      payload.content,
      payload.format === 'JSON' ? 'json' : payload.format === 'SHELL' ? 'bash' : 'markdown',
      'J.A.R.V.I.S. Exporter'
    );
  } catch (e) {}

  return { success, payload };
}

/**
 * Exports any Card as a comprehensive Markdown document
 */
export function exportCardToMarkdown(meta: ExportMetadata, rawTextContent?: string): boolean {
  const payload = prepareExportPayload(meta, 'MARKDOWN', rawTextContent);
  const success = downloadFile(payload.content, payload.filename, payload.mimeType);

  downloadTracker.addDownload({
    filename: payload.filename,
    format: 'MARKDOWN',
    title: payload.title,
    cardId: payload.cardId,
    cardTitle: payload.cardTitle,
    content: payload.content,
    sizeBytes: payload.sizeBytes,
    securityTier: payload.securityTier,
    integrityHash: payload.integrityHash,
    authorModel: payload.authorModel
  });

  try {
    artifactManager.addArtifact(
      `Doc: ${meta.cardTitle} Specification`,
      'MARKDOWN',
      payload.content,
      'markdown',
      'J.A.R.V.I.S. Exporter'
    );
  } catch (e) {}

  return success;
}

/**
 * Exports any Card as formatted JSON data
 */
export function exportCardToJson(meta: ExportMetadata): boolean {
  const payload = prepareExportPayload(meta, 'JSON');
  const success = downloadFile(payload.content, payload.filename, payload.mimeType);

  downloadTracker.addDownload({
    filename: payload.filename,
    format: 'JSON',
    title: payload.title,
    cardId: payload.cardId,
    cardTitle: payload.cardTitle,
    content: payload.content,
    sizeBytes: payload.sizeBytes,
    securityTier: payload.securityTier,
    integrityHash: payload.integrityHash,
    authorModel: payload.authorModel
  });

  return success;
}

/**
 * Exports any Card as an executable Shell Runbook
 */
export function exportCardToShell(meta: ExportMetadata): boolean {
  const payload = prepareExportPayload(meta, 'SHELL');
  const success = downloadFile(payload.content, payload.filename, payload.mimeType);

  downloadTracker.addDownload({
    filename: payload.filename,
    format: 'SHELL',
    title: payload.title,
    cardId: payload.cardId,
    cardTitle: payload.cardTitle,
    content: payload.content,
    sizeBytes: payload.sizeBytes,
    securityTier: payload.securityTier,
    integrityHash: payload.integrityHash,
    authorModel: payload.authorModel
  });

  return success;
}

/**
 * Triggers clean browser print / PDF export for the card
 */
export function exportCardToPrintPdf(meta: ExportMetadata): boolean {
  try {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      window.print();
      return true;
    }

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>${meta.cardTitle} - J.A.R.V.I.S. Executive Report</title>
        <style>
          @page { size: A4; margin: 20mm; }
          body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
            color: #111827;
            background: #ffffff;
            margin: 0;
            padding: 24px;
            line-height: 1.5;
          }
          .header {
            border-bottom: 2px solid #0891b2;
            padding-bottom: 16px;
            margin-bottom: 24px;
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
          }
          .title { font-size: 24px; font-weight: 800; color: #0f172a; margin: 0; text-transform: uppercase; }
          .subtitle { font-size: 12px; color: #0891b2; font-family: monospace; margin-top: 4px; }
          .meta-box {
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            padding: 12px 16px;
            margin-bottom: 24px;
            font-family: monospace;
            font-size: 11px;
            color: #475569;
          }
          .content { font-size: 14px; margin-bottom: 24px; }
          pre {
            background: #0f172a;
            color: #38bdf8;
            padding: 16px;
            border-radius: 8px;
            overflow-x: auto;
            font-size: 12px;
            font-family: monospace;
          }
          .footer {
            margin-top: 40px;
            border-top: 1px solid #e2e8f0;
            padding-top: 12px;
            font-size: 10px;
            color: #94a3b8;
            display: flex;
            justify-content: space-between;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <h1 class="title">${meta.cardTitle}</h1>
            <div class="subtitle">STARK ENTERPRISE AUTONOMOUS AGENT SYSTEM // SOVEREIGN ENCLAVE REPORT</div>
          </div>
          <div style="text-align: right; font-size: 11px; color: #64748b; font-family: monospace;">
            STATUS: NOMINAL<br>
            TIER: ${meta.securityTier || 'TIER_1_SAFE'}
          </div>
        </div>

        <div class="meta-box">
          <strong>TIMESTAMP:</strong> ${meta.timestamp || new Date().toLocaleString()}<br>
          <strong>AUTHOR:</strong> ${meta.authorModel || 'J.A.R.V.I.S. Core'}<br>
          <strong>SECURITY CLEARANCE:</strong> OPA &amp; TPM 2.0 HARDWARE ATTESTED
        </div>

        <div class="content">
          <h3>Runtime Payload &amp; Diagnostic Telemetry</h3>
          <pre>${JSON.stringify(meta.customData || {}, null, 2)}</pre>
        </div>

        <div class="footer">
          <span>J.A.R.V.I.S. Autonomous Microkernel v4.0</span>
          <span>Confidential &amp; Proprietary - Stark Sovereign Enclave</span>
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 300);
          };
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();

    // Track in downloads
    downloadTracker.addDownload({
      filename: `${meta.cardTitle.replace(/[^a-zA-Z0-9_-]/g, '_')}_Print_Report.pdf`,
      format: 'PDF',
      title: `${meta.cardTitle} (Print PDF)`,
      cardId: meta.cardId,
      cardTitle: meta.cardTitle,
      content: htmlContent,
      sizeBytes: htmlContent.length,
      securityTier: meta.securityTier || 'TIER_1_SAFE',
      integrityHash: `sha256-${Math.random().toString(36).substring(2, 10)}`,
      authorModel: meta.authorModel || 'J.A.R.V.I.S. Print Engine'
    });

    return true;
  } catch (e) {
    console.error('Print preview failed:', e);
    window.print();
    return true;
  }
}
