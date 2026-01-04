import { useState, useEffect, useRef } from 'react'
import { Mic, AlertCircle, Minus, X } from 'lucide-react'
import './App.css'
import FloatingWidget from './components/FloatingWidget';
import Dashboard from './components/Dashboard';

const DEFAULT_API_KEY = ''; // Default cleared. User must provide key in Settings -> AI Modes

export default function App() {
  const [isRecording, setIsRecording] = useState(false)
  const [error, setError] = useState<string | null>(null)


  const urlParams = new URLSearchParams(window.location.search);
  const mode = urlParams.get('view') || 'main';

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])

  const remoteLog = (msg: string) => {
    try {
      (window as any).ipcRenderer.send('main-log', `[${mode}] ${msg}`);
    } catch (e) { }
  }

  // Handlers for Window Controls
  const handleMinimize = () => (window as any).ipcRenderer.send('minimize-window');
  const handleClose = () => (window as any).ipcRenderer.send('close-window');

  useEffect(() => {
    remoteLog('App mounted');

    const handleToggle = (_: any, forceState?: boolean | string) => {
      remoteLog(`IPC: toggle-recording received, forceState: ${forceState}`);

      // Determine if we should start or stop based on forceState or current state
      if (forceState === 'check-and-start' || forceState === true) {
        startRecording();
      } else if (forceState === false) {
        stopRecording();
      } else if (forceState === 'quick-tap' || forceState === undefined) {
        // Toggle logic: we check the REF state to be safe, or just the state
        setIsRecording(prev => {
          if (!prev) startRecording();
          else stopRecording();
          return !prev;
        });
      }
    }

    const handleState = (_: any, state: boolean) => {
      remoteLog(`IPC: recording-state (sync only) -> ${state}`);
      setIsRecording(state)
    }

    const handleError = (_: any, msg: string) => {
      remoteLog(`IPC: ERROR -> ${msg}`);
      setError(msg)
      setIsRecording(false)
    }



    try {
      const storedKey = localStorage.getItem('openai_api_key') || DEFAULT_API_KEY;
      (window as any).ipcRenderer.send('set-api-key', storedKey);

      // ONLY register recording handlers if we are NOT in widget mode
      // Widget mode handles its own recording in FloatingWidget.tsx
      if (mode !== 'widget') {
        (window as any).ipcRenderer.on('toggle-recording', handleToggle);
        (window as any).ipcRenderer.on('recording-state', handleState);
        (window as any).ipcRenderer.on('transcription-error', handleError);

      }

      // Fetch Config
      (window as any).ipcRenderer.invoke('get-config').then((data: any) => {

      });

      // Listen for Hotkey Updates (e.g. from Dashboard)

    } catch (e: any) {
      remoteLog(`Setup Error: ${e.message}`);
    }

    return () => {
      try {
        if (mode !== 'widget') {
          (window as any).ipcRenderer.off('toggle-recording', handleToggle);
          (window as any).ipcRenderer.off('recording-state', handleState);
          (window as any).ipcRenderer.off('transcription-error', handleError);

        }

      } catch (e) { }
    }
  }, [])

  // The recording trigger is now handled directly by handleToggle to avoid double-triggers from state sync
  useEffect(() => {
    if (mode === 'widget') return;
  }, [isRecording])

  const startRecording = async () => {
    remoteLog('startRecording logic start');
    chunksRef.current = []
    setError(null)

    try {
      const mimeType = 'audio/webm;codecs=opus';
      const isSupported = MediaRecorder.isTypeSupported(mimeType);

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      remoteLog('Mic stream captured');

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: isSupported ? mimeType : 'audio/webm'
      })

      mediaRecorderRef.current = mediaRecorder

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data)
      }

      mediaRecorder.onstop = async () => {
        remoteLog('Mic stopped component side');
        const fullBlob = new Blob(chunksRef.current, { type: 'audio/webm' })
        const arrayBuffer = await fullBlob.arrayBuffer();
        (window as any).ipcRenderer.send('audio-data', arrayBuffer)
        stream.getTracks().forEach(t => t.stop())
      }

      mediaRecorder.start()
      remoteLog('MediaRecorder started');
    } catch (err: any) {
      remoteLog(`Recording Error: ${err.message}`);
      setIsRecording(false)
      setError("Mic Error: " + err.message);
      (window as any).ipcRenderer.send('sync-recording-state', false);
    }
  }

  const stopRecording = () => {
    remoteLog('stopRecording sequence start');
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }
  }



  if (mode === 'widget') {
    return <FloatingWidget />
  }

  return (
    <div className="app-container">
      {/* CUSTOM PREMIUM TITLE BAR */}
      <div className="custom-title-bar">
        <div className="title-bar-left">
          <div className="logo-glow">
            <Mic size={14} className="mic-icon" />
          </div>
          <span className="app-title">CosmoWhisper</span>
        </div>

        <div className="title-bar-right">
          <button onClick={handleMinimize} className="control-btn minimize">
            <Minus size={16} />
          </button>
          <button onClick={handleClose} className="control-btn close">
            <X size={16} />
          </button>
        </div>
      </div>

      <main className="content-wrapper">
        <Dashboard />

        {error && (
          <div className="error-toast animate-fade-in">
            <AlertCircle size={18} />
            <span>{error}</span>
            <button onClick={() => setError(null)} className="error-close">
              <X size={14} />
            </button>
          </div>
        )}
      </main>
    </div>
  )
}
