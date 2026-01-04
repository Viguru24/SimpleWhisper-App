import { app, BrowserWindow, globalShortcut, ipcMain, screen, clipboard, Tray, Menu, nativeImage, dialog } from 'electron'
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

const gotTheLock = app.requestSingleInstanceLock()

if (!gotTheLock) {
  app.quit()
  process.exit(0)
} else {
  app.on('second-instance', (event, commandLine, workingDirectory) => {
    // Someone tried to run a second instance, we should focus our window.
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore()
      mainWindow.focus()
    }
  })
}


let mainWindow: BrowserWindow | null = null
let widgetWindow: BrowserWindow | null = null
let tray: Tray | null = null
let openai: OpenAI | null = null
const PASTE_SCRIPT_PATH = path.join(os.tmpdir(), 'cosmo_paste.vbs');
const TYPE_SCRIPT_PATH = path.join(os.tmpdir(), 'cosmo_type.vbs');
let lastToggleTime = 0;
let hotkeyPressTime = 0; // Track when hotkey was pressed for PTT mode
let wasRecordingBeforePress = false;

const PTT_THRESHOLD = 400; // ms - if held longer than this, it's PTT mode






// --- HELPER: Smart Toggle Dispatch ---
// Prevents duplicate recording by only sending the command to ONE window
let isGlobalRecording = false;

let lastStartAttempt = 0;

function dispatchToggle(forceState?: boolean | string) {
  const now = Date.now();

  // DETERMINE INTENT
  let isStartAttempt = false;
  if (forceState === true || forceState === 'check-and-start') isStartAttempt = true;
  if (forceState === undefined && !isGlobalRecording) isStartAttempt = true; // Toggle On

  // DEBOUNCE STARTS (Prevent double-trigger / bounce)
  if (isStartAttempt) {
    if (now - lastStartAttempt < 300) {
      console.log(`[DISPATCH] Ignored rapid start attempt (${now - lastStartAttempt}ms)`);
      return;
    }
    lastStartAttempt = now;
  }

  // Toggle the global state if no forceState is provided
  if (forceState === undefined) {
    isGlobalRecording = !isGlobalRecording;
  } else if (typeof forceState === 'boolean') {
    isGlobalRecording = forceState;
  } else if (forceState === 'check-and-start') {
    if (isGlobalRecording) return; // Already recording
    isGlobalRecording = true;
  }

  // Update ALL windows with the new state for UI sync
  updatedRecordingState(isGlobalRecording);

  // Determine the payload to send.
  const payload = (forceState === undefined) ? isGlobalRecording : forceState;

  // Send the actual directive to the prioritized window
  if (widgetWindow && !widgetWindow.isDestroyed()) {
    console.log(`>>> [DISPATCH] Target: WIDGET | State: ${isGlobalRecording} | payload: ${payload}`);
    widgetWindow.webContents.send('toggle-recording', payload);
  } else {
    console.log(`>>> [DISPATCH] Target: MAIN | State: ${isGlobalRecording} | payload: ${payload}`);
    mainWindow?.webContents.send('toggle-recording', payload);
  }
}

function debouncedToggle() {
  const now = Date.now();
  if (now - lastToggleTime > 500) { // 500ms debounce
    lastToggleTime = now;
    console.log('Debounced Toggle Triggered');
    dispatchToggle();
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
    // Main window stays hidden on startup - user opens it via widget gear button
    // mainWindow?.show();
    // mainWindow?.focus();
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
    focusable: false, // Prevent stealing focus (keeps caret in target app)
    webPreferences: {
      preload: path.join(MAIN_DIST, 'preload.mjs'),
    },
    show: true // Show immediately again
  })

  // Ensure it stays on top of EVERYTHING
  widgetWindow.setAlwaysOnTop(true, 'screen-saver');
  widgetWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });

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

  console.log(`Inserting text via ${currentConfig.insertionMode || 'paste'}:`, text);

  // Helper to send Enter key (for auto-submit)
  const sendEnter = () => {
    if (!currentConfig.autoSubmit) return;

    setTimeout(() => {
      console.log('>>> [MAIN] Auto-submit: Sending Enter key');
      const enterScript = `Set wshShell = CreateObject("WScript.Shell")\nwshShell.SendKeys "{ENTER}"`;
      const enterPath = path.join(os.tmpdir(), 'cosmo_enter.vbs');
      fs.writeFileSync(enterPath, enterScript);
      execFile('wscript.exe', [enterPath], (error) => {
        if (error) console.error('Auto-submit error:', error);
      });
    }, 150); // Small delay to ensure text is pasted first
  };

  if (currentConfig.insertionMode === 'type') {
    // --- DIRECT TYPING MODE (Keystroke Simulation - ULTRA FAST) ---
    // We write to a temporary VBScript file that includes the encoded text.
    // This is much faster than PowerShell and avoids CLI escaping issues.

    // VBScript SendKeys escaping for special chars
    const escaped = text
      .replace(/([+^%~(){}[\]])/g, '{$1}') // Wrap special chars in braces
      .replace(/"/g, '""'); // Double up quotes for VBScript

    const vbsContent = `Set wshShell = CreateObject("WScript.Shell")\nwshShell.SendKeys "${escaped}"`;

    try {
      fs.writeFileSync(TYPE_SCRIPT_PATH, vbsContent);
      // We use wscript to avoid any console window flicker
      execFile('wscript.exe', [TYPE_SCRIPT_PATH], (error) => {
        if (error) console.error(`VBS Typing error: ${error}`);
        sendEnter(); // Auto-submit after typing
      });
    } catch (e) {
      console.error('Failed to write type script:', e);
    }
  } else {
    // --- FAST PASTE MODE (Clipboard with Optional Restore) ---
    const oldContent = currentConfig.restoreClipboard ? clipboard.readText() : null;

    clipboard.writeText(text)

    const triggerPaste = () => {
      if (process.platform === 'darwin') {
        const script = `tell application "System Events" to keystroke "v" using command down`;
        execFile('osascript', ['-e', script]);
        sendEnter();
      } else {
        execFile('cscript.exe', ['//Nologo', PASTE_SCRIPT_PATH], (error) => {
          if (error) {
            const psCommand = `$wshell = New-Object -ComObject WScript.Shell; $wshell.SendKeys('^v')`;
            execFile('powershell.exe', ['-Command', psCommand]);
          }
          sendEnter(); // Auto-submit after pasting
        });
      }
    };

    triggerPaste();

    // Restore old content after a delay if requested
    if (oldContent !== null) {
      setTimeout(() => {
        clipboard.writeText(oldContent);
      }, 500); // 500ms delay to ensure target app has finished pasting
    }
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
    // createWidgetWindow() // Don't create two windows on activate, just main
    createMainWindow()
  }
})

// --- CONFIG HANDLING ---
const CONFIG_FILE = path.join(app.getPath('userData'), 'config.json');

interface AppConfig {
  globalHotkey: string;
  repasteHotkey: string;
  replacements: Array<{ from: string; to: string }>;
  customVocabulary: string[];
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
  insertionMode: 'paste' | 'type';
  restoreClipboard: boolean;
  autoSubmit: boolean;
  apiKey: string;
  enableSound: boolean;
  provider: 'groq' | 'openai' | 'gemini';
  model: string;
}

let currentConfig: AppConfig = {
  globalHotkey: 'F9',
  repasteHotkey: '',
  replacements: [],
  customVocabulary: [],
  language: 'en',
  enableMouseActivation: false,
  aiModes: {
    answer: false,
    write: false,
    rewrite: false,
    reply: false,
    runCommand: false
  },
  microphoneId: "default",
  insertionMode: 'paste',
  restoreClipboard: true,
  autoSubmit: false,
  apiKey: '',
  enableSound: true,
  provider: 'groq',
  model: 'llama-3.3-70b-versatile'
};

function loadConfig() {
  try {
    // Proactive Migration: If fresh install of CosmoWhisper, check for old SimpleWhisper config
    const OLD_CONFIG = path.join(app.getPath('userData').replace('cosmowhisper', 'simplewhisper'), 'config.json');
    if (!fs.existsSync(CONFIG_FILE) && fs.existsSync(OLD_CONFIG)) {
      console.log('>>> [MAIN] Fresh install detected. Migrating config from simplewhisper to cosmowhisper...');
      try {
        fs.mkdirSync(path.dirname(CONFIG_FILE), { recursive: true });
        fs.copyFileSync(OLD_CONFIG, CONFIG_FILE);
      } catch (e) {
        console.error('Migration failed:', e);
      }
    }

    if (fs.existsSync(CONFIG_FILE)) {
      const data = fs.readFileSync(CONFIG_FILE, 'utf-8');
      const loaded = JSON.parse(data);
      // Merge with default to ensure new fields exist
      currentConfig = { ...currentConfig, ...loaded };

      // FORCE OVERRIDE AI MODES TO FALSE for safety if they were inadvertantly saved as true
      currentConfig.aiModes = {
        answer: false,
        write: false,
        rewrite: false,
        reply: false,
        runCommand: false
      };

      console.log('>>> [MAIN] Configuration loaded. AI Modes forced to OFF for safety:', currentConfig.aiModes);

      if (currentConfig.apiKey) {
        initOpenAI(currentConfig.apiKey);
      }

      // Fallback if hotkey got corrupted/empty
      if (!currentConfig.globalHotkey || ['#', '\\', ''].includes(currentConfig.globalHotkey)) {
        console.log('Migrating config: Old/Bad Default -> F9');
        currentConfig.globalHotkey = 'F9';
        saveConfig();
      }
    }
  } catch (e) {
    console.error('Failed to load config:', e);
  }
}

function initOpenAI(key: string) {
  const safeKey = (key || '').trim();
  if (!safeKey) return;

  let baseURL = 'https://api.groq.com/openai/v1';
  if (currentConfig.provider === 'openai') baseURL = 'https://api.openai.com/v1';
  else if (currentConfig.provider === 'gemini') baseURL = 'https://generativelanguage.googleapis.com/v1beta/openai/';

  openai = new OpenAI({
    apiKey: safeKey,
    baseURL: baseURL
  });
  console.log(`>>> [MAIN] AI Client Initialized (${currentConfig.provider}). Key: ${safeKey.substring(0, 8)}...`);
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

// --- IPC HANDLERS FOR SETTINGS (BACKUP/RESTORE) ---
ipcMain.handle('export-settings', async () => {
  if (!mainWindow) return false;

  const result = await dialog.showSaveDialog(mainWindow, {
    title: 'Backup SimpleWhisper Settings',
    defaultPath: path.join(app.getPath('documents'), 'simplewhisper-settings.json'),
    filters: [{ name: 'JSON Files', extensions: ['json'] }]
  });

  if (!result.canceled && result.filePath) {
    try {
      fs.writeFileSync(result.filePath, JSON.stringify(currentConfig, null, 2));
      return true;
    } catch (e) {
      console.error('Export failed:', e);
      return false;
    }
  }
  return false;
});

ipcMain.handle('import-settings', async () => {
  if (!mainWindow) return null;

  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Import SimpleWhisper Settings',
    filters: [{ name: 'JSON Files', extensions: ['json'] }],
    properties: ['openFile']
  });

  if (!result.canceled && result.filePaths.length > 0) {
    try {
      const data = fs.readFileSync(result.filePaths[0], 'utf-8');
      const importedConfig = JSON.parse(data);

      // Basic validity check
      if (typeof importedConfig !== 'object') return null;

      // Merge with current to ensure we don't break if schema changes
      currentConfig = { ...currentConfig, ...importedConfig };

      // Re-register hotkey if it changed
      registerGlobalHotkey(currentConfig.globalHotkey);

      saveConfig();
      return currentConfig;
    } catch (e) {
      console.error('Import failed:', e);
      return { error: 'Invalid file format' };
    }
  }
  return null;
});

// Helper to register/update global hotkey
function registerGlobalHotkey(key: string) {
  globalShortcut.unregisterAll(); // Clear old ones

  if (!key) return;

  // SKIP registration for F-Keys (Handled by uIOhook for PTT/debounce control)
  if (key.match(/^F\d+$/)) {
    console.log(`[Hotkey] Skipping Electron for '${key}' -> Using uIOhook PTT Logic`);
    mainWindow?.webContents.send('hotkey-status', { status: 'success', message: `${key} active (PTT Mode)` });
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
// Global Hook for Press-to-Talk and Hotkey Fallback
function setupGlobalHooks() {
  try {
    uIOhook.on('mousedown', (e: any) => {
      // Button 3 is Middle Click (Scroll Wheel Click)
      if (currentConfig.enableMouseActivation && e.button === 3) {
        console.log('[PTT] Mouse Down - Force Start');
        dispatchToggle(true);
      }
    });

    // Simple helper map for F-Keys (Moved to scope)
    const F_KEYS: { [key: string]: number } = {
      'F1': 59, 'F2': 60, 'F3': 61, 'F4': 62, 'F5': 63, 'F6': 64,
      'F7': 65, 'F8': 66, 'F9': 67, 'F10': 68, 'F11': 87, 'F12': 88
    };

    uIOhook.on('mouseup', (e: any) => {
      if (currentConfig.enableMouseActivation && e.button === 3) {
        console.log('[PTT] Mouse Up - Force Stop');
        dispatchToggle(false);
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

      // GENERIC HOTKEY HANDLER (uIOhook)
      const targetKeycode = F_KEYS[currentConfig.globalHotkey] || -1;

      // KEY DOWN
      if (e.keycode === targetKeycode) {
        console.log(`[Hotkey] ${currentConfig.globalHotkey} DOWN`);

        // Prevent repeat triggers if already pressed
        if (hotkeyPressTime > 0) return;

        hotkeyPressTime = Date.now();
        wasRecordingBeforePress = isGlobalRecording;

        if (!isGlobalRecording) {
          dispatchToggle('check-and-start');
        }
        return;
      }

      if (e.keycode === 106) {
        console.log(`[PTT] Copilot Key DOWN`);
        hotkeyPressTime = Date.now();
        dispatchToggle('check-and-start');
        return;
      }
    });

    // KEYUP handler for PTT mode
    uIOhook.on('keyup', (e: any) => {
      const targetKeycode = F_KEYS[currentConfig.globalHotkey] || -1;

      // GENERIC KEY UP
      if (e.keycode === targetKeycode) {
        const holdDuration = Date.now() - hotkeyPressTime;
        console.log(`[Hotkey] ${currentConfig.globalHotkey} UP - Duration: ${holdDuration}ms`);

        if (holdDuration > PTT_THRESHOLD) {
          console.log('[Hotkey] PTT Release - Stopping');
          dispatchToggle(false);
        } else {
          // Quick Tap Logic
          if (wasRecordingBeforePress) {
            // We were recording BEFORE this press, so this tap means STOP
            console.log('[Hotkey] Quick Tap - Stopping (Toggle Off)');
            dispatchToggle(false);
          } else {
            // We were STOPPED before this press. We started on DOWN.
            // We want to STAY recording (Toggle On).
            // So we do NOTHING here.
            console.log('[Hotkey] Quick Tap - Staying Live (Toggle On)');
          }
        }
        hotkeyPressTime = 0;
        return;
      }

      // Check for Copilot key release (keycode 106)
      if (e.keycode === 106) {
        const holdDuration = Date.now() - hotkeyPressTime;
        console.log(`[PTT] Copilot Key UP - Hold duration: ${holdDuration}ms`);

        if (holdDuration > PTT_THRESHOLD) {
          console.log('[PTT] PTT Mode - Stopping recording on release');
          dispatchToggle(false);
        } else {
          console.log('[PTT] Toggle Mode - Quick tap, widget decides');
          dispatchToggle('quick-tap');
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
            dispatchToggle(false);
          } else {
            console.log('[PTT] Toggle Mode - Quick tap');
            dispatchToggle('quick-tap');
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
            dispatchToggle(false);
          } else {
            console.log('[PTT] Toggle Mode - Quick tap');
            dispatchToggle('quick-tap');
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
    // const { exec } = require('child_process');
    // Pass the Port and Type as params to AHK
    // const cmd = `cmd /c start "" "${ahkPath}" ${UDP_PORT} ${isDev ? 'DEV' : 'PROD'}`;
    // exec(cmd, (err: any) => {
    //   if (err) console.error('Failed to launch AHK script:', err);
    // });
    console.log('AHK Bridge disabled for now to prevent "Open With" dialogs on systems without AutoHotkey.');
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

function escapeRegExp(string: string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function applyReplacements(text: string): string {
  if (!currentConfig.replacements || currentConfig.replacements.length === 0) return text;

  let processed = text;

  currentConfig.replacements.forEach(r => {
    if (!r.from || !r.to) return;

    try {
      const escapedFrom = escapeRegExp(r.from);
      // Smart boundary: Only add \b if the edge is a word character
      // This allows replacing ".Net" or "C++" correctly while avoiding "Category" -> "Dogegory" for "Cat"
      const startBoundary = /^\w/.test(r.from) ? '\\b' : '';
      const endBoundary = /\w$/.test(r.from) ? '\\b' : '';

      const regex = new RegExp(`${startBoundary}${escapedFrom}${endBoundary}`, 'gi');
      processed = processed.replace(regex, r.to);
    } catch (e) {
      console.error('Invalid regex for replacement:', r.from);
    }
  });
  return processed;
}

async function processWithAI(input: string, overrideModes?: any): Promise<string | null> {
  // 1. Check if any AI mode is enabled
  const modes = overrideModes || currentConfig.aiModes;
  if (!modes || (!modes.answer && !modes.write && !modes.rewrite && !modes.reply && !modes.runCommand)) {
    return null; // AI disabled, return original text
  }

  // 2. Determine primary mode (Priority based)
  let systemPrompt = "";
  let model = currentConfig.model || "llama-3.3-70b-versatile"; // Use user model or default

  if (modes.write) {
    systemPrompt = "You are a professional writer. Expand the user's rough thoughts into a polished, well-structured paragraph or email. Output only the content.";
  } else if (modes.reply) {
    systemPrompt = "You are an expert communicator. Draft a professional and friendly reply to the text provided. Output only the reply.";
  } else if (modes.rewrite) {
    systemPrompt = "You are an editor. Fix grammar, improve clarity, and make the text flow better. Do not change the meaning. Output ONLY the rewritten text.";
  } else if (modes.answer) {
    systemPrompt = "You are a helpful, concise assistant. Answer the user's question directly. Do not flatter or ramble. output text only.";
  } else if (modes.runCommand) {
    systemPrompt = "You are a Windows PowerShell expert. Convert the user's natural language request into a valid PowerShell command. Output ONLY the code. Do not use Markdown code blocks. If the request is dangerous or unclear, return 'Write-Host \"Unsafe or Unclear Command\"'.";
    // TODO: Actually EXECUTE the command? For now, we'll just paste it for safety.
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
    initOpenAI(key);
  })

  // IPC: Remote Logger (to see renderer logs in terminal)
  ipcMain.on('main-log', (_, msg: string) => {
    console.log('[Renderer Log]:', msg);
  })

  // IPC: Request Toggle Recording (from Renderer)
  ipcMain.on('request-toggle-recording', () => {
    console.log('Main process: Toggle requested via IPC');
    dispatchToggle();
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
      console.error('>>> [MAIN] ERROR: Groq client not initialized! (No API Key)');
      const errorMsg = 'Groq API Key not set. Please go to Settings -> AI Modes and enter your gsk_... key.';
      mainWindow?.webContents.send('transcription-error', errorMsg)
      widgetWindow?.webContents.send('transcription-error', errorMsg)
      updatedRecordingState(false)
      return
    }

    isGlobalRecording = false;
    updatedRecordingState(false) // Reset state immediately to avoid UI stuck

    const buffer = Buffer.from(arrayBuffer)
    console.log('>>> [MAIN] Audio buffer converted to Node Buffer. Size:', buffer.length);
    const tempFilePath = path.join(os.tmpdir(), `recording-${Date.now()}.webm`)

    try {
      fs.writeFileSync(tempFilePath, buffer)
      console.log('>>> [MAIN] Audio saved to temp file:', tempFilePath)

      console.log('>>> [MAIN] Starting Groq transcription...');

      // Construct Context Prompt from "customVocabulary" + "Language Hint"
      const basePrompt = currentConfig.language === 'en-GB' ? "British English, UK spelling" : "";
      const vocabPrompt = (currentConfig.customVocabulary || []).join(", ");
      const finalPrompt = [basePrompt, vocabPrompt].filter(Boolean).join(". ");

      console.log('>>> [MAIN] Transcription Prompt:', finalPrompt);

      const transcription = await openai.audio.transcriptions.create({
        file: fs.createReadStream(tempFilePath),
        model: 'whisper-large-v3',
        language: (currentConfig.language || 'en').split('-')[0],
        prompt: finalPrompt || undefined
      })

      let text = transcription.text.trim()
      console.log('>>> [MAIN] Original Transcription:', text)
      lastTranscription = text; // Store for repaste

      // --- VERBAL TRIGGERS ---
      // Detect "Cosmo [Command]" to activate AI modes verbally
      // e.g. "Cosmo write an email to John..."
      const lower = text.toLowerCase();
      let verbalMode = null;

      if (lower.startsWith("cosmo write") || lower.startsWith("cosmo right")) { // phonetic catch
        verbalMode = 'write';
        text = text.replace(/^cosmo (write|right)\s*/i, "");
      } else if (lower.startsWith("cosmo answer")) {
        verbalMode = 'answer';
        text = text.replace(/^cosmo answer\s*/i, "");
      } else if (lower.startsWith("cosmo reply")) {
        verbalMode = 'reply';
        text = text.replace(/^cosmo reply\s*/i, "");
      } else if (lower.startsWith("cosmo rewrite") || lower.startsWith("cosmo fix")) {
        verbalMode = 'rewrite';
        text = text.replace(/^cosmo (rewrite|fix)\s*/i, "");
      } else if (lower.startsWith("cosmo command") || lower.startsWith("cosmo run")) {
        verbalMode = 'runCommand';
        text = text.replace(/^cosmo (command|run)\s*/i, "");
      }

      if (verbalMode) {
        console.log(`>>> [MAIN] Verbal Trigger Detected: ${verbalMode}`);
        // Force punctuation cleanup on the remaining text
        text = text.charAt(0).toUpperCase() + text.slice(1);
      }

      // APPLY REPLACEMENTS
      text = applyReplacements(text);
      console.log('>>> [MAIN] Processed Transcription:', text)

      // --- AI PROCESSING ---
      // Determine effective modes (Config OR Verbal Trigger)
      const effectiveModes = { ...currentConfig.aiModes };
      if (verbalMode) {
        // Reset all others, enable verbal mode
        Object.keys(effectiveModes).forEach(k => (effectiveModes as any)[k] = false);
        (effectiveModes as any)[verbalMode] = true;
      }

      if (text) {
        const aiResponse = await processWithAI(text, effectiveModes); // Pass effective modes
        if (aiResponse) {
          console.log('>>> [MAIN] AI Transformed Output:', aiResponse);
          text = aiResponse;
        }
      }

      if (text) {
        // SMART PUNCTUATION: Remove trailing period for short sentences (< 6 words)
        // This makes short replies or commands feel less formal/abrupt
        const wordCount = text.split(/\s+/).length;
        if (wordCount < 6 && text.endsWith('.')) {
          console.log('>>> [MAIN] Smart Punctuation: Removing trailing period from short sentence.');
          text = text.slice(0, -1);
        }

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
        mainWindow?.webContents.send('transcription-complete', text)
        widgetWindow?.webContents.send('transcription-complete', text)
      } else {
        console.warn('>>> [MAIN] Transcription returned EMPTY text.');
        // Even if empty, we are done processing
        mainWindow?.webContents.send('transcription-complete', '')
        widgetWindow?.webContents.send('transcription-complete', '')
      }

    } catch (error: any) {
      console.error('>>> [MAIN] Error in audio-data handler:', error)
      let msg = error.message || 'Unknown transcription error';

      if (msg.includes('403') || msg.includes('Forbidden')) {
        msg = 'Groq API Key Expired or Invalid. Please check settings.';
      }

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

  ipcMain.on('set-custom-vocabulary', (_, vocab: string[]) => {
    console.log('Updating custom vocabulary:', vocab);
    currentConfig.customVocabulary = vocab;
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
