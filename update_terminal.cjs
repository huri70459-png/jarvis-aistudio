const fs = require('fs');
let code = fs.readFileSync('src/components/RealtimeTerminalLog.tsx', 'utf8');

if (!code.includes("import { useJarvisStore } from '../stores/jarvisStore'")) {
    code = code.replace("import { playSoundEffect } from '../utils/soundEffects';", "import { playSoundEffect } from '../utils/soundEffects';\nimport { useJarvisStore } from '../stores/jarvisStore';");
}

code = code.replace("const [historyIndex, setHistoryIndex] = useState(-1);", "const [historyIndex, setHistoryIndex] = useState(-1);\n  const globalExecutionLogs = useJarvisStore(state => state.executionLogs);");

const effectCode = `
  useEffect(() => {
    if (isPaused) return;
    const newEntries = globalExecutionLogs.map((log, idx) => ({
      id: \`\${Date.now()}-\${idx}\`,
      timestamp: log.timestamp || new Date().toLocaleTimeString(),
      source: log.source,
      message: log.message,
      type: log.type,
    }));
    setLogs((prev) => {
      const existingIds = new Set(prev.map((l) => l.message + l.timestamp));
      const filteredNew = newEntries.filter((l) => !existingIds.has(l.message + l.timestamp));
      if (filteredNew.length > 0 && soundEnabled) {
        playSoundEffect('heartbeat', soundEnabled);
      }
      return [...prev, ...filteredNew];
    });
  }, [globalExecutionLogs, isPaused, soundEnabled]);
`;

code = code.replace(/  \/\/ Update logs when new cognitive state execution logs arrive[\s\S]*?  \}, \[cognitiveState, isPaused, soundEnabled\]\);/m, effectCode);

fs.writeFileSync('src/components/RealtimeTerminalLog.tsx', code);
