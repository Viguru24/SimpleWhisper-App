import { Zap, Globe, Cpu, Keyboard, MessageSquare, Repeat } from 'lucide-react';
import { motion } from 'framer-motion';

const features = [
    {
        icon: <Zap size={32} color="#facc15" />,
        title: "4x Faster Than Typing",
        desc: "Speak naturally and watch words appear instantly. Save hours of manual typing every week.",
        colSpan: 2
    },
    {
        icon: <Keyboard size={32} color="#3b82f6" />,
        title: "Works Everywhere",
        desc: "Not just a designated app. Use it in Word, Slack, VS Code, or any text field in Windows.",
        colSpan: 1
    },
    {
        icon: <Cpu size={32} color="#8b5cf6" />,
        title: "AI Powered",
        desc: "Rewrite emails, answer questions, or generate code using built-in Llama 3.3 and Groq integration.",
        colSpan: 1
    },
    {
        icon: <Globe size={32} color="#ec4899" />,
        title: "50+ Languages",
        desc: "Dictate in English, Spanish, French, Japanese, and more with native-level accuracy.",
        colSpan: 2
    },
    {
        icon: <Repeat size={32} color="#10b981" />,
        title: "Text Replacements",
        desc: "Auto-expand abbreviations. 'omw' -> 'On my way!'",
        colSpan: 1
    },
    {
        icon: <MessageSquare size={32} color="#f97316" />,
        title: "Custom Vocabulary",
        desc: "Teach it your jargon, brand names, and niche terms.",
        colSpan: 1
    }
];

export default function FeaturesGrid() {
    return (
        <section id="features" style={{ padding: '100px 0', background: 'var(--bg-secondary)' }}>
            <div className="container">

                <div style={{ textAlign: 'center', marginBottom: '60px' }}>
                    <h2 style={{ fontSize: '2.5rem', marginBottom: '16px' }}>Why <span className="text-gradient">CosmoWhisper?</span></h2>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto' }}>
                        A complete improved workflow for professionals, developers, and creators.
                    </p>
                </div>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: '24px',
                    maxWidth: '1000px',
                    margin: '0 auto'
                }}>
                    {features.map((f, i) => (
                        <motion.div
                            key={i}
                            whileHover={{ y: -5 }}
                            className="glass-panel"
                            style={{
                                gridColumn: `span ${f.colSpan}`,
                                padding: '32px',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '16px',
                                background: 'rgba(255,255,255,0.02)',
                                border: '1px solid rgba(255,255,255,0.05)'
                            }}
                        >
                            <div style={{
                                width: '60px',
                                height: '60px',
                                borderRadius: '16px',
                                background: 'rgba(255,255,255,0.05)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                marginBottom: '8px'
                            }}>
                                {f.icon}
                            </div>
                            <h3 style={{ fontSize: '1.5rem' }}>{f.title}</h3>
                            <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6' }}>{f.desc}</p>
                        </motion.div>
                    ))}
                </div>

            </div>
        </section>
    );
}
