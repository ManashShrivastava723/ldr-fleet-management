import { useEffect, useState } from 'react';
import { Eye, EyeOff, Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import { useSiteSettings } from '../../hooks/useSiteSettings';
import {
  DEFAULT_SECTION_VISIBILITY,
  DEFAULT_SITE_SETTINGS,
  formatAdminError,
  saveSiteSettingsPatch,
  type SectionVisibilityConfig,
  type SiteSettings,
} from '../../lib/adminBackend';
import type { AdminSession } from '../../lib/adminPermissions';
import { logAdminAuditAction } from '../../lib/adminStaffBackend';
import { AdminAlert } from './AdminShared';

const SECTION_TOGGLES: {
  key: keyof SectionVisibilityConfig;
  label: string;
  desc: string;
}[] = [
  { key: 'topBar', label: 'Top Announcement Strip', desc: 'Top bar with ISO badge, tagline & Email CV link.' },
  { key: 'heroSlideshow', label: 'Hero Photo Slideshow', desc: 'Full-width top auto-rotating photo slider.' },
  { key: 'noticeBoard', label: 'Homepage Notice Board', desc: 'Ticker & urgent hiring notice cards below hero.' },
  { key: 'liveJobs', label: 'Live Job Postings Section', desc: 'Active jobs section on Homepage.' },
  { key: 'services', label: 'Recruitment & Employment Solutions', desc: '8 core solutions cards on Homepage.' },
  { key: 'directActionDesk', label: 'Direct CV & Employer Desk', desc: 'Dual Candidate CV & Employer Hiring form section.' },
  { key: 'industries', label: 'Industries / Job Sectors Grid', desc: 'Grid of served industries on Homepage.' },
  { key: 'recruitmentProcess', label: '01–06 Recruitment Process', desc: '6-step recruitment workflow section.' },
  { key: 'panIndia', label: 'Pan-India Careers & City Chips', desc: 'Pan-India banner, pillars & clickable city tags.' },
  { key: 'legalDocuments', label: 'Statutory Credentials & Legal Docs', desc: 'ISO, GST, Labour, MSME cards on Home, About & Footer.' },
  { key: 'policiesSection', label: 'Website Rules & Policies Grid', desc: 'Compliance quick-links panel on Homepage.' },
  { key: 'aboutSection', label: 'About LDR Split Section', desc: 'About company overview & dual photos on Homepage.' },
  { key: 'screeningQuality', label: 'Candidate Screening & Quality Gauges', desc: 'Screening pillars & % circular gauges.' },
  { key: 'ctaStrip', label: 'Motto & Call Direct CTA Strip', desc: 'Overlapping call/WhatsApp motto banner.' },
  { key: 'portalCards', label: 'Employee & Employer Portal Strip', desc: 'Bottom login portal cards on Homepage.' },
  { key: 'govDisclaimer', label: 'Government Recruitment Disclaimer', desc: 'Disclaimer note in Pan-India & Footer.' },
  { key: 'antiFraudNotice', label: 'Anti-Fraud Verification Notice', desc: 'Anti-fraud box text inside Footer.' },
];

const DASHBOARD_CARDS: { key: string; label: string }[] = [
  { key: 'jobs', label: 'Active Job Postings Card' },
  { key: 'notices', label: 'Active Homepage Notices Card' },
  { key: 'hero', label: 'Hero Slides Count Card' },
  { key: 'branches', label: 'Office Branches Card' },
  { key: 'sectors', label: 'Job Sectors Count Card' },
  { key: 'legalDocs', label: 'Legal Documents Card' },
  { key: 'policies', label: 'Policies & Rules Card' },
  { key: 'employeeLogins', label: 'Employee Portal Logins Card' },
  { key: 'employerLogins', label: 'Employer Portal Logins Card' },
  { key: 'websiteLeads', label: 'Website Form Leads Card' },
  { key: 'contact', label: 'Contact Info Summary Card' },
  { key: 'quickActions', label: 'Quick Actions Panel' },
];

export function AdminDashboardControlPanel({ session }: { session: AdminSession }) {
  const { settings, refreshSiteSettings } = useSiteSettings();
  const [form, setForm] = useState<SiteSettings>(settings);
  const [newCity, setNewCity] = useState('');
  const [newMetricLabel, setNewMetricLabel] = useState('');
  const [newMetricPct, setNewMetricPct] = useState(95);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  async function persist(next: SiteSettings, summary: string) {
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await saveSiteSettingsPatch({
        showOwnerInfo: next.showOwnerInfo,
        sectionVisibility: next.sectionVisibility,
        panIndiaCities: next.panIndiaCities,
        qualityMetrics: next.qualityMetrics,
        dashboardHiddenCards: next.dashboardHiddenCards,
      });
      await logAdminAuditAction(session, {
        action: 'SETTINGS',
        section: 'Dashboard & Section Visibility',
        targetTitle: 'Visibility & Extra Info',
        details: summary,
      });
      await refreshSiteSettings();
      setSuccess(summary);
    } catch (err) {
      setError(formatAdminError(err));
    } finally {
      setSaving(false);
    }
  }

  function toggleSection(key: keyof SectionVisibilityConfig) {
    setForm((prev) => ({
      ...prev,
      sectionVisibility: {
        ...prev.sectionVisibility,
        [key]: !prev.sectionVisibility[key],
      },
    }));
  }

  function toggleDashboardCard(cardKey: string) {
    setForm((prev) => {
      const hidden = prev.dashboardHiddenCards.includes(cardKey)
        ? prev.dashboardHiddenCards.filter((k) => k !== cardKey)
        : [...prev.dashboardHiddenCards, cardKey];
      return { ...prev, dashboardHiddenCards: hidden };
    });
  }

  function handleAddCity() {
    const clean = newCity.trim();
    if (!clean) return;
    if (form.panIndiaCities.includes(clean)) {
      setNewCity('');
      return;
    }
    setForm((prev) => ({ ...prev, panIndiaCities: [...prev.panIndiaCities, clean] }));
    setNewCity('');
  }

  function handleRemoveCity(city: string) {
    setForm((prev) => ({
      ...prev,
      panIndiaCities: prev.panIndiaCities.filter((c) => c !== city),
    }));
  }

  function handleAddMetric() {
    const label = newMetricLabel.trim();
    if (!label) return;
    const pct = Math.max(1, Math.min(100, Number(newMetricPct) || 90));
    setForm((prev) => ({
      ...prev,
      qualityMetrics: [...prev.qualityMetrics, { percent: pct, label }],
    }));
    setNewMetricLabel('');
    setNewMetricPct(95);
  }

  function handleRemoveMetric(label: string) {
    setForm((prev) => ({
      ...prev,
      qualityMetrics: prev.qualityMetrics.filter((m) => m.label !== label),
    }));
  }

  return (
    <>
      <div className="admin-page-header">
        <div>
          <h2 className="admin-page-title">Remove / Hide Other Information &amp; Dashboard Sections</h2>
          <p style={{ fontSize: 13.5, color: 'var(--text-muted)', margin: '4px 0 0' }}>
            Show, hide, or remove extra website sections, Pan-India city chips, quality percentage gauges, and Admin Overview dashboard cards.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="ldr-pill-btn variant-call is-compact"
            disabled={saving}
            onClick={() => {
              const restored: SiteSettings = {
                ...form,
                showOwnerInfo: true,
                sectionVisibility: { ...DEFAULT_SECTION_VISIBILITY },
                panIndiaCities: [...DEFAULT_SITE_SETTINGS.panIndiaCities],
                qualityMetrics: DEFAULT_SITE_SETTINGS.qualityMetrics.map((m) => ({ ...m })),
                dashboardHiddenCards: [],
              };
              setForm(restored);
              void persist(restored, 'Restored all website sections, cities, gauges & dashboard cards.');
            }}
          >
            <RotateCcw size={14} />
            <span>Show Everything (Reset)</span>
          </button>
          <button
            type="button"
            className="ldr-pill-btn variant-gold is-compact"
            disabled={saving}
            onClick={() =>
              void persist(
                form,
                'Saved Website Section Visibility, Dashboard Cards, Cities & Quality Gauges.',
              )
            }
          >
            <Save size={14} />
            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </div>
      </div>

      <AdminAlert
        error={error}
        success={success}
        onClear={() => {
          setError('');
          setSuccess('');
        }}
      />

      {/* 1. Website Section Visibility */}
      <div className="admin-form-card">
        <h3 style={{ color: 'var(--gold)', marginBottom: 6, fontSize: 18 }}>
          Website Sections Visibility
        </h3>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 14 }}>
          Uncheck or click Hide to remove any section or information block from the public website.
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: 10,
            marginBottom: 16,
          }}
        >
          {SECTION_TOGGLES.map((item) => {
            const visible = form.sectionVisibility[item.key];
            return (
              <div
                key={item.key}
                style={{
                  background: 'rgba(11, 20, 36, 0.72)',
                  border: `1px solid ${visible ? 'var(--gold-border)' : 'var(--border-navy)'}`,
                  borderRadius: 10,
                  padding: '10px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: visible ? '#fff' : 'var(--text-muted)' }}>
                    {item.label}
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{item.desc}</div>
                </div>
                <button
                  type="button"
                  className={`admin-action-btn ${visible ? 'is-selected' : 'is-danger'}`}
                  onClick={() => toggleSection(item.key)}
                >
                  {visible ? <Eye size={13} /> : <EyeOff size={13} />}
                  <span>{visible ? 'Shown' : 'Removed'}</span>
                </button>
              </div>
            );
          })}

          <div
            style={{
              background: 'rgba(11, 20, 36, 0.72)',
              border: `1px solid ${form.showOwnerInfo ? 'var(--gold-border)' : 'var(--border-navy)'}`,
              borderRadius: 10,
              padding: '10px 12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 13.5, fontWeight: 700, color: form.showOwnerInfo ? '#fff' : 'var(--text-muted)' }}>
                Proprietor / Owner Info Box (About Us)
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                Registered proprietor details shown strictly on About Us page.
              </div>
            </div>
            <button
              type="button"
              className={`admin-action-btn ${form.showOwnerInfo ? 'is-selected' : 'is-danger'}`}
              onClick={() => setForm((prev) => ({ ...prev, showOwnerInfo: !prev.showOwnerInfo }))}
            >
              {form.showOwnerInfo ? <Eye size={13} /> : <EyeOff size={13} />}
              <span>{form.showOwnerInfo ? 'Shown' : 'Removed'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Admin Dashboard Overview Cards Removal */}
      <div className="admin-form-card">
        <h3 style={{ color: 'var(--gold)', marginBottom: 6, fontSize: 18 }}>
          Admin Dashboard Overview Cards
        </h3>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 14 }}>
          Hide or remove summary cards from the Admin Overview screen.
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
            gap: 10,
          }}
        >
          {DASHBOARD_CARDS.map((card) => {
            const isHidden = form.dashboardHiddenCards.includes(card.key);
            return (
              <div
                key={card.key}
                style={{
                  background: 'rgba(11, 20, 36, 0.72)',
                  border: '1px solid var(--border-navy)',
                  borderRadius: 10,
                  padding: '10px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                }}
              >
                <span style={{ fontSize: 13, fontWeight: 700, color: isHidden ? 'var(--text-muted)' : '#fff' }}>
                  {card.label}
                </span>
                <button
                  type="button"
                  className={`admin-action-btn ${!isHidden ? 'is-selected' : 'is-danger'}`}
                  onClick={() => toggleDashboardCard(card.key)}
                >
                  {!isHidden ? 'Visible' : 'Removed'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Pan-India Cities Manager */}
      <div className="admin-form-card">
        <h3 style={{ color: 'var(--gold)', marginBottom: 6, fontSize: 18 }}>
          Pan-India Service Cities ({form.panIndiaCities.length})
        </h3>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>
          Add new cities or remove city badges displayed in the Pan-India Recruitment section.
        </p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
          <input
            className="ldr-input"
            style={{ maxWidth: 280 }}
            placeholder="Add city (e.g., Surat, Kochi)"
            value={newCity}
            onChange={(e) => setNewCity(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddCity();
              }
            }}
          />
          <button type="button" className="admin-action-btn is-selected" onClick={handleAddCity}>
            <Plus size={14} />
            <span>Add City</span>
          </button>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {form.panIndiaCities.map((city) => (
            <span
              key={city}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                background: 'rgba(11, 20, 36, 0.8)',
                border: '1px solid var(--gold-border)',
                borderRadius: 999,
                padding: '4px 10px',
                fontSize: 12.5,
                color: '#fff',
              }}
            >
              <span>{city}</span>
              <button
                type="button"
                aria-label={`Remove ${city}`}
                onClick={() => handleRemoveCity(city)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#f87171',
                  cursor: 'pointer',
                  padding: 0,
                  display: 'inline-flex',
                }}
              >
                <Trash2 size={12} />
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* 4. Quality Gauges Manager */}
      <div className="admin-form-card">
        <h3 style={{ color: 'var(--gold)', marginBottom: 6, fontSize: 18 }}>
          Quality Metric Gauges ({form.qualityMetrics.length})
        </h3>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>
          Remove or add circular quality percentage indicators shown in the Candidate Screening section.
        </p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
          <input
            className="ldr-input"
            style={{ maxWidth: 280 }}
            placeholder="Metric Label (e.g., Client Satisfaction)"
            value={newMetricLabel}
            onChange={(e) => setNewMetricLabel(e.target.value)}
          />
          <input
            type="number"
            min={1}
            max={100}
            className="ldr-input"
            style={{ width: 95 }}
            value={newMetricPct}
            onChange={(e) => setNewMetricPct(Number(e.target.value))}
          />
          <button type="button" className="admin-action-btn is-selected" onClick={handleAddMetric}>
            <Plus size={14} />
            <span>Add Gauge</span>
          </button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {form.qualityMetrics.map((m) => (
            <div
              key={m.label}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: 'rgba(11, 20, 36, 0.72)',
                border: '1px solid var(--border-navy)',
                borderRadius: 8,
                padding: '8px 12px',
              }}
            >
              <span style={{ color: '#fff', fontSize: 13.5 }}>
                <strong style={{ color: 'var(--gold)' }}>{m.percent}%</strong> — {m.label}
              </span>
              <button
                type="button"
                className="admin-action-btn is-danger"
                onClick={() => handleRemoveMetric(m.label)}
              >
                <Trash2 size={13} />
                <span>Remove</span>
              </button>
            </div>
          ))}
        </div>
      </div>

      <button
        type="button"
        className="ldr-pill-btn variant-gold"
        disabled={saving}
        onClick={() =>
          void persist(
            form,
            'Saved Website Section Visibility, Dashboard Cards, Cities & Quality Gauges.',
          )
        }
      >
        <Save size={15} />
        <span>{saving ? 'Saving...' : 'Save Dashboard & Visibility Changes'}</span>
      </button>
    </>
  );
}
