import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Layout } from './components/Layout';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { EmployeeLoginPage } from './pages/EmployeeLoginPage';
import { EmployerLoginPage } from './pages/EmployerLoginPage';
import { HomePage } from './pages/HomePage';
import { IndustriesPage } from './pages/IndustriesPage';
import { JobDetailPage } from './pages/JobDetailPage';
import { OpeningJobsPage } from './pages/OpeningJobsPage';
import { PolicyPage } from './pages/PolicyPage';
import { ServicesPage } from './pages/ServicesPage';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/opening-jobs" element={<OpeningJobsPage />} />
          <Route path="/job/:slug" element={<JobDetailPage />} />
          <Route path="/jobspost/:slug" element={<JobDetailPage />} />
          <Route path="/industries" element={<IndustriesPage />} />
          <Route path="/industries/:slug" element={<IndustriesPage />} />
          <Route path="/industry/:slug" element={<IndustriesPage />} />
          <Route path="/contact" element={<ContactPage />} />

          {/* All 8 Mandated Legal & Policy Pages */}
          <Route
            path="/terms-and-conditions"
            element={<PolicyPage slug="terms-and-conditions" />}
          />
          <Route
            path="/privacy-policy"
            element={<PolicyPage slug="privacy-policy" />}
          />
          <Route
            path="/candidate-registration-policy"
            element={<PolicyPage slug="candidate-registration-policy" />}
          />
          <Route
            path="/employer-agreement"
            element={<PolicyPage slug="employer-agreement" />}
          />
          <Route
            path="/recruitment-disclaimer"
            element={<PolicyPage slug="recruitment-disclaimer" />}
          />
          <Route
            path="/refund-policy"
            element={<PolicyPage slug="refund-policy" />}
          />
          <Route
            path="/anti-fraud-notice"
            element={<PolicyPage slug="anti-fraud-notice" />}
          />
          <Route
            path="/data-protection-policy"
            element={<PolicyPage slug="data-protection-policy" />}
          />

          {/* Both Mandated Login Portals (+ exact prompt spelling alias /employeer-login) */}
          <Route path="/employee-login" element={<EmployeeLoginPage />} />
          <Route path="/employer-login" element={<EmployerLoginPage />} />
          <Route path="/employeer-login" element={<EmployerLoginPage />} />

          {/* Clean Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
