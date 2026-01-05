import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { motion } from 'framer-motion';
import { Code, Stethoscope, Scale, Briefcase, Camera, GraduationCap, ArrowRight, MessageSquare, User } from 'lucide-react';
import { Link } from 'react-router-dom';

const useCases = [
    {
        icon: <Code size={32} />,
        title: "Software Developers",
        color: "#3b82f6",
        desc: "Dictate documentation, comments, and commit messages. Talk to your AI coding agents with zero friction.",
        path: "/use-cases/developers"
    },
    {
        icon: <Stethoscope size={32} />,
        title: "Medical Professionals",
        color: "#10b981",
        desc: "Accurate, hands-free transcription for patient notes and records. Higher accuracy than standard medical systems.",
        path: "/use-cases/medical"
    },
    {
        icon: <Scale size={32} />,
        title: "Legal Experts",
        color: "#f59e0b",
        desc: "Draft complex legal documents and correspondence at 3x speed. Secure and private by design.",
        path: "/use-cases/legal"
    },
    {
        icon: <Briefcase size={32} />,
        title: "CEOs & Managers",
        color: "#8b5cf6",
        desc: "Blast through your inbox. Reply to messages and draft strategy docs while you think out loud.",
        path: "/use-cases/managers"
    },
    {
        icon: <Camera size={32} />,
        title: "Content Creators",
        color: "#ec4899",
        desc: "Capture scripts and ideas instantly. Move from thought to text without touching a keyboard.",
        path: "/use-cases/creators"
    },
    {
        icon: <GraduationCap size={32} />,
        title: "Students & Writers",
        color: "#06b6d4",
        desc: "Dictate essays, research notes, and creative pieces. Focus on your ideas, not your typing speed.",
        path: "/use-cases/writers"
    },
    {
        icon: <MessageSquare size={32} />,
        title: "Customer Support",
        color: "#f43f5e",
        desc: "Response to support tickets and customer queries with lightning speed. Use AI to draft perfect replies.",
        path: "/use-cases/support"
    },
    {
        icon: <User size={32} />,
        title: "Accessibility",
        color: "#6366f1",
        desc: "Empower users with limited mobility or RSI. Complete control over text and system via voice.",
        path: "/use-cases/accessibility"
    }
];

import SEO from '../components/SEO';

export default function UseCases() {
    return (
        <div className="app-container">
            <SEO
                title="Use Cases & Industries"
                description="Discover how CosmoWhisper transforms workflows for medical professionals, legal experts, software developers, and more. Specialized AI dictation for every industry."
                keywords="medical dictation, legal voice to text, developer voice commands, accessibility tools, productivity use cases"
            />
            <Navbar />

            <main style={{ paddingTop: '120px', paddingBottom: '100px' }}>
                <div className="container">

                    <div style={{ textAlign: 'center', marginBottom: '80px' }}>
                        <h1 style={{ fontSize: '3.5rem', marginBottom: '24px' }}>Built for <span className="text-gradient">Every Workflow</span></h1>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem', maxWidth: '700px', margin: '0 auto' }}>
                            Whether you're writing code or saving lives, CosmoWhisper adapts to your terminology and speed.
                        </p>
                    </div>

                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                        gap: '32px'
                    }}>
                        {useCases.map((uc, i) => (
                            <Link to={uc.path} key={i} style={{ textDecoration: 'none', color: 'inherit' }}>
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: i * 0.1 }}
                                    whileHover={{ scale: 1.02 }}
                                    className="glass-panel"
                                    style={{
                                        padding: '40px',
                                        background: 'rgba(255,255,255,0.01)',
                                        border: '1px solid rgba(255,255,255,0.08)',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '24px',
                                        cursor: 'pointer',
                                        height: '100%'
                                    }}
                                >
                                    <div style={{
                                        width: '64px',
                                        height: '64px',
                                        borderRadius: '16px',
                                        background: `${uc.color}15`,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: uc.color
                                    }}>
                                        {uc.icon}
                                    </div>
                                    <div>
                                        <h2 style={{ fontSize: '1.75rem', marginBottom: '12px' }}>{uc.title}</h2>
                                        <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6', fontSize: '1rem' }}>
                                            {uc.desc}
                                        </p>
                                    </div>
                                    <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-primary)', fontWeight: 600 }}>
                                        Learn More <ArrowRight size={18} />
                                    </div>
                                </motion.div>
                            </Link>
                        ))}
                    </div>

                </div>
            </main>

            <Footer />
        </div>
    )
}
