const fs = require('fs');
let serverCode = fs.readFileSync('server.ts', 'utf8');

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
serverCode = serverCode.replace(/const telemetryWss = new WebSocketServer\(\{ server, path: "\/api\/telemetry" \}\);[\s\S]*?telemetryClients\.delete\(ws\)\);\s*\}\);/, wsUpdate);


// Replace the execution block to include OPA check and EXECUTION_LOG broadcasts
const newFunctionCallMap = `
      const functionResponses = await Promise.all(functionCalls.map(async (call) => {
        const fnName = call.name;
        const args = call.args;

        broadcastTelemetry({ type: "TOOL_CALL", tool: fnName, args, message: \`Executing \${fnName}...\` });
        
        let fnResult = {};
        let status = "completed";
        let tier = "TIER_1_SAFE";
        let requiresAuth = false;

        const broadcastLog = (source: string, message: string, type: string) => {
            const log = { timestamp: new Date().toLocaleTimeString(), source, message, type };
            executionLogs.push(log);
            broadcastTelemetry({ type: "EXECUTION_LOG", log });
        };

        if (fnName === "execute_os_command") {
          const lowerCmd = (args.command || "").toLowerCase();
          if (lowerCmd.includes('rm ') || lowerCmd.includes('del') || lowerCmd.includes('drop') || lowerCmd.includes('reboot') || lowerCmd.includes('sudo') || lowerCmd.includes('mv ')) {
             tier = "TIER_3_CRITICAL_ADMIN";
             requiresAuth = true;
          } else {
             tier = "TIER_1_SAFE";
          }
        } else if (fnName === "write_file") {
          tier = "TIER_2_VOICE_CONFIRM";
          requiresAuth = true;
        }

        if (requiresAuth) {
           broadcastLog("SECURITY", \`OPA Governance: \${fnName} requires \${tier} auth. Suspending LLM loop...\`, "warn");
           const allowed = await requestAuthFromClient(fnName, JSON.stringify(args), tier);
           if (!allowed) {
              broadcastLog("SECURITY", \`Guardian Consensus REJECTED \${fnName}.\`, "error");
              return { name: fnName, response: { error: "Execution blocked by Guardian Consensus. User rejected or invalid PIN." } };
           }
           broadcastLog("SECURITY", \`Guardian Consensus APPROVED \${fnName}.\`, "success");
        }

        if (fnName === "execute_os_command") {
          const cmd = args.command;
          try {
            const output = child_process.execSync(cmd, { encoding: 'utf-8', timeout: 15000 });
            fnResult = { output: output.slice(0, 1500) };
            broadcastLog("EXECUTION", \`Ran OS command: \${cmd}\`, "success");
          } catch (e) {
            fnResult = { error: e.toString() };
            status = "error";
          }
        } else if (fnName === "read_file_system") {
          try {
            const stats = fs.statSync(args.path);
            if (stats.isDirectory()) {
              const files = fs.readdirSync(args.path);
              fnResult = { type: "directory", files: files.slice(0, 50) };
            } else {
              const content = fs.readFileSync(args.path, "utf-8");
              fnResult = { type: "file", content: content.slice(0, 2000) };
            }
            broadcastLog("EXECUTION", \`Read path: \${args.path}\`, "success");
          } catch (e) {
            fnResult = { error: e.toString() };
            status = "error";
          }
        } else if (fnName === "write_file") {
          try {
            fs.writeFileSync(args.path, args.content, "utf-8");
            fnResult = { success: true, message: \`File written to \${args.path}\` };
            broadcastLog("EXECUTION", \`Wrote file: \${args.path}\`, "success");
          } catch (e) {
            fnResult = { error: e.toString() };
            status = "error";
          }
        } else if (fnName === "search_web") {
           try {
              broadcastLog("BROWSER", \`Headless browser initiating: \${args.action} for \${args.queryOrUrl}\`, "success");
              const browser = await chromium.launch({ headless: true });
              const page = await browser.newPage();
              let content = "";
              if (args.action === 'navigate' || args.queryOrUrl.startsWith('http')) {
                 await page.goto(args.queryOrUrl.startsWith('http') ? args.queryOrUrl : \`https://\${args.queryOrUrl}\`, { waitUntil: 'networkidle' });
                 content = await page.evaluate(() => document.body.innerText);
              } else {
                 await page.goto(\`https://duckduckgo.com/?q=\${encodeURIComponent(args.queryOrUrl)}\`);
                 await page.waitForSelector('.react-results--main', { timeout: 10000 }).catch(() => {});
                 content = await page.evaluate(() => document.body.innerText);
              }
              const title = await page.title();
              await browser.close();
              fnResult = { title, content: content.slice(0, 2000) };
           } catch (e) {
              fnResult = { error: e.toString() };
              status = "error";
           }
        } else if (fnName === "create_github_issue") {
            fnResult = { error: "GitHub token not configured, simulated issue creation failed." };
            status = "error";
            broadcastLog("GITHUB", \`Create issue in \${args.repo} failed (No Token)\`, "error");
        } else if (fnName === "read_log_file") {
            try {
              const cmd = \`tail -n \${args.lines || 100} "\${args.logName}"\`;
              const output = child_process.execSync(cmd, { encoding: 'utf-8', timeout: 5000 });
              fnResult = { output: output.slice(0, 2000) };
              broadcastLog("EXECUTION", \`Read log: \${args.logName}\`, "success");
            } catch (e) {
              fnResult = { error: e.toString() };
              status = "error";
            }
        }

        taskQueue.push({
          id: \`step_\${iterations}_\${fnName}\`,
          stepNumber: iterations + 1,
          actionType: "OS_CONTROL",
          description: \`Executing \${fnName}\`,
          commandOrSelector: JSON.stringify(args),
          status,
          securityTier: tier,
          output: JSON.stringify(fnResult).slice(0, 50)
        });

        broadcastTelemetry({ type: "TOOL_RESULT", tool: fnName, result: fnResult });

        return { name: fnName, response: fnResult };
      }));
`;
serverCode = serverCode.replace(/const functionResponses = await Promise\.all\(functionCalls\.map\(async \(call\) => \{[\s\S]*?return \{ name: fnName, response: fnResult \};\s*\}\)\);/, newFunctionCallMap);

fs.writeFileSync('server.ts', serverCode);
