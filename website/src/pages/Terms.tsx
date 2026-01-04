import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function TermsConditions() {
    return (
        <div className="app-container">
            <Navbar />

            <main style={{ paddingTop: '120px', paddingBottom: '100px' }}>
                <div className="container" style={{ maxWidth: '800px' }}>

                    <h1 style={{ fontSize: '3rem', marginBottom: '40px' }}>Terms & <span className="text-gradient">Conditions</span></h1>

                    <div style={{ color: 'var(--text-secondary)', lineHeight: '1.8', display: 'flex', flexDirection: 'column', gap: '32px' }}>
                        <section>
                            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Last updated: {new Date().toLocaleDateString()}</p>
                        </section>

                        <section>
                            <h2 style={{ color: 'white', marginBottom: '16px' }}>1. Agreement to Terms</h2>
                            <p>By downloading or using SimpleWhisper, you agree to be bound by these Terms and Conditions. If you do not agree with any part of these terms, you must not use the application.</p>
                        </section>

                        <section>
                            <h2 style={{ color: 'white', marginBottom: '16px' }}>2. License</h2>
                            <p>We grant you a personal, non-exclusive, non-transferable license to use SimpleWhisper for your personal or professional use, subject to the limitations of your subscription tier.</p>
                        </section>

                        <section>
                            <h2 style={{ color: 'white', marginBottom: '16px' }}>3. Subscriptions and Payments</h2>
                            <p>Some features require a paid subscription. Billing is handled through third-party processors. You are responsible for maintaining valid payment information. Cancellations take effect at the end of the current billing cycle.</p>
                        </section>

                        <section>
                            <h2 style={{ color: 'white', marginBottom: '16px' }}>4. Acceptable Use</h2>
                            <p>You agree not to use SimpleWhisper for any illegal purposes or to attempt to reverse engineer, decompile, or interfere with the operation of the application.</p>
                        </section>

                        <section>
                            <h2 style={{ color: 'white', marginBottom: '16px' }}>5. Disclaimer of Warranties</h2>
                            <p>SimpleWhisper is provided "as is" without any warranties, express or implied. We do not guarantee that the application will be error-free or that transcription will be 100% accurate at all times.</p>
                        </section>

                        <section>
                            <h2 style={{ color: 'white', marginBottom: '16px' }}>6. Limitation of Liability</h2>
                            <p>To the maximum extent permitted by law, SimpleWhisper shall not be liable for any indirect, incidental, or consequential damages arising out of your use of the application.</p>
                        </section>

                        <section>
                            <h2 style={{ color: 'white', marginBottom: '16px' }}>7. Governing Law</h2>
                            <p>These terms are governed by the laws of the jurisdiction in which the company is registered, without regard to its conflict of law provisions.</p>
                        </section>
                    </div>

                </div>
            </main>

            <Footer />
        </div>
    )
}
