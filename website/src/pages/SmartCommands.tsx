import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import SEO from '../components/SEO';
import { motion } from 'framer-motion';
import {
    MessageSquare, PenTool, RefreshCw, Reply,
    Sparkles, Calendar, Clock, Camera, Globe, Power,
    Search, Layout, Zap, User, Code, Languages,
    Terminal, Copy, Clipboard, MousePointerClick, Trash2
} from 'lucide-react';

const commands = [
    {
        icon: <MessageSquare size={32} color="#3b82f6" />,
        title: "Answer Mode",
        trigger: "Cosmo answer...",
        desc: "Get instant AI answers. Cosmo can read your clipboard or selection to provide highly specific help.",
        category: "Intelligence"
    },
    {
        icon: <PenTool size={32} color="#8b5cf6" />,
        title: "Write Mode",
        trigger: "Cosmo write...",
        desc: "Expand rough thoughts into polished paragraphs, emails, or reports exactly where you're typing.",
        category: "Intelligence"
    },
    {
        icon: <RefreshCw size={32} color="#ec4899" />,
        title: "Fix / Rewrite",
        trigger: "Cosmo fix...",
        desc: "Select messy text and say 'Cosmo fix' to instantly polish grammar, tone, and clarity.",
        category: "Intelligence"
    },
    {
        icon: <Reply size={32} color="#10b981" />,
        title: "Reply Mode",
        trigger: "Cosmo reply...",
        desc: "Draft perfect responses. Copy a message, then tell Cosmo how you want to reply.",
        category: "Intelligence"
    },
    {
        icon: <Calendar size={32} color="#f59e0b" />,
        title: "Insert Date",
        trigger: "Insert date",
        desc: "Instantly type the current date in your preferred format (US, UK, or ISO).",
        category: "Utility"
    },
    {
        icon: <Clock size={32} color="#06b6d4" />,
        title: "Insert Time",
        trigger: "Insert time",
        desc: "Quickly drop the current time (12h or 24h) into any document or chat.",
        category: "Utility"
    },
    {
        icon: <Camera size={32} color="#f43f5e" />,
        title: "Snipping Tool",
        trigger: "Screenshot",
        desc: "Fire up the Windows Snipping Tool overlay instantly without reaching for your keyboard.",
        category: "System"
    },
    {
        icon: <Globe size={32} color="#6366f1" />,
        title: "Web Pilot",
        trigger: "Visit [Site]",
        desc: "Navigate to any website or search 'I'm Feeling Lucky' results with just your voice.",
        category: "System"
    },
    {
        icon: <Power size={32} color="#10b981" />,
        title: "App Launcher",
        trigger: "Open [App]",
        desc: "Launch programs like Word, Slack, or VS Code. Even navigate internal CosmoWhisper tabs.",
        category: "System"
    },
    {
        icon: <Search size={32} color="#3b82f6" />,
        title: "Quick Search",
        trigger: "Google [Query]",
        desc: "Instantly launch a Google, YouTube, or general search in your default browser.",
        category: "Web"
    },
    {
        icon: <Layout size={32} color="#8b5cf6" />,
        title: "Formatting",
        trigger: "All caps / Title case",
        desc: "Transform selected text to uppercase, title case, or quote it automatically.",
        category: "Utility"
    },
    {
        icon: <Zap size={32} color="#facc15" />,
        title: "Run Command",
        trigger: "Cosmo run...",
        desc: "Experimental: Generate and execute PowerShell commands using natural language.",
        category: "Intelligence"
    }
];

import CommandSimulator from '../components/CommandSimulator';

export default function SmartCommands() {
    return (
        <div className="app-container">
            <SEO
                title="Smart Commands"
                description="Explore the powerful voice-activated AI commands in CosmoWhisper. Automate writing, system control, and web navigation using only your voice."
                keywords="voice commands, AI writing assistant, Windows voice control, web pilot, voice automation"
            />
            <Navbar />

            <main style={{ paddingTop: '140px', paddingBottom: '100px' }}>
                <div className="container" style={{ textAlign: 'center' }}>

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
                                marginBottom: '16px',
                                padding: '6px 16px',
                                background: 'rgba(255,255,255,0.03)',
                                borderRadius: '50px',
                                border: '1px solid rgba(255,255,255,0.05)'
                            }}
                        >
                            <Sparkles size={16} />
                            Voice Powered Intelligence
                        </motion.div>
                        <h1 style={{ fontSize: '4rem', marginBottom: '24px', letterSpacing: '-0.02em' }}>
                            <span className="text-gradient">Smart Commands</span>
                        </h1>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '1.25rem', maxWidth: '750px', margin: '0 auto', lineHeight: '1.6', marginBottom: '60px' }}>
                            CosmoWhisper isn't just dictation. It's a command center for your Windows workflow,
                            allowing you to manipulate text, control apps, and use AI with simple voice triggers.
                        </p>

                        <div style={{ marginBottom: '80px' }}>
                            <CommandSimulator />
                        </div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            style={{
                                marginTop: '60px',
                                padding: '40px',
                                background: 'rgba(59, 130, 246, 0.05)',
                                borderRadius: '24px',
                                border: '1px solid rgba(59, 130, 246, 0.1)',
                                textAlign: 'left',
                                position: 'relative',
                                overflow: 'hidden'
                            }}
                        >
                            <div style={{ position: 'absolute', top: 0, right: 0, padding: '20px', opacity: 0.05 }}>
                                <Terminal size={120} />
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                                <div style={{
                                    width: '40px',
                                    height: '40px',
                                    borderRadius: '10px',
                                    background: 'var(--accent-primary)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: 'white'
                                }}>
                                    <Code size={20} />
                                </div>
                                <h2 style={{ fontSize: '1.75rem', margin: 0 }}>Developers: <span style={{ color: 'var(--accent-primary)' }}>Look Here</span></h2>
                            </div>

                            <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', marginBottom: '40px', maxWidth: '600px' }}>
                                Essential system macros designed for high-speed text and field manipulation.
                                Keep your hands on the keyboard while Cosmo handles the rest.
                            </p>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
                                {[
                                    { icon: <MousePointerClick size={18} />, title: "Select All", trigger: "Cosmo select all" },
                                    { icon: <Trash2 size={18} />, title: "Delete / Clear", trigger: "Cosmo clear field" },
                                    { icon: <Copy size={18} />, title: "Copy All", trigger: "Cosmo copy all" },
                                    { icon: <Clipboard size={18} />, title: "Paste Here", trigger: "Cosmo paste here" },
                                    { icon: <Reply size={18} />, title: "Undo Changes", trigger: "Cosmo undo that" },
                                    { icon: <Zap size={18} />, title: "Bold Text", trigger: "Cosmo bold that" }
                                ].map((macro, idx) => (
                                    <div key={idx} style={{
                                        padding: '24px',
                                        borderRadius: '16px',
                                        background: 'rgba(255,255,255,0.03)',
                                        border: '1px solid rgba(255,255,255,0.05)',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '12px'
                                    }}>
                                        <div style={{ color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', fontWeight: 600 }}>
                                            {macro.icon} {macro.title}
                                        </div>
                                        <code style={{
                                            background: 'rgba(0,0,0,0.3)',
                                            padding: '8px 12px',
                                            borderRadius: '6px',
                                            fontSize: '0.9rem',
                                            color: '#fbbf24',
                                            fontFamily: 'monospace'
                                        }}>
                                            "{macro.trigger}"
                                        </code>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    </div>

                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
                        gap: '24px'
                    }}>
                        {commands.map((cmd, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.05 }}
                                whileHover={{ y: -5, background: 'rgba(255,255,255,0.02)' }}
                                className="glass-panel"
                                style={{
                                    padding: '32px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '20px',
                                    border: '1px solid rgba(255,255,255,0.05)'
                                }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <div style={{
                                        width: '56px',
                                        height: '56px',
                                        borderRadius: '14px',
                                        background: 'rgba(255,255,255,0.03)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}>
                                        {cmd.icon}
                                    </div>
                                    <span style={{
                                        fontSize: '0.7rem',
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.1em',
                                        color: 'var(--text-muted)',
                                        fontWeight: 700,
                                        background: 'rgba(255,255,255,0.03)',
                                        padding: '4px 10px',
                                        borderRadius: '4px'
                                    }}>
                                        {cmd.category}
                                    </span>
                                </div>

                                <div>
                                    <h3 style={{ fontSize: '1.5rem', marginBottom: '8px' }}>{cmd.title}</h3>
                                    <div style={{
                                        display: 'inline-block',
                                        padding: '4px 10px',
                                        borderRadius: '6px',
                                        background: 'rgba(59, 130, 246, 0.1)',
                                        color: 'var(--accent-primary)',
                                        fontFamily: 'monospace',
                                        fontSize: '0.9rem',
                                        marginBottom: '16px',
                                        border: '1px solid rgba(59, 130, 246, 0.2)'
                                    }}>
                                        "{cmd.trigger}"
                                    </div>
                                    <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                                        {cmd.desc}
                                    </p>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    {/* Features Section */}
                    <div style={{ marginTop: '120px', textAlign: 'center' }}>
                        <h2 style={{ fontSize: '2.5rem', marginBottom: '60px' }}>Engineered for <span className="text-gradient">Performance</span></h2>
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(3, 1fr)',
                            gap: '40px'
                        }}>
                            <div className="glass-panel" style={{ padding: '40px', background: 'transparent' }}>
                                <Languages size={40} color="var(--accent-primary)" style={{ marginBottom: '24px' }} />
                                <h4 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>Universal Context</h4>
                                <p style={{ color: 'var(--text-muted)' }}>Cosmo automatically understands when you have text selected or have copied something to your clipboard.</p>
                            </div>
                            <div className="glass-panel" style={{ padding: '40px', background: 'transparent' }}>
                                <Code size={40} color="var(--accent-pink)" style={{ marginBottom: '24px' }} />
                                <h4 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>Natural Triggers</h4>
                                <p style={{ color: 'var(--text-muted)' }}>No training required. Speak like a human and our Large Language Models interpret your intent instantly.</p>
                            </div>
                            <div className="glass-panel" style={{ padding: '40px', background: 'transparent' }}>
                                <User size={40} color="#10b981" style={{ marginBottom: '24px' }} />
                                <h4 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>Personal Vocabulary</h4>
                                <p style={{ color: 'var(--text-muted)' }}>Train the recognition engine on your own business terms, names, and jargon via the Hints setting.</p>
                            </div>
                        </div>
                    </div>

                    <div style={{
                        marginTop: '120px',
                        textAlign: 'center',
                        padding: '100px 60px',
                        borderRadius: '48px',
                        background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(236, 72, 153, 0.1) 100%)',
                        border: '1px solid rgba(255,255,255,0.05)',
                        position: 'relative',
                        overflow: 'hidden'
                    }}>
                        <div style={{ position: 'relative', zIndex: 1 }}>
                            <h2 style={{ fontSize: '3rem', marginBottom: '24px' }}>Stop Typing. Start <span className="text-gradient">Speaking.</span></h2>
                            <p style={{ color: 'var(--text-secondary)', marginBottom: '48px', fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto 48px' }}>
                                Join thousands of professionals who save 5+ hours a week with CosmoWhisper.
                            </p>
                            <div style={{ display: 'flex', gap: '24px', justifyContent: 'center' }}>
                                <a href="#" className="btn-primary">Download v1.2.3</a>
                                <button className="btn-glass">View Enterprise Pricing</button>
                            </div>
                        </div>
                    </div>

                </div>
            </main>

            <Footer />
        </div>
    );
}
