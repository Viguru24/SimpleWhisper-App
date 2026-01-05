import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import FeaturesGrid from '../components/FeaturesGrid';
import Testimonials from '../components/Testimonials';
import Footer from '../components/Footer';
import TrustBar from '../components/TrustBar';
import SavingsCalculator from '../components/SavingsCalculator';
import SEO from '../components/SEO';
import CommandSimulator from '../components/CommandSimulator';

export default function Home() {
    return (
        <div className="app-container">
            <SEO
                title="Home"
                description="CosmoWhisper is the premium AI voice dictation tool for Windows. Type 4x faster with Smart Commands, private transcription, and world-class accuracy."
                keywords="AI dictation, voice to text Windows, Whisper AI, productivity app, voice commands, secure dictation"
            />
            <Navbar />
            <Hero />

            <section style={{ padding: '40px 0 100px' }}>
                <div className="container">
                    <CommandSimulator />
                </div>
            </section>

            <TrustBar />
            <FeaturesGrid />
            <SavingsCalculator />
            <Testimonials />
            <Footer />
        </div>
    )
}
