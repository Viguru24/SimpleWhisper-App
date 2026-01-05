import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import SmartCommands from './pages/SmartCommands';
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
        <Route path="/features" element={<SmartCommands />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/use-cases" element={<UseCases />} />
        <Route path="/use-cases/:slug" element={<UseCaseDetail />} />
        <Route path="/alternative" element={<DragonAlternative />} />
        <Route path="/faq" element={<Faq />} />
        <Route path="/privacy" element={<PrivacyPolicy />} />
        <Route path="/terms" element={<TermsConditions />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/security" element={<Security />} />
        <Route path="/admin" element={<AdminDashboard />} />
      </Routes>
    </Router>
  )
}

import Security from './pages/Security';

export default App
