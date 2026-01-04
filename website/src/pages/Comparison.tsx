import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Check, X, Shield, Zap, Sparkles } from 'lucide-react';

const comparison = [
    { feature: "Accuracy", whisper: "Multi-pass AI (99%+)", dragon: "Context-based (Variable)" },
    { feature: "AI Writing Modes", whisper: <Check color="var(--accent-primary)" />, dragon: <X color="#ef4444" /> },
    { feature: "Works in Any App", whisper: <Check color="var(--accent-primary)" />, dragon: <Check color="var(--accent-primary)" /> },
    { feature: "Pricing", whisper: "$5 - $30 / mo", dragon: "$500+ Perpetual / High Sub" },
    { feature: "Hardware Requirements", whisper: "Lightweight (Any PC)", dragon: "High (Specific Specs)" },
    { feature: "Training Needed", whisper: "Zero (Native Accuracy)", dragon: "Voice Profile Training" },
    { feature: "Open Source Core", whisper: <Check color="var(--accent-primary)" />, dragon: <X color="#ef4444" /> }
];

export default function DragonAlternative() {
    return (
        <div className="app-container">
            <Navbar />

            <main style={{ paddingTop: '120px', paddingBottom: '100px' }}>
                <div className="container">

                    <div style={{ textAlign: 'center', marginBottom: '80px' }}>
                        <h1 style={{ fontSize: '3.5rem', marginBottom: '24px' }}>The Modern Alternative to <span className="text-gradient">Dragon</span></h1>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem', maxWidth: '800px', margin: '0 auto' }}>
                            Built for the 21st century. SimpleWhisper combines world-class transcription with the power of modern LLMs.
                        </p>
                    </div>

                    <div className="glass-panel" style={{ padding: '60px', background: 'rgba(255,255,255,0.01)' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                    <th style={{ padding: '24px', fontSize: '1.2rem' }}>Feature</th>
                                    <th style={{ padding: '24px', fontSize: '1.2rem', color: 'var(--accent-primary)' }}>SimpleWhisper</th>
                                    <th style={{ padding: '24px', fontSize: '1.2rem', color: 'var(--text-muted)' }}>Dragon NaturallySpeaking</th>
                                </tr>
                            </thead>
                            <tbody>
                                {comparison.map((row, i) => (
                                    <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                        <td style={{ padding: '24px', fontWeight: 500 }}>{row.feature}</td>
                                        <td style={{ padding: '24px', color: 'var(--text-primary)' }}>{row.whisper}</td>
                                        <td style={{ padding: '24px', color: 'var(--text-secondary)' }}>{row.dragon}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div style={{ marginTop: '80px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '40px' }}>
                        <div className="glass-panel" style={{ padding: '40px' }}>
                            <Zap size={32} color="var(--accent-primary)" style={{ marginBottom: '20px' }} />
                            <h3>No Voice Training</h3>
                            <p style={{ color: 'var(--text-secondary)', marginTop: '12px' }}>
                                Start dictating immediately. SimpleWhisper understands any accent and technical jargon out of the box. No 30-minute reading sessions required.
                            </p>
                        </div>
                        <div className="glass-panel" style={{ padding: '40px' }}>
                            <Sparkles size={32} color="var(--accent-primary)" style={{ marginBottom: '20px' }} />
                            <h3>Integrated AI</h3>
                            <p style={{ color: 'var(--text-secondary)', marginTop: '12px' }}>
                                Dragon converts sound to text. SimpleWhisper converts intent to action. Rewrite, reply, and research directly with your voice.
                            </p>
                        </div>
                        <div className="glass-panel" style={{ padding: '40px' }}>
                            <Shield size={32} color="var(--accent-primary)" style={{ marginBottom: '20px' }} />
                            <h3>Privacy First</h3>
                            <p style={{ color: 'var(--text-secondary)', marginTop: '12px' }}>
                                Your data is yours. We offer enterprise-grade privacy and the ability to use local models for complete air-gapped security.
                            </p>
                        </div>
                    </div>

                </div>
            </main>

            <Footer />
        </div>
    )
}
