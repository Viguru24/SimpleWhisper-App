import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { motion } from 'framer-motion';
import { useParams, Link } from 'react-router-dom';
import {
    Code, Stethoscope, Scale, Briefcase, Camera,
    GraduationCap, CheckCircle, MessageSquare, User
} from 'lucide-react';

const useCaseData: Record<string, any> = {
    developers: {
        icon: <Code size={48} />,
        title: "CosmoWhisper for Developers",
        color: "#3b82f6",
        subtitle: "Stop typing documentation. Start speaking it.",
        heroDesc: "The ultimate companion for the modern engineer. Whether you're talking to a coding agent like Cursor or drafting a complex technical design doc, CosmoWhisper keeps up with your technical terminology.",
        benefits: [
            "Dictate code comments and JSDoc instantly",
            "Draft commit messages without leaving your editor",
            "Talk to AI coding assistants with high accuracy",
            "Zero friction for Slack and Jira updates"
        ]
    },
    medical: {
        icon: <Stethoscope size={48} />,
        title: "CosmoWhisper for Medical Professionals",
        color: "#10b981",
        subtitle: "Focus on patients, not paperwork.",
        heroDesc: "Built with specialized medical vocabulary support in our Medical Tier. Document patient encounters 3x faster than traditional typing, with privacy that meets healthcare standards.",
        benefits: [
            "99% accuracy on medical terminology",
            "Hands-free charting during examinations",
            "Works with any EHR/EMR system on Windows",
            "Enterprise-grade privacy & security"
        ]
    },
    legal: {
        icon: <Scale size={48} />,
        title: "CosmoWhisper for Legal Experts",
        color: "#f59e0b",
        subtitle: "Precision dictation for the legal mind.",
        heroDesc: "Drafting briefs, motions, and correspondence requires absolute precision. CosmoWhisper provides the accuracy and speed needed for a fast-paced legal practice.",
        benefits: [
            "Rapid drafting of complex legal documents",
            "Accurate transcription of citations and jargon",
            "Confidential and private processing",
            "Saves hours of billable time every week"
        ]
    },
    managers: {
        icon: <Briefcase size={48} />,
        title: "CosmoWhisper for CEOs & Managers",
        color: "#8b5cf6",
        subtitle: "Master your inbox with your voice.",
        heroDesc: "CEOs and entrepreneurs leverage CosmoWhisper for writing emails faster, enabling them to manage communication efficiently and focus on high-level strategy.",
        benefits: [
            "Zero-inbox achieved 4x faster",
            "Draft strategy docs while multi-tasking",
            "Respond to messages on the fly",
            "Crystal clear communication without the typos"
        ]
    },
    creators: {
        icon: <Camera size={48} />,
        title: "CosmoWhisper for Content Creators",
        color: "#ec4899",
        subtitle: "Capture every idea before it fades.",
        heroDesc: "Creators use CosmoWhisper to talk to themselves—and then turn those thoughts into scripts, blogs, and social posts instantly.",
        benefits: [
            "Scriptwriting at the speed of thought",
            "Instantly transcribe podcast or video outlines",
            "Note-taking while hands are busy",
            "Seamless flow from brain to screen"
        ]
    },
    writers: {
        icon: <GraduationCap size={48} />,
        title: "CosmoWhisper for Writers & Students",
        color: "#06b6d4",
        subtitle: "Write your next masterpiece by speaking it.",
        heroDesc: "The bridge between thought and text. Writers find it indispensable for capturing creative flow without the physical strain of typing.",
        benefits: [
            "Maintain creative momentum",
            "Draft essays and articles while walking",
            "Fix writer's block by speaking naturally",
            "Easy organization of research notes"
        ]
    },
    support: {
        icon: <MessageSquare size={48} />,
        title: "CosmoWhisper for Customer Support",
        color: "#f43f5e",
        subtitle: "Rapid-fire support with a personal touch.",
        heroDesc: "Support teams handle hundreds of queries daily. CosmoWhisper helps you respond to tickets faster while using AI to ensure every response is professional and helpful.",
        benefits: [
            "Draft tickets 4x faster than typing",
            "Use 'Reply Mode' for instant email drafts",
            "Maintain a consistent brand voice with AI",
            "Reduce wrist strain during long shifts"
        ]
    },
    accessibility: {
        icon: <User size={48} />,
        title: "CosmoWhisper for Accessibility",
        color: "#6366f1",
        subtitle: "The bridge between voice and action.",
        heroDesc: "For users with limited mobility or RSI, CosmoWhisper isn't just a tool—it's an essential interface. Command your system and navigate the web using only your voice.",
        benefits: [
            "Complete PC control via 'Open' commands",
            "Effortless typing without physical strain",
            "Web Pilot for hands-free browsing",
            "Custom vocabulary for specialized needs"
        ]
    }
};

import SEO from '../components/SEO';

export default function UseCaseDetail() {
    const { slug } = useParams();
    const data = useCaseData[slug || 'developers'] || useCaseData.developers;

    return (
        <div className="app-container">
            <SEO
                title={data.title}
                description={data.heroDesc}
                keywords={`${slug}, ai dictation for ${slug}, voice to text for professionals`}
            />
            <Navbar />

            <main style={{ paddingTop: '120px', paddingBottom: '100px' }}>
                <div className="container">

                    <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '80px', alignItems: 'center', marginBottom: '100px' }}>
                        <motion.div
                            initial={{ opacity: 0, x: -30 }}
                            animate={{ opacity: 1, x: 0 }}
                        >
                            <div style={{
                                width: '80px',
                                height: '80px',
                                borderRadius: '24px',
                                background: `${data.color}15`,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: data.color,
                                marginBottom: '32px'
                            }}>
                                {data.icon}
                            </div>
                            <h1 style={{ fontSize: '3.5rem', marginBottom: '24px' }}>{data.title}</h1>
                            <p style={{ fontSize: '1.25rem', color: 'var(--text-secondary)', marginBottom: '32px', lineHeight: '1.6' }}>
                                {data.heroDesc}
                            </p>
                            <div style={{ display: 'flex', gap: '20px' }}>
                                <a href="#" className="btn-primary">Get Started for Free</a>
                                <Link to="/use-cases" style={{ color: 'var(--text-muted)', textDecoration: 'none', display: 'flex', alignItems: 'center' }}>See all use cases</Link>
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="glass-panel"
                            style={{ padding: '60px', background: 'rgba(255,255,255,0.02)' }}
                        >
                            <h2 style={{ fontSize: '1.5rem', marginBottom: '32px' }}>Key Benefits</h2>
                            <div style={{ display: 'grid', gap: '24px' }}>
                                {data.benefits.map((benefit: string, i: number) => (
                                    <div key={i} style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                                        <CheckCircle size={24} color={data.color} />
                                        <span style={{ fontSize: '1.1rem' }}>{benefit}</span>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    </div>

                    <div style={{ textAlign: 'center', padding: '100px 0' }}>
                        <h2 style={{ fontSize: '2.5rem', marginBottom: '40px' }}>Why switch to <span className="text-gradient">CosmoWhisper?</span></h2>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '40px' }}>
                            <div>
                                <h3 style={{ marginBottom: '16px' }}>4x Speed</h3>
                                <p style={{ color: 'var(--text-muted)' }}>The average person types at 40wpm but speaks at 160wpm.</p>
                            </div>
                            <div>
                                <h3 style={{ marginBottom: '16px' }}>99% Accuracy</h3>
                                <p style={{ color: 'var(--text-muted)' }}>State-of-the-art AI models that understand context and jargon.</p>
                            </div>
                            <div>
                                <h3 style={{ marginBottom: '16px' }}>Privacy First</h3>
                                <p style={{ color: 'var(--text-muted)' }}>Your voice data is never stored on our servers.</p>
                            </div>
                        </div>
                    </div>

                </div>
            </main>

            <Footer />
        </div>
    )
}
