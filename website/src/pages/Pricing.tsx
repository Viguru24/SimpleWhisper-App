import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import SEO from '../components/SEO';
import TrustBar from '../components/TrustBar';
import { motion } from 'framer-motion';
import { Check, Zap, Shield, HeartPulse, User } from 'lucide-react';

const plans = [
    {
        name: "Free",
        icon: <Zap size={24} />,
        price: "0",
        description: "Perfect for casual users who want to try the power of AI dictation.",
        features: [
            "20 free minutes per month",
            "All AI Smart Modes included",
            "50+ languages supported",
            "Custom vocabulary",
            "Text replacements"
        ],
        cta: "Start for Free",
        popular: false
    },
    {
        name: "Personal",
        icon: <User size={24} />,
        price: "5",
        description: "Unlimited dictation for individuals and students.",
        features: [
            "Unlimited transcription minutes",
            "All AI Smart Modes included",
            "50+ languages supported",
            "Custom vocabulary & replacements",
            "Email support"
        ],
        cta: "Go Unlimited",
        popular: false
    },
    {
        name: "Professional",
        icon: <Shield size={24} />,
        price: "15",
        description: "High-performance tools for power users and developers.",
        features: [
            "Everything in Personal",
            "Ultra Accuracy Mode",
            "Enterprise-grade privacy",
            "Screen OCR (Read from screen)",
            "Priority server access"
        ],
        cta: "Upgrade to Pro",
        popular: true
    },
    {
        name: "Medical",
        icon: <HeartPulse size={24} />,
        price: "30",
        description: "Specialized for healthcare professionals and clinics.",
        features: [
            "Everything in Professional",
            "Medical-grade transcription",
            "HIPAA compliance ready",
            "Premium 24/7 support",
            "Personal onboarding"
        ],
        cta: "Contact Sales",
        popular: false
    }
];

export default function Pricing() {
    return (
        <div className="app-container">
            <SEO
                title="Pricing Plans"
                description="Choose the perfect CosmoWhisper plan for your needs. From free casual use to professional and specialized medical tiers with unlimited transcription."
                keywords="cosmowhisper pricing, ai dictation cost, unlimited voice transcription, medical dictation pricing"
            />
            <Navbar />
            <TrustBar />

            <main style={{ paddingTop: '120px', paddingBottom: '100px' }}>
                <div className="container">

                    <div style={{ textAlign: 'center', marginBottom: '80px' }}>
                        <h1 style={{ fontSize: '3.5rem', marginBottom: '24px' }}>Simple Pricing, <span className="text-gradient">Unlimited Power</span></h1>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem', maxWidth: '700px', margin: '0 auto' }}>
                            Choose the plan that fits your workflow. From casual dictation to medical-grade transcription.
                        </p>
                    </div>

                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                        gap: '24px',
                        alignItems: 'stretch'
                    }}>
                        {plans.map((plan: any, i: number) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.1 }}
                                style={{
                                    position: 'relative',
                                    padding: '40px',
                                    borderRadius: '24px',
                                    background: plan.popular ? 'rgba(59, 130, 246, 0.05)' : 'rgba(255,255,255,0.01)',
                                    border: plan.popular ? '2px solid var(--accent-primary)' : '1px solid rgba(255,255,255,0.08)',
                                    display: 'flex',
                                    flexDirection: 'column'
                                }}
                            >
                                {plan.popular && (
                                    <div style={{
                                        position: 'absolute',
                                        top: '-16px',
                                        left: '50%',
                                        transform: 'translateX(-50%)',
                                        background: 'var(--accent-primary)',
                                        color: 'white',
                                        padding: '4px 16px',
                                        borderRadius: '50px',
                                        fontSize: '0.8rem',
                                        fontWeight: 700,
                                        textTransform: 'uppercase'
                                    }}>
                                        Most Popular
                                    </div>
                                )}

                                <div style={{ marginBottom: '32px' }}>
                                    <div style={{
                                        width: '48px',
                                        height: '48px',
                                        borderRadius: '12px',
                                        background: 'rgba(255,255,255,0.05)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        marginBottom: '20px',
                                        color: plan.popular ? 'var(--accent-primary)' : 'white'
                                    }}>
                                        {plan.icon}
                                    </div>
                                    <h2 style={{ fontSize: '1.5rem', marginBottom: '8px' }}>{plan.name}</h2>
                                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                                        <span style={{ fontSize: '2.5rem', fontWeight: 800 }}>${plan.price}</span>
                                        <span style={{ color: 'var(--text-muted)' }}>/month</span>
                                    </div>
                                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '8px' }}>billed annually</p>
                                </div>

                                <p style={{ color: 'var(--text-secondary)', marginBottom: '32px', fontSize: '0.95rem' }}>
                                    {plan.description}
                                </p>

                                <div style={{ flex: 1, marginBottom: '40px' }}>
                                    <ul style={{ listStyle: 'none', display: 'grid', gap: '12px' }}>
                                        {plan.features.map((feat: string, j: number) => (
                                            <li key={j} style={{ display: 'flex', gap: '12px', fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                                                <Check size={18} color="var(--accent-primary)" style={{ flexShrink: 0 }} />
                                                {feat}
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <button className={plan.popular ? "btn-primary" : "btn-glass"} style={{ width: '100%' }}>
                                    {plan.cta}
                                </button>
                            </motion.div>
                        ))}
                    </div>

                    <div style={{ marginTop: '80px', textAlign: 'center' }}>
                        <p style={{ color: 'var(--text-muted)' }}>
                            Need a custom plan for your team? <a href="#" style={{ color: 'var(--accent-primary)', textDecoration: 'none' }}>Contact enterprise sales</a>.
                        </p>
                    </div>

                </div>
            </main>

            <Footer />
        </div>
    )
}
