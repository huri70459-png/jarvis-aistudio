# J.A.R.V.I.S. Master Technical Specification (v4.0)

This document provides the exhaustive technical blueprint, stack details, and system wiring for the J.A.R.V.I.S. Command Core and Autonomous Agent.

---

## 1. System Architecture: The "Cloud-Virtual" Hybrid
J.A.R.V.I.S. operates on a **Virtualized Node Architecture**. Actions are processed in a secure Cloud Run container, while tactical execution is simulated within a "Virtual Tactical Node" to ensure zero-risk to the user's physical hardware.

### 🧬 Logical Layers
1. **Perception Layer**: Voice (Deepgram) and Text (Vite/React) input streams.
2. **Reasoning Core**: Gemini-powered NLU for intent extraction and tool selection.
3. **Governance Gate**: OPA-inspired security middleware checking PIN-auth and action tiers.
4. **Action/Actuator Layer**: Playwright-simulated browser nodes and local-first data persistence.
5. **Feedback Loop**: Real-time telemetry, audible alerts, and the Tactical Remote View.

---

## 2. Technical Stack (The "Build")

| Component | Technology | Role |
|:---|:---|:---|
| **Frontend Framework** | React 18 + Vite | High-performance SPA architecture. |
| **Styling Engine** | Tailwind CSS | Utility-first responsive design. |
| **Animation Core** | Framer Motion (motion/react) | Hardware-accelerated UI transitions. |
| **Icons & UI Elements**| Lucide-React | Consistent vector iconography. |
| **AI Integration** | Gemini API / Google GenAI | Multi-modal reasoning and tool-use. |
| **Voice Processing** | Deepgram Nova-2 | Low-latency speech-to-text. |
| **Data Visualization** | D3.js / Recharts | Real-time system telemetry and graphs. |
| **Backend Server** | Express.js (Node.js) | API routing and AI proxying. |
| **Persistence** | LocalStorage / Artifact Index | Secure client-side data state. |

---

## 3. The "Wiring" (Data Flow)

### 📡 Command Execution Pipeline
1. **Input**: User speaks "Jarvis, open YouTube."
2. **Streaming**: Voice data is piped to `edgeVoicePipeline.ts`.
3. **Intent**: Gemini analyzes text -> returns `intent: WEB_NAV`, `params: { url: 'youtube.com' }`.
4. **Security Check**: `securityPinManager.ts` identifies if action is TIER_1 (Safe) or TIER_3 (Critical).
5. **Auth**: If Tier 3, `SecurityMeshModal.tsx` intercepts execution until PIN `0000` is validated.
6. **Execution**: `osActuatorEngine.ts` triggers the `VirtualBrowser.tsx` state machine.
7. **Visualization**: The Remote Desktop Simulator begins the mouse movement and Edge launch sequence.

### ✂️ Snipping Tool Pipeline
1. **Trigger**: `Ctrl + Shift + S` or Voice Command.
2. **Capture**: `SnippingTool.tsx` uses `getDisplayMedia()` to intercept frame buffer.
3. **Processing**: Frame is sent to Gemini Vision for OCR/Table/Code extraction.
4. **Persistence**: Extracted data is mapped to `JarvisArtifact` and stored in the `ArtifactManager`.

---

## 4. Security & Permissions Framework
J.A.R.V.I.S. utilizes a **Zero-Trust Command Mesh**.

- **Tier 1 (Public)**: Web search, basic UI changes, telemetry view.
- **Tier 2 (Internal)**: Note creation, artifact management, data reading.
- **Tier 3 (Admin)**: File deletion, Remote Access emulation, API configuration.
- **Fail-Safe**: Any OPA policy violation triggers the `unauthorized_access` audible siren and an Emergency Halt.

---

## 5. Build & Environment Info
- **Main Entry**: `src/main.tsx`
- **Primary Logic**: `src/App.tsx` (Cognitive State Controller)
- **Port Binding**: 3000 (Cloud Ingress)
- **HMR**: Disabled (Agentic Stability Mode)
- **Build Command**: `npm run build` (Vite + Esbuild for server)

---

## 🛰️ J.A.R.V.I.S. HUD Status Codes
- **V-NODE 01**: Cloud Execution Active.
- **LOCAL LINK**: DISCONNECTED (Sandbox Security Active).
- **AXIS STABLE**: Actuator responsiveness < 50ms.
- **TIER 3 GATE**: Authentication Required for Admin Authority.
