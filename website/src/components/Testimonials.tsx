import { motion } from 'framer-motion';

const testimonials = [
    {
        quote: "It just works! Literally anyone can benefit from this. Just speak.",
        author: "Sarah J.",
        role: "Product Manager"
    },
    {
        quote: "Compared to my old dictation system, this is wild! Instantly accurate with no voice training.",
        author: "Dr. Mark H.",
        role: "Physician"
    },
    {
        quote: "I used to struggle with expensive upgrades. WhisperTyping is simple, lightweight, and saves me hours.",
        author: "James L.",
        role: "Legal Consultant"
    },
    {
        quote: "The AI features are incredible. I can rewrite emails in different tones with just my voice.",
        author: "Emily R.",
        role: "Content Creator"
    },
    {
        quote: "As a developer, I can now dictate code comments and documentation. It understands technical terms perfectly.",
        author: "Alex C.",
        role: "Senior Engineer"
    },
    {
        quote: "After 20 years of typing, my wrists were giving out. WhisperTyping gave me my career back.",
        author: "Robert T.",
        role: "Writer"
    }
];

export default function Testimonials() {
    return (
        <section style={{ padding: '100px 0', overflow: 'hidden' }}>
            <div className="container">
                <div style={{ textAlign: 'center', marginBottom: '60px' }}>
                    <h2 style={{ fontSize: '2.5rem', marginBottom: '16px' }}>Loved by <span className="text-gradient">10,000+ Users</span></h2>
                </div>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                    gap: '24px'
                }}>
                    {testimonials.map((t, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: i * 0.1 }}
                            className="glass-panel"
                            style={{
                                padding: '32px',
                                background: 'rgba(255,255,255,0.02)',
                                border: '1px solid rgba(255,255,255,0.05)'
                            }}
                        >
                            <p style={{ fontSize: '1.1rem', lineHeight: '1.6', marginBottom: '24px', fontStyle: 'italic', color: 'var(--text-primary)' }}>
                                "{t.quote}"
                            </p>
                            <div>
                                <div style={{ fontWeight: 600 }}>{t.author}</div>
                                <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{t.role}</div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
