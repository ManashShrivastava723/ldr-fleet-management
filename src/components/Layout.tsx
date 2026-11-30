import { useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { FloatingActions } from './FloatingActions';
import { useSiteSettings } from '../hooks/useSiteSettings';

export function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const { policies, sectors } = useSiteSettings();

  const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/');

  useEffect(() => {
    window.scrollTo(0, 0);

    const base = 'LDR Fleet Management';
    let title = `${base} | Career Opportunities • Workforce Solutions`;

    if (pathname === '/') {
      title = `${base} | Career Opportunities • Workforce Solutions`;
    } else if (pathname === '/about') {
      title = `About Us | ${base}`;
    } else if (pathname === '/services') {
      title = `Recruitment & Employment Solutions | ${base}`;
    } else if (pathname === '/contact') {
      title = `Contact Us | ${base}`;
    } else if (pathname === '/admin') {
      title = `Admin Panel | ${base}`;
    } else if (pathname === '/employee-login') {
      title = `Employee Login | ${base}`;
    } else if (pathname === '/employer-login' || pathname === '/employeer-login') {
      title = `Employer Login | ${base}`;
    } else if (pathname === '/industries') {
      title = `Industries We Serve | ${base}`;
    } else {
      const policy = policies.find((p) => pathname === `/${p.slug}`);
      if (policy) {
        title = `${policy.title} | ${base}`;
      } else if (pathname.startsWith('/industries/') || pathname.startsWith('/industry/')) {
        const slug = pathname.split('/')[2];
        const ind = sectors.find((i) => i.slug === slug);
        if (ind) title = `${ind.name} Recruitment | ${base}`;
      }
    }

    document.title = title;
  }, [pathname, policies, sectors]);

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
