import { ArrowRight, Play, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Hero() {
    return (
        <section style={{
            paddingTop: '160px',
            paddingBottom: '100px',
            position: 'relative',
            overflow: 'hidden'
        }}>
            {/* Background Glows */}
            <div style={{
                position: 'absolute',
                top: '-20%',
                left: '20%',
                width: '500px',
                height: '500px',
                background: 'var(--accent-primary)',
                filter: 'blur(150px)',
                opacity: 0.2,
                borderRadius: '50%',
                zIndex: -1
            }} />
            <div style={{
                position: 'absolute',
                bottom: '10%',
                right: '-10%',
                width: '600px',
                height: '600px',
                background: 'var(--accent-pink)',
                filter: 'blur(180px)',
                opacity: 0.15,
                borderRadius: '50%',
                zIndex: -1
            }} />

            <div className="container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>

                {/* Badge */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    style={{
                        padding: '8px 16px',
                        borderRadius: '50px',
                        background: 'rgba(59, 130, 246, 0.1)',
                        border: '1px solid rgba(59, 130, 246, 0.3)',
                        color: 'var(--accent-primary)',
                        fontSize: '0.9rem',
                        fontWeight: 600,
                        marginBottom: '32px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                    }}
                >
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'currentColor' }}></span>
                    v1.2.0 is now available
                </motion.div>

                {/* Headline */}
                <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                    style={{
                        fontSize: '4.5rem',
                        letterSpacing: '-0.02em',
                        marginBottom: '24px',
                        maxWidth: '900px',
                        lineHeight: 1.1
                    }}
                >
                    Type at the <span className="text-gradient">Speed of Thought.</span>
                </motion.h1>

                {/* Subhead */}
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    style={{
                        fontSize: '1.25rem',
                        color: 'var(--text-secondary)',
                        maxWidth: '600px',
                        marginBottom: '48px'
                    }}
                >
                    Ultra-accurate AI dictation for Windows. Replace your keyboard with your voice and save hours every week.
                </motion.p>

                {/* CTAs */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                    style={{ display: 'flex', gap: '20px', alignItems: 'center' }}
                >
                    <a href="#" className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        Download for Windows <ArrowRight size={20} />
                    </a>
                    <button className="btn-glass" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Play size={20} fill="currentColor" /> Watch Demo
                    </button>
                </motion.div>

                {/* Trust/Social Proof */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 1, delay: 0.8 }}
                    style={{ marginTop: '60px', display: 'flex', gap: '40px', color: 'var(--text-muted)', fontSize: '0.9rem' }}
                >
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><CheckCircle size={16} color="var(--accent-primary)" /> Windows 10 & 11</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><CheckCircle size={16} color="var(--accent-primary)" /> No Credit Card Required</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><CheckCircle size={16} color="var(--accent-primary)" /> 50+ Languages</span>
                </motion.div>

                {/* Visual Element (Mockup) */}
                <motion.div
                    initial={{ opacity: 0, y: 100, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.8, delay: 0.5 }}
                    style={{
                        marginTop: '80px',
                        width: '100%',
                        maxWidth: '900px',
                        position: 'relative',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 40px 100px rgba(0,0,0,0.8), 0 0 80px rgba(59, 130, 246, 0.15)',
                        borderRadius: '24px',
                    }}
                >
                    <img
                        src="/mockup.png"
                        alt="CosmoWhisper AI Interface"
                        style={{
                            width: '100%',
                            height: 'auto',
                            borderRadius: '24px',
                            display: 'block',
                            border: '1px solid rgba(255,255,255,0.1)',
                        }}
                    />
                    <div style={{
                        position: 'absolute',
                        inset: 0,
                        background: 'radial-gradient(circle at center, rgba(59, 130, 246, 0.05), transparent 80%)',
                        pointerEvents: 'none',
                        borderRadius: '24px',
                    }}></div>
                </motion.div>

            </div>
        </section>
    );
}
