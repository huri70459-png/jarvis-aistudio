/**
 * J.A.R.V.I.S. MVP 7: Dynamic Artifact Rendering Canvas Manager
 * 
 * Manages live generated code, D3 charts, markdown docs, and HTML previews
 * in an isolated sandboxed workspace.
 */

import { ArtifactItem, ArtifactType } from '../types';

type ArtifactListener = (artifacts: ArtifactItem[]) => void;

class ArtifactManager {
  private artifacts: ArtifactItem[] = [
    {
      id: 'art_workspace_diff',
      title: 'Multi-File Workspace Patch (5 files modified)',
      type: 'CODE',
      content: `// Multi-file workspace code modifications ready for review
// Target: J.A.R.V.I.S. Microkernel Core v4.0
// Total changes: 5 files modified, +206 additions, -28 deletions`,
      language: 'typescript',
      createdAt: new Date().toLocaleTimeString(),
      version: 1,
      isSandboxed: true,
      authorModel: 'J.A.R.V.I.S. CodeX Agent',
      workspaceDiffs: [
        {
          id: 'diff_1',
          filePath: 'src/App.tsx',
          status: 'MODIFIED',
          additions: 38,
          deletions: 12,
          isStaged: true,
          language: 'typescript',
          oldContent: `// Legacy Single-Pane Workspace Layout
export function App() {
  const [activeView, setActiveView] = useState('HUD');
  return (
    <main className="max-w-6xl mx-auto p-4">
      {activeView === 'HUD' && <VoiceCommandCenter />}
    </main>
  );
}`,
          newContent: `// Claude Desktop Dual-Pane Split Workspace Layout
export function App() {
  const [activeView, setActiveView] = useState('HUD');
  const [isSplitViewEnabled, setIsSplitViewEnabled] = useState(true);
  const [splitRatio, setSplitRatio] = useState('50-50');

  return (
    <main className={isSplitViewEnabled ? "max-w-[1800px] grid lg:grid-cols-2 gap-6" : "max-w-6xl mx-auto p-4"}>
      {activeView === 'HUD' && (
        <>
          <VoiceCommandCenter />
          <ArtifactCanvasPanel />
        </>
      )}
    </main>
  );
}`
        },
        {
          id: 'diff_2',
          filePath: 'src/utils/agentSwarmEngine.ts',
          status: 'MODIFIED',
          additions: 24,
          deletions: 6,
          isStaged: true,
          language: 'typescript',
          oldContent: `export class AgentSwarmEngine {
  private status = 'IDLE';
  public runMission(prompt: string) {
    this.status = 'ORCHESTRATING';
  }
}`,
          newContent: `export class AgentSwarmEngine {
  private status = 'IDLE';
  public runMission(prompt: string) {
    this.status = 'ORCHESTRATING';
    // Integrate real-time background code quality telemetry
    backgroundLintEngine.runVerification();
  }
}`
        },
        {
          id: 'diff_3',
          filePath: 'src/components/DagToolOrchestratorPanel.tsx',
          status: 'MODIFIED',
          additions: 45,
          deletions: 8,
          isStaged: true,
          language: 'typescript',
          oldContent: `// Automatic DAG Node Execution
for (const wave of plan.executionOrder) {
  await Promise.all(wave.map(runNode));
}`,
          newContent: `// Interactive Step Approval Gate Mode
if (isStepGateEnabled && node.status === 'awaiting_approval') {
  await waitForUserStepApproval(node.id, node.inputArguments);
}
for (const wave of plan.executionOrder) {
  await Promise.all(wave.map(runNodeWithGateCheck));
}`
        },
        {
          id: 'diff_4',
          filePath: 'src/utils/backgroundLintEngine.ts',
          status: 'CREATED',
          additions: 85,
          deletions: 0,
          isStaged: true,
          language: 'typescript',
          oldContent: ``,
          newContent: `/**
 * Background Linting & Compilation Verification Engine
 */
export interface CodeQualityTelemetry {
  lintStatus: 'PASSED' | 'CHECKING' | 'WARNINGS' | 'FAILED';
  buildStatus: 'READY' | 'BUILDING' | 'STALE' | 'FAILED';
  typeStatus: 'VALIDATED' | 'CHECKING' | 'ERRORS';
}
export const backgroundLintEngine = new BackgroundLintEngine();`
        },
        {
          id: 'diff_5',
          filePath: 'server.ts',
          status: 'MODIFIED',
          additions: 14,
          deletions: 2,
          isStaged: true,
          language: 'typescript',
          oldContent: `app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});`,
          newContent: `app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', tpmAttested: true, buildBundle: 'READY' });
});`
        }
      ]
    },
    {
      id: 'art_pred_blueprint',
      title: 'High-Priority Predictive Automation Blueprint (Markdown)',
      type: 'MARKDOWN',
      content: `# High-Priority Predictive Automation & Anticipatory UX Blueprint
> Security Clearance: TIER_1_SAFE | System: J.A.R.V.I.S. Core v4.0

## 1. System Objective
AI-driven anticipation of user tasks based on historical workflow patterns, active desktop AST context, and low-latency Markov transition probabilities.

## 2. Technical Architecture
1. **Perception Engine**: Real-time telemetry monitoring of focus state and command sequence.
2. **Markov Intent Router**: Evaluates P(Action_{t+1} | Context_t, History_{t-k}) with confidence threshold >= 0.78.
3. **Speculative Pre-computation**: Background gRPC warmup, vector index preloading, and dry-run microVM execution.
4. **Instant UI Promotion**: < 10ms render commit upon user voice trigger.

## 3. Zero-Trust Safeguards
- Tier 1 Safe: Autonomous pre-computation with zero side-effects.
- Tier 2 Confirmation: Pre-staged with 1-click execution ready.
- Tier 3 Critical Admin: Blocked awaiting TPM 2.0 biometric PIN authentication.
`,
      language: 'markdown',
      createdAt: new Date().toLocaleTimeString(),
      version: 2,
      isSandboxed: true,
      authorModel: 'J.A.R.V.I.S. Cognitive Engine',
      history: [
        {
          version: 1,
          content: `# High-Priority Predictive Automation Blueprint (v1 draft)
Initial draft outline for predictive Markov intent router.`,
          timestamp: new Date(Date.now() - 3600000).toLocaleTimeString(),
          authorModel: 'J.A.R.V.I.S. Cognitive Engine',
          commitMessage: 'Initial blueprint scaffold'
        },
        {
          version: 2,
          content: `# High-Priority Predictive Automation & Anticipatory UX Blueprint
> Security Clearance: TIER_1_SAFE | System: J.A.R.V.I.S. Core v4.0

## 1. System Objective
AI-driven anticipation of user tasks based on historical workflow patterns, active desktop AST context, and low-latency Markov transition probabilities.

## 2. Technical Architecture
1. **Perception Engine**: Real-time telemetry monitoring of focus state and command sequence.
2. **Markov Intent Router**: Evaluates P(Action_{t+1} | Context_t, History_{t-k}) with confidence threshold >= 0.78.
3. **Speculative Pre-computation**: Background gRPC warmup, vector index preloading, and dry-run microVM execution.
4. **Instant UI Promotion**: < 10ms render commit upon user voice trigger.

## 3. Zero-Trust Safeguards
- Tier 1 Safe: Autonomous pre-computation with zero side-effects.
- Tier 2 Confirmation: Pre-staged with 1-click execution ready.
- Tier 3 Critical Admin: Blocked awaiting TPM 2.0 biometric PIN authentication.
`,
          timestamp: new Date().toLocaleTimeString(),
          authorModel: 'J.A.R.V.I.S. Cognitive Engine',
          commitMessage: 'Added zero-trust safeguards and P50 SLA target'
        }
      ]
    },
    {
      id: 'art_1',
      title: 'Neural Network Architecture (D3.js)',
      type: 'D3_CHART',
      content: `// D3 Node Network Visualization
const svg = d3.select("#chart-container");
const nodes = [{id: 'Perception'}, {id: 'LangGraph'}, {id: 'Guardian'}, {id: 'Actuator'}];
// Render interactive force-directed graph...`,
      language: 'javascript',
      createdAt: new Date(Date.now() - 600000).toLocaleTimeString(),
      version: 1,
      isSandboxed: true,
      authorModel: 'DeepSeek-V3-Reasoner',
      history: [
        {
          version: 1,
          content: `// D3 Node Network Visualization
const svg = d3.select("#chart-container");
const nodes = [{id: 'Perception'}, {id: 'LangGraph'}, {id: 'Guardian'}, {id: 'Actuator'}];
// Render interactive force-directed graph...`,
          timestamp: new Date(Date.now() - 600000).toLocaleTimeString(),
          authorModel: 'DeepSeek-V3-Reasoner',
          commitMessage: 'Initial D3 force network'
        }
      ]
    },
    {
      id: 'art_2',
      title: 'Enterprise Security Mesh Policy (Rego)',
      type: 'CODE',
      content: `package jarvis.security

default allow = false

# Rule 1: Safe Tier 1 & Valid TPM
allow {
    input.securityTier <= 2
    input.tpmAttestationValid == true
}

# Rule 2: Escalated Admin Approval Gate
allow {
    input.securityTier == 3
    input.tpmAttestationValid == true
    input.biometricPinVerified == true
}
`,
      language: 'rego',
      createdAt: new Date(Date.now() - 1200000).toLocaleTimeString(),
      version: 2,
      isSandboxed: true,
      authorModel: 'Qwen2.5-32B-Instruct',
      history: [
        {
          version: 1,
          content: `package jarvis.security

default allow = false

allow {
    input.securityTier <= 2
}
`,
          timestamp: new Date(Date.now() - 2400000).toLocaleTimeString(),
          authorModel: 'Qwen2.5-32B-Instruct',
          commitMessage: 'v1 Permissive baseline'
        },
        {
          version: 2,
          content: `package jarvis.security

default allow = false

# Rule 1: Safe Tier 1 & Valid TPM
allow {
    input.securityTier <= 2
    input.tpmAttestationValid == true
}

# Rule 2: Escalated Admin Approval Gate
allow {
    input.securityTier == 3
    input.tpmAttestationValid == true
    input.biometricPinVerified == true
}
`,
          timestamp: new Date(Date.now() - 1200000).toLocaleTimeString(),
          authorModel: 'Qwen2.5-32B-Instruct',
          commitMessage: 'Added Rule 2 Tier 3 Biometric Gate'
        }
      ]
    }
  ];

  private listeners: Set<ArtifactListener> = new Set();

  public subscribe(listener: ArtifactListener): () => void {
    this.listeners.add(listener);
    listener([...this.artifacts]);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getArtifacts(): ArtifactItem[] {
    return [...this.artifacts];
  }

  private notify() {
    const copy = [...this.artifacts];
    this.listeners.forEach(fn => {
      try {
        fn(copy);
      } catch (e) {
        console.error('Artifact listener error:', e);
      }
    });
  }

  public addArtifact(title: string, type: ArtifactType, content: string, language?: string, authorModel: string = 'Gemini-3.1-Pro'): ArtifactItem {
    const timestamp = new Date().toLocaleTimeString();
    const newItem: ArtifactItem = {
      id: `art_${Date.now()}`,
      title,
      type,
      content,
      language: language || (type === 'D3_CHART' ? 'javascript' : type === 'CODE' ? 'typescript' : 'markdown'),
      createdAt: timestamp,
      version: 1,
      isSandboxed: true,
      authorModel,
      history: [
        {
          version: 1,
          content,
          timestamp,
          authorModel,
          commitMessage: 'Initial artifact generation'
        }
      ]
    };

    this.artifacts = [newItem, ...this.artifacts];
    this.notify();
    return newItem;
  }

  public updateArtifact(id: string, content: string, commitMessage?: string, authorModel?: string) {
    this.artifacts = this.artifacts.map(a => {
      if (a.id === id) {
        const nextVersion = a.version + 1;
        const timestamp = new Date().toLocaleTimeString();
        const existingHistory = a.history || [
          {
            version: a.version,
            content: a.content,
            timestamp: a.createdAt,
            authorModel: a.authorModel,
            commitMessage: 'Base version'
          }
        ];

        const newRecord = {
          version: nextVersion,
          content,
          timestamp,
          authorModel: authorModel || a.authorModel,
          commitMessage: commitMessage || `Updated version v${nextVersion}`
        };

        return {
          ...a,
          content,
          version: nextVersion,
          history: [...existingHistory, newRecord]
        };
      }
      return a;
    });
    this.notify();
  }

  public removeArtifact(id: string) {
    this.artifacts = this.artifacts.filter(a => a.id !== id);
    this.notify();
  }

  public restoreArtifactVersion(id: string, version: number) {
    const item = this.artifacts.find(a => a.id === id);
    if (!item || !item.history) return;
    const historical = item.history.find(h => h.version === version);
    if (!historical) return;
    this.updateArtifact(id, historical.content, `Restored to version v${version}`);
  }
}

export const artifactManager = new ArtifactManager();
