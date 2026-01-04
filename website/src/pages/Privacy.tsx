import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function PrivacyPolicy() {
    return (
        <div className="app-container">
            <Navbar />

            <main style={{ paddingTop: '120px', paddingBottom: '100px' }}>
                <div className="container" style={{ maxWidth: '800px' }}>

                    <h1 style={{ fontSize: '3rem', marginBottom: '40px' }}>Privacy <span className="text-gradient">Policy</span></h1>

                    <div style={{ color: 'var(--text-secondary)', lineHeight: '1.8', display: 'flex', flexDirection: 'column', gap: '32px' }}>
                        <section>
                            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Last updated: {new Date().toLocaleDateString()}</p>
                        </section>

                        <section>
                            <h2 style={{ color: 'white', marginBottom: '16px' }}>1. Introduction</h2>
                            <p>SimpleWhisper ("we", "our", or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, and safeguard your information when you use our Windows application and website.</p>
                        </section>

                        <section>
                            <h2 style={{ color: 'white', marginBottom: '16px' }}>2. Information Collection</h2>
                            <p>We believe in data minimization. SimpleWhisper operates under a "Local First" principle:</p>
                            <ul style={{ marginLeft: '24px', marginTop: '12px', display: 'grid', gap: '12px' }}>
                                <li><strong>Voice Data:</strong> Audio recordings are processed in the cloud (using encrypted channels) solely for the purpose of transcription. We do not store your raw audio files on our servers.</li>
                                <li><strong>Transcriptions:</strong> Your transcribed text is sent directly to your virtual keyboard and stored only on your local machine if history is enabled.</li>
                                <li><strong>Account Data:</strong> We collect minimal information required for subscription management (email address and payment details via Stripe).</li>
                            </ul>
                        </section>

                        <section>
                            <h2 style={{ color: 'white', marginBottom: '16px' }}>3. How We Use Data</h2>
                            <p>We use the collected information only to:</p>
                            <ul style={{ marginLeft: '24px', marginTop: '12px', display: 'grid', gap: '12px' }}>
                                <li>Provide and maintain the transcription service.</li>
                                <li>Manage your subscription and access to premium features.</li>
                                <li>Analyze app performance (anonymized telemetry) to improve the user experience.</li>
                            </ul>
                        </section>

                        <section>
                            <h2 style={{ color: 'white', marginBottom: '16px' }}>4. Third-Party Services</h2>
                            <p>We partner with industry-leading AI providers (like OpenAI and Groq) to provide state-of-the-art transcription. These providers do not have permission to use your data for training their models.</p>
                        </section>

                        <section>
                            <h2 style={{ color: 'white', marginBottom: '16px' }}>5. Security</h2>
                            <p>We implement robust security measures to protect your data, including end-to-end encryption for all data in transit between your PC and our transcription engine.</p>
                        </section>

                        <section>
                            <h2 style={{ color: 'white', marginBottom: '16px' }}>6. Contact Us</h2>
                            <p>If you have any questions about this Privacy Policy, please contact us at privacy@simplewhisper.com.</p>
                        </section>
                    </div>

                </div>
            </main>

            <Footer />
        </div>
    )
}
