const fs = require('fs');

let serverCode = fs.readFileSync('server.ts', 'utf8');

// 1. Add Telemetry WS logic
const wsSetup = `
const telemetryClients = new Set<WebSocket>();
export function broadcastTelemetry(event: any) {
  const message = JSON.stringify(event);
  for (const client of telemetryClients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  }
}
`;

serverCode = serverCode.replace('const app = express();', wsSetup + '\nconst app = express();');

const wsInit = `
  const telemetryWss = new WebSocketServer({ server, path: "/api/telemetry" });
  telemetryWss.on("connection", (ws: WebSocket) => {
    telemetryClients.add(ws);
    ws.on("close", () => telemetryClients.delete(ws));
  });
`;

serverCode = serverCode.replace('const wss = new WebSocketServer({ server, path: "/live" });', wsInit + '\n  const wss = new WebSocketServer({ server, path: "/live" });');

fs.writeFileSync('server.ts', serverCode);
