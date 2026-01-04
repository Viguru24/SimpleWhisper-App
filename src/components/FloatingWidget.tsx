import { Mic, Square, Settings, Loader2, GripHorizontal } from 'lucide-react';
import '../App.css';
import { useEffect, useRef, useState } from 'react';



export default function FloatingWidget() {
    // LOCAL STATE - The Widget is now independent
    const [isRecording, setIsRecording] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<Blob[]>([]);

    const openMain = () => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (window as any).ipcRenderer.send('open-main-window');
    };

    // SOUND FEEDBACK
    const playSound = (type: 'on' | 'off') => {
        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        const now = ctx.currentTime;
        if (type === 'on') {
            osc.frequency.setValueAtTime(400, now);
            osc.frequency.exponentialRampToValueAtTime(800, now + 0.1);
        } else {
            osc.frequency.setValueAtTime(800, now);
            osc.frequency.exponentialRampToValueAtTime(400, now + 0.1);
        }
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
    };

    const startRecording = async () => {
        try {
            setError(null);
            console.log('[Widget] Requesting Mic...');
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
            mediaRecorderRef.current = mediaRecorder;
            chunksRef.current = [];

            mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) chunksRef.current.push(e.data);
            };

            mediaRecorder.onstop = async () => {
                console.log('[Widget] Stopped. Processing...');
                setIsProcessing(true);
                const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
                const buffer = await blob.arrayBuffer();
                (window as any).ipcRenderer.send('audio-data', buffer);
                stream.getTracks().forEach(t => t.stop());
            };

            mediaRecorder.start();
            setIsRecording(true);
            playSound('on');
            console.log('[Widget] Recording started.');
        } catch (e: any) {
            console.error('[Widget] Mic Error:', e);
            setError("Mic Error: " + e.message);
            setIsRecording(false);
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            playSound('off');
        }
    };

    const handleClick = () => {
        if (isProcessing) return;
        if (isRecording) {
            stopRecording();
        } else {
            startRecording();
        }
    };

    // IPC Listener for Transcription Error/Success to reset state
    useEffect(() => {
        const resetState = () => {
            setIsProcessing(false);
            setIsRecording(false);
        };

        const handleError = (_event: any, msg: string) => {
            console.error('[Widget] Transcription Error:', msg);
            setIsProcessing(false);
            setIsRecording(false);
            setError(msg);
        };

        (window as any).ipcRenderer.on('transcription-error', handleError);
        (window as any).ipcRenderer.on('transcription-complete', resetState);

        return () => {
            (window as any).ipcRenderer.off('transcription-error', handleError);
            (window as any).ipcRenderer.off('transcription-complete', resetState);
        };
    }, []);

    // Also listen for a 'reset-widget' event if we add it
    useEffect(() => {
        const handleState = (_: any, state: boolean) => {
            // If main process says "stop", we stop
            if (!state) stopRecording();
        };
        (window as any).ipcRenderer.on('recording-state', handleState);
        return () => {
            (window as any).ipcRenderer.off('recording-state', handleState);
        }
    }, []);

    // Listen for hotkey toggle
    useEffect(() => {
        const handleToggle = (_: any, forceState?: boolean | string) => {
            console.log('[Widget] Received toggle-recording IPC, forceState:', forceState, 'isRecording:', isRecording);

            if (forceState === 'check-and-start') {
                // Key DOWN: Start recording if not already
                if (!isRecording && !isProcessing) {
                    startRecording();
                }
            } else if (forceState === 'quick-tap') {
                // Key UP after quick tap: If recording, stop it (toggle off)
                if (isRecording) {
                    stopRecording();
                }
                // If not recording, do nothing (we just started on keydown)
            } else if (forceState === true) {
                // Force START
                if (!isRecording && !isProcessing) {
                    startRecording();
                }
            } else if (forceState === false) {
                // Force STOP (PTT release)
                if (isRecording) {
                    stopRecording();
                }
            } else {
                // Toggle (F8 and other keys)
                if (isProcessing) return;
                if (isRecording) {
                    stopRecording();
                } else {
                    startRecording();
                }
            }
        };
        (window as any).ipcRenderer.on('toggle-recording', handleToggle);
        return () => {
            (window as any).ipcRenderer.off('toggle-recording', handleToggle);
        }
    }, [isRecording, isProcessing]);

    return (
        // The wrapper itself is just for positioning/layout now
        <div className={`widget-wrapper ${isRecording ? 'recording' : ''} ${isProcessing ? 'processing' : ''}`}>

            {/* THE PILL: This creates the "Glass Capsule" with the buttons inside */}
            <div
                className="widget-pill"
                title="Drag me"

            >
                <GripHorizontal size={16} color="rgba(255,255,255,0.3)" style={{ cursor: 'grab' }} />

                {/* Main Record Button */}
                <div
                    className={`widget-main-btn ${isProcessing ? 'btn-processing' : ''}`}
                    onClick={handleClick}
                    title={isProcessing ? "Processing..." : (isRecording ? "Click to Stop" : "Click to Record")}
                    style={{ cursor: isProcessing ? 'wait' : 'pointer' }}
                >
                    {isProcessing ? (
                        <Loader2 size={24} color="white" className="animate-spin" />
                    ) : (
                        isRecording ? <Square size={20} fill="#ef4444" color="#ef4444" /> : <Mic size={24} color="white" />
                    )}
                </div>

                {/* Settings as a side-car inside the pill */}
                <div className="widget-controls">
                    <button className="widget-small-btn" onClick={openMain} title="Open Settings">
                        <Settings size={18} color="white" />
                    </button>
                </div>
            </div>

            {error && (
                <div style={{ fontSize: '10px', color: '#f87171', marginTop: '4px', maxWidth: '140px', textAlign: 'center', background: 'rgba(0,0,0,0.8)', padding: '4px', borderRadius: '4px' }}>
                    {error}
                </div>
            )}
        </div>
    );
}
