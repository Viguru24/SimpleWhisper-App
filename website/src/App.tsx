import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import AiModes from './pages/AiModes';
import Pricing from './pages/Pricing';
import UseCases from './pages/UseCases';
import DragonAlternative from './pages/Comparison';
import Faq from './pages/Faq';
import PrivacyPolicy from './pages/Privacy';
import TermsConditions from './pages/Terms';
import Contact from './pages/Contact';
import UseCaseDetail from './pages/UseCaseDetail';
import AdminDashboard from './pages/Admin';
import ScrollToTop from './components/ScrollToTop';

function App() {
  return (
    <Router>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/features" element={<AiModes />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/use-cases" element={<UseCases />} />
        <Route path="/use-cases/:slug" element={<UseCaseDetail />} />
        <Route path="/alternative" element={<DragonAlternative />} />
        <Route path="/faq" element={<Faq />} />
        <Route path="/privacy" element={<PrivacyPolicy />} />
        <Route path="/terms" element={<TermsConditions />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/admin" element={<AdminDashboard />} />
      </Routes>
    </Router>
  )
}

export default App
