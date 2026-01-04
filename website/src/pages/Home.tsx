import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import FeaturesGrid from '../components/FeaturesGrid';
import Testimonials from '../components/Testimonials';
import Footer from '../components/Footer';

export default function Home() {
    return (
        <div className="app-container">
            <Navbar />
            <Hero />
            <FeaturesGrid />
            <Testimonials />
            <Footer />
        </div>
    )
}
