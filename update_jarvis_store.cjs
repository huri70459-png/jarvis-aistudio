const fs = require('fs');
let storeCode = fs.readFileSync('src/stores/jarvisStore.ts', 'utf8');

const newTypes = `
  // System status flags
  isSystemOnline: boolean;
  toggleSystemOnline: () => void;
  
  // Execution Logs for Terminal
  executionLogs: any[];
  addExecutionLog: (log: any) => void;

  // Pending Auth for Zero Trust
  pendingSecurityAuth: any | null;
  setPendingSecurityAuth: (auth: any | null) => void;
`;
storeCode = storeCode.replace(/\/\/ System status flags[\s\S]*?toggleSystemOnline: \(\) => void;/m, newTypes);

const newInitialState = `
  isSystemOnline: true,
  toggleSystemOnline: () => set((state) => ({ isSystemOnline: !state.isSystemOnline })),

  executionLogs: [],
  addExecutionLog: (log) => set((state) => ({ executionLogs: [...state.executionLogs, log] })),

  pendingSecurityAuth: null,
  setPendingSecurityAuth: (auth) => set({ pendingSecurityAuth: auth }),
`;
storeCode = storeCode.replace(/isSystemOnline: true,[\s\S]*?toggleSystemOnline: \(\) => set\(\(state\) => \(\{ isSystemOnline: !state\.isSystemOnline \}\)\),/m, newInitialState);

const newWsListener = `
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
                 id: \`task_\${Date.now()}\`,
                 title: \`Executing \${data.tool}\`,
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
           get().addExecutionLog({ timestamp: new Date().toLocaleTimeString(), source: 'SECURITY', message: \`AUTH REQUIRED: \${data.tool} requires \${data.tier} clearance.\`, type: 'warn' });
        }
`;

storeCode = storeCode.replace(/if \(data\.type === 'COGNITIVE_STEP'\) \{[\s\S]*?\} else if \(data\.type === 'TOOL_RESULT'\) \{[\s\S]*?\}\s*\} catch\(e\)/m, newWsListener + '\n      } catch(e)');

fs.writeFileSync('src/stores/jarvisStore.ts', storeCode);
