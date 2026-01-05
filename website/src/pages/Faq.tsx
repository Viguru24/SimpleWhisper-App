import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import SEO from '../components/SEO';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { ChevronDown, ChevronUp, HelpCircle, Search, X } from 'lucide-react';

const faqs = [
    {
        category: "General",
        questions: [
            {
                q: "What is CosmoWhisper?",
                a: "CosmoWhisper is a premium AI voice-to-text application for Windows. It allows you to dictate text anywhere—from your IDE and email client to Discord and specialized medical software—using world-class Whisper-based recognition."
            },
            {
                q: "How does it differ from standard dictation?",
                a: "Unlike standard dictation, CosmoWhisper uses the latest Large Language Models to understand your intent. Our 'Smart Commands' can answer questions, rewrite emails, or even run system commands, not just transcribe sounds."
            },
            {
                q: "What are 'Transcription Hints'?",
                a: "Hints are a way to train the AI on your specific vocabulary. You can add names, industry jargon, acronyms, or even phone numbers to the 'Hints' section in Settings to ensure they are always transcribed perfectly."
            }
        ]
    },
    {
        category: "Smart Commands",
        questions: [
            {
                q: "How do I use 'Answer Mode'?",
                a: "Simply say 'Cosmo answer...' followed by your question. Cosmo will process your request and type the answer directly into your active window."
            },
            {
                q: "What can 'Fix/Rewrite' do?",
                a: "Select any text, then say 'Cosmo fix' or 'Cosmo rewrite this to be professional'. The app will polish it via AI and replace the old text automatically."
            },
            {
                q: "How do I insert the current date?",
                a: "Just say 'Insert date'. Cosmo will instantly type the current date at your cursor. You can customize the format (US, UK, or ISO) in the app settings."
            },
            {
                q: "Can I control my apps with voice?",
                a: "Yes! Use the 'Open' command. For example, say 'Open Spotify' or 'Open Transcription Hints' to navigate your PC hands-free."
            }
        ]
    },
    {
        category: "Privacy & Security",
        questions: [
            {
                q: "Where is my data stored?",
                a: "Your data is yours. CosmoWhisper operates on a local-first principle. Your transcripts are stored only on your machine, and audio is processed through encrypted channels without being used for training."
            },
            {
                q: "Do you offer a privacy-first mode?",
                a: "Absolutely. We offer Professional and Enterprise tiers that can interface with local LLMs or use strictly non-retention API headers for clinical and legal environments."
            }
        ]
    },
    {
        category: "Technical",
        questions: [
            {
                q: "What are the system requirements?",
                a: "CosmoWhisper requires Windows 10 or 11. It's optimized for efficiency and won't slow down your primary work, even on laptops."
            },
            {
                q: "Does it support external microphones?",
                a: "Yes. You can select any connected audio device (USB mics, headsets, or system defaults) from the 'Microphone' tab in the application settings."
            }
        ]
    }
];

function FaqItem({ q, a, highlight }: { q: string, a: string, highlight?: string }) {
    const [isOpen, setIsOpen] = useState(false);

    // Basic highlighting logic
    const renderHighlightedText = (text: string) => {
        if (!highlight) return text;
        const parts = text.split(new RegExp(`(${highlight})`, 'gi'));
        return parts.map((part, i) =>
            part.toLowerCase() === highlight.toLowerCase()
                ? <span key={i} style={{ background: 'rgba(59, 130, 246, 0.3)', color: 'white' }}>{part}</span>
                : part
        );
    };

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
                <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>{renderHighlightedText(q)}</h3>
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
                            {renderHighlightedText(a)}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

export default function Faq() {
    const [searchQuery, setSearchQuery] = useState("");

    const filteredFaqs = faqs.map(cat => ({
        ...cat,
        questions: cat.questions.filter(q =>
            q.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
            q.a.toLowerCase().includes(searchQuery.toLowerCase())
        )
    })).filter(cat => cat.questions.length > 0);

    return (
        <div className="app-container">
            <SEO
                title="FAQ & Support"
                description="Find answers to common questions about CosmoWhisper AI dictation. Learn about security, system requirements, and how to use our Smart Commands."
                keywords="cosmowhisper faq, ai dictation support, voice to text help, secure transcription faq"
            />
            <Navbar />

            <main style={{ paddingTop: '120px', paddingBottom: '100px' }}>
                <div className="container">

                    <div style={{ textAlign: 'center', marginBottom: '60px' }}>
                        <div style={{ color: 'var(--accent-primary)', marginBottom: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                            <HelpCircle size={20} />
                            <span style={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Support Center</span>
                        </div>
                        <h1 style={{ fontSize: '3.5rem', marginBottom: '24px' }}>How can we <span className="text-gradient">help?</span></h1>

                        <div style={{ maxWidth: '600px', margin: '40px auto 0', position: 'relative' }}>
                            <Search
                                size={20}
                                style={{ position: 'absolute', left: '20px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
                            />
                            <input
                                type="text"
                                placeholder="Search for questions, features, or commands..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '18px 50px 18px 56px',
                                    borderRadius: '50px',
                                    background: 'rgba(255,255,255,0.03)',
                                    border: '1px solid rgba(255,255,255,0.1)',
                                    color: 'white',
                                    fontSize: '1rem',
                                    outline: 'none',
                                    transition: 'border-color 0.3s',
                                }}
                                onFocus={(e) => e.target.style.borderColor = 'var(--accent-primary)'}
                                onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                            />
                            {searchQuery && (
                                <X
                                    size={20}
                                    onClick={() => setSearchQuery("")}
                                    style={{ position: 'absolute', right: '20px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', cursor: 'pointer' }}
                                />
                            )}
                        </div>
                    </div>

                    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                        {filteredFaqs.length > 0 ? (
                            filteredFaqs.map((cat, i) => (
                                <div key={i} style={{ marginBottom: '60px' }}>
                                    <h2 style={{ fontSize: '1.5rem', marginBottom: '24px', color: 'var(--text-muted)' }}>{cat.category}</h2>
                                    {cat.questions.map((item, j) => (
                                        <FaqItem key={j} q={item.q} a={item.a} highlight={searchQuery} />
                                    ))}
                                </div>
                            ))
                        ) : (
                            <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
                                <p style={{ fontSize: '1.2rem' }}>No results found for "{searchQuery}"</p>
                                <button
                                    onClick={() => setSearchQuery("")}
                                    style={{ background: 'none', border: 'none', color: 'var(--accent-primary)', cursor: 'pointer', marginTop: '12px', fontSize: '1rem' }}
                                >
                                    Clear search and see all questions
                                </button>
                            </div>
                        )}
                    </div>

                </div>
            </main>

            <Footer />
        </div>
    )
}
