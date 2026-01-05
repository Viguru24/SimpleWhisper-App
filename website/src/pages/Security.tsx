import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import SEO from '../components/SEO';
import { motion } from 'framer-motion';
import { Lock, EyeOff, Server, FileCheck, Globe, Zap } from 'lucide-react';

export default function Security() {
    return (
        <div className="app-container">
            <SEO
                title="Security & Compliance"
                description="Technical documentation regarding CosmoWhisper's encryption, HIPAA readiness, GDPR compliance, and local-first architecture."
                keywords="security whitepaper, technical documentation, HIPAA compliance ai, GDPR voice dictation, encryption standards"
            />
            <Navbar />

            <main style={{ paddingTop: '140px', paddingBottom: '100px' }}>
                <div className="container">

                    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            style={{ textAlign: 'center', marginBottom: '80px' }}
                        >
                            <h1 style={{ fontSize: '3.5rem', marginBottom: '24px' }}>Security & <span className="text-gradient">Compliance</span></h1>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem', lineHeight: '1.6' }}>
                                A technical deep-dive into how CosmoWhisper protects your data, ensures privacy,
                                and maintains global compliance standards.
                            </p>
                        </motion.div>

                        <section id="encryption" style={{ marginBottom: '80px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
                                <div style={{ color: 'var(--accent-primary)' }}><Lock size={32} /></div>
                                <h2 style={{ fontSize: '2rem' }}>Encryption & Data Transit</h2>
                            </div>
                            <div className="glass-panel" style={{ padding: '40px' }}>
                                <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
                                    All data processed by CosmoWhisper is protected by industry-standard encryption protocols both at rest and in transit.
                                </p>
                                <ul style={{ display: 'grid', gap: '24px', listStyle: 'none' }}>
                                    <li style={{ display: 'flex', gap: '16px' }}>
                                        <Zap size={20} style={{ color: 'var(--accent-primary)', flexShrink: 0 }} />
                                        <div>
                                            <strong>TLS 1.3 Encryption:</strong> All audio data sent to transcription providers is encrypted using Transport Layer Security (TLS) 1.3, ensuring protection against man-in-the-middle attacks.
                                        </div>
                                    </li>
                                    <li style={{ display: 'flex', gap: '16px' }}>
                                        <Zap size={20} style={{ color: 'var(--accent-primary)', flexShrink: 0 }} />
                                        <div>
                                            <strong>Local Storage:</strong> Temporary audio caches are stored in the user's application data folder on Windows and are purged immediately after successful transcription or upon application exit.
                                        </div>
                                    </li>
                                </ul>
                            </div>
                        </section>

                        <section id="zdr" style={{ marginBottom: '80px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
                                <div style={{ color: '#10b981' }}><EyeOff size={32} /></div>
                                <h2 style={{ fontSize: '2rem' }}>Zero Data Retention (ZDR)</h2>
                            </div>
                            <div className="glass-panel" style={{ padding: '40px' }}>
                                <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
                                    The cornerstone of our privacy model is our integration with AI providers specifically configured for professional and clinical use.
                                </p>
                                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '24px', borderRadius: '12px', borderLeft: '4px solid #10b981' }}>
                                    <strong>No Data Training:</strong> CosmoWhisper utilizes API endpoints that explicitly prohibit the use of customer data for training Large Language Models. Your voice and text remain your property.
                                </div>
                                <p style={{ marginTop: '24px', color: 'var(--text-secondary)' }}>
                                    By leveraging ZDR headers, we programmatically ensure that transcription providers delete audio data immediately after processing, leaving no digital footprint.
                                </p>
                            </div>
                        </section>

                        <section id="gdpr" style={{ marginBottom: '80px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
                                <div style={{ color: 'var(--accent-pink)' }}><Globe size={32} /></div>
                                <h2 style={{ fontSize: '2rem' }}>GDPR Compliance</h2>
                            </div>
                            <div className="glass-panel" style={{ padding: '40px' }}>
                                <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
                                    CosmoWhisper adheres to the General Data Protection Regulation (GDPR) through its Privacy-by-Design approach.
                                </p>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                                    <div>
                                        <h4 style={{ marginBottom: '12px' }}>Data Minimization</h4>
                                        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>We do not collect names, emails, or biometric identifiers. The app functions without personal identification.</p>
                                    </div>
                                    <div>
                                        <h4 style={{ marginBottom: '12px' }}>Right to Erasure</h4>
                                        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Since all data is local, users have absolute control. Deleting the application folder removes all associated data permanently.</p>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section id="hipaa" style={{ marginBottom: '80px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
                                <div style={{ color: 'var(--accent-glow)' }}><Server size={32} /></div>
                                <h2 style={{ fontSize: '2rem' }}>HIPAA Readiness</h2>
                            </div>
                            <div className="glass-panel" style={{ padding: '40px' }}>
                                <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
                                    For medical professionals, CosmoWhisper provides the technical safeguards required for HIPAA-compliant workflows.
                                </p>
                                <ul style={{ display: 'grid', gap: '16px', listStyle: 'none' }}>
                                    <li style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                        <FileCheck size={20} color="#6366f1" />
                                        <span>Encrypted data transit via TLS 1.3</span>
                                    </li>
                                    <li style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                        <FileCheck size={20} color="#6366f1" />
                                        <span>Configurable local LLM support for air-gapped environments</span>
                                    </li>
                                    <li style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                        <FileCheck size={20} color="#6366f1" />
                                        <span>No persistent storage of Protected Health Information (PHI) on 3rd party servers</span>
                                    </li>
                                </ul>
                            </div>
                        </section>

                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
