import { Github, Twitter, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
    return (
        <footer style={{
            background: 'var(--bg-primary)',
            borderTop: '1px solid rgba(255,255,255,0.05)',
            padding: '80px 0 40px'
        }}>
            <div className="container">
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '40px',
                    marginBottom: '60px'
                }}>

                    {/* Brand */}
                    <div style={{ maxWidth: '300px' }}>
                        <h3 style={{ fontSize: '1.5rem', marginBottom: '16px' }}>CosmoWhisper</h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                            The private, secure, and powerful voice dictation alternative for Windows.
                        </p>
                        <div style={{ display: 'flex', gap: '16px', marginTop: '24px' }}>
                            <Github size={20} color="var(--text-muted)" style={{ cursor: 'pointer' }} />
                            <Twitter size={20} color="var(--text-muted)" style={{ cursor: 'pointer' }} />
                            <Mail size={20} color="var(--text-muted)" style={{ cursor: 'pointer' }} />
                        </div>
                    </div>

                    {/* Links */}
                    <div style={{ display: 'flex', gap: '60px', flexWrap: 'wrap' }}>
                        <div>
                            <h4 style={{ marginBottom: '20px', color: 'white' }}>Product</h4>
                            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '12px', color: 'var(--text-secondary)' }}>
                                <li><Link to="/pricing" style={{ color: 'inherit', textDecoration: 'none' }}>Pricing</Link></li>
                                <li><Link to="/features" style={{ color: 'inherit', textDecoration: 'none' }}>AI Modes</Link></li>
                                <li><Link to="/use-cases" style={{ color: 'inherit', textDecoration: 'none' }}>Use Cases</Link></li>
                            </ul>
                        </div>
                        <div>
                            <h4 style={{ marginBottom: '20px', color: 'white' }}>Resources</h4>
                            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '12px', color: 'var(--text-secondary)' }}>
                                <li><Link to="/faq" style={{ color: 'inherit', textDecoration: 'none' }}>Documentation & FAQ</Link></li>
                                <li><Link to="/alternative" style={{ color: 'inherit', textDecoration: 'none' }}>Dragon Alternative</Link></li>
                                <li><Link to="/contact" style={{ color: 'inherit', textDecoration: 'none' }}>Contact for Access</Link></li>
                            </ul>
                        </div>
                        <div>
                            <h4 style={{ marginBottom: '20px', color: 'white' }}>Company</h4>
                            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '12px', color: 'var(--text-secondary)' }}>
                                <li><Link to="/contact" style={{ color: 'inherit', textDecoration: 'none' }}>Contact Us</Link></li>
                                <li><Link to="/security" style={{ color: 'inherit', textDecoration: 'none' }}>Security & Compliance</Link></li>
                                <li><Link to="/privacy" style={{ color: 'inherit', textDecoration: 'none' }}>Privacy Policy</Link></li>
                                <li><Link to="/terms" style={{ color: 'inherit', textDecoration: 'none' }}>Terms of Service</Link></li>
                            </ul>
                        </div>
                    </div>

                </div>

                <div style={{
                    borderTop: '1px solid rgba(255,255,255,0.05)',
                    paddingTop: '32px',
                    textAlign: 'center',
                    color: 'var(--text-muted)',
                    fontSize: '0.9rem'
                }}>
                    © {new Date().getFullYear()} Cosmo for CosmoWhisper. All rights reserved.
                </div>
            </div>
        </footer>
    );
}
