const fs = require('fs');

let storeCode = fs.readFileSync('src/stores/jarvisStore.ts', 'utf8');

const wsListenerCode = `
    // WebSocket Telemetry Connection
    let telemetryWs = new WebSocket(\`ws://\${window.location.host}/api/telemetry\`);
    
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
        }
      } catch(e) {}
    };

    telemetryWs.onerror = (err) => console.error("Telemetry WS Error", err);
`;

storeCode = storeCode.replace('const unsubGraph = dualLoopLangGraphEngine.subscribe((dualLoopTelemetry) => {', wsListenerCode + '\n    const unsubGraph = dualLoopLangGraphEngine.subscribe((dualLoopTelemetry) => {');

fs.writeFileSync('src/stores/jarvisStore.ts', storeCode);
