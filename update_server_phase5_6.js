const fs = require('fs');

let serverCode = fs.readFileSync('server.ts', 'utf8');

// 1. Add Auth handling logic and EXECUTION_LOG broadcasting
const authLogic = `
const pendingAuths = new Map<string, {resolve: (allowed: boolean) => void}>();
function requestAuthFromClient(tool: string, command: string, tier: string): Promise<boolean> {
  return new Promise((resolve) => {
    const authRequestId = \`auth_\${Date.now()}_\${Math.random().toString(36).substring(7)}\`;
    pendingAuths.set(authRequestId, { resolve });
    broadcastTelemetry({
      type: "SECURITY_LOCK",
      authRequestId,
      tool,
      command,
      tier
    });
  });
}

export function handleAuthResponse(authRequestId: string, pin: string) {
  const auth = pendingAuths.get(authRequestId);
  if (auth) {
    const allowed = (pin === "0000" || pin === "1234");
    auth.resolve(allowed);
    pendingAuths.delete(authRequestId);
  }
}
`;

serverCode = serverCode.replace('export function broadcastTelemetry(event: any) {', authLogic + '\nexport function broadcastTelemetry(event: any) {');

// 2. Update WebSocket server connection to listen for messages
const wsUpdate = `
  const telemetryWss = new WebSocketServer({ server, path: "/api/telemetry" });
  telemetryWss.on("connection", (ws: WebSocket) => {
    telemetryClients.add(ws);
    ws.on("message", (message: string) => {
      try {
        const data = JSON.parse(message.toString());
        if (data.type === 'AUTH_RESPONSE') {
          handleAuthResponse(data.authRequestId, data.pin);
        }
      } catch (e) {}
    });
    ws.on("close", () => telemetryClients.delete(ws));
  });
`;

serverCode = serverCode.replace(/const telemetryWss = new WebSocketServer\(\{ server, path: "\/api\/telemetry" \}\);\s*telemetryWss\.on\("connection", \(ws: WebSocket\) => \{\s*telemetryClients\.add\(ws\);\s*ws\.on\("close", \(\) => telemetryClients\.delete\(ws\)\);\s*\}\);/m, wsUpdate);


// 3. Inject Security checks in the function calling loop
// We need to replace the Promise.all(functionCalls.map(async (call) => { ... })) block

const fnExecutionOld = 'const functionResponses = await Promise.all(functionCalls.map(async (call) => {';

// Let's use string manipulation to find and replace the body of the functionResponse mapping.
// Actually, I can just replace the whole app.post("/api/jarvis/process") again.

