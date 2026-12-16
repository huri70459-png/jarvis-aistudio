/**
 * J.A.R.V.I.S. Centralized Reactive Store — HARDENED v2
 *
 * Changes from v1:
 * - WebSocket uses wss:// on HTTPS (fixes prod mixed-content block on Vercel)
 * - Auto-reconnect with exponential backoff (max 30s)
 * - Proper WS close on cleanup (was leaking)
 * - executionLogs capped at 500 entries (was unbounded → OOM)
 * - activeTasks starts empty (removed fake seeded task_091/092)
 * - Added `phase` field for landing↔os routing
 * - Added `shaderTint` for unified color system
 * - User prefs persisted via zustand/middleware persist (NOT telemetry/logs)
 */

import { create } from 'zustand';
import { persist, devtools } from 'zustand/middleware';
import {
  EdgeVoiceTelemetry,
  ZeroTrustTelemetry,
  MemoryIndexStats,
  DualLoopCognitiveTelemetry,
  AgentTaskRecord,
} from '../types';
import { edgeVoicePipeline } from '../utils/edgeVoicePipeline';
import { persistentMemoryEngine } from '../utils/persistentMemoryEngine';
import { zeroTrustIdentityEngine } from '../utils/zeroTrustIdentityEngine';
import { dualLoopLangGraphEngine } from '../utils/dualLoopLangGraphEngine';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------
const MAX_EXECUTION_LOGS = 500;
const WS_RECONNECT_BASE_MS = 1000;
const WS_RECONNECT_MAX_MS = 30_000;

// ---------------------------------------------------------------------------
// Store interface
// ---------------------------------------------------------------------------
interface JarvisStoreState {
  // --- Phase routing (new) ---
  phase: 'boot' | 'landing' | 'os';
  setPhase: (phase: 'boot' | 'landing' | 'os') => void;

  // --- Navigation & Modals ---
  activeMainTab: 'hud' | 'workspace' | 'analytics' | 'agents' | 'settings' | 'blueprint';
  setActiveMainTab: (tab: JarvisStoreState['activeMainTab']) => void;

  activeDrawer: 'none' | 'downloads' | 'search' | 'macros' | 'code' | 'audit';
  setActiveDrawer: (drawer: JarvisStoreState['activeDrawer']) => void;

  isSettingsOpen: boolean;
  setSettingsOpen: (open: boolean) => void;
  isAiCapabilitiesOpen: boolean;
  setAiCapabilitiesOpen: (open: boolean) => void;
  isSecurityMeshOpen: boolean;
  setSecurityMeshOpen: (open: boolean) => void;
  isUnifiedSearchOpen: boolean;
  setUnifiedSearchOpen: (open: boolean) => void;
  isShortcutGuideOpen: boolean;
  setShortcutGuideOpen: (open: boolean) => void;
  isConsolidatedNotificationOpen: boolean;
  setConsolidatedNotificationOpen: (open: boolean) => void;
  isUserDeveloperGuideOpen: boolean;
  setuserDeveloperGuideOpen: (open: boolean) => void;

  // --- Telemetry Subscriptions ---
  voiceTelemetry: EdgeVoiceTelemetry;
  zeroTrustTelemetry: ZeroTrustTelemetry;
  memoryStats: MemoryIndexStats;
  dualLoopTelemetry: DualLoopCognitiveTelemetry;

  // --- System status ---
  isSystemOnline: boolean;
  toggleSystemOnline: () => void;

  // --- Execution Logs (bounded) ---
  executionLogs: any[];
  addExecutionLog: (log: any) => void;
  clearExecutionLogs: () => void;

  // --- Pending Auth & In-Memory Server Session Token (never persisted to storage) ---
  pendingSecurityAuth: any | null;
  setPendingSecurityAuth: (auth: any | null) => void;
  authToken: string | null;
  authTier: 'TIER_1' | 'TIER_2' | 'TIER_3' | null;
  setAuthToken: (token: string | null, tier?: 'TIER_1' | 'TIER_2' | 'TIER_3' | null) => void;
  clearAuth: () => void;

  // --- Agent Tasks (no fake seeds) ---
  activeTasks: AgentTaskRecord[];
  addAgentTask: (task: AgentTaskRecord) => void;
  updateAgentTaskStatus: (taskId: string, status: AgentTaskRecord['status']) => void;
  clearCompletedTasks: () => void;

  // --- UI/UX & Layout ---
  ambientGlowMode: 'high' | 'dim';
  toggleAmbientGlowMode: () => void;
  pinnedWidgets: string[];
  togglePinWidget: (widgetId: string) => void;
  widgetOrder: string[];
  reorderWidgets: (newOrder: string[]) => void;
  workspaceMode: 'tactical' | 'minimal' | 'split';
  setWorkspaceMode: (mode: JarvisStoreState['workspaceMode']) => void;
  dockActiveTool: string | null;
  setDockActiveTool: (tool: string | null) => void;

  // --- Unified shader tint (new) ---
  shaderTint: string; // hex, e.g. '#E8A33D'
  setShaderTint: (hex: string) => void;

  // --- Lifecycle ---
  initListeners: () => () => void;
}

// ---------------------------------------------------------------------------
// Default widget order (preserved from v1)
// ---------------------------------------------------------------------------
const DEFAULT_WIDGET_ORDER = [
  'edgeVoice',
  'foveatedAx',
  'dualLoop',
  'mcpClientBridge',
  'opaGovernance',
  'persistentMemory',
  'webRtcAudio',
  'artifactCanvas',
  'eqAcoustic',
  'webGpuSlm',
  'predictiveIntent',
  'agentSwarm',
  'osActuator',
  'enterpriseGraph',
  'cronBroker',
  'zeroTrust',
  'systemOptimizer',
  'guardianConsensus',
  'executiveSummary',
];

// ---------------------------------------------------------------------------
// Store creation
// ---------------------------------------------------------------------------
export const useJarvisStore = create<JarvisStoreState>()(
  devtools(
    persist(
      (set, get) => ({
        // --- Phase ---
        phase: 'landing',
        setPhase: (phase) => set({ phase }),

        // --- Navigation ---
        activeMainTab: 'hud',
        setActiveMainTab: (tab) => set({ activeMainTab: tab }),

        activeDrawer: 'none',
        setActiveDrawer: (drawer) => set({ activeDrawer: drawer }),

        // --- Modals ---
        isSettingsOpen: false,
        setSettingsOpen: (open) => set({ isSettingsOpen: open }),
        isAiCapabilitiesOpen: false,
        setAiCapabilitiesOpen: (open) => set({ isAiCapabilitiesOpen: open }),
        isSecurityMeshOpen: false,
        setSecurityMeshOpen: (open) => set({ isSecurityMeshOpen: open }),
        isUnifiedSearchOpen: false,
        setUnifiedSearchOpen: (open) => set({ isUnifiedSearchOpen: open }),
        isShortcutGuideOpen: false,
        setShortcutGuideOpen: (open) => set({ isShortcutGuideOpen: open }),
        isConsolidatedNotificationOpen: false,
        setConsolidatedNotificationOpen: (open) => set({ isConsolidatedNotificationOpen: open }),
        isUserDeveloperGuideOpen: false,
        setuserDeveloperGuideOpen: (open) => set({ isUserDeveloperGuideOpen: open }),

        // --- Telemetry (initial snapshot) ---
        voiceTelemetry: edgeVoicePipeline.getTelemetry(),
        zeroTrustTelemetry: zeroTrustIdentityEngine.getTelemetry(),
        memoryStats: persistentMemoryEngine.getMemoryStats(),
        dualLoopTelemetry: dualLoopLangGraphEngine.getTelemetry(),

        // --- System ---
        isSystemOnline: true,
        toggleSystemOnline: () => set((s) => ({ isSystemOnline: !s.isSystemOnline })),

        // --- Execution Logs (bounded) ---
        executionLogs: [],
        addExecutionLog: (log) =>
          set((s) => ({
            executionLogs: [...s.executionLogs.slice(-(MAX_EXECUTION_LOGS - 1)), log],
          })),
        clearExecutionLogs: () => set({ executionLogs: [] }),

        // --- Pending Auth & In-Memory Server Session Token ---
        pendingSecurityAuth: null,
        setPendingSecurityAuth: (auth) => set({ pendingSecurityAuth: auth }),
        authToken: null,
        authTier: null,
        setAuthToken: (token, tier = null) =>
          set((s) => ({
            authToken: token,
            authTier: token ? (tier ?? s.authTier) : null,
          })),
        clearAuth: () => set({ authToken: null, authTier: null }),

        // --- Agent Tasks (no fake seeds) ---
        activeTasks: [],
        addAgentTask: (task) => set((s) => ({ activeTasks: [task, ...s.activeTasks] })),
        updateAgentTaskStatus: (taskId, status) =>
          set((s) => ({
            activeTasks: s.activeTasks.map((t) =>
              t.id === taskId
                ? { ...t, status, progress: status === 'COMPLETED' ? 100 : t.progress }
                : t
            ),
          })),
        clearCompletedTasks: () =>
          set((s) => ({
            activeTasks: s.activeTasks.filter((t) => t.status !== 'COMPLETED'),
          })),

        // --- UI/UX ---
        ambientGlowMode: 'high',
        toggleAmbientGlowMode: () =>
          set((s) => ({ ambientGlowMode: s.ambientGlowMode === 'high' ? 'dim' : 'high' })),

        pinnedWidgets: ['edgeVoice', 'dualLoop', 'zeroTrust'],
        togglePinWidget: (widgetId) =>
          set((s) => ({
            pinnedWidgets: s.pinnedWidgets.includes(widgetId)
              ? s.pinnedWidgets.filter((id) => id !== widgetId)
              : [...s.pinnedWidgets, widgetId],
          })),

        widgetOrder: DEFAULT_WIDGET_ORDER,
        reorderWidgets: (newOrder) => set({ widgetOrder: newOrder }),

        workspaceMode: 'tactical',
        setWorkspaceMode: (mode) => set({ workspaceMode: mode }),

        dockActiveTool: null,
        setDockActiveTool: (tool) => set({ dockActiveTool: tool }),

        // --- Shader tint ---
        shaderTint: '#E8A33D',
        setShaderTint: (hex) => set({ shaderTint: hex }),

        // --- Lifecycle: WebSocket + subscriptions ---
        initListeners: () => {
          const unsubVoice = edgeVoicePipeline.subscribeTelemetry((voiceTelemetry) => {
            set({ voiceTelemetry });
          });

          const unsubZT = zeroTrustIdentityEngine.subscribe((zeroTrustTelemetry) => {
            set({ zeroTrustTelemetry });
          });

          const unsubGraph = dualLoopLangGraphEngine.subscribe((dualLoopTelemetry) => {
            set({ dualLoopTelemetry });
          });

          // ----- Hardened WebSocket -----
          const proto =
            typeof window !== 'undefined' && window.location.protocol === 'https:'
              ? 'wss:'
              : 'ws:';

          let telemetryWs: WebSocket | null = null;
          let connectTimer: ReturnType<typeof setTimeout> | null = null;
          let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
          let backoffMs = WS_RECONNECT_BASE_MS;
          let closed = false;

          const connect = () => {
            if (closed || typeof window === 'undefined') return;
            try {
              telemetryWs = new WebSocket(
                `${proto}//${window.location.host}/api/telemetry`
              );
            } catch {
              scheduleReconnect();
              return;
            }

            telemetryWs.onopen = () => {
              if (closed) {
                telemetryWs?.close();
                return;
              }
              backoffMs = WS_RECONNECT_BASE_MS; // reset on success
            };

            telemetryWs.onmessage = (event) => {
              try {
                const data = JSON.parse(event.data);

                if (data.type === 'COGNITIVE_STEP') {
                  set((s) => ({
                    dualLoopTelemetry: {
                      ...s.dualLoopTelemetry,
                      currentNode: data.state === 'PLANNING' ? 'LANGGRAPH_PLANNER' : 'EXECUTION',
                    },
                  }));
                } else if (data.type === 'TOOL_CALL') {
                  set((s) => ({
                    dualLoopTelemetry: { ...s.dualLoopTelemetry, currentNode: 'EXECUTION' },
                    activeTasks: [
                      {
                        id: `task_${Date.now()}`,
                        title: `Executing ${data.tool}`,
                        status: 'RUNNING',
                        progress: 50,
                        agentId: 'agent_core',
                        startTime: new Date().toLocaleTimeString(),
                      },
                      ...s.activeTasks,
                    ],
                  }));
                } else if (data.type === 'TOOL_RESULT') {
                  set((s) => ({
                    activeTasks: s.activeTasks.map((t, i) =>
                      i === 0 ? { ...t, status: 'COMPLETED', progress: 100 } : t
                    ),
                  }));
                } else if (data.type === 'EXECUTION_LOG') {
                  get().addExecutionLog(data.log);
                } else if (data.type === 'SECURITY_LOCK') {
                  set({
                    isSecurityMeshOpen: true,
                    pendingSecurityAuth: {
                      authRequestId: data.authRequestId,
                      tool: data.tool,
                      command: data.command,
                      tier: data.tier,
                    },
                  });
                  get().addExecutionLog({
                    timestamp: new Date().toLocaleTimeString(),
                    source: 'SECURITY',
                    message: `AUTH REQUIRED: ${data.tool} requires ${data.tier} clearance.`,
                    type: 'warn',
                  });
                }
              } catch {
                // Silently ignore malformed frames — do not crash the store
              }
            };

            telemetryWs.onerror = () => {
              // Handled cleanly via onclose exponential backoff
            };

            telemetryWs.onclose = () => {
              if (!closed) {
                scheduleReconnect();
              }
            };
          };

          const scheduleReconnect = () => {
            if (closed || reconnectTimer) return;
            reconnectTimer = setTimeout(() => {
              reconnectTimer = null;
              backoffMs = Math.min(backoffMs * 2, WS_RECONNECT_MAX_MS);
              connect();
            }, backoffMs);
          };

          // Defer initial connect slightly so React StrictMode double-mount cancels cleanly before opening a socket
          connectTimer = setTimeout(() => {
            connectTimer = null;
            connect();
          }, 50);

          // ----- Memory stats poll -----
          const memoryInterval = setInterval(() => {
            set({ memoryStats: persistentMemoryEngine.getMemoryStats() });
          }, 3000);

          // ----- Cleanup (StrictMode-safe) -----
          return () => {
            closed = true;
            if (connectTimer) clearTimeout(connectTimer);
            if (reconnectTimer) clearTimeout(reconnectTimer);
            if (telemetryWs) {
              const ws = telemetryWs;
              ws.onmessage = null;
              ws.onerror = null;
              ws.onclose = null;
              if (ws.readyState === WebSocket.OPEN) {
                ws.onopen = null;
                ws.close();
              } else if (ws.readyState === WebSocket.CONNECTING) {
                ws.onopen = () => ws.close();
              }
              telemetryWs = null;
            }
            unsubVoice();
            unsubZT();
            unsubGraph();
            clearInterval(memoryInterval);
          };
        },
      }),
      {
        name: 'jarvis-os-prefs',
        // Persist ONLY user preferences. NEVER persist telemetry, logs, or tasks.
        partialize: (state) => ({
          phase: state.phase,
          activeMainTab: state.activeMainTab,
          ambientGlowMode: state.ambientGlowMode,
          pinnedWidgets: state.pinnedWidgets,
          widgetOrder: state.widgetOrder,
          workspaceMode: state.workspaceMode,
          dockActiveTool: state.dockActiveTool,
          shaderTint: state.shaderTint,
        }),
        version: 2, // bump when shape changes
      }
    ),
    { name: 'JarvisStore', enabled: process.env.NODE_ENV === 'development' }
  )
);
