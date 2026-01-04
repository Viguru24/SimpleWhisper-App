# SimpleWhisper Troubleshooting & Configuration Guide

## 1. Hotkey Issues (e.g., "#" Key Not Working)
**Symptoms:**
- Setting the hotkey to `#` (Hash/Backslash on UK keyboards) does nothing.
- The app triggers the "Open With" dialog on startup (trying to open `.ahk` files).

**Cause:**
SimpleWhisper includes an **AutoHotkey (AHK)** bridge (`scripts/hotkey.ahk`) to handle complex "sticky" keys that Electron struggles with. By default, the app tries to launch this script and *skips* registering those keys in Electron to avoid conflicts.
If you **do not** have AutoHotkey installed, the script fails to launch (causing the "Open With" dialog), and because Electron was told to "skip" those keys, the hotkey never gets registered at all.

**Solution:**
1.  **Disable AHK Launch:** In `electron/main.ts`, comment out the `exec(cmd...)` block inside `launchAHK()`.
2.  **Enable Electron Registration:** In `electron/main.ts`, inside `registerGlobalHotkey()`, comment out the block that ignores keys like `#`, `\`, etc.
    ```typescript
    // REMOVED/COMMENTED OUT:
    // if (['#', '\\', 'Backslash', '`', '~'].includes(key)) { ... return; }
    ```

## 2. "Unsafe or Unclear Command" Error
**Symptoms:**
- You speak a sentence (e.g., "I love my bike"), and the text output is `Write-Host "Unsafe or Unclear Command"`.

**Cause:**
The **System Control (runCommand)** AI mode is enabled. This mode assumes your speech is a command request (e.g., "Open Calculator") and tries to convert it to PowerShell. If the AI thinks your speech isn't a command, it outputs the "Unsafe" warning.

**Solution:**
- Disable **System Control** in the **Dashboard > AI Modes** tab.
- This mode is now disabled by default in the code (`main.ts`).

## 3. "Write Mode" Stuck On (Text Expanding inadvertently)
**Symptoms:**
- You say a short phrase, and it expands into a long paragraph.
- Even after disabling it in code, it keeps happening.

**Cause:**
The app saves your settings to `C:\Users\%USERNAME%\AppData\Roaming\SimpleWhisper\config.json`. Even if we change the *default* settings in the source code, the app loads your *saved* configuration (where the mode might still be enabled) on startup.

**Solution:**
- **Reset Config:** Delete the `config.json` file in the AppData folder.
- **Hard Code Reset:** We have added logic in `main.ts` to force-disable these modes on startup to prevent this confusion for new users.

## 4. Double Window Launch
**Symptoms:**
- On startup (dev mode), two windows appear or the widget appears twice.

**Cause:**
The `app.on('activate')` handler calls `createWidgetWindow()` *and* `createMainWindow()`.

**Solution:**
- Comment out `createWidgetWindow()` in the `activate` handler in `electron/main.ts`. The main window creation will handle necessary initialization.
