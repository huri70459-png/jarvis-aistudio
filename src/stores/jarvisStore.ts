/**
 * J.A.R.V.I.S. Centralized Reactive Store (Decoupled State Architecture)
 * 
 * Eliminates monolithic prop-drilling in App.tsx by centralizing high-frequency
 * telemetry, UI drawer/modal states, active workspace tabs, and agent execution logs.
 */

import { create } from 'zustand';
import { 
  EdgeVoiceTelemetry, 
  ZeroTrustTelemetry, 
  MemoryIndexStats, 
  DualLoopCognitiveTelemetry, 
  AgentTaskRecord 
} from '../types';
import { edgeVoicePipeline } from '../utils/edgeVoicePipeline';
import { persistentMemoryEngine } from '../utils/persistentMemoryEngine';
import { zeroTrustIdentityEngine } from '../utils/zeroTrustIdentityEngine';
import { dualLoopLangGraphEngine } from '../utils/dualLoopLangGraphEngine';

interface JarvisStoreState {
  // Navigation & Modals
  activeMainTab: 'hud' | 'workspace' | 'analytics' | 'agents' | 'settings' | 'blueprint';
  setActiveMainTab: (tab: 'hud' | 'workspace' | 'analytics' | 'agents' | 'settings' | 'blueprint') => void;
  
  activeDrawer: 'none' | 'downloads' | 'search' | 'macros' | 'code' | 'audit';
  setActiveDrawer: (drawer: 'none' | 'downloads' | 'search' | 'macros' | 'code' | 'audit') => void;
  
  // Modals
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

  // Telemetry Subscriptions
  voiceTelemetry: EdgeVoiceTelemetry;
  zeroTrustTelemetry: ZeroTrustTelemetry;
  memoryStats: MemoryIndexStats;
  dualLoopTelemetry: DualLoopCognitiveTelemetry;

  // Initialization & Sync
  initListeners: () => () => void;

  
  // System status flags
  isSystemOnline: boolean;
  toggleSystemOnline: () => void;
  
  // Execution Logs for Terminal
  executionLogs: any[];
  addExecutionLog: (log: any) => void;

  // Pending Auth for Zero Trust
  pendingSecurityAuth: any | null;
  setPendingSecurityAuth: (auth: any | null) => void;

  
  // Active Agent Tasks
  activeTasks: AgentTaskRecord[];
  addAgentTask: (task: AgentTaskRecord) => void;
  updateAgentTaskStatus: (taskId: string, status: AgentTaskRecord['status']) => void;

  // UI/UX & Layout Enhancements (Part 2 Audit)
  ambientGlowMode: 'high' | 'dim';
  toggleAmbientGlowMode: () => void;
  pinnedWidgets: string[];
  togglePinWidget: (widgetId: string) => void;
  widgetOrder: string[];
  reorderWidgets: (newOrder: string[]) => void;
  workspaceMode: 'tactical' | 'minimal' | 'split';
  setWorkspaceMode: (mode: 'tactical' | 'minimal' | 'split') => void;
  dockActiveTool: string | null;
  setDockActiveTool: (tool: string | null) => void;
}

export const useJarvisStore = create<JarvisStoreState>((set, get) => ({
  activeMainTab: 'hud',
  setActiveMainTab: (tab) => set({ activeMainTab: tab }),

  activeDrawer: 'none',
  setActiveDrawer: (drawer) => set({ activeDrawer: drawer }),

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

  voiceTelemetry: edgeVoicePipeline.getTelemetry(),
  zeroTrustTelemetry: zeroTrustIdentityEngine.getTelemetry(),
  memoryStats: persistentMemoryEngine.getMemoryStats(),
  dualLoopTelemetry: dualLoopLangGraphEngine.getTelemetry(),

  
  isSystemOnline: true,
  toggleSystemOnline: () => set((state) => ({ isSystemOnline: !state.isSystemOnline })),

  executionLogs: [],
  addExecutionLog: (log) => set((state) => ({ executionLogs: [...state.executionLogs, log] })),

  pendingSecurityAuth: null,
  setPendingSecurityAuth: (auth) => set({ pendingSecurityAuth: auth }),


  ambientGlowMode: 'high',
  toggleAmbientGlowMode: () => set((state) => ({ ambientGlowMode: state.ambientGlowMode === 'high' ? 'dim' : 'high' })),

  workspaceMode: 'tactical',
  setWorkspaceMode: (mode) => set({ workspaceMode: mode }),

  dockActiveTool: null,
  setDockActiveTool: (tool) => set({ dockActiveTool: tool }),

  pinnedWidgets: ['edgeVoice', 'dualLoop', 'zeroTrust'],
  togglePinWidget: (widgetId) => set((state) => ({
    pinnedWidgets: state.pinnedWidgets.includes(widgetId)
      ? state.pinnedWidgets.filter(id => id !== widgetId)
      : [...state.pinnedWidgets, widgetId]
  })),

  widgetOrder: [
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
    'executiveSummary'
  ],
  reorderWidgets: (newOrder) => set({ widgetOrder: newOrder }),

  activeTasks: [
    {
      id: 'task_091',
      title: 'Real-time Telemetry & Edge VAD Sync',
      status: 'COMPLETED',
      progress: 100,
      agentId: 'agent_core',
      startTime: '12:30:00',
    },
    {
      id: 'task_092',
      title: 'Enterprise Memory IndexedDB Synchronization',
      status: 'RUNNING',
      progress: 78,
      agentId: 'agent_memory',
      startTime: '12:31:15',
    }
  ],

  addAgentTask: (task) => set((state) => ({ activeTasks: [task, ...state.activeTasks] })),
  updateAgentTaskStatus: (taskId, status) => set((state) => ({
    activeTasks: state.activeTasks.map((t) => t.id === taskId ? { ...t, status, progress: status === 'COMPLETED' ? 100 : t.progress } : t)
  })),

  initListeners: () => {
    const unsubVoice = edgeVoicePipeline.subscribeTelemetry((voiceTelemetry) => {
      set({ voiceTelemetry });
    });

    const unsubZT = zeroTrustIdentityEngine.subscribe((zeroTrustTelemetry) => {
      set({ zeroTrustTelemetry });
    });

    
    // WebSocket Telemetry Connection
    let telemetryWs = new WebSocket(`ws://${window.location.host}/api/telemetry`);
    
    telemetryWs.onopen = () => console.log("[JARVIS] Telemetry WS Connected");
    telemetryWs.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        
        if (data.type === 'COGNITIVE_STEP') {
           set((state) => ({
             dualLoopTelemetry: {
               ...state.dualLoopTelemetry,
               currentNode: data.state === 'PLANNING' ? 'LANGGRAPH_PLANNER' : 'EXECUTION',
             }
           }));
        } else if (data.type === 'TOOL_CALL') {
           set((state) => ({
             dualLoopTelemetry: {
               ...state.dualLoopTelemetry,
               currentNode: 'EXECUTION',
             },
             activeTasks: [
               {
                 id: `task_${Date.now()}`,
                 title: `Executing ${data.tool}`,
                 status: 'RUNNING',
                 progress: 50,
                 agentId: 'agent_core',
                 startTime: new Date().toLocaleTimeString(),
               },
               ...state.activeTasks
             ]
           }));
        } else if (data.type === 'TOOL_RESULT') {
           set((state) => ({
             activeTasks: state.activeTasks.map((t, index) => 
               index === 0 ? { ...t, status: 'COMPLETED', progress: 100 } : t
             )
           }));
        } else if (data.type === 'EXECUTION_LOG') {
           get().addExecutionLog(data.log);
        } else if (data.type === 'SECURITY_LOCK') {
           set({ 
             isSecurityMeshOpen: true, 
             pendingSecurityAuth: { authRequestId: data.authRequestId, tool: data.tool, command: data.command, tier: data.tier }
           });
           get().addExecutionLog({ timestamp: new Date().toLocaleTimeString(), source: 'SECURITY', message: `AUTH REQUIRED: ${data.tool} requires ${data.tier} clearance.`, type: 'warn' });
        }

      } catch(e) {}
    };

    telemetryWs.onerror = (err) => console.error("Telemetry WS Error", err);

    const unsubGraph = dualLoopLangGraphEngine.subscribe((dualLoopTelemetry) => {
      set({ dualLoopTelemetry });
    });

    // Periodically sync memory stats
    const memoryInterval = setInterval(() => {
      set({ memoryStats: persistentMemoryEngine.getMemoryStats() });
    }, 3000);

    return () => {
      unsubVoice();
      unsubZT();
      unsubGraph();
      clearInterval(memoryInterval);
    };
  }
}));
