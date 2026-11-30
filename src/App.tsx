import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SiteSettingsProvider } from './context/SiteSettingsContext';
import { Layout } from './components/Layout';
import { useSiteSettings } from './hooks/useSiteSettings';
import { HomePage } from './pages/HomePage';

const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const AdminPage = lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })));
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })),
);
const EmployeeLoginPage = lazy(() =>
  import('./pages/EmployeeLoginPage').then((m) => ({ default: m.EmployeeLoginPage })),
);
const EmployerLoginPage = lazy(() =>
  import('./pages/EmployerLoginPage').then((m) => ({ default: m.EmployerLoginPage })),
);
const IndustriesPage = lazy(() =>
  import('./pages/IndustriesPage').then((m) => ({ default: m.IndustriesPage })),
);
const PolicyPage = lazy(() =>
  import('./pages/PolicyPage').then((m) => ({ default: m.PolicyPage })),
);
const ServicesPage = lazy(() =>
  import('./pages/ServicesPage').then((m) => ({ default: m.ServicesPage })),
);

function RouteLoadingFallback() {
  return (
    <div
      style={{
        minHeight: '60vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'var(--gold)',
        fontWeight: 700,
        fontSize: 15,
      }}
    >
      Loading...
    </div>
  );
}

function DynamicPolicyRoute() {
  const { policySlug } = useParams<{ policySlug?: string }>();
  const { policies, allPoliciesLoaded } = useSiteSettings();

  if (!policySlug) {
    return <Navigate to="/" replace />;
  }

  const matched = policies.find((p) => p.slug === policySlug);
  if (matched) {
    return <PolicyPage slug={matched.slug} />;
  }

  if (!allPoliciesLoaded) {
    return <RouteLoadingFallback />;
  }

  return <Navigate to="/" replace />;
}

export function App() {
  return (
    <AuthProvider>
      <SiteSettingsProvider>
        <BrowserRouter>
          <Layout>
            <Suspense fallback={<RouteLoadingFallback />}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/services" element={<ServicesPage />} />
                <Route path="/industries" element={<IndustriesPage />} />
                <Route path="/industries/:slug" element={<IndustriesPage />} />
                <Route path="/industry/:slug" element={<IndustriesPage />} />
                <Route path="/contact" element={<ContactPage />} />

                {/* Standard Website Rules, Legal & Policy Pages */}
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

                {/* Admin Panel (Segregated Main Admin & Employee Staff Portals) */}
                <Route path="/admin" element={<AdminPage />} />

                {/* Both Login Portals (+ alias /employeer-login) */}
                <Route path="/employee-login" element={<EmployeeLoginPage />} />
                <Route path="/employer-login" element={<EmployerLoginPage />} />
                <Route path="/employeer-login" element={<EmployerLoginPage />} />

                {/* Dynamic Admin-Added Policy Pages */}
                <Route path="/:policySlug" element={<DynamicPolicyRoute />} />

                {/* Clean Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </Layout>
        </BrowserRouter>
      </SiteSettingsProvider>
    </AuthProvider>
  );
}

export default App;
