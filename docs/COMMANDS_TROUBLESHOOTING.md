# Commands & Troubleshooting Guide

## ⌨️ Global Hotkeys
| Action | Hotkey |
|:---|:---|
| **Deploy Snip Tool** | `Ctrl + Shift + S` |
| **Open Toolbox** | `Alt + T` |
| **Open Notes** | `Alt + N` |
| **Focus Command Bar** | `Ctrl + K` |
| **Abort Mission** | `Esc` (when in tool) |

---

## 🗣️ Common Commands
- **Web Navigation**: "Open [Website Name] in Edge."
- **Data Capture**: "Capture region" or "Initialize snip protocol."
- **Organization**: "Create a note for my meeting" or "List my artifacts."
- **System Check**: "Run diagnostic" or "Show system telemetry."

---

## 🛠️ Troubleshooting

### Issue: "Local Link: Disconnected" in Header
- **Reason**: This is standard for the Cloud Preview. J.A.R.V.I.S. is running in a secure sandbox.
- **Solution**: Use the **Remote Desktop Simulator** in the Toolbox to see the agent's actions visually within its virtual environment.

### Issue: "Unauthorized Access Alert" Sirens
- **Reason**: Invalid PIN attempts or trying to bypass a security gate.
- **Solution**: Ensure you are using the correct 4-digit PIN. Click the "Mute" icon in the Telemetry tab if the sound is too loud during testing.

### Issue: Snipping Tool is Blank
- **Reason**: Permission denied for `display-capture`.
- **Solution**: Ensure you allowed "Screen Sharing" when prompted by your browser. Refresh the page to reset the permission request.

### Issue: J.A.R.V.I.S. says "Command Completed" but nothing happened on my PC
- **Reason**: Isolated Environment.
- **Solution**: J.A.R.V.I.S. executes browser commands in its **Virtual Node**. Switch the Toolbox to the **BROWSER** tab to see the YouTube window it opened.
