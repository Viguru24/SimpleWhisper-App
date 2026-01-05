import { Shield, Lock, CheckCircle, HeartPulse } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

export default function TrustBar() {
    const badges = [
        { icon: <Shield size={18} />, text: "HIPAA Ready", link: "/security#hipaa" },
        { icon: <Lock size={18} />, text: "Private & Encrypted", link: "/security#encryption" },
        { icon: <CheckCircle size={18} />, text: "GDPR Compliant", link: "/security#gdpr" },
        { icon: <HeartPulse size={18} />, text: "Medical Grade Accuracy", link: "/security#hipaa" },
    ];

    return (
        <section style={{ padding: '40px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
            <div className="container">
                <div style={{
                    display: 'flex',
                    justifyContent: 'center',
                    flexWrap: 'wrap',
                    gap: '24px'
                }}>
                    {badges.map((badge, i) => (
                        <Link to={badge.link} key={i} style={{ textDecoration: 'none' }}>
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.1 }}
                                className="trust-badge"
                            >
                                <span style={{ color: 'var(--accent-primary)' }}>{badge.icon}</span>
                                <span style={{ fontWeight: 500 }}>{badge.text}</span>
                            </motion.div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}
