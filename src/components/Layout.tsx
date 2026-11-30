import { useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { FloatingActions } from './FloatingActions';
import { INDUSTRIES_LIST } from '../data/industries';
import { POLICY_DOCUMENTS } from '../data/policies';

function resolvePageTitle(pathname: string): string {
  const base = 'LDR Fleet Management';
  if (pathname === '/') {
    return `${base} | Career Opportunities • Workforce Solutions`;
  }
  if (pathname === '/about') return `About Us | ${base}`;
  if (pathname === '/services') return `Recruitment & Employment Solutions | ${base}`;
  if (pathname === '/contact') return `Contact Us | ${base}`;
  if (pathname === '/admin') return `Admin Panel | ${base}`;
  if (pathname === '/employee-login') return `Employee Login | ${base}`;
  if (pathname === '/employer-login' || pathname === '/employeer-login') {
    return `Employer Login | ${base}`;
  }
  if (pathname === '/industries') return `Industries We Serve | ${base}`;

  const policy = POLICY_DOCUMENTS.find((p) => pathname === `/${p.slug}`);
  if (policy) return `${policy.title} | ${base}`;

  if (pathname.startsWith('/industries/') || pathname.startsWith('/industry/')) {
    const slug = pathname.split('/')[2];
    const ind = INDUSTRIES_LIST.find((i) => i.slug === slug);
    if (ind) return `${ind.name} Recruitment | ${base}`;
  }

  return `${base} | Career Opportunities • Workforce Solutions`;
}

export function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();

  const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/');

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = resolvePageTitle(pathname);
  }, [pathname]);

  if (isAdminRoute) {
    return <>{children}</>;
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'var(--bg-main)',
      }}
    >
      <Header />
      <main style={{ flex: 1 }}>{children}</main>
      <Footer />
      <FloatingActions />
    </div>
  );
}
