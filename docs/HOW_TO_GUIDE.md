# J.A.R.V.I.S. User How-To Guide

## 🎙️ Interacting with J.A.R.V.I.S.
J.A.R.V.I.S. understands natural language and can be controlled via voice or text.

### Voice Commands
1. Click the **Microphone** icon in the Command Core.
2. Say "Jarvis" followed by your request (e.g., "Jarvis, snip the bottom-right corner and summarize the table").
3. Wait for the **Deepgram Nova-2** stream to process your intent.

### Text Commands
1. Use `Ctrl + K` to focus the command input.
2. Type your command (e.g., "Open YouTube on Edge and take remote control").
3. Press `Enter` to execute.

---

## 🔐 Authorization & Security
Certain commands (Tier 3 Admin) require PIN confirmation.

1. When a command is sent, J.A.R.V.I.S. will assess the security tier.
2. If it's a "Critical Admin" action, the **Security Mesh** will appear.
3. Enter your **4-digit PIN** (Standard is `0000`).
4. J.A.R.V.I.S. will announce "Authorization confirmed" and proceed.

---

## 🗄️ Managing Artifacts
Captured data, notes, and code snippets are stored in the **Artifact Manager**.

1. Open the **Advanced Toolbox** (`Alt + T`).
2. Navigate to the **EDITOR** tab.
3. Use the search bar to find previous snips or notes by tag or timestamp.
4. Click "Persist to Workspace" to save any unsaved data.
