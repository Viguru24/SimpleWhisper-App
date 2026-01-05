import { useState } from 'react';
import { motion } from 'framer-motion';
import { Clock, TrendingUp, DollarSign } from 'lucide-react';

export default function SavingsCalculator() {
    const [hours, setHours] = useState(4);

    // Logic: Typing speed 40wpm, Voice speed 160wpm (4x faster)
    // Time saved = hours * 0.75 (saving 75% of the time)
    const dailySaved = (hours * 0.75).toFixed(1);
    const yearlyHours = (hours * 0.75 * 260).toFixed(0);
    const yearlySavings = (hours * 0.75 * 260 * 50).toLocaleString(); // Assuming $50/hr value

    return (
        <section style={{ padding: '100px 0' }}>
            <div className="container" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '80px', alignItems: 'center' }}>
                <motion.div
                    initial={{ opacity: 0, x: -30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                >
                    <h2 style={{ fontSize: '2.5rem', marginBottom: '24px' }}>How much time will you <span className="text-gradient">save?</span></h2>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', marginBottom: '40px' }}>
                        The average professional types at 40wpm but speaks at 160wpm. CosmoWhisper bridges that gap, allowing you to finish your work 4x faster.
                    </p>

                    <div style={{ background: 'rgba(255,255,255,0.02)', padding: '32px', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.05)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                            <span style={{ fontWeight: 600 }}>Hours spent typing daily</span>
                            <span style={{ color: 'var(--accent-primary)', fontWeight: 800 }}>{hours} hrs</span>
                        </div>
                        <input
                            type="range"
                            min="1"
                            max="12"
                            value={hours}
                            onChange={(e) => setHours(parseInt(e.target.value))}
                            style={{
                                width: '100%',
                                marginBottom: '24px',
                                accentColor: 'var(--accent-primary)',
                                height: '6px',
                                borderRadius: '5px',
                                cursor: 'pointer'
                            }}
                        />
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            <span>1hr</span>
                            <span>12hrs</span>
                        </div>
                    </div>
                </motion.div>

                <div style={{ display: 'grid', gap: '24px' }}>
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        className="glass-panel"
                        style={{ padding: '32px', display: 'flex', gap: '20px', alignItems: 'center' }}
                    >
                        <div style={{ width: '56px', height: '56px', borderRadius: '14px', background: 'rgba(59, 130, 246, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-primary)' }}>
                            <Clock size={28} />
                        </div>
                        <div>
                            <h4 style={{ fontSize: '1.5rem' }}>{dailySaved} Hours</h4>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Saved every single day</p>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.1 }}
                        className="glass-panel"
                        style={{ padding: '32px', display: 'flex', gap: '20px', alignItems: 'center' }}
                    >
                        <div style={{ width: '56px', height: '56px', borderRadius: '14px', background: 'rgba(139, 92, 246, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8b5cf6' }}>
                            <TrendingUp size={28} />
                        </div>
                        <div>
                            <h4 style={{ fontSize: '1.5rem' }}>{yearlyHours} Hours</h4>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Recaptured per year</p>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.2 }}
                        className="glass-panel"
                        style={{ padding: '32px', display: 'flex', gap: '20px', alignItems: 'center', border: '1px solid rgba(236, 72, 153, 0.2)' }}
                    >
                        <div style={{ width: '56px', height: '56px', borderRadius: '14px', background: 'rgba(236, 72, 153, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-pink)' }}>
                            <DollarSign size={28} />
                        </div>
                        <div>
                            <h4 style={{ fontSize: '1.5rem' }}>${yearlySavings}</h4>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Estimated annual value</p>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
}
