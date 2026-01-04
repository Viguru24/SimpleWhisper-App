import { Mic, Square, Settings, Loader2, GripHorizontal } from 'lucide-react';
import '../App.css';
import { useEffect, useRef, useState } from 'react';



export default function FloatingWidget() {
    // LOCAL STATE - The Widget is now independent
    const [isRecording, setIsRecording] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [enableSound, setEnableSound] = useState(true);
    const enableSoundRef = useRef(true); // Ref for immediate access
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<Blob[]>([]);
    const isRecordingRef = useRef(false); // Immediate source of truth
    const lastPlayedRef = useRef(0); // Sound debounce

    // AUDIO VISUALIZATION STATE
    const [audioLevel, setAudioLevel] = useState(0);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const animationFrameRef = useRef<number | null>(null);

    const openMain = () => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (window as any).ipcRenderer.send('open-main-window');
    };

    // SOUND FEEDBACK
    const playSound = (type: 'on' | 'off') => {
        const now = Date.now();
        if (now - lastPlayedRef.current < 300) return; // Debounce sounds (300ms)
        lastPlayedRef.current = now;

        console.log('[Widget] playSound called. Type:', type, 'Enabled:', enableSoundRef.current);
        if (!enableSoundRef.current) return;

        try {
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
        } catch (e) {
            console.error('[Widget] AudioContext Error:', e);
        }
    };

    const startRecording = async () => {
        try {
            setError(null);
            console.log('[Widget] Requesting Mic...');
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
            mediaRecorderRef.current = mediaRecorder;
            chunksRef.current = [];

            // --- AUDIO VISUALIZER SETUP ---
            const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
            audioContextRef.current = audioCtx;
            const analyser = audioCtx.createAnalyser();
            analyser.fftSize = 256;
            const source = audioCtx.createMediaStreamSource(stream);
            source.connect(analyser);
            analyserRef.current = analyser;

            const updateVolume = () => {
                const dataArray = new Uint8Array(analyser.frequencyBinCount);
                analyser.getByteFrequencyData(dataArray);

                // Calculate average volume
                let sum = 0;
                for (let i = 0; i < dataArray.length; i++) {
                    sum += dataArray[i];
                }
                const average = sum / dataArray.length;
                // Normalize to roughly 0-1 scale (approximate max is 255 but usually lower)
                const normalized = Math.min(average / 100, 1);

                setAudioLevel(normalized);
                animationFrameRef.current = requestAnimationFrame(updateVolume);
            };
            updateVolume();
            // -----------------------------

            mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) chunksRef.current.push(e.data);
            };

            mediaRecorder.onstop = async () => {
                console.log('[Widget] Stopped. Processing...');
                setIsProcessing(true);

                // Cleanup Audio Context
                if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
                if (audioContextRef.current) audioContextRef.current.close();
                setAudioLevel(0);

                const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
                const buffer = await blob.arrayBuffer();
                (window as any).ipcRenderer.send('audio-data', buffer);
                stream.getTracks().forEach(t => t.stop());
            };

            mediaRecorder.start();
            setIsRecording(true);
            isRecordingRef.current = true;
            playSound('on');
            console.log('[Widget] Recording started.');
        } catch (e: any) {
            console.error('[Widget] Mic Error:', e);
            setError("Mic Error: " + e.message);
            setIsRecording(false);
            isRecordingRef.current = false;
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            isRecordingRef.current = false;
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

    // Load EnableSound Pref
    useEffect(() => {
        (window as any).ipcRenderer.invoke('get-config').then((conf: any) => {
            if (conf && conf.enableSound !== undefined) {
                setEnableSound(conf.enableSound);
            }
        });
        const handleConfigUpdate = (_: any, conf: any) => {
            console.log('[Widget] Config Update Received:', conf);
            if (conf && conf.enableSound !== undefined) {
                console.log('[Widget] Setting enableSound to:', conf.enableSound);
                setEnableSound(conf.enableSound);
                enableSoundRef.current = conf.enableSound;
            }
        };
        (window as any).ipcRenderer.on('config-updated', handleConfigUpdate);
        return () => {
            (window as any).ipcRenderer.off('config-updated', handleConfigUpdate);
        }
    }, []);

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
            console.log('[Widget] Received global recording-state sync:', state);
            setIsRecording(state);
            // If main process says "stop" globally, and we are recording, stop it
            if (!state && isRecording) {
                stopRecording();
            }
        };
        (window as any).ipcRenderer.on('recording-state', handleState);
        return () => {
            (window as any).ipcRenderer.off('recording-state', handleState);
        }
    }, [isRecording]);

    // Listen for hotkey toggle
    useEffect(() => {
        const handleToggle = (_: any, forceState?: boolean | string) => {
            console.log(`[Widget] Toggle received. Force: ${forceState}, Current Ref: ${isRecordingRef.current}`);

            // Sync Config just in case (ensure enableSound is fresh)
            (window as any).ipcRenderer.invoke('get-config').then((conf: any) => {
                if (conf && conf.enableSound !== undefined) {
                    setEnableSound(conf.enableSound);
                    enableSoundRef.current = conf.enableSound;
                }
            });

            if (forceState === 'check-and-start') {
                if (!isRecordingRef.current && !isProcessing) startRecording();
            } else if (forceState === 'quick-tap') {
                if (isRecordingRef.current) stopRecording();
                else if (!isProcessing) startRecording();
            } else if (forceState === true) {
                if (!isRecordingRef.current && !isProcessing) startRecording();
            } else if (forceState === false) {
                if (isRecordingRef.current) stopRecording();
            } else {
                if (isProcessing) return;
                if (isRecordingRef.current) stopRecording();
                else startRecording();
            }
        };

        (window as any).ipcRenderer.on('toggle-recording', handleToggle);
        return () => {
            (window as any).ipcRenderer.off('toggle-recording', handleToggle);
        }
    }, [isProcessing]);

    // Dynamic style based on audio level
    const dynamicShadow = isRecording
        ? `0 0 0 ${4 + (audioLevel * 15)}px rgba(239, 68, 68, ${0.3 + (audioLevel * 0.4)})`
        : 'none';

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
                    style={{
                        cursor: isProcessing ? 'wait' : 'pointer',
                        transform: isRecording ? `scale(${1 + (audioLevel * 0.2)})` : 'scale(1)',
                        boxShadow: isRecording ? dynamicShadow : undefined,
                        transition: 'transform 0.05s ease-out, box-shadow 0.05s ease-out' // Faster transition for audio responsiveness
                    }}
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
