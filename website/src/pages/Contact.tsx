import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Mail, MessageCircle, Send } from 'lucide-react';

export default function Contact() {
    return (
        <div className="app-container">
            <Navbar />

            <main style={{ paddingTop: '120px', paddingBottom: '100px' }}>
                <div className="container" style={{ maxWidth: '800px' }}>

                    <div style={{ textAlign: 'center', marginBottom: '60px' }}>
                        <h1 style={{ fontSize: '3.5rem', marginBottom: '16px' }}>Get in <span className="text-gradient">Touch</span></h1>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>
                            Have questions or need help? Our team is here for you.
                        </p>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
                        <div className="glass-panel" style={{ padding: '40px' }}>
                            <Mail size={32} color="var(--accent-primary)" style={{ marginBottom: '16px' }} />
                            <h3>Email Support</h3>
                            <p style={{ color: 'var(--text-muted)', marginTop: '8px', marginBottom: '24px' }}>
                                For technical issues or billing inquiries.
                            </p>
                            <a href="mailto:support@simplewhisper.com" style={{ color: 'white', textDecoration: 'none', fontWeight: 600 }}>support@simplewhisper.com</a>
                        </div>
                        <div className="glass-panel" style={{ padding: '40px' }}>
                            <MessageCircle size={32} color="var(--accent-primary)" style={{ marginBottom: '16px' }} />
                            <h3>Enterprise Sales</h3>
                            <p style={{ color: 'var(--text-muted)', marginTop: '8px', marginBottom: '24px' }}>
                                Custom solutions for large teams.
                            </p>
                            <a href="mailto:sales@simplewhisper.com" style={{ color: 'white', textDecoration: 'none', fontWeight: 600 }}>sales@simplewhisper.com</a>
                        </div>
                    </div>

                    <div className="glass-panel" style={{ marginTop: '40px', padding: '60px', background: 'rgba(255,255,255,0.01)' }}>
                        <h2 style={{ marginBottom: '32px' }}>Send us a message</h2>
                        <form style={{ display: 'grid', gap: '20px' }} onSubmit={(e) => e.preventDefault()}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                <div style={{ display: 'grid', gap: '8px' }}>
                                    <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Name</label>
                                    <input type="text" style={{ background: 'rgba(255,255,255,0.05)', border: 'var(--glass-border)', padding: '12px', borderRadius: '8px', color: 'white' }} placeholder="John Doe" />
                                </div>
                                <div style={{ display: 'grid', gap: '8px' }}>
                                    <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Email</label>
                                    <input type="email" style={{ background: 'rgba(255,255,255,0.05)', border: 'var(--glass-border)', padding: '12px', borderRadius: '8px', color: 'white' }} placeholder="john@example.com" />
                                </div>
                            </div>
                            <div style={{ display: 'grid', gap: '8px' }}>
                                <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Message</label>
                                <textarea style={{ background: 'rgba(255,255,255,0.05)', border: 'var(--glass-border)', padding: '12px', borderRadius: '8px', color: 'white', minHeight: '150px' }} placeholder="How can we help?" />
                            </div>
                            <button className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}>
                                <Send size={18} /> Send Message
                            </button>
                        </form>
                    </div>

                </div>
            </main>

            <Footer />
        </div>
    )
}
