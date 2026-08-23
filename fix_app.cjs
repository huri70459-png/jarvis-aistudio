const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const oldBlock = `  const handleDenyAction = () => {
    if (pendingSecurityAuth) {
      const ws = new WebSocket(\`ws://\${window.location.host}/api/telemetry\`);
      ws.onopen = () => {
        ws.send(JSON.stringify({ type: 'AUTH_RESPONSE', authRequestId: pendingSecurityAuth.authRequestId, pin: "REJECTED" }));
        ws.close();
      };
      setSecurityMeshOpen(false);
      setPendingSecurityAuth(null);
    }
  };
  };

  // Emergency Halt Kill-Switch
    if (isEmergencyHalt) {`;

const newBlock = `  const handleDenyAction = () => {
    if (pendingSecurityAuth) {
      const ws = new WebSocket(\`ws://\${window.location.host}/api/telemetry\`);
      ws.onopen = () => {
        ws.send(JSON.stringify({ type: 'AUTH_RESPONSE', authRequestId: pendingSecurityAuth.authRequestId, pin: "REJECTED" }));
        ws.close();
      };
      setSecurityMeshOpen(false);
      setPendingSecurityAuth(null);
    }
  };

  // Emergency Halt Kill-Switch
  const handleTriggerEmergencyHalt = () => {
    if (isEmergencyHalt) {`;

code = code.replace(oldBlock, newBlock);
fs.writeFileSync('src/App.tsx', code);
