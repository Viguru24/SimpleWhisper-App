import { Download, Mic } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Navbar() {
    return (
        <nav style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 1000,
            borderBottom: 'var(--glass-border)',
            background: 'rgba(2, 6, 23, 0.8)',
            backdropFilter: 'blur(12px)'
        }}>
            <div className="container" style={{
                height: '80px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
            }}>
                {/* Logo */}
                <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '12px', fontWeight: 700, fontSize: '1.25rem', color: 'inherit', textDecoration: 'none' }}>
                    <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '12px',
                        background: 'var(--gradient-main)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 0 20px rgba(59, 130, 246, 0.5)'
                    }}>
                        <Mic color="white" size={24} />
                    </div>
                    SimpleWhisper
                </Link>

                {/* Links */}
                <div style={{ display: 'flex', gap: '32px', color: 'var(--text-secondary)', fontWeight: 500 }}>
                    <Link to="/" style={{ color: 'inherit', textDecoration: 'none', transition: 'color 0.2s' }}>Home</Link>
                    <Link to="/features" style={{ color: 'inherit', textDecoration: 'none', transition: 'color 0.2s' }}>AI Modes</Link>
                    <Link to="/use-cases" style={{ color: 'inherit', textDecoration: 'none', transition: 'color 0.2s' }}>Use Cases</Link>
                    <Link to="/faq" style={{ color: 'inherit', textDecoration: 'none', transition: 'color 0.2s' }}>FAQ</Link>
                    <Link to="/pricing" style={{ color: 'inherit', textDecoration: 'none', transition: 'color 0.2s' }}>Pricing</Link>
                    <Link to="/admin" style={{ color: 'inherit', textDecoration: 'none', opacity: 0.5 }}>Admin</Link>
                </div>

                {/* CTA */}
                <a href="https://github.com/simplewhisper/download" className="btn-glass" style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '0.9rem',
                    padding: '10px 24px'
                }}>
                    <Download size={18} />
                    Download
                </a>
            </div>
        </nav>
    );
}
