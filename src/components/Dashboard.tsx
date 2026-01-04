import { RotateCw, Settings, LayoutDashboard, MessageSquarePlus, Activity, Volume2, Shield, X, Sparkles, Terminal, ArrowLeft, ChevronRight, Key, Download, Upload, CheckCircle2, Lock, ShieldCheck, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface AppStats {
    totalTranscriptions: number;
    totalWords: number;
    totalCharacters: number;
    timeSavedSeconds: number;
}

interface Replacement {
    from: string;
    to: string;
}

interface AppConfig {
    globalHotkey: string;
    repasteHotkey: string;
    replacements: Replacement[];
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

interface Props {
    onBack?: () => void;
}

export default function Dashboard({ onBack }: Props) {
    const [config, setConfig] = useState<AppConfig>({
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
    });

    const [stats, setStats] = useState<AppStats>({
        totalTranscriptions: 0,
        totalWords: 0,
        totalCharacters: 0,
        timeSavedSeconds: 0
    });

    const [activeTab, setActiveTab] = useState('general');
    const [newRep, setNewRep] = useState({ from: '', to: '' });
    const [vocabInput, setVocabInput] = useState("");

    useEffect(() => {
        setVocabInput(config.customVocabulary.join(', '));
    }, [config.customVocabulary]);
    const [audioDevices, setAudioDevices] = useState<MediaDeviceInfo[]>([]);
    const [isManualHotkey, setIsManualHotkey] = useState(false);
    const [hotkeyStatus, setHotkeyStatus] = useState<{ status: string, message: string } | null>(null);
    const [isDebugging, setIsDebugging] = useState(false);
    const [debugLog, setDebugLog] = useState<string[]>([]);
    const [isRecordingHotkey, setIsRecordingHotkey] = useState(false);
    const [apiKey, setApiKey] = useState('');
    const [backupStatus, setBackupStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);

    // Backup & Security state
    const [showBackupModal, setShowBackupModal] = useState(false);
    const [backupIncludeKey, setBackupIncludeKey] = useState(false);
    const [backupPassword, setBackupPassword] = useState('');
    const [showBackupPassword, setShowBackupPassword] = useState(false);

    // Import state
    const [showImportPrompt, setShowImportPrompt] = useState(false);
    const [importPassword, setImportPassword] = useState('');
    const [pendingImportPath, setPendingImportPath] = useState('');
    const [showImportPassword, setShowImportPassword] = useState(false);

    const handleExport = async () => {
        const success = await (window as any).ipcRenderer.invoke('export-settings', {
            config: config,
            apiKey: backupIncludeKey ? apiKey : null,
            password: backupPassword || undefined
        });

        if (success) {
            setBackupStatus({ type: 'success', message: 'Settings backup created!' });
            setShowBackupModal(false);
            setBackupPassword('');
            setTimeout(() => setBackupStatus(null), 3000);
        }
    };

    const handleImport = async () => {
        const res = await (window as any).ipcRenderer.invoke('import-settings');
        if (!res) return;

        if (res.needsPassword) {
            setPendingImportPath(res.filePath);
            setShowImportPrompt(true);
            return;
        }

        applyImportedData(res);
    };

    const handleDecryptImport = async () => {
        const res = await (window as any).ipcRenderer.invoke('decrypt-settings', {
            filePath: pendingImportPath,
            password: importPassword
        });

        if (res.error) {
            setBackupStatus({ type: 'error', message: 'Incorrect password' });
            setTimeout(() => setBackupStatus(null), 3000);
            return;
        }

        setShowImportPrompt(false);
        setImportPassword('');
        applyImportedData(res);
    };

    const applyImportedData = (res: any) => {
        if (res.error) {
            setBackupStatus({ type: 'error', message: 'Import failed: ' + res.error });
        } else {
            setConfig(res.config);
            if (res.apiKey) {
                localStorage.setItem('openai_api_key', res.apiKey);
                setApiKey(res.apiKey);
                (window as any).ipcRenderer.send('set-api-key', res.apiKey);
            }
            setBackupStatus({ type: 'success', message: 'Settings restored successfully!' });
            setVocabInput(res.config.customVocabulary.join(', '));
        }
        setTimeout(() => setBackupStatus(null), 3000);
    };

    useEffect(() => {
        const loadDevices = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                stream.getTracks().forEach(t => t.stop());
                const devices = await navigator.mediaDevices.enumerateDevices();
                setAudioDevices(devices.filter(d => d.kind === 'audioinput'));
            } catch (e) {
                console.error("Failed to load audio devices", e);
            }
        };
        loadDevices();
        setApiKey(localStorage.getItem('openai_api_key') || '');
    }, []);

    useEffect(() => {
        const ipc = (window as any).ipcRenderer;
        ipc.invoke('get-stats').then((data: AppStats) => { if (data) setStats(data); });
        ipc.invoke('get-config').then((data: AppConfig) => {
            if (data) {
                setConfig({
                    globalHotkey: data.globalHotkey || 'F2',
                    repasteHotkey: data.repasteHotkey || '',
                    replacements: data.replacements || [],
                    customVocabulary: data.customVocabulary || [],
                    language: data.language || 'en',
                    enableMouseActivation: !!data.enableMouseActivation,
                    aiModes: data.aiModes || { answer: true, write: true, rewrite: true, reply: true, runCommand: true },
                    microphoneId: data.microphoneId || "default",
                    insertionMode: data.insertionMode || 'paste',
                    restoreClipboard: data.restoreClipboard !== undefined ? data.restoreClipboard : true,
                    autoSubmit: !!data.autoSubmit,
                    apiKey: data.apiKey || '',
                    enableSound: data.enableSound !== undefined ? data.enableSound : true,
                    provider: data.provider || 'groq',
                    model: data.model || 'llama-3.3-70b-versatile'
                });
            }
        });

        const handleStatsUpdate = (_: any, data: AppStats) => setStats(data);
        const handleHotkeyStatus = (_: any, status: any) => setHotkeyStatus(status);
        const handleHotkeyUpdated = (_: any, key: string) => {
            setConfig(prev => ({ ...prev, globalHotkey: key }));
            setHotkeyStatus({ status: 'success', message: `Hotkey updated to ${key}` });
            setIsRecordingHotkey(false);
        };

        const handleDebugKey = (_: any, data: any) => {
            const timestamp = new Date().toLocaleTimeString();
            const logLine = `[${timestamp}] KeyCode: ${data.keycode} | Raw: ${data.rawcode} | Modifiers: ${data.ctrl ? 'C' : ''}${data.shift ? 'S' : ''}${data.alt ? 'A' : ''}${data.meta ? 'M' : ''}`;
            setDebugLog(prev => [logLine, ...prev].slice(0, 50));
        };

        ipc.on('stats-updated', handleStatsUpdate);
        ipc.on('hotkey-status', handleHotkeyStatus);
        ipc.on('hotkey-updated', handleHotkeyUpdated);
        ipc.on('debug-key', handleDebugKey);

        return () => {
            ipc.off('stats-updated', handleStatsUpdate);
            ipc.off('hotkey-status', handleHotkeyStatus);
            ipc.off('hotkey-updated', handleHotkeyUpdated);
            ipc.off('debug-key', handleDebugKey);
        };
    }, []);

    const saveConfig = (newCfg: AppConfig) => {
        setConfig(newCfg);
        (window as any).ipcRenderer.send('save-full-config', newCfg);
    };

    const saveLanguage = (lang: string) => {
        const newConfig = { ...config, language: lang };
        setConfig(newConfig);
        (window as any).ipcRenderer.send('set-language', lang);
    };

    const handleHotkeyKeyDown = (e: React.KeyboardEvent, field: 'globalHotkey' | 'repasteHotkey') => {
        console.log("Hotkey KeyDown:", e.key, e.code);
        if (!isRecordingHotkey && !isManualHotkey) return;

        if (isManualHotkey && field === 'globalHotkey') {
            if (e.key === 'Enter') {
                e.preventDefault();
                setIsManualHotkey(false);
                saveConfig(config);
            }
            return;
        }

        e.preventDefault();
        e.stopPropagation();

        const key = e.key;
        const code = e.code;

        if (key === 'Control' || key === 'Shift' || key === 'Alt' || key === 'Meta') return;

        const modifiers = [];
        if (e.ctrlKey) modifiers.push('CommandOrControl');
        if (e.altKey) modifiers.push('Alt');
        if (e.metaKey) modifiers.push('Super');
        const isShiftedChar = /^[!@#$%^&*()_+{}|:"<>?~]$/.test(key);
        if (e.shiftKey && !isShiftedChar) modifiers.push('Shift');

        const codeMap: Record<string, string> = {
            'Comma': ',', 'Period': '.', 'Slash': '/', 'Semicolon': ';', 'Quote': "'",
            'BracketLeft': '[', 'BracketRight': ']', 'Backslash': '\\', 'Backquote': '`',
            'Minus': '-', 'Equal': '=', 'Space': 'Space',
        };

        let mainKey = '';
        if (code.startsWith('Key')) mainKey = code.replace('Key', '');
        else if (code.startsWith('Digit')) mainKey = code.replace('Digit', '');
        else if (code.startsWith('F') && code.length <= 3) mainKey = code;
        else if (codeMap[code]) mainKey = codeMap[code];
        else mainKey = key.toUpperCase();

        const newHotkey = [...new Set(modifiers), mainKey].join('+');
        saveConfig({ ...config, [field]: newHotkey });
        setIsRecordingHotkey(false);
    };

    const addReplacement = () => {
        if (!newRep.from || !newRep.to) return;
        const newReplacements = [...config.replacements, newRep];
        setConfig({ ...config, replacements: newReplacements });
        (window as any).ipcRenderer.send('set-replacements', newReplacements);
        setNewRep({ from: '', to: '' });
    };

    const removeReplacement = (index: number) => {
        const newReplacements = config.replacements.filter((_, i) => i !== index);
        setConfig({ ...config, replacements: newReplacements });
        (window as any).ipcRenderer.send('set-replacements', newReplacements);
    };

    const toggleAiMode = (mode: keyof AppConfig['aiModes']) => {
        const newAiModes = { ...config.aiModes, [mode]: !config.aiModes[mode] };
        saveConfig({ ...config, aiModes: newAiModes });
    };

    const toggleDebug = () => {
        const ipc = (window as any).ipcRenderer;
        if (isDebugging) {
            ipc.send('stop-debug');
            setIsDebugging(false);
        } else {
            ipc.send('start-debug');
            setIsDebugging(true);
            setDebugLog([]);
        }
    };

    const handleApiKeyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newKey = e.target.value;
        const newConfig = { ...config, apiKey: newKey };
        setConfig(newConfig);
        setApiKey(newKey);
        (window as any).ipcRenderer.send('save-full-config', newConfig);
        (window as any).ipcRenderer.send('set-api-key', newKey);
    };

    const SidebarItem = ({ id, label, icon: Icon }: any) => (
        <motion.button
            whileHover={{ x: 4 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setActiveTab(id)}
            className={`nav-item ${activeTab === id ? 'active' : ''}`}
        >
            <Icon size={18} />
            <span>{label}</span>
            {activeTab === id && (
                <motion.div
                    layoutId="activeTab"
                    className="active-indicator"
                />
            )}
        </motion.button>
    );

    return (
        <div className="dashboard-root modern-layout">
            <aside className="sidebar glass-effect">
                <div className="sidebar-top">
                    <button className="back-btn" onClick={onBack}>
                        <ArrowLeft size={18} />
                    </button>
                    <div className="sidebar-nav">
                        <SidebarItem id="general" label="Dashboard" icon={LayoutDashboard} />
                        <SidebarItem id="hotkeys" label="Hotkeys" icon={Terminal} />
                        <SidebarItem id="ai" label="AI Modes" icon={Sparkles} />
                        <SidebarItem id="vocabulary" label="Vocabulary" icon={MessageSquarePlus} />
                        <SidebarItem id="microphone" label="Microphone" icon={Volume2} />
                        <SidebarItem id="preferences" label="Preferences" icon={Settings} />
                    </div>
                </div>

                <div className="sidebar-bottom">
                    <SidebarItem id="advanced" label="Advanced" icon={Shield} />
                </div>
            </aside>

            <main className="dashboard-content">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="tab-content"
                    >
                        {activeTab === 'general' && (
                            <div className="view-container">
                                <header className="view-header">
                                    <h2 className="view-title">Productivity</h2>
                                    <p className="view-subtitle">Your dictation efficiency at a glance.</p>
                                </header>

                                <div className="stats-grid">
                                    <StatCard label="Total Words" value={stats.totalWords.toLocaleString()} icon={MessageSquarePlus} color="#3b82f6" />
                                    <StatCard
                                        label="Time Saved"
                                        value={stats.timeSavedSeconds < 60
                                            ? Math.round(stats.timeSavedSeconds) + 's'
                                            : Math.round(stats.timeSavedSeconds / 60) + 'm'
                                        }
                                        icon={Activity}
                                        color="#10b981"
                                    />
                                    <StatCard label="Transcriptions" value={stats.totalTranscriptions.toLocaleString()} icon={RotateCw} color="#8b5cf6" />
                                </div>
                            </div>
                        )}

                        {activeTab === 'hotkeys' && (
                            <div className="view-container">
                                <header className="view-header">
                                    <h2 className="view-title">Trigger Control</h2>
                                    <p className="view-subtitle">Configure how you activate CosmoWhisper.</p>
                                </header>

                                <div className="hotkey-section-premium">
                                    <div className="hotkey-card main-trigger glass-effect">
                                        <div className="card-info">
                                            <div className="icon-wrap">
                                                <Terminal size={24} />
                                            </div>
                                            <div>
                                                <h3>Primary Hotkey</h3>
                                                <p>This key triggers global recording across all apps.</p>
                                            </div>
                                        </div>

                                        <div className={`hotkey-input-zone ${isRecordingHotkey ? 'recording' : ''}`}>
                                            <input
                                                type="text"
                                                readOnly={!isManualHotkey}
                                                value={isRecordingHotkey ? "Listening... (Press Key)" : config.globalHotkey}
                                                onKeyDown={(e) => handleHotkeyKeyDown(e, 'globalHotkey')}
                                                onChange={(e) => isManualHotkey && setConfig({ ...config, globalHotkey: e.target.value })}
                                                placeholder="Click to set hotkey"
                                                onClick={(e) => {
                                                    if (!isManualHotkey) {
                                                        setIsRecordingHotkey(true);
                                                        e.currentTarget.focus();
                                                    }
                                                }}
                                                className={`hotkey-display ${isRecordingHotkey ? 'recording-active' : ''}`}
                                            />
                                            <div className="input-actions">
                                                <button onClick={() => setIsManualHotkey(!isManualHotkey)} className="action-btn">
                                                    {isManualHotkey ? "Save" : "Edit Code"}
                                                </button>
                                                {config.globalHotkey && (
                                                    <button onClick={() => saveConfig({ ...config, globalHotkey: '' })} className="action-btn delete">
                                                        <X size={14} />
                                                    </button>
                                                )}
                                            </div>
                                        </div>

                                        {hotkeyStatus && (
                                            <motion.p
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                className={`status-msg ${hotkeyStatus.status}`}
                                            >
                                                {hotkeyStatus.status === 'success' ? '✓' : '⚠️'} {hotkeyStatus.message}
                                            </motion.p>
                                        )}
                                    </div>

                                    <div className="secondary-triggers grid-2">
                                        <div className="trigger-card glass-effect">
                                            <label className="toggle-label">
                                                <div className="toggle-info">
                                                    <span>Mouse Wheel Activation</span>
                                                    <p>Click scroll wheel to record.</p>
                                                </div>
                                                <input
                                                    type="checkbox"
                                                    checked={config.enableMouseActivation}
                                                    onChange={(e) => saveConfig({ ...config, enableMouseActivation: e.target.checked })}
                                                />
                                                <div className="toggle-switch"></div>
                                            </label>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'ai' && (
                            <div className="view-container">
                                <header className="view-header">
                                    <h2 className="view-title">Intelligence Modes</h2>
                                    <p className="view-subtitle">Enable a mode to transform your next recording. E.g., use 'Write Mode' to draft emails.</p>
                                </header>

                                <div className="settings-section glass-effect" style={{ marginBottom: '1.5rem', padding: '1.5rem' }}>
                                    <div className="input-group" style={{ marginBottom: '1.25rem' }}>
                                        <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>AI Service Provider</label>
                                        <select
                                            value={config.provider}
                                            onChange={(e) => saveConfig({ ...config, provider: e.target.value as any })}
                                            className="premium-select"
                                            style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}
                                        >
                                            <option value="groq">Groq (Free & Fast)</option>
                                            <option value="openai">OpenAI (GPT-4)</option>
                                            <option value="gemini">Google Gemini</option>
                                        </select>
                                    </div>

                                    <div className="input-group" style={{ marginBottom: '1.25rem' }}>
                                        <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Model Name</label>
                                        <input
                                            type="text"
                                            value={config.model}
                                            onChange={(e) => saveConfig({ ...config, model: e.target.value })}
                                            placeholder="e.g. llama-3.3-70b-versatile"
                                            style={{
                                                width: '100%',
                                                padding: '0.75rem',
                                                borderRadius: '8px',
                                                border: '1px solid var(--border-color)',
                                                background: 'var(--bg-secondary)',
                                                color: 'var(--text-primary)',
                                                outline: 'none'
                                            }}
                                        />
                                    </div>

                                    <div className="input-group">
                                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
                                            <Key size={16} />
                                            <span>
                                                {config.provider === 'groq' ? 'Groq API Key' :
                                                    config.provider === 'openai' ? 'OpenAI API Key' : 'Gemini API Key'}
                                            </span>
                                        </label>
                                        <input
                                            type="password"
                                            value={apiKey}
                                            onChange={handleApiKeyChange}
                                            placeholder={
                                                config.provider === 'groq' ? "gsk_..." :
                                                    config.provider === 'openai' ? "sk-..." : "AIza..."
                                            }
                                            style={{
                                                width: '100%',
                                                padding: '0.75rem',
                                                borderRadius: '8px',
                                                border: (apiKey && (
                                                    (config.provider === 'groq' && apiKey.startsWith('gsk_')) ||
                                                    (config.provider === 'openai' && apiKey.startsWith('sk-')) ||
                                                    (config.provider === 'gemini' && apiKey.length > 20)
                                                )) ? '1px solid #4ade80' : '1px solid var(--border-color)',
                                                background: 'var(--bg-secondary)',
                                                color: 'var(--text-primary)',
                                                outline: 'none'
                                            }}
                                        />
                                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                                            Required for transcription. Leave empty to use built-in default (if available).
                                        </p>
                                        {apiKey && (
                                            (config.provider === 'groq' && apiKey.startsWith('gsk_')) ||
                                            (config.provider === 'openai' && apiKey.startsWith('sk-')) ||
                                            (config.provider === 'gemini' && apiKey.length > 20)
                                        ) && (
                                                <motion.div
                                                    initial={{ opacity: 0, y: -5 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#4ade80', marginTop: '0.5rem', fontSize: '0.85rem', fontWeight: 500 }}
                                                >
                                                    <CheckCircle2 size={14} />
                                                    <span>{config.provider.charAt(0).toUpperCase() + config.provider.slice(1)} Successfully Connected</span>
                                                </motion.div>
                                            )}
                                    </div>
                                </div>

                                <div className="ai-modes-grid">
                                    <AiModeCard
                                        id="answer"
                                        label="Answer Mode"
                                        description="Ask questions directly to find information."
                                        enabled={config.aiModes.answer}
                                        onToggle={() => toggleAiMode('answer')}
                                    />
                                    <AiModeCard
                                        id="write"
                                        label="Write Mode"
                                        description="Generate creative text and drafts."
                                        enabled={config.aiModes.write}
                                        onToggle={() => toggleAiMode('write')}
                                    />
                                    <AiModeCard
                                        id="rewrite"
                                        label="Rewrite Mode"
                                        description="Professional polishing of your speech."
                                        enabled={config.aiModes.rewrite}
                                        onToggle={() => toggleAiMode('rewrite')}
                                    />
                                    <AiModeCard
                                        id="reply"
                                        label="Reply Mode"
                                        description="Context-aware responses for emails."
                                        enabled={config.aiModes.reply}
                                        onToggle={() => toggleAiMode('reply')}
                                    />
                                    <AiModeCard
                                        id="runCommand"
                                        label="System Control"
                                        description="Execute terminal commands with voice."
                                        enabled={config.aiModes.runCommand}
                                        onToggle={() => toggleAiMode('runCommand')}
                                    />
                                </div>
                            </div>
                        )}

                        {activeTab === 'vocabulary' && (
                            <div className="view-container">
                                <header className="view-header">
                                    <h2 className="view-title">Personal Dictionary</h2>
                                    <p className="view-subtitle">Teach CosmoWhisper your names and specific terminology.</p>
                                </header>

                                <div className="vocab-sections-wrapper">
                                    {/* TRANSCRIPTION HINTS SECTION */}
                                    <div className="settings-section glass-effect" style={{ marginBottom: '1.5rem', padding: '1.5rem' }}>
                                        <div className="section-info" style={{ marginBottom: '1rem' }}>
                                            <h3 style={{ fontSize: '1.1rem', marginBottom: '0.25rem', color: 'var(--text-primary)' }}>Transcription Hints</h3>
                                            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                                List names, acronyms, or brands that are frequently mistranscribed. Separate them with commas.
                                            </p>
                                        </div>
                                        <textarea
                                            placeholder="Example: Louis, CosmoWhisper, Groq, NVIDIA..."
                                            value={vocabInput}
                                            onChange={(e) => setVocabInput(e.target.value)}
                                            onBlur={() => {
                                                const words = vocabInput.split(',')
                                                    .map(w => w.trim())
                                                    .filter(w => w.length > 0);
                                                const newConfig = { ...config, customVocabulary: words };
                                                setConfig(newConfig);
                                                (window as any).ipcRenderer.send('set-custom-vocabulary', words);
                                            }}
                                            style={{
                                                width: '100%',
                                                minHeight: '120px',
                                                padding: '1rem',
                                                borderRadius: '12px',
                                                border: '1px solid var(--glass-border)',
                                                background: 'rgba(0, 0, 0, 0.3)',
                                                color: 'var(--text-primary)',
                                                outline: 'none',
                                                fontSize: '0.95rem',
                                                resize: 'vertical',
                                                fontFamily: 'inherit',
                                                lineHeight: '1.5',
                                                transition: 'all 0.2s'
                                            }}
                                            className="vocab-textarea-focus"
                                        />
                                    </div>

                                    {/* SMART REPLACEMENTS SECTION */}
                                    <div className="section-info" style={{ marginBottom: '1rem', marginTop: '2rem' }}>
                                        <h3 style={{ fontSize: '1.1rem', marginBottom: '0.25rem', color: 'var(--text-primary)' }}>Instant Corrections</h3>
                                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                            Force specific words to always be changed to something else after transcription.
                                        </p>
                                    </div>

                                    <div className="vocab-builder glass-effect">
                                        <div className="vocab-inputs">
                                            <input
                                                placeholder="When I say..."
                                                value={newRep.from}
                                                onChange={(e) => setNewRep({ ...newRep, from: e.target.value })}
                                            />
                                            <ChevronRight className="arrow" />
                                            <input
                                                placeholder="Type this..."
                                                value={newRep.to}
                                                onChange={(e) => setNewRep({ ...newRep, to: e.target.value })}
                                            />
                                            <button onClick={addReplacement} className="add-btn">Add</button>
                                        </div>

                                        <div className="vocab-list">
                                            {config.replacements.map((rep, idx) => (
                                                <motion.div
                                                    initial={{ opacity: 0, x: -10 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    key={idx}
                                                    className="vocab-item"
                                                >
                                                    <span className="from">{rep.from}</span>
                                                    <ChevronRight size={14} className="sep" />
                                                    <span className="to">{rep.to}</span>
                                                    <button onClick={() => removeReplacement(idx)} className="del-btn"><X size={14} /></button>
                                                </motion.div>
                                            ))}
                                            {config.replacements.length === 0 && (
                                                <p className="empty-msg">No active corrections.</p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'microphone' && (
                            <div className="view-container">
                                <header className="view-header">
                                    <h2 className="view-title">Audio Input</h2>
                                    <p className="view-subtitle">Manage your recording hardware.</p>
                                </header>
                                <div className="settings-section glass-effect">
                                    <div className="input-group">
                                        <label>Active Microphone</label>
                                        <select
                                            value={config.microphoneId}
                                            onChange={(e) => saveConfig({ ...config, microphoneId: e.target.value })}
                                            className="premium-select"
                                        >
                                            <option value="default">Default System Device</option>
                                            {audioDevices.map(device => (
                                                <option key={device.deviceId} value={device.deviceId}>
                                                    {device.label || `Channel ${device.deviceId.slice(0, 5)}`}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* SOUND TOGGLE */}
                                    <div className="setting-row" style={{ marginTop: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                        <div className="setting-info">
                                            <label style={{ display: 'block', fontSize: '1rem', color: 'var(--text-primary)' }}>Interaction Sounds</label>
                                            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Play chimes when recording starts and stops</span>
                                        </div>
                                        <label className="toggle-switch">
                                            <input
                                                type="checkbox"
                                                checked={config.enableSound}
                                                onChange={(e) => saveConfig({ ...config, enableSound: e.target.checked })}
                                            />
                                            <span className="slider round"></span>
                                        </label>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'preferences' && (
                            <div className="view-container">
                                <header className="view-header">
                                    <h2 className="view-title">App Settings</h2>
                                    <p className="view-subtitle">Language and behavioral preferences.</p>
                                </header>
                                <div className="settings-section glass-effect">
                                    <div className="input-group">
                                        <label>Insertion Method</label>
                                        <div className="insertion-mode-options" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '0.5rem' }}>
                                            <button
                                                className={`mode-opt glass-effect ${config.insertionMode === 'paste' ? 'active' : ''}`}
                                                onClick={() => saveConfig({ ...config, insertionMode: 'paste' })}
                                                style={{
                                                    padding: '1rem',
                                                    borderRadius: '12px',
                                                    border: config.insertionMode === 'paste' ? '2px solid #3b82f6' : '1px solid var(--border-color)',
                                                    background: config.insertionMode === 'paste' ? 'rgba(59, 130, 246, 0.1)' : 'var(--bg-secondary)',
                                                    cursor: 'pointer',
                                                    textAlign: 'left',
                                                    transition: 'all 0.2s ease'
                                                }}
                                            >
                                                <div style={{ fontWeight: 600, marginBottom: '0.25rem', color: 'var(--text-primary)' }}>Fast Paste (Default)</div>
                                                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Uses clipboard. Instant, but might clash with clipboard managers.</div>
                                            </button>
                                            <button
                                                className={`mode-opt glass-effect ${config.insertionMode === 'type' ? 'active' : ''}`}
                                                onClick={() => saveConfig({ ...config, insertionMode: 'type' })}
                                                style={{
                                                    padding: '1rem',
                                                    borderRadius: '12px',
                                                    border: config.insertionMode === 'type' ? '2px solid #3b82f6' : '1px solid var(--border-color)',
                                                    background: config.insertionMode === 'type' ? 'rgba(59, 130, 246, 0.1)' : 'var(--bg-secondary)',
                                                    cursor: 'pointer',
                                                    textAlign: 'left',
                                                    transition: 'all 0.2s ease'
                                                }}
                                            >
                                                <div style={{ fontWeight: 600, marginBottom: '0.25rem', color: 'var(--text-primary)' }}>Direct Typing</div>
                                                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Simulates keyboard. Doesn't touch clipboard, but is slower for long text.</div>
                                            </button>
                                        </div>
                                    </div>

                                    {config.insertionMode === 'paste' && (
                                        <div className="input-group" style={{ marginTop: '1.5rem' }}>
                                            <label className="toggle-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                                                <div className="toggle-info">
                                                    <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Restore Clipboard Content</span>
                                                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>Automatically put back your old copied text after a voice paste.</p>
                                                </div>
                                                <div style={{ position: 'relative' }}>
                                                    <input
                                                        type="checkbox"
                                                        checked={config.restoreClipboard}
                                                        onChange={(e) => saveConfig({ ...config, restoreClipboard: e.target.checked })}
                                                        style={{ display: 'none' }}
                                                        id="restore-clip-toggle"
                                                    />
                                                    <label
                                                        htmlFor="restore-clip-toggle"
                                                        className={`toggle-switch ${config.restoreClipboard ? 'active' : ''}`}
                                                        style={{
                                                            width: '44px',
                                                            height: '24px',
                                                            background: config.restoreClipboard ? '#3b82f6' : '#334155',
                                                            borderRadius: '12px',
                                                            display: 'block',
                                                            cursor: 'pointer',
                                                            transition: 'all 0.2s ease',
                                                            position: 'relative'
                                                        }}
                                                    >
                                                        <div style={{
                                                            width: '18px',
                                                            height: '18px',
                                                            background: 'white',
                                                            borderRadius: '50%',
                                                            position: 'absolute',
                                                            top: '3px',
                                                            left: config.restoreClipboard ? '23px' : '3px',
                                                            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
                                                        }}></div>
                                                    </label>
                                                </div>
                                            </label>
                                        </div>
                                    )}

                                    <div className="input-group" style={{ marginTop: '1.5rem' }}>
                                        <label className="toggle-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                                            <div className="toggle-info">
                                                <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Auto-Submit (Press Enter)</span>
                                                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>Automatically presses Enter after inserting your text.</p>
                                            </div>
                                            <div style={{ position: 'relative' }}>
                                                <input
                                                    type="checkbox"
                                                    checked={config.autoSubmit}
                                                    onChange={(e) => saveConfig({ ...config, autoSubmit: e.target.checked })}
                                                    style={{ display: 'none' }}
                                                    id="auto-submit-toggle"
                                                />
                                                <label
                                                    htmlFor="auto-submit-toggle"
                                                    className={`toggle-switch ${config.autoSubmit ? 'active' : ''}`}
                                                    style={{
                                                        width: '44px',
                                                        height: '24px',
                                                        background: config.autoSubmit ? '#3b82f6' : '#334155',
                                                        borderRadius: '12px',
                                                        display: 'block',
                                                        cursor: 'pointer',
                                                        transition: 'all 0.2s ease',
                                                        position: 'relative'
                                                    }}
                                                >
                                                    <div style={{
                                                        width: '18px',
                                                        height: '18px',
                                                        background: 'white',
                                                        borderRadius: '50%',
                                                        position: 'absolute',
                                                        top: '3px',
                                                        left: config.autoSubmit ? '23px' : '3px',
                                                        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
                                                    }}></div>
                                                </label>
                                            </div>
                                        </label>
                                    </div>

                                    <div className="input-group" style={{ marginTop: '2rem' }}>
                                        <label>Dictation Language</label>
                                        <select
                                            value={config.language}
                                            onChange={(e) => saveLanguage(e.target.value)}
                                            className="premium-select"
                                            style={{
                                                width: '100%',
                                                padding: '0.75rem',
                                                borderRadius: '8px',
                                                border: '1px solid var(--border-color)',
                                                background: 'var(--bg-secondary)',
                                                color: 'var(--text-primary)',
                                                marginTop: '0.5rem',
                                                outline: 'none'
                                            }}
                                        >
                                            <option value="en">English (US)</option>
                                            <option value="en-GB">English (UK)</option>
                                            <option value="es">Español</option>
                                            <option value="fr">Français</option>
                                            <option value="de">Deutsch</option>
                                            <option value="it">Italiano</option>
                                            <option value="pt">Português</option>
                                            <option value="nl">Nederlands</option>
                                            <option value="ja">日本語</option>
                                            <option value="zh">中文</option>
                                            <option value="ko">한국어</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'advanced' && (
                            <div className="view-container">
                                <header className="view-header">
                                    <h2 className="view-title">System Debug</h2>
                                    <p className="view-subtitle">Low-level input capture diagnosis.</p>
                                </header>

                                <div className="debug-box glass-effect">
                                    <div className="debug-header">
                                        <div className="flex-center gap-2">
                                            <div className={`pulse-dot ${isDebugging ? 'active' : ''}`}></div>
                                            <h3>Input Listener</h3>
                                        </div>
                                        <button
                                            onClick={toggleDebug}
                                            className={`debug-toggle ${isDebugging ? 'active' : ''}`}
                                        >
                                            {isDebugging ? "Stop Hook" : "Start Hook"}
                                        </button>
                                    </div>

                                    <div className="terminal-log">
                                        {debugLog.length === 0 ? (
                                            <div className="terminal-placeholder">
                                                <p>1. Toggle 'Start Hook'</p>
                                                <p>2. Focus another application</p>
                                                <p>3. Press any key to see its raw code</p>
                                            </div>
                                        ) : (
                                            debugLog.map((line, i) => <div key={i} className="log-line">{line}</div>)
                                        )}
                                    </div>
                                </div>

                                <div className="settings-section glass-effect" style={{ marginTop: '2rem', padding: '1.5rem' }}>
                                    <div className="section-info" style={{ marginBottom: '1.5rem' }}>
                                        <h3 style={{ fontSize: '1.1rem', marginBottom: '0.25rem', color: 'var(--text-primary)' }}>Backup & Portability</h3>
                                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                            Save your entire configuration to a file or restore it from a backup.
                                        </p>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                        <button
                                            onClick={() => setShowBackupModal(true)}
                                            className="action-btn glass-effect"
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                gap: '0.75rem',
                                                padding: '1rem',
                                                borderRadius: '12px',
                                                border: '1px solid var(--glass-border)',
                                                background: 'rgba(59, 130, 246, 0.1)',
                                                color: 'white',
                                                cursor: 'pointer',
                                                transition: 'all 0.2s',
                                                fontSize: '0.9rem',
                                                fontWeight: 600
                                            }}
                                        >
                                            <Download size={18} />
                                            Export All Settings
                                        </button>

                                        <button
                                            onClick={handleImport}
                                            className="action-btn glass-effect"
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                gap: '0.75rem',
                                                padding: '1rem',
                                                borderRadius: '12px',
                                                border: '1px solid var(--glass-border)',
                                                background: 'rgba(139, 92, 246, 0.1)',
                                                color: 'white',
                                                cursor: 'pointer',
                                                transition: 'all 0.2s',
                                                fontSize: '0.9rem',
                                                fontWeight: 600
                                            }}
                                        >
                                            <Upload size={18} />
                                            Import Backup
                                        </button>
                                    </div>

                                    {backupStatus && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            style={{
                                                marginTop: '1rem',
                                                padding: '0.75rem',
                                                borderRadius: '8px',
                                                background: backupStatus.type === 'success' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                                                color: backupStatus.type === 'success' ? '#10b981' : '#ef4444',
                                                fontSize: '0.85rem',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '0.5rem',
                                                border: `1px solid ${backupStatus.type === 'success' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`
                                            }}
                                        >
                                            <CheckCircle2 size={16} />
                                            {backupStatus.message}
                                        </motion.div>
                                    )}
                                </div>
                            </div>
                        )}
                    </motion.div>
                </AnimatePresence>
            </main>

            {/* BACKUP OPTIONS MODAL */}
            <AnimatePresence>
                {showBackupModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        style={{
                            position: 'fixed',
                            inset: 0,
                            background: 'rgba(0, 0, 0, 0.8)',
                            backdropFilter: 'blur(10px)',
                            zIndex: 999,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '20px'
                        }}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="glass-effect"
                            style={{
                                width: '100%',
                                maxWidth: '420px',
                                padding: '2rem',
                                borderRadius: '24px',
                                border: '1px solid var(--glass-border)',
                                position: 'relative'
                            }}
                        >
                            <button
                                onClick={() => setShowBackupModal(false)}
                                style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', color: 'var(--text-secondary)', background: 'none', border: 'none', cursor: 'pointer' }}
                            >
                                <X size={20} />
                            </button>

                            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                                <div style={{
                                    width: '60px',
                                    height: '60px',
                                    borderRadius: '50%',
                                    background: 'rgba(59, 130, 246, 0.1)',
                                    color: '#3b82f6',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    margin: '0 auto 1rem'
                                }}>
                                    <ShieldCheck size={32} />
                                </div>
                                <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'white' }}>Backup Security</h2>
                                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>Configure your backup protection.</p>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                                {/* Include API Key */}
                                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', padding: '1rem', borderRadius: '12px', background: 'rgba(255, 255, 255, 0.03)' }}>
                                    <div style={{ marginTop: '0.25rem' }}>
                                        <Key size={18} color="#94a3b8" />
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <span style={{ fontWeight: 600, color: 'white' }}>Include API Key</span>
                                            <input
                                                type="checkbox"
                                                checked={backupIncludeKey}
                                                onChange={(e) => setBackupIncludeKey(e.target.checked)}
                                                style={{ width: '16px', height: '16px' }}
                                            />
                                        </div>
                                        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                                            Includes your Groq API key in the backup file for full restoration.
                                        </p>
                                    </div>
                                </div>

                                {/* Password Protection */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'white' }}>
                                        <Lock size={16} />
                                        <span style={{ fontWeight: 600 }}>Encrypt with Password</span>
                                    </div>
                                    <div style={{ position: 'relative' }}>
                                        <input
                                            type={showBackupPassword ? "text" : "password"}
                                            placeholder="Enter password (optional)"
                                            value={backupPassword}
                                            onChange={(e) => setBackupPassword(e.target.value)}
                                            style={{
                                                width: '100%',
                                                padding: '0.75rem 1rem',
                                                paddingRight: '2.5rem',
                                                borderRadius: '10px',
                                                background: 'rgba(0, 0, 0, 0.4)',
                                                border: '1px solid var(--glass-border)',
                                                color: 'white',
                                                outline: 'none'
                                            }}
                                        />
                                        <button
                                            onClick={() => setShowBackupPassword(!showBackupPassword)}
                                            style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
                                        >
                                            {showBackupPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                        </button>
                                    </div>
                                    {backupPassword && (
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#fbbf24', fontSize: '0.75rem' }}>
                                            <AlertCircle size={14} />
                                            <span>Don't lose this password! You'll need it to restore.</span>
                                        </div>
                                    )}
                                </div>

                                <button
                                    onClick={handleExport}
                                    style={{
                                        marginTop: '0.5rem',
                                        padding: '1rem',
                                        borderRadius: '12px',
                                        background: 'linear-gradient(to right, #3b82f6, #2563eb)',
                                        color: 'white',
                                        fontWeight: 700,
                                        border: 'none',
                                        cursor: 'pointer',
                                        boxShadow: '0 4px 12px rgba(37, 99, 235, 0.3)'
                                    }}
                                >
                                    Proceed to Save Backup
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* IMPORT PASSWORD PROMPT */}
            <AnimatePresence>
                {showImportPrompt && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        style={{
                            position: 'fixed',
                            inset: 0,
                            background: 'rgba(0, 0, 0, 0.8)',
                            backdropFilter: 'blur(10px)',
                            zIndex: 1000,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '20px'
                        }}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="glass-effect"
                            style={{
                                width: '100%',
                                maxWidth: '400px',
                                padding: '2rem',
                                borderRadius: '24px',
                                border: '1px solid var(--glass-border)',
                                textAlign: 'center'
                            }}
                        >
                            <div style={{
                                width: '50px',
                                height: '50px',
                                borderRadius: '50%',
                                background: 'rgba(139, 92, 246, 0.1)',
                                color: '#8b5cf6',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                margin: '0 auto 1rem'
                            }}>
                                <Lock size={24} />
                            </div>
                            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'white' }}>Encrypted Backup</h2>
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.25rem', marginBottom: '1.5rem' }}>
                                This file is password protected. Please enter the decryption key.
                            </p>

                            <div style={{ position: 'relative', marginBottom: '1.5rem' }}>
                                <input
                                    type={showImportPassword ? "text" : "password"}
                                    placeholder="Backup Password"
                                    value={importPassword}
                                    onChange={(e) => setImportPassword(e.target.value)}
                                    autoFocus
                                    style={{
                                        width: '100%',
                                        padding: '1rem',
                                        paddingRight: '3rem',
                                        borderRadius: '12px',
                                        background: 'rgba(0, 0, 0, 0.4)',
                                        border: '1px solid var(--glass-border)',
                                        color: 'white',
                                        outline: 'none',
                                        fontSize: '1rem'
                                    }}
                                />
                                <button
                                    onClick={() => setShowImportPassword(!showImportPassword)}
                                    style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
                                >
                                    {showImportPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <button
                                    onClick={() => {
                                        setShowImportPrompt(false);
                                        setImportPassword('');
                                    }}
                                    style={{ padding: '0.75rem', borderRadius: '10px', background: 'rgba(255, 255, 255, 0.05)', color: 'white', border: '1px solid var(--glass-border)', cursor: 'pointer' }}
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleDecryptImport}
                                    style={{ padding: '0.75rem', borderRadius: '10px', background: '#8b5cf6', color: 'white', border: 'none', fontWeight: 600, cursor: 'pointer' }}
                                >
                                    Decrypt & Import
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div >
    );
}

function StatCard({ label, value, icon: Icon, color }: any) {
    return (
        <motion.div
            whileHover={{ y: -5 }}
            className="stat-card glass-effect"
        >
            <div className="stat-icon-wrap" style={{ background: color + '20', color }}>
                <Icon size={20} />
            </div>
            <div className="stat-content">
                <span className="stat-label">{label}</span>
                <span className="stat-value">{value}</span>
            </div>
        </motion.div>
    );
}

function AiModeCard({ label, description, enabled, onToggle }: any) {
    return (
        <label className={`ai-mode-card glass-effect ${enabled ? 'enabled' : ''}`}>
            <div className="mode-info">
                <div className="flex-center gap-2">
                    <Sparkles size={16} className="sparkle-icon" />
                    <h4>{label}</h4>
                </div>
                <p>{description}</p>
            </div>
            <input type="checkbox" checked={enabled} onChange={onToggle} />
            <div className="mode-toggle">
                <div className="toggle-thumb"></div>
            </div>
        </label>
    );
}
