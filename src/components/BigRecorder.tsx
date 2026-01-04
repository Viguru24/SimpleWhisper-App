import { Mic, Square, Settings, Terminal } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
    isRecording: boolean;
    toggleRecording: () => void;
    openSettings: () => void;
    globalHotkey?: string;
    lastTranscription?: string;
}

export default function BigRecorder({ isRecording, toggleRecording, openSettings, globalHotkey = '#', lastTranscription }: Props) {
    return (
        <div className="big-recorder-root">
            <div className="recorder-overlay" />

            <header className="recorder-header animate-fade-in">
                <div className="logo-section">
                    <div className="logo-ring">
                        <Mic size={20} className="mic-icon" />
                    </div>
                </div>
                <button onClick={openSettings} className="settings-btn glass-effect">
                    <Settings size={20} />
                </button>
            </header>

            <div className="recorder-main">
                <div className="visualizer-container">
                    <AnimatePresence>
                        {isRecording && (
                            <>
                                <motion.div
                                    initial={{ scale: 0.8, opacity: 0 }}
                                    animate={{ scale: 1.5, opacity: 0.1 }}
                                    exit={{ scale: 2, opacity: 0 }}
                                    transition={{ duration: 2, repeat: Infinity }}
                                    className="wave wave-1"
                                />
                                <motion.div
                                    initial={{ scale: 0.8, opacity: 0 }}
                                    animate={{ scale: 1.3, opacity: 0.15 }}
                                    exit={{ scale: 1.8, opacity: 0 }}
                                    transition={{ duration: 2, repeat: Infinity, delay: 0.6 }}
                                    className="wave wave-2"
                                />
                            </>
                        )}
                    </AnimatePresence>

                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={toggleRecording}
                        className={`main-record-btn ${isRecording ? 'recording' : 'idle'}`}
                    >
                        {isRecording ? (
                            <Square size={48} className="icon-main" fill="white" />
                        ) : (
                            <Mic size={54} className="icon-main" fill="white" />
                        )}

                        <div className="glow-effect" />
                    </motion.button>
                </div>

                <div className="status-text animate-fade-in">
                    <motion.h1
                        key={isRecording ? 'rec' : 'idle'}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={isRecording ? 'recording' : ''}
                    >
                        {isRecording ? 'Listening' : 'Ready'}
                    </motion.h1>
                    <p>
                        {isRecording
                            ? 'SimpleWhisper is converting your speech...'
                            : `Press ${globalHotkey} or click the mic to start.`}
                    </p>
                </div>

                {lastTranscription && !isRecording && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="last-transcription"
                    >
                        <p>"{lastTranscription}"</p>
                        <span className="caption">Copied to clipboard</span>
                    </motion.div>
                )}
            </div>

            <footer className="recorder-footer animate-fade-in">
                <div className="hotkey-badge glass-effect">
                    <Terminal size={14} />
                    <span>{globalHotkey}</span>
                </div>
                <span className="hint">Global Trigger Active</span>
            </footer>
        </div>
    );
}
