const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Update state destructuring to get the security state
const newUseJarvisStore = `
  const {
    activeMainTab, setActiveMainTab,
    activeDrawer, setActiveDrawer,
    voiceTelemetry, zeroTrustTelemetry,
    isSettingsOpen, setSettingsOpen,
    isShortcutGuideOpen, setShortcutGuideOpen,
    isUserDeveloperGuideOpen, setuserDeveloperGuideOpen,
    isConsolidatedNotificationOpen, setConsolidatedNotificationOpen,
    widgetOrder, pinnedWidgets, ambientGlowMode,
    isSecurityMeshOpen, setSecurityMeshOpen,
    pendingSecurityAuth, setPendingSecurityAuth
  } = useJarvisStore();
`;
code = code.replace(/const \{\s*activeMainTab, setActiveMainTab,[\s\S]*?widgetOrder, pinnedWidgets, ambientGlowMode\s*\} = useJarvisStore\(\);/m, newUseJarvisStore);

// Replace handleAuthorizeAction and handleDenyAction
const newHandlers = `
  const handleAuthorizeAction = (pin: string) => {
    if (pendingSecurityAuth) {
      fetch('/api/telemetry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'AUTH_RESPONSE', authRequestId: pendingSecurityAuth.authRequestId, pin: pin || "0000" })
      }).catch(e => {
        // Fallback if we want to send via WS:
        const ws = new WebSocket(\`ws://\${window.location.host}/api/telemetry\`);
        ws.onopen = () => {
          ws.send(JSON.stringify({ type: 'AUTH_RESPONSE', authRequestId: pendingSecurityAuth.authRequestId, pin: pin || "0000" }));
          ws.close();
        };
      });
      setSecurityMeshOpen(false);
      setPendingSecurityAuth(null);
    }
  };

  const handleDenyAction = () => {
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
`;
code = code.replace(/const handleAuthorizeAction = \(\) => \{[\s\S]*?\};[\s\S]*?const handleDenyAction = \(\) => \{[\s\S]*?\};/m, newHandlers);

// Update SecurityMeshModal conditionally
const newSecurityMesh = `
      {isSecurityMeshOpen && pendingSecurityAuth && (
        <SecurityMeshModal
          state={{
             securityStatus: {
                tier: pendingSecurityAuth.tier,
                requiresConfirmation: true,
                policyReason: \`OPA Policy hit on \${pendingSecurityAuth.tool}\`,
                confirmationPrompt: \`Authorize execution of \${pendingSecurityAuth.tool}?\`
             }
          } as any}
          onAuthorize={handleAuthorizeAction}
          onDeny={handleDenyAction}
          soundEnabled={soundEnabled}
        />
      )}
`;
code = code.replace(/\{cognitiveState\?.securityStatus\.requiresConfirmation && \([\s\S]*?<\/SecurityMeshModal>[\s\S]*?\)\}/m, newSecurityMesh);

fs.writeFileSync('src/App.tsx', code);
