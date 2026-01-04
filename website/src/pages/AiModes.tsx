import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { motion } from 'framer-motion';
import { MessageSquare, PenTool, RefreshCw, Reply, Terminal, Sparkles } from 'lucide-react';

const modes = [
    {
        icon: <MessageSquare size={40} color="#3b82f6" />,
        title: "Answer Mode",
        trigger: "Answer...",
        desc: "Ask any question and get an AI-powered answer instantly. Works like a general-purpose assistant ready to help with anything.",
        context: "Mention 'clipboard' or 'selection' to include relevant context in your question."
    },
    {
        icon: <PenTool size={40} color="#8b5cf6" />,
        title: "Write Mode",
        trigger: "Write...",
        desc: "Generates polished text from your spoken instructions. Perfect for emails, reports, or creative writing.",
        context: "The text is typed directly at your cursor location. Supports clipboard context."
    },
    {
        icon: <RefreshCw size={40} color="#ec4899" />,
        title: "Rewrite Mode",
        trigger: "Rewrite...",
        desc: "Transform existing text based on your tone or style preferences. Select text first, then speak your instructions.",
        context: "Automatically includes selected text. Use for summarizing, formalizing, or paraphrasing."
    },
    {
        icon: <Reply size={40} color="#10b981" />,
        title: "Reply Mode",
        trigger: "Reply...",
        desc: "Draft perfect responses to any message. It automatically reads your clipboard for the original message context.",
        context: "Just copy the message you're replying to, hit the hotkey, and tell the AI how to respond."
    },
    {
        icon: <Terminal size={40} color="#f97316" />,
        title: "Run Command",
        trigger: "Open...",
        desc: "The ultimate power tool. Launch apps, find websites, or perform complex searches with simple voice commands.",
        context: "Say 'Open' followed by your destination. The AI handles the construction of commands and URLs."
    }
];

// AI Modes Component
export default function AiModes() {
    return (
        <div className="app-container">
            <Navbar />

            <main style={{ paddingTop: '120px', paddingBottom: '100px' }}>
                <div className="container">

                    <div style={{ textAlign: 'center', marginBottom: '80px' }}>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '8px',
                                color: 'var(--accent-glow)',
                                fontWeight: 600,
                                textTransform: 'uppercase',
                                letterSpacing: '0.1em',
                                fontSize: '0.8rem',
                                marginBottom: '16px'
                            }}
                        >
                            <Sparkles size={16} />
                            Beyond Dictation
                        </motion.div>
                        <h1 style={{ fontSize: '3.5rem', marginBottom: '24px' }}>AI <span className="text-gradient">Smart Modes</span></h1>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem', maxWidth: '700px', margin: '0 auto' }}>
                            SimpleWhisper isn't just voice-to-text. It's a suite of intelligent assistants that understand your intent and work directly in your workflow.
                        </p>
                    </div>

                    <div style={{ display: 'grid', gap: '40px' }}>
                        {modes.map((mode, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, x: i % 2 === 0 ? -50 : 50 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                className="glass-panel"
                                style={{
                                    display: 'flex',
                                    gap: '40px',
                                    padding: '60px',
                                    alignItems: 'center',
                                    flexDirection: i % 2 === 0 ? 'row' : 'row-reverse',
                                    background: 'rgba(255,255,255,0.01)'
                                }}
                            >
                                <div style={{ flex: 1 }}>
                                    <div style={{
                                        width: '80px',
                                        height: '80px',
                                        borderRadius: '20px',
                                        background: 'rgba(255,255,255,0.03)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        marginBottom: '24px'
                                    }}>
                                        {mode.icon}
                                    </div>
                                    <h2 style={{ fontSize: '2rem', marginBottom: '16px' }}>{mode.title}</h2>
                                    <div style={{
                                        display: 'inline-block',
                                        padding: '4px 12px',
                                        borderRadius: '4px',
                                        background: 'rgba(255,255,255,0.05)',
                                        color: 'var(--accent-primary)',
                                        fontFamily: 'monospace',
                                        marginBottom: '20px'
                                    }}>
                                        Trigger: "{mode.trigger}"
                                    </div>
                                    <p style={{ fontSize: '1.1rem', color: 'var(--text-primary)', marginBottom: '16px', lineHeight: '1.7' }}>
                                        {mode.desc}
                                    </p>
                                    <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', borderLeft: '2px solid var(--accent-glow)', paddingLeft: '16px' }}>
                                        {mode.context}
                                    </p>
                                </div>

                                <div style={{
                                    flex: 1,
                                    aspectRatio: '1',
                                    background: 'rgba(255,255,255,0.02)',
                                    borderRadius: '32px',
                                    border: '1px solid rgba(255,255,255,0.05)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    position: 'relative',
                                    overflow: 'hidden'
                                }}>
                                    {/* Abstract Visual Placeholder */}
                                    <div style={{
                                        position: 'absolute',
                                        width: '60%',
                                        height: '60%',
                                        background: 'var(--gradient-main)',
                                        filter: 'blur(80px)',
                                        opacity: 0.1
                                    }} />
                                    <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center' }}>
                                        Interactive Demo / <br /> Video coming soon
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    {/* Call to Action */}
                    <div style={{ marginTop: '100px', textAlign: 'center', padding: '80px', borderRadius: '40px', background: 'var(--gradient-dark)', border: '1px solid rgba(255,255,255,0.05)' }}>
                        <h2 style={{ fontSize: '2.5rem', marginBottom: '24px' }}>Ready to boost your productivity?</h2>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '40px', fontSize: '1.1rem' }}>
                            Join 10,000+ users who have already switched to SimpleWhisper.
                        </p>
                        <a href="#" className="btn-primary">Download SimpleWhisper</a>
                    </div>

                </div>
            </main>

            <Footer />
        </div>
    )
}
