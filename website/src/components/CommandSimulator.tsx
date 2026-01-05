import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MessageSquare, PenTool, RefreshCw } from 'lucide-react';

const demos = [
    {
        trigger: "Cosmo answer how does photosynthesis work?",
        output: "Photosynthesis is the process where green plants use sunlight, water, and CO2 to create oxygen and energy in the form of sugar.",
        icon: <MessageSquare size={20} />,
        color: "#3b82f6"
    },
    {
        trigger: "Cosmo write a professional email asking for a raise",
        output: "Subject: Discussion Regarding My Role and Compensation... Dear [Manager], I am writing to request a meeting to discuss my performance and salary alignment...",
        icon: <PenTool size={20} />,
        color: "#8b5cf6"
    },
    {
        trigger: "Cosmo fix this text",
        output: "This highly-accurate dictation tool allows for seamless transition from thought to text, significantly improving your daily writing productivity.",
        icon: <RefreshCw size={20} />,
        color: "#ec4899"
    }
];

export default function CommandSimulator() {
    const [index, setIndex] = useState(0);
    const [typedTrigger, setTypedTrigger] = useState("");
    const [typedOutput, setTypedOutput] = useState("");
    const [isThinking, setIsThinking] = useState(false);
    const [stage, setStage] = useState<'trigger' | 'thinking' | 'output'>('trigger');

    useEffect(() => {
        let timer: any;
        const currentDemo = demos[index];

        if (stage === 'trigger') {
            if (typedTrigger.length < currentDemo.trigger.length) {
                timer = setTimeout(() => {
                    setTypedTrigger(currentDemo.trigger.substring(0, typedTrigger.length + 1));
                }, 50);
            } else {
                timer = setTimeout(() => {
                    setStage('thinking');
                    setIsThinking(true);
                }, 800);
            }
        } else if (stage === 'thinking') {
            timer = setTimeout(() => {
                setIsThinking(false);
                setStage('output');
            }, 1200);
        } else if (stage === 'output') {
            if (typedOutput.length < currentDemo.output.length) {
                timer = setTimeout(() => {
                    setTypedOutput(currentDemo.output.substring(0, typedOutput.length + 1));
                }, 30);
            } else {
                timer = setTimeout(() => {
                    setStage('trigger');
                    setTypedTrigger("");
                    setTypedOutput("");
                    setIndex((index + 1) % demos.length);
                }, 3000);
            }
        }

        return () => clearTimeout(timer);
    }, [typedTrigger, typedOutput, stage, index]);

    return (
        <div className="simulator-window" style={{ width: '100%', maxWidth: '700px', margin: '0 auto' }}>
            <div className="simulator-header">
                <div className="dot dot-red"></div>
                <div className="dot dot-yellow"></div>
                <div className="dot dot-green"></div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: '12px' }}>CosmoWhisper Simulator</span>
            </div>
            <div style={{ padding: '32px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
                    <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '12px',
                        background: 'rgba(59, 130, 246, 0.1)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--accent-primary)'
                    }}>
                        <Mic size={20} className={stage === 'trigger' ? 'pulse' : ''} />
                    </div>
                    <div style={{ flex: 1, fontSize: '1.2rem', fontWeight: 500, color: 'white' }}>
                        {typedTrigger}<span className="cursor-blink"></span>
                    </div>
                </div>

                <div style={{ minHeight: '120px', padding: '24px', borderRadius: '12px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', position: 'relative' }}>
                    <AnimatePresence>
                        {isThinking && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}
                            >
                                <div className="dot dot-blue" style={{ background: 'var(--accent-primary)', animation: 'pulse 1s infinite' }}></div>
                                <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Cosmo is thinking...</span>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {stage === 'output' && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                            <div style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
                                <div style={{ color: demos[index].color }}>{demos[index].icon}</div>
                                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: demos[index].color, textTransform: 'uppercase' }}>AI Output</span>
                            </div>
                            <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6' }}>{typedOutput}</p>
                        </motion.div>
                    )}
                </div>
            </div>

            <style>{`
                @keyframes pulse {
                    0%, 100% { opacity: 1; transform: scale(1); }
                    50% { opacity: 0.5; transform: scale(1.1); }
                }
                .pulse { animation: pulse 1.5s infinite; }
            `}</style>
        </div>
    );
}
