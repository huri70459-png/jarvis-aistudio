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
      version: 1,
      isSandboxed: true,
      authorModel: 'J.A.R.V.I.S. Cognitive Engine'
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
      authorModel: 'DeepSeek-V3-Reasoner'
    },
    {
      id: 'art_2',
      title: 'Enterprise Security Mesh Policy (Rego)',
      type: 'CODE',
      content: `package jarvis.security

default allow = false

allow {
    input.securityTier <= 2
    input.tpmAttestationValid == true
}
`,
      language: 'rego',
      createdAt: new Date(Date.now() - 1200000).toLocaleTimeString(),
      version: 2,
      isSandboxed: true,
      authorModel: 'Qwen2.5-32B-Instruct'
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
    const newItem: ArtifactItem = {
      id: `art_${Date.now()}`,
      title,
      type,
      content,
      language: language || (type === 'D3_CHART' ? 'javascript' : type === 'CODE' ? 'typescript' : 'markdown'),
      createdAt: new Date().toLocaleTimeString(),
      version: 1,
      isSandboxed: true,
      authorModel,
    };

    this.artifacts = [newItem, ...this.artifacts];
    this.notify();
    return newItem;
  }

  public updateArtifact(id: string, content: string) {
    this.artifacts = this.artifacts.map(a => {
      if (a.id === id) {
        return { ...a, content, version: a.version + 1 };
      }
      return a;
    });
    this.notify();
  }

  public removeArtifact(id: string) {
    this.artifacts = this.artifacts.filter(a => a.id !== id);
    this.notify();
  }
}

export const artifactManager = new ArtifactManager();
