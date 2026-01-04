import { app, BrowserWindow, globalShortcut, ipcMain, screen, clipboard, Tray, Menu, nativeImage } from 'electron'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import fs from 'node:fs'
import os from 'node:os'
import { execFile } from 'node:child_process'
import OpenAI from 'openai'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { uIOhook } = require('uiohook-napi')

const APP_PATH = path.dirname(fileURLToPath(import.meta.url))
process.env.APP_ROOT = path.join(APP_PATH, '..')

// Hardware acceleration restored to allow DWM transparency
// app.disableHardwareAcceleration() 

export const VITE_DEV_SERVER_URL = process.env['VITE_DEV_SERVER_URL']
export const MAIN_DIST = path.join(process.env.APP_ROOT, 'dist-electron')
export const RENDERER_DIST = path.join(process.env.APP_ROOT, 'dist')

process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL ? path.join(process.env.APP_ROOT, 'public') : RENDERER_DIST


let mainWindow: BrowserWindow | null = null
let widgetWindow: BrowserWindow | null = null
let tray: Tray | null = null
let openai: OpenAI | null = null
const PASTE_SCRIPT_PATH = path.join(os.tmpdir(), 'paste_script.vbs');
let lastToggleTime = 0;
let hotkeyPressTime = 0; // Track when hotkey was pressed for PTT mode

const PTT_THRESHOLD = 400; // ms - if held longer than this, it's PTT mode





function debouncedToggle() {
  const now = Date.now();
  if (now - lastToggleTime > 500) { // 500ms debounce
    lastToggleTime = now;
    console.log('Debounced Toggle Triggered');
    mainWindow?.webContents.send('toggle-recording');
    widgetWindow?.webContents.send('toggle-recording');
  }
}

// --- STATS HANDLING ---
const STATS_FILE = path.join(app.getPath('userData'), 'stats.json');

interface AppStats {
  totalTranscriptions: number;
  totalWords: number;
  totalCharacters: number;
  timeSavedSeconds: number; // Heuristic: 1 word = 0.5s saved
}

let currentStats: AppStats = {
  totalTranscriptions: 0,
  totalWords: 0,
  totalCharacters: 0,
  timeSavedSeconds: 0
};

function loadStats() {
  try {
    if (fs.existsSync(STATS_FILE)) {
      const data = fs.readFileSync(STATS_FILE, 'utf-8');
      currentStats = JSON.parse(data);
    }
  } catch (e) {
    console.error('Failed to load stats:', e);
  }
}

function saveStats() {
  try {
    fs.writeFileSync(STATS_FILE, JSON.stringify(currentStats, null, 2));
    // Broadcast update
    mainWindow?.webContents.send('stats-updated', currentStats);
    widgetWindow?.webContents.send('stats-updated', currentStats);
  } catch (e) {
    console.error('Failed to save stats:', e);
  }
}

// Initial Load
loadStats();

// Create VBScript for fast pasting
function createPasteScript() {
  const vbsContent = `
    Set WshShell = WScript.CreateObject("WScript.Shell")
    WshShell.SendKeys "^v"
  `
  fs.writeFileSync(PASTE_SCRIPT_PATH, vbsContent)
}

// Helper to load URL/File with query param
function loadWithView(win: BrowserWindow, viewName: string) {
  const url = VITE_DEV_SERVER_URL || 'http://localhost:5180'
  if (url.startsWith('http')) {
    win.loadURL(`${url}?view=${viewName}`)
  } else {
    win.loadFile(path.join(RENDERER_DIST, 'index.html'), { search: `?view=${viewName}` })
  }
}

function createMainWindow() {
  if (mainWindow) {
    mainWindow.show()
    mainWindow.focus()
    return
  }

  // Remove default menu immediately
  Menu.setApplicationMenu(null);

  mainWindow = new BrowserWindow({
    width: 600,
    height: 700,
    center: true,
    icon: path.join(process.env.VITE_PUBLIC, 'electron-vite.svg'),
    backgroundColor: '#0f172a',
    webPreferences: {
      preload: path.join(MAIN_DIST, 'preload.mjs'),
      nodeIntegration: false,
      contextIsolation: true,
    },
    show: false, // Start hidden, show when ready
    frame: false, // Custom frame requested
    resizable: true,
  })

  // Log loading errors
  mainWindow.webContents.on('did-fail-load', (_event, errorCode, errorDescription) => {
    console.error('Main window failed to load:', errorCode, errorDescription);
  });

  mainWindow.on('ready-to-show', () => {
    console.log('Main window ready to show');
    mainWindow?.show();
    mainWindow?.focus();
    // mainWindow?.webContents.openDevTools(); 
  });

  loadWithView(mainWindow, 'main')

  // Prevent destruction on close, just hide
  mainWindow.on('close', (event) => {
    event.preventDefault()
    mainWindow?.hide()
  })
}

// ... (createWidgetWindow existing code) ...

// ... (createTray and other functions) ...

// --- IPC HANDLERS FOR WINDOW CONTROLS ---
ipcMain.on('minimize-window', () => {
  mainWindow?.minimize();
});

ipcMain.on('close-window', () => {
  mainWindow?.hide(); // We hide instead of close to keep app running in tray
});


function createWidgetWindow() {
  if (widgetWindow) {
    console.log('Widget window already exists, showing it...');
    widgetWindow.restore(); // Restore if minimized
    widgetWindow.show();
    widgetWindow.focus(); // Bring to front
    widgetWindow.moveTop(); // Ensure it's on top
    return;
  }

  console.log('Creating new widget window...');

  const primaryDisplay = screen.getPrimaryDisplay()


  const { width } = primaryDisplay.workAreaSize

  // Safe positioning logic: Top Center
  let x = Math.round((width / 2) - 150);
  let y = 50; // Top of screen

  // Fallback if weird dimensions
  if (x < 0) x = 50;
  if (y < 0) y = 50;

  widgetWindow = new BrowserWindow({
    width: 220, // Enough for pill + hover effects
    height: 85, // Enough for 48px button + padding + shadow
    x: x,
    y: 20, // Better top margin
    frame: false,
    transparent: true,
    backgroundColor: '#00000000', // Fully transparent
    alwaysOnTop: true,
    resizable: false, // Don't allow resizing
    hasShadow: false, // No shadow to avoid border issues
    skipTaskbar: true,
    focusable: true, // MUST BE TRUE to allow button clicks to register reliably
    webPreferences: {
      preload: path.join(MAIN_DIST, 'preload.mjs'),
    },
    show: true // Show immediately again
  })

  loadWithView(widgetWindow, 'widget')

  // Widget should show immediately
  widgetWindow.show()

  // Enable click-through for transparent areas
  // This makes the entire window click-through, but we forward mouse events
  // so the pill can still receive clicks
  // widgetWindow.setIgnoreMouseEvents(true, { forward: true });

  // Prevent widget from being destroyed when closed, just hide it
  widgetWindow.on('close', (event) => {
    event.preventDefault();
    widgetWindow?.hide();
  });
}

function createTray() {
  if (tray) return;

  const iconPath = path.join(process.env.VITE_PUBLIC, 'tray.png');
  const icon = nativeImage.createFromPath(iconPath);

  tray = new Tray(icon);
  const contextMenu = Menu.buildFromTemplate([
    { label: 'Show Widget', click: () => createWidgetWindow() },
    { label: 'Settings', click: () => createMainWindow() },
    { type: 'separator' },
    { label: 'Quit', click: () => app.quit() }
  ]);

  tray.setToolTip('SimpleWhisper');
  tray.setContextMenu(contextMenu);

  // Explicit handlers for robustness
  tray.on('click', () => createWidgetWindow());
  tray.on('right-click', () => {
    tray?.popUpContextMenu(contextMenu);
  });
}

// Function to simulate typing using Clipboard + VBScript (FAST)
// Function to simulate typing using Clipboard + System Script
function typeText(text: string) {
  if (!text) return;

  console.log('Inserting text:', text);
  // 1. Copy to clipboard
  clipboard.writeText(text)

  // 2. Paste based on OS
  if (process.platform === 'darwin') {
    // macOS: Use AppleScript to press Cmd+V
    const script = `tell application "System Events" to keystroke "v" using command down`;
    execFile('osascript', ['-e', script], (error) => {
      if (error) console.error(`Mac Paste error: ${error}`);
    });
  } else {
    // Windows: Trigger Ctrl+V via VBScript or PowerShell
    execFile('cscript', ['//Nologo', PASTE_SCRIPT_PATH], (error) => {
      if (error) {
        // Fallback to PowerShell
        const psCommand = `Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.SendKeys]::SendWait('^v')`;
        execFile('powershell', ['-Command', psCommand], (psError) => {
          if (psError) console.error(`PowerShell Paste error: ${psError}`);
        });
      }
    });
  }
}

function updatedRecordingState(isRecording: boolean) {
  // Notify both windows
  mainWindow?.webContents.send('recording-state', isRecording)
  widgetWindow?.webContents.send('recording-state', isRecording)
}

app.on('window-all-closed', () => {

  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWidgetWindow()
    createMainWindow()
  }
})

// --- CONFIG HANDLING ---
const CONFIG_FILE = path.join(app.getPath('userData'), 'config.json');

interface AppConfig {
  globalHotkey: string;
  repasteHotkey: string;
  replacements: Array<{ from: string; to: string }>;
  language: string;
  enableMouseActivation: boolean;
  aiModes: {
    answer: boolean;
    write: boolean;
    rewrite: boolean;
    reply: boolean;
    runCommand: boolean;
  };
  microphoneId: string;
}

let currentConfig: AppConfig = {
  globalHotkey: '#',
  repasteHotkey: '',
  replacements: [],
  language: 'en',
  enableMouseActivation: false,
  aiModes: {
    answer: true,
    write: true,
    rewrite: true,
    reply: true,
    runCommand: true
  },
  microphoneId: "default"
};

function loadConfig() {
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      const data = fs.readFileSync(CONFIG_FILE, 'utf-8');
      const loaded = JSON.parse(data);
      // Merge with default to ensure new fields exist
      currentConfig = { ...currentConfig, ...loaded };

      // Fallback if hotkey got corrupted/empty
      if (!currentConfig.globalHotkey) {
        currentConfig.globalHotkey = '#';
      }
      // AUTO-MIGRATE: If set to backslash, change to # (User Request)
      if (currentConfig.globalHotkey === '\\') {
        console.log('Migrating config: Backslash -> #');
        currentConfig.globalHotkey = '#';
        saveConfig();
      }
    }
  } catch (e) {
    console.error('Failed to load config:', e);
  }
}

function saveConfig() {
  try {
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(currentConfig, null, 2));
  } catch (e) {
    console.error('Failed to save config:', e);
  }
}

// Initial Load
loadConfig();

// Helper to register/update global hotkey
function registerGlobalHotkey(key: string) {
  globalShortcut.unregisterAll(); // Clear old ones

  if (!key) return;

  // SKIP registration for keys handled by AHK bridge to avoid conflicts
  if (['#', '\\', 'Backslash', '`', '~'].includes(key)) {
    console.log(`[Hotkey] Skipping Electron-level registration for '${key}' (handled by AHK bridge)`);
    mainWindow?.webContents.send('hotkey-status', { status: 'success', message: `Hotkey '${key}' managed by AHK bridge.` });
    return;
  }

  try {
    const success = globalShortcut.register(key, () => {
      console.log('Global hotkey triggered:', key);
      debouncedToggle();
    });

    if (!success) {
      console.error('Registration failed for key:', key);
      mainWindow?.webContents.send('hotkey-status', { status: 'error', message: `Failed to register '${key}'.` });
    } else {
      if (globalShortcut.isRegistered(key)) {
        console.log('Global hotkey registered successfully:', key);
        mainWindow?.webContents.send('hotkey-status', { status: 'success', message: `Hotkey '${key}' active.` });
      } else {
        console.error('Registration appeared successful but check failed:', key);
        mainWindow?.webContents.send('hotkey-status', { status: 'invalid', message: `System rejected '${key}' after registration.` });
      }
    }
  } catch (err: any) {
    console.error('Exception registering hotkey:', key, err);
    mainWindow?.webContents.send('hotkey-status', { status: 'error', message: `Error registering '${key}': ${err.message}` });
  }
}

// Global Hook for Press-to-Talk and Hotkey Fallback
function setupGlobalHooks() {
  try {
    uIOhook.on('mousedown', (e: any) => {
      // Button 3 is Middle Click (Scroll Wheel Click)
      if (currentConfig.enableMouseActivation && e.button === 3) {
        console.log('[PTT] Mouse Down - Force Start');
        mainWindow?.webContents.send('toggle-recording', true); // Force Start
        widgetWindow?.webContents.send('toggle-recording', true);
      }
    });

    uIOhook.on('mouseup', (e: any) => {
      if (currentConfig.enableMouseActivation && e.button === 3) {
        console.log('[PTT] Mouse Up - Force Stop');
        mainWindow?.webContents.send('toggle-recording', false); // Force Stop
        widgetWindow?.webContents.send('toggle-recording', false);
      }
    });

    // Fallback keyboard detection for tricky keys like #
    // On many ISO keyboards (UK), '#' is KeyCode 43 (VC_BACK_SLASH)
    uIOhook.on('keydown', (e: any) => {
      console.log(`>>> [DEBUG] KEYDOWN: Code=${e.keycode} Raw=${e.rawcode} Meta=${e.metaKey} Ctrl=${e.ctrlKey} Alt=${e.altKey} Shift=${e.shiftKey}`);
      // DEBUG MODE STREAMING
      if (isDebugMode) {
        mainWindow?.webContents.send('debug-key', {
          keycode: e.keycode,
          rawcode: e.rawcode,
          meta: e.metaKey,
          ctrl: e.ctrlKey,
          shift: e.shiftKey,
          alt: e.altKey
        });
      }

      // console.log(`[DEBUG] KeyDown Code: ${e.keycode} | Meta: ${e.metaKey} | Ctrl: ${e.ctrlKey} | Shift: ${e.shiftKey} | Alt: ${e.altKey}`);

      // --- DIRECT BACKTICK/GRAVE KEY TRIGGER ---
      // Removed from uIOhook to prevent conflicts with AHK bridge
      // If AHK is handling it, we don't want uIOhook to also see it

      // --- F8 FALLBACK ---
      if (e.keycode === 66) {
        console.log('[PTT] Fallback Key Detected! Triggering toggle.');
        debouncedToggle();
        return;
      }


      // --- KEY DETECTION REMOVED FROM UIOHOOK ---
      // These keys are now handled by AHK to prevent typing and double-triggers.
      // 106 is Copilot key, we keep this as it's rarely typed.
      if (e.keycode === 106) {
        console.log(`[PTT] Copilot Key DOWN`);
        hotkeyPressTime = Date.now();
        mainWindow?.webContents.send('toggle-recording', 'check-and-start');
        widgetWindow?.webContents.send('toggle-recording', 'check-and-start');
        return;
      }
    });

    // KEYUP handler for PTT mode
    uIOhook.on('keyup', (e: any) => {
      // Check for Copilot key release (keycode 106)
      if (e.keycode === 106) {
        const holdDuration = Date.now() - hotkeyPressTime;
        console.log(`[PTT] Copilot Key UP - Hold duration: ${holdDuration}ms`);

        if (holdDuration > PTT_THRESHOLD) {
          console.log('[PTT] PTT Mode - Stopping recording on release');
          mainWindow?.webContents.send('toggle-recording', false);
          widgetWindow?.webContents.send('toggle-recording', false);
        } else {
          console.log('[PTT] Toggle Mode - Quick tap, widget decides');
          mainWindow?.webContents.send('toggle-recording', 'quick-tap');
          widgetWindow?.webContents.send('toggle-recording', 'quick-tap');
        }
        hotkeyPressTime = 0;
        return;
      }

      // --- SHIFT+3 (Standard #) RELEASE ---
      if (e.keycode === 4) {
        // We don't check shiftKey on release strictly, because user might lift shift first
        const holdDuration = Date.now() - hotkeyPressTime;
        // Only trigger if we were actually tracking a press (heuristic)
        if (hotkeyPressTime > 0) {
          console.log(`[PTT] Shift+3 UP - Hold duration: ${holdDuration}ms`);
          if (holdDuration > PTT_THRESHOLD) {
            console.log('[PTT] PTT Mode - Stopping on release');
            mainWindow?.webContents.send('toggle-recording', false);
            widgetWindow?.webContents.send('toggle-recording', false);
          } else {
            console.log('[PTT] Toggle Mode - Quick tap');
            mainWindow?.webContents.send('toggle-recording', 'quick-tap');
            widgetWindow?.webContents.send('toggle-recording', 'quick-tap');
          }
          hotkeyPressTime = 0;
          return;
        }
      }

      // Check for # key release (keycodes 43 or 40)
      if (e.keycode === 43 || e.keycode === 40) {
        const keyTarget = currentConfig.globalHotkey;
        if (['#', '\\', 'Backslash', "'", 'Quote', '~'].includes(keyTarget)) {
          const holdDuration = Date.now() - hotkeyPressTime;
          console.log(`[PTT] # Key UP - Hold duration: ${holdDuration}ms`);

          if (holdDuration > PTT_THRESHOLD) {
            // PTT MODE: Held long enough, stop recording on release
            console.log('[PTT] PTT Mode - Stopping recording on release');
            mainWindow?.webContents.send('toggle-recording', false);
            widgetWindow?.webContents.send('toggle-recording', false);
          } else {
            // TOGGLE MODE: Quick tap - the widget handles this
            console.log('[PTT] Toggle Mode - Quick tap, widget decides');
            mainWindow?.webContents.send('toggle-recording', 'quick-tap');
            widgetWindow?.webContents.send('toggle-recording', 'quick-tap');
          }
          hotkeyPressTime = 0;
        }
      }
    });

    uIOhook.start();
    console.log('>>> [DEBUG] Global input hooks started successfully via uIOhook');
  } catch (err) {
    console.error('>>> [DEBUG] Failed to start global input hooks:', err);
  }
}



// --- DEBUG MODE ---
let isDebugMode = false;
ipcMain.on('start-debug', () => {
  console.log('Debug Mode STARTED');
  isDebugMode = true;
});
ipcMain.on('stop-debug', () => {
  console.log('Debug Mode STOPPED');
  isDebugMode = false;
});

setupGlobalHooks();


// IPC handler for widget mouse events (click-through toggle)
ipcMain.on('set-ignore-mouse', (_, ignore: boolean) => {
  if (widgetWindow) {
    widgetWindow.setIgnoreMouseEvents(ignore, { forward: true });
  }
});

// --- UDP HOTKEY LISTENER (High Performance) ---
import dgram from 'node:dgram';
const UDP_PORT = 9131;
let udpServer: dgram.Socket | null = null;

function startUDPListener() {
  if (udpServer) return;

  udpServer = dgram.createSocket('udp4');

  udpServer.on('message', (msg) => {
    const signal = msg.toString().trim();
    console.log(`[UDP SIGNAL] Received: ${signal}`);

    switch (signal) {
      case 'down':
        if (hotkeyPressTime === 0) {
          hotkeyPressTime = Date.now();
          debouncedToggle();
        }
        break;
      case 'up-ptt':
        console.log('[UDP] PTT Release - Forcing Stop');
        mainWindow?.webContents.send('toggle-recording', false); // Force stop
        widgetWindow?.webContents.send('toggle-recording', false);
        hotkeyPressTime = 0;
        break;
      case 'up-tap':
        hotkeyPressTime = 0; // Just reset, toggle already happened on 'down'
        break;
    }
  });

  udpServer.on('error', (err) => {
    console.error('UDP Server Error:', err);
    udpServer?.close();
    udpServer = null;
  });

  udpServer.bind(UDP_PORT, '127.0.0.1');
}

function launchAHK() {
  // In dev, scripts are in root. In production, they are in extraResources
  const isDev = !!VITE_DEV_SERVER_URL;
  const ahkPath = isDev
    ? path.join(process.env.APP_ROOT, 'scripts', 'hotkey.ahk')
    : path.join(process.resourcesPath, 'scripts', 'hotkey.ahk');

  if (fs.existsSync(ahkPath) && process.platform === 'win32') {
    console.log(`Launching ${isDev ? 'Dev' : 'Stable'} AHK bridge:`, ahkPath);
    const { exec } = require('child_process');
    // Pass the Port and Type as params to AHK
    const cmd = `cmd /c start "" "${ahkPath}" ${UDP_PORT} ${isDev ? 'DEV' : 'PROD'}`;
    exec(cmd, (err: any) => {
      if (err) console.error('Failed to launch AHK script:', err);
    });
  } else {
    console.error('AHK Script not found at:', ahkPath);
  }
}

let lastTranscription = "";

function registerRepasteHotkey(key: string) {
  if (!key) return;
  globalShortcut.register(key, () => {
    const now = Date.now();
    if (now - lastToggleTime > 500) { // Reuse main debounce
      lastToggleTime = now;
      if (lastTranscription) {
        clipboard.writeText(lastTranscription);
        if (process.platform === 'win32') {
          execFile(PASTE_SCRIPT_PATH);
        }
      }
    }
  });
}

function applyReplacements(text: string): string {
  let processed = text;
  if (!currentConfig.replacements) return processed;

  currentConfig.replacements.forEach(r => {
    if (!r.from || !r.to) return;
    // Creates a regex that matches the word with word boundaries, case insensitive
    // e.g. "Kiat" -> "Kiaat"
    try {
      const regex = new RegExp(`\\b${r.from}\\b`, 'gi');
      processed = processed.replace(regex, r.to);
    } catch (e) {
      console.error('Invalid regex for replacement:', r.from);
    }
  });
  return processed;
}

async function processWithAI(input: string): Promise<string | null> {
  // 1. Check if any AI mode is enabled
  const modes = currentConfig.aiModes;
  if (!modes || (!modes.answer && !modes.write && !modes.rewrite && !modes.reply && !modes.runCommand)) {
    return null; // AI disabled, return original text
  }

  // 2. Determine primary mode (Priority based)
  let systemPrompt = "";
  let model = "llama-3.3-70b-versatile"; // Current high quality model on Groq

  if (modes.runCommand) {
    systemPrompt = "You are a Windows PowerShell expert. Convert the user's natural language request into a valid PowerShell command. Output ONLY the code. Do not use Markdown code blocks. If the request is dangerous or unclear, return 'Write-Host \"Unsafe or Unclear Command\"'.";
    // TODO: Actually EXECUTE the command? For now, we'll just paste it for safety.
  } else if (modes.answer) {
    systemPrompt = "You are a helpful, concise assistant. Answer the user's question directly. Do not flatter or ramble. output text only.";
  } else if (modes.reply) {
    systemPrompt = "You are an expert communicator. Draft a professional and friendly reply to the text provided. Output only the reply.";
  } else if (modes.write) {
    systemPrompt = "You are a professional writer. Expand the user's rough thoughts into a polished, well-structured paragraph or email. Output only the content.";
  } else if (modes.rewrite) {
    systemPrompt = "You are an editor. Fix grammar, improve clarity, and make the text flow better. Do not change the meaning. Output ONLY the rewritten text.";
  } else {
    return null;
  }

  if (!openai) return null;

  try {
    const completion = await openai.chat.completions.create({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: input }
      ],
      model: model,
      temperature: 0.7,
      max_tokens: 1024,
    });

    return completion.choices[0]?.message?.content || null;
  } catch (e) {
    console.error("AI Processing Failed:", e);
    return null; // Fallback to original text on error
  }
}

app.whenReady().then(() => {
  createPasteScript() // Prepare VBS
  createTray() // Create Tray Icon
  createMainWindow() // Open the Big Recorder immediately
  createWidgetWindow() // Still create the widget in background if needed

  launchAHK() // Start the silent hotkey bridge
  startUDPListener() // Listen for hotkey pulses

  // Register Global Hotkey from Config
  registerGlobalHotkey(currentConfig.globalHotkey);

  // IPC: Set API Key
  ipcMain.on('set-api-key', (_, key: string) => {
    openai = new OpenAI({
      apiKey: key,
      baseURL: 'https://api.groq.com/openai/v1'
    })
    console.log('Groq API Key set')
  })

  // IPC: Remote Logger (to see renderer logs in terminal)
  ipcMain.on('main-log', (_, msg: string) => {
    console.log('[Renderer Log]:', msg);
  })

  // IPC: Request Toggle Recording (from Renderer)
  ipcMain.on('request-toggle-recording', () => {
    console.log('Main process: Toggle requested');
    // We don't track state here, we just tell everyone to toggle
    console.log('Broadcasting toggle-recording to all windows');
    mainWindow?.webContents.send('toggle-recording')
    widgetWindow?.webContents.send('toggle-recording')
  })

  // IPC: Global State Sync
  ipcMain.on('sync-recording-state', (_, state: boolean) => {
    console.log('Main process: Syncing state to', state);
    updatedRecordingState(state);
  })

  // IPC: Open Main Window
  ipcMain.on('open-main-window', () => {
    createMainWindow()
    mainWindow?.focus()
  })

  // IPC: Handle Audio Buffer
  ipcMain.on('audio-data', async (_, arrayBuffer: ArrayBuffer) => {
    console.log('>>> [MAIN] Received audio data! Size:', arrayBuffer.byteLength);

    if (!openai) {
      console.error('>>> [MAIN] ERROR: Groq client not initialized');
      const errorMsg = 'API Key not set. Please check settings.';
      mainWindow?.webContents.send('transcription-error', errorMsg)
      widgetWindow?.webContents.send('transcription-error', errorMsg)
      updatedRecordingState(false)
      return
    }

    updatedRecordingState(false) // Reset state immediately to avoid UI stuck

    const buffer = Buffer.from(arrayBuffer)
    const tempFilePath = path.join(os.tmpdir(), `recording-${Date.now()}.webm`)

    try {
      fs.writeFileSync(tempFilePath, buffer)
      console.log('>>> [MAIN] Audio saved to temp file:', tempFilePath)

      console.log('>>> [MAIN] Starting Groq transcription...');
      const transcription = await openai.audio.transcriptions.create({
        file: fs.createReadStream(tempFilePath),
        model: 'whisper-large-v3',
        language: (currentConfig.language || 'en').split('-')[0],
        prompt: currentConfig.language === 'en-GB' ? "British English, UK spelling" : undefined
      })

      let text = transcription.text.trim()
      console.log('>>> [MAIN] Original Transcription:', text)
      lastTranscription = text; // Store for repaste

      // APPLY REPLACEMENTS
      text = applyReplacements(text);
      console.log('>>> [MAIN] Processed Transcription:', text)

      // --- AI PROCESSING ---
      if (text) {
        const aiResponse = await processWithAI(text);
        if (aiResponse) {
          console.log('>>> [MAIN] AI Transformed Output:', aiResponse);
          text = aiResponse;
        }
      }

      if (text) {
        console.log('>>> [MAIN] Attempting to paste text...');
        typeText(text + " ")

        // UPDATE STATS
        const words = text.trim().split(/\s+/).length;
        const chars = text.length;
        currentStats.totalTranscriptions++;
        currentStats.totalWords += words;
        currentStats.totalCharacters += chars;
        currentStats.timeSavedSeconds += (words * 0.5); // 0.5s saved per word
        saveStats();

        // Notify renderer that we are done
        mainWindow?.webContents.send('transcription-complete')
        widgetWindow?.webContents.send('transcription-complete')
      } else {
        console.warn('>>> [MAIN] Transcription returned EMPTY text.');
        // Even if empty, we are done processing
        mainWindow?.webContents.send('transcription-complete')
        widgetWindow?.webContents.send('transcription-complete')
      }

    } catch (error: any) {
      console.error('>>> [MAIN] Error in audio-data handler:', error)
      const msg = error.message || 'Unknown transcription error';
      mainWindow?.webContents.send('transcription-error', msg)
      widgetWindow?.webContents.send('transcription-error', msg)
    } finally {
      if (fs.existsSync(tempFilePath)) {
        fs.unlinkSync(tempFilePath)
      }
    }
  })

  // STATS IPC
  ipcMain.handle('get-stats', async () => {
    return currentStats;
  });

  // CONFIG IPC
  ipcMain.handle('get-config', async () => {
    return currentConfig;
  });

  ipcMain.on('set-hotkey', (_, key: string) => {
    console.log('Updating hotkey to:', key);
    currentConfig.globalHotkey = key;
    saveConfig();
    registerGlobalHotkey(key);
    mainWindow?.webContents.send('hotkey-updated', key);
    widgetWindow?.webContents.send('hotkey-updated', key);
  });

  ipcMain.on('set-replacements', (_, replacements: Array<{ from: string; to: string }>) => {
    console.log('Updating replacements:', replacements);
    currentConfig.replacements = replacements;
    saveConfig();
  });

  ipcMain.on('set-language', (_, lang: string) => {
    console.log('Updating language to:', lang);
    currentConfig.language = lang;
    saveConfig();
  });

  ipcMain.on('save-full-config', (_, config: AppConfig) => {
    console.log('Saving full config update');
    const oldHotkey = currentConfig.globalHotkey;
    const oldRepaste = currentConfig.repasteHotkey;

    currentConfig = { ...currentConfig, ...config };
    saveConfig();

    // Broadcast update to all windows
    mainWindow?.webContents.send('config-updated', currentConfig);
    widgetWindow?.webContents.send('config-updated', currentConfig);

    if (currentConfig.globalHotkey !== oldHotkey) {
      registerGlobalHotkey(currentConfig.globalHotkey);
      mainWindow?.webContents.send('hotkey-updated', currentConfig.globalHotkey);
      widgetWindow?.webContents.send('hotkey-updated', currentConfig.globalHotkey);
    }

    if (currentConfig.repasteHotkey !== oldRepaste) {
      registerRepasteHotkey(currentConfig.repasteHotkey);
    }
  });

  console.log('Main process ready!')
})

app.on('will-quit', () => {
  globalShortcut.unregisterAll()
  if (fs.existsSync(PASTE_SCRIPT_PATH)) {
    fs.unlinkSync(PASTE_SCRIPT_PATH)
  }
})
