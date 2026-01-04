import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';

const faqs = [
    {
        category: "General",
        questions: [
            {
                q: "What is CosmoWhisper?",
                a: "CosmoWhisper is a voice-to-text application for Windows that allows you to dictate text anywhere on your computer using AI speech recognition. The transcribed text is automatically typed using a virtual keyboard, making it compatible with any application."
            },
            {
                q: "Does CosmoWhisper work offline?",
                a: "No, CosmoWhisper requires an internet connection because speech recognition is processed in the cloud for optimal accuracy, utilizing advanced AI models without straining your computer's resources."
            },
            {
                q: "What languages are supported?",
                a: "We support over 50 languages, including English, Spanish, French, German, Dutch, Italian, Portuguese, Chinese, Japanese, and Korean. You can find the full list in the application's Settings."
            },
            {
                q: "Where is my data stored?",
                a: "Your dictation history and transcripts are stored only on your local computer. CosmoWhisper does not store your audio or transcripts on its servers, ensuring maximum privacy."
            }
        ]
    },
    {
        category: "Subscription & Pricing",
        questions: [
            {
                q: "Is there a free trial?",
                a: "Yes! CosmoWhisper offers 20 free minutes per month for everyone. No credit card is required to start."
            }
            ,
            {
                q: "What are the subscription tiers?",
                a: "We offer Free, Personal, Professional, and Medical tiers. Personal and above include unlimited minutes. Professional adds 'Ultra Accuracy' mode and screen OCR, while Medical includes specialized healthcare terminology."
            },
            {
                q: "How do I cancel my subscription?",
                a: "You can manage your subscription directly from the 'Settings' menu in the app or by reaching out to our support team."
            }
        ]
    },
    {
        category: "Technical",
        questions: [
            {
                q: "What are the system requirements?",
                a: "CosmoWhisper requires Windows 10 or Windows 11 and a working microphone. It is designed to be lightweight and fast."
            },
            {
                q: "Can I use it in games or specialized software?",
                a: "Yes. Because CosmoWhisper emulates a physical keyboard, it works in almost any software, including Discord, Slack, VS Code, and even some games."
            }
        ]
    }
];

function FaqItem({ q, a }: { q: string, a: string }) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div
            className="glass-panel"
            style={{
                marginBottom: '16px',
                overflow: 'hidden',
                background: isOpen ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.01)',
                cursor: 'pointer'
            }}
            onClick={() => setIsOpen(!isOpen)}
        >
            <div style={{ padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>{q}</h3>
                {isOpen ? <ChevronUp size={20} color="var(--accent-primary)" /> : <ChevronDown size={20} color="var(--text-muted)" />}
            </div>
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                    >
                        <div style={{ padding: '0 24px 24px', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                            {a}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

export default function Faq() {
    return (
        <div className="app-container">
            <Navbar />

            <main style={{ paddingTop: '120px', paddingBottom: '100px' }}>
                <div className="container">

                    <div style={{ textAlign: 'center', marginBottom: '80px' }}>
                        <div style={{ color: 'var(--accent-primary)', marginBottom: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                            <HelpCircle size={20} />
                            <span style={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Support</span>
                        </div>
                        <h1 style={{ fontSize: '3.5rem', marginBottom: '24px' }}>Frequently Asked <span className="text-gradient">Questions</span></h1>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto' }}>
                            Everything you need to know about CosmoWhisper. Can't find the answer? Contact our support team.
                        </p>
                    </div>

                    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                        {faqs.map((cat, i) => (
                            <div key={i} style={{ marginBottom: '60px' }}>
                                <h2 style={{ fontSize: '1.5rem', marginBottom: '24px', color: 'var(--text-muted)' }}>{cat.category}</h2>
                                {cat.questions.map((item, j) => (
                                    <FaqItem key={j} q={item.q} a={item.a} />
                                ))}
                            </div>
                        ))}
                    </div>

                </div>
            </main>

            <Footer />
        </div>
    )
}
