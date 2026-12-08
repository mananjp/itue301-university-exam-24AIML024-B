import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useInViewReveal } from '../hooks/usePolpharmaMotion';
import {
  ArrowRightSvg,
  CellularIconSvg,
  DiamondApertureBadge,
  DotPulseCluster,
  ElipseDiamondCta,
  GlowOrbCue,
  HeaderBracketDividers,
  PinchedConnectorSvg,
  ProgressRingSvg,
  SideBracketSvg,
} from '../components/PolpharmaMotifs';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const PILLARS = [
  {
    step: '01 / Deterministic Slots',
    title: 'A foundation for zero clash',
    description:
      'Every doctor, date, and 30-minute clinic slot is validated atomically on the server so two patients never share the same appointment window.',
    progress: 0.25,
    caption: 'STAGE 01 · ATOMIC CHECK',
  },
  {
    step: '02 / Fee Transparency',
    title: 'Clarity before you confirm',
    description:
      'Consultation fees calculate live during render and enforce server-side parity — including instant 20% telehealth savings on video visits.',
    progress: 0.5,
    caption: 'STAGE 02 · LIVE PRICING',
  },
  {
    step: '03 / Cached Discovery',
    title: 'Built for morning rush speed',
    description:
      'In-memory specialist caching serves clinic rosters in sub-millisecond memory reads while invalidating immediately when doctor availability updates.',
    progress: 0.75,
    caption: 'STAGE 03 · 60S CACHE',
  },
  {
    step: '04 / Asynchronous Dispatch',
    title: 'One point, full orchestration',
    description:
      'Booking confirmations return immediately while an event-driven background listener dispatches patient reminders without blocking the API.',
    progress: 1,
    caption: 'STAGE 04 · EVENT EMITTER',
  },
];

export default function LoginPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [activePillar, setActivePillar] = useState(0);
  const [doctors, setDoctors] = useState([]);

  const [pillarsRef, pillarsVisible] = useInViewReveal();
  const [directoryRef, directoryVisible] = useInViewReveal();
  const [insightsRef, insightsVisible] = useInViewReveal();

  useEffect(() => {
    let ignore = false;
    fetch(`${API_URL}/api/v1/doctors`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!ignore && data?.doctors) {
          setDoctors(data.doctors);
        }
      })
      .catch(() => {
        // Non-blocking decorative directory preview on login page
      });
    return () => {
      ignore = true;
    };
  }, []);

  if (token) {
    return (
      <Navigate
        to={role === 'doctor' ? '/doctor' : '/my-appointments'}
        replace
      />
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint =
        mode === 'login' ? '/api/v1/auth/login' : '/api/v1/auth/register';
      const payload =
        mode === 'login'
          ? { email, password }
          : { name, email, phone, password };

      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Authentication failed.');
        return;
      }

      login(data.user, data.token);
      navigate(data.user?.role === 'doctor' ? '/doctor' : '/my-appointments');
    } catch {
      setError('Unable to connect to the server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoCredentials = (type) => {
    setMode('login');
    setError('');
    if (type === 'doctor') {
      setEmail('doctor@medislot.com');
      setPassword('Doctor@123');
    } else {
      setEmail('patient@medislot.com');
      setPassword('Patient@123');
    }
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const currentPillar = PILLARS[activePillar];

  return (
    <div id="top" className="pb-page-enter">
      {/* HERO SECTION WITH FLOATING GLASS ORBS & PORTAL CARD */}
      <section className="pb-hero" data-nav-dark-zone="true">
        <div className="pb-hero-bg" aria-hidden="true">
          <div className="pb-hero-orb is-top" />
          <div className="pb-hero-orb is-bottom" />
        </div>

        <div className="pb-hero-inner">
          <div className="pb-hero-copy">
            <div className="pb-pill-badge">
              <DotPulseCluster light />
              <span className="pb-caption" style={{ letterSpacing: '0.08em' }}>
                Precision Clinical Scheduling
              </span>
            </div>

            <h1 className="pb-h-l" style={{ marginBottom: 0 }}>
              <span className="pb-line-mask">
                <span className="pb-line-slide">Care isn&apos;t queued.</span>
              </span>
              <span className="pb-line-mask">
                <span className="pb-line-slide delay-1">
                  It&apos;s engineered.
                </span>
              </span>
            </h1>

            <p className="pb-t-s pb-hero-subtitle pb-line-slide delay-2">
              Book verified specialist slots without double-bookings, calculate
              telehealth fees in real time, and track every visit stage from
              check-in to consultation.
            </p>

            <div className="pb-hero-metrics pb-line-slide delay-3">
              <SideBracketSvg side="left" />
              <div className="pb-metrics-row">
                <div className="pb-metric-item">
                  <div className="pb-metric-label">Clinic Window</div>
                  <div className="pb-metric-value pb-tabular">09–12:30</div>
                </div>
                <div className="pb-metric-item">
                  <div className="pb-metric-label">Video Benefit</div>
                  <div className="pb-metric-value pb-tabular">20% Off</div>
                </div>
                <div className="pb-metric-item">
                  <div className="pb-metric-label">Roster Cache</div>
                  <div className="pb-metric-value pb-tabular">60s TTL</div>
                </div>
              </div>
              <SideBracketSvg side="right" />
            </div>

            <div className="pb-hero-cue">
              <GlowOrbCue
                onClick={() => scrollToSection('pillars')}
                label="Explore clinical pillars"
              />
              <span
                className="pb-caption"
                style={{ color: 'rgba(230,239,239,0.75)' }}
              >
                Scroll to explore system architecture
              </span>
            </div>
          </div>

          {/* LOGIN / REGISTER CARD */}
          <div id="auth-portal" className="card auth-card pb-auth-card">
            <div className="pb-auth-header">
              <div>
                <div
                  className="pb-caption"
                  style={{ color: 'var(--pb-vibrant-green)', marginBottom: '0.35rem' }}
                >
                  Access Portal
                </div>
                <h2 className="pb-h-s" style={{ margin: 0, color: 'var(--pb-deep-green)' }}>
                  MediSlot Portal
                </h2>
              </div>
              <DiamondApertureBadge size={44} color="#16ABA9">
                <CellularIconSvg size={20} />
              </DiamondApertureBadge>
            </div>

            <div className="pb-connected-pills" role="tablist" aria-label="Portal Mode">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                className={`pb-connected-pill ${mode === 'login' ? 'is-active' : ''}`}
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
              >
                <span className="pb-connected-pill__bg">Login</span>
              </button>
              <PinchedConnectorSvg />
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                className={`pb-connected-pill ${mode === 'register' ? 'is-active' : ''}`}
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
              >
                <span className="pb-connected-pill__bg">Patient Register</span>
              </button>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleSubmit}>
              {mode === 'register' && (
                <>
                  <div className="form-group">
                    <label htmlFor="name">Full Name</label>
                    <input
                      id="name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      placeholder="Karan Patel"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="phone">Phone (10 digits)</label>
                    <input
                      id="phone"
                      type="tel"
                      pattern="\d{10}"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      placeholder="9876543210"
                    />
                  </div>
                </>
              )}

              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="patient@medislot.com"
                />
              </div>

              <div className="form-group">
                <label htmlFor="password">Password</label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  placeholder="Enter password"
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%' }}
                disabled={loading}
              >
                <span>
                  {loading
                    ? 'Please wait...'
                    : mode === 'login'
                      ? 'Sign In'
                      : 'Create Patient Account'}
                </span>
                <span className="pb-btn-arrow">
                  <ArrowRightSvg size={16} />
                </span>
              </button>
            </form>

            <div className="pb-demo-hint">
              <span>Quick fill demo:</span>
              <div style={{ display: 'flex', gap: '0.45rem' }}>
                <button
                  type="button"
                  className="pb-demo-chip"
                  onClick={() => fillDemoCredentials('patient')}
                >
                  Patient
                </button>
                <button
                  type="button"
                  className="pb-demo-chip"
                  onClick={() => fillDemoCredentials('doctor')}
                >
                  Doctor
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: MIST CANVAS — INTERACTIVE KEY PILLARS WITH PROGRESS RING */}
      <section id="pillars" className="pb-section-mist">
        <div
          ref={pillarsRef}
          className={`pb-wrap pb-reveal-on-scroll ${pillarsVisible ? 'is-visible' : ''}`}
        >
          <div className="pb-intro-header">
            <HeaderBracketDividers />
            <h2 className="pb-h-l pb-intro-copy" style={{ marginBottom: 0 }}>
              Engineered clinical scheduling, from first click to consultation.
            </h2>
            <p className="pb-t-s pb-intro-sub" style={{ margin: 0 }}>
              Why patients and specialists trust MediSlot&apos;s synchronized
              booking pipeline.
            </p>
            <HeaderBracketDividers inverted />
          </div>

          <div className="pb-pillars-grid">
            <div className="pb-pillars-copy">
              <div className="pb-pillars-label">
                <span className="pb-pillars-label-dot" aria-hidden="true" />
                <span className="pb-caption">KEY PILLARS</span>
              </div>
              <h3
                className="pb-h-s"
                style={{ color: 'var(--pb-deep-green)', marginBottom: 0 }}
              >
                {currentPillar.title}
              </h3>
              <p className="pb-pillars-desc">{currentPillar.description}</p>
              <div className="pb-pillars-dots" role="tablist" aria-label="Pillar indicators">
                {PILLARS.map((item, idx) => (
                  <button
                    key={item.step}
                    type="button"
                    aria-label={item.step}
                    className={`pb-pillars-dot ${idx === activePillar ? 'is-active' : ''}`}
                    onClick={() => setActivePillar(idx)}
                  />
                ))}
              </div>
            </div>

            <div>
              <ProgressRingSvg
                progress={currentPillar.progress}
                centerCaption={currentPillar.caption}
                centerLabel={currentPillar.title}
              />
            </div>

            <div className="pb-pillars-steps">
              {PILLARS.map((item, idx) => (
                <button
                  key={item.step}
                  type="button"
                  className={`pb-pillar-step ${idx === activePillar ? 'is-active' : ''}`}
                  onClick={() => setActivePillar(idx)}
                >
                  <div className="pb-pillar-step__row">
                    <span className="pb-pillar-step__arrow">
                      <ArrowRightSvg size={14} />
                    </span>
                    <span className="pb-pillar-step__label pb-tabular">
                      {item.step}
                    </span>
                  </div>
                  <div className="pb-pillar-step__line" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: SPECIALISTS PIPELINE TABLE */}
      <section id="specialists" className="pb-section-white">
        <div
          ref={directoryRef}
          className={`pb-wrap pb-reveal-on-scroll ${directoryVisible ? 'is-visible' : ''}`}
        >
          <HeaderBracketDividers />
          <div className="pb-page-title-row">
            <div>
              <div
                className="pb-caption"
                style={{ color: 'var(--pb-vibrant-green)', marginBottom: '0.45rem' }}
              >
                LIVE CLINIC ROSTER
              </div>
              <h2 className="pb-h-m" style={{ color: 'var(--pb-deep-green)', marginBottom: 0 }}>
                Specialists pipeline
              </h2>
            </div>
            <p className="pb-page-subtitle">
              Real-time specialist roster served via cached memory lookup and
              synchronized with doctor availability controls.
            </p>
          </div>
          <HeaderBracketDividers inverted />

          <div className="pb-pipeline-table">
            <div className="pb-pipeline-head pb-caption">
              <span>Practitioner</span>
              <span>Specialization</span>
              <span>In-Person Fee</span>
              <span>Availability</span>
              <span style={{ textAlign: 'right' }}>Video (-20%)</span>
            </div>

            {doctors.length === 0 ? (
              <div className="pb-pipeline-row-wrap">
                <div className="pb-pipeline-top-bracket" aria-hidden="true" />
                <div
                  style={{
                    padding: '1.25rem',
                    color: 'var(--pb-ink-50)',
                    fontSize: '0.94rem',
                  }}
                >
                  Sign in above or seed the database to inspect live specialists.
                </div>
                <div className="pb-pipeline-bottom-bracket" aria-hidden="true" />
              </div>
            ) : (
              doctors.map((doc, idx) => (
                <div key={doc._id} className="pb-pipeline-row-wrap">
                  <div className="pb-pipeline-top-bracket" aria-hidden="true" />
                  <div className="pb-pipeline-row">
                    <div className="pb-cell-flex" style={{ fontWeight: 500 }}>
                      <span
                        className={`pb-status-dot ${doc.isAvailable ? '' : 'is-hollow'}`}
                        aria-hidden="true"
                      />
                      <span>{doc.name}</span>
                    </div>
                    <div style={{ color: 'var(--pb-ink-50)' }}>{doc.specialization}</div>
                    <div className="pb-tabular" style={{ fontWeight: 500 }}>
                      ₹{doc.consultationFee}
                    </div>
                    <div>
                      <span
                        className="pill-badge"
                        style={
                          doc.isAvailable
                            ? {
                                background: '#ccfbf1',
                                color: '#005453',
                                border: '1px solid #5eead4',
                              }
                            : {
                                background: '#f3f4f6',
                                color: '#4b5563',
                                border: '1px solid #d1d5db',
                              }
                        }
                      >
                        {doc.isAvailable ? 'Available' : 'Unavailable'}
                      </span>
                    </div>
                    <div
                      className="pb-tabular"
                      style={{
                        textAlign: 'right',
                        color: 'var(--pb-deep-green)',
                        fontWeight: 500,
                      }}
                    >
                      ₹{Math.round(doc.consultationFee * 0.8)}
                    </div>
                  </div>
                  {idx === doctors.length - 1 && (
                    <div className="pb-pipeline-bottom-bracket" aria-hidden="true" />
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* SECTION 4: 3-CARD INSIGHTS SPECTRUM (White / Deep-Green Gradient / Vibrant Teal) */}
      <section className="pb-section-mist" style={{ paddingTop: '4.5rem' }}>
        <div
          ref={insightsRef}
          className={`pb-wrap pb-reveal-on-scroll ${insightsVisible ? 'is-visible' : ''}`}
        >
          <div style={{ marginBottom: '2.5rem' }}>
            <div
              className="pb-caption"
              style={{ color: 'var(--pb-vibrant-green)', marginBottom: '0.45rem' }}
            >
              CARE PATHWAYS
            </div>
            <h2 className="pb-h-m" style={{ color: 'var(--pb-deep-green)', marginBottom: 0 }}>
              Built for every visit modality
            </h2>
          </div>

          <div className="pb-spectrum-grid">
            <article className="pb-ins-card is-white">
              <div className="pb-ins-card__top">
                <div className="pb-ins-card__meta pb-caption">
                  <span>01 · IN-PERSON CLINIC</span>
                </div>
                <h3 className="pb-t-l" style={{ margin: 0 }}>
                  Precision outpatient slots with zero overlap
                </h3>
                <p className="pb-ins-card__desc">
                  Reserve dedicated 30-minute consultation slots between 09:00
                  and 12:30 with automated conflict protection.
                </p>
              </div>
              <div className="pb-ins-card__footer">
                <DiamondApertureBadge size={54} color="#c6eceb">
                  <span style={{ color: '#005453', fontWeight: 600 }}>01</span>
                </DiamondApertureBadge>
                <ElipseDiamondCta
                  label="Sign in"
                  onClick={() => scrollToSection('auth-portal')}
                />
              </div>
            </article>

            <article className="pb-ins-card is-gradient">
              <div className="pb-ins-card__top">
                <div className="pb-ins-card__meta pb-caption">
                  <span>02 · VIDEO TELEHEALTH</span>
                </div>
                <h3 className="pb-t-l" style={{ margin: 0 }}>
                  Remote specialist consultations at 20% reduced fee
                </h3>
                <p className="pb-ins-card__desc">
                  Select Video Consultation to compute transparent 80% pricing
                  live and receive instant appointment confirmation.
                </p>
              </div>
              <div className="pb-ins-card__footer">
                <DiamondApertureBadge size={54} color="rgba(255,255,255,0.2)">
                  <span>-20%</span>
                </DiamondApertureBadge>
                <ElipseDiamondCta
                  label="Register"
                  variant="glass"
                  onClick={() => {
                    setMode('register');
                    scrollToSection('auth-portal');
                  }}
                />
              </div>
            </article>

            <article className="pb-ins-card is-vibrant">
              <div className="pb-ins-card__top">
                <div className="pb-ins-card__meta pb-caption">
                  <span>03 · DOCTOR WORKFLOW</span>
                </div>
                <h3 className="pb-t-l" style={{ margin: 0 }}>
                  Sequential status progression &amp; live queue
                </h3>
                <p className="pb-ins-card__desc">
                  Practitioners advance visits cleanly through booked,
                  checked-in, in-consultation, and completed milestones.
                </p>
              </div>
              <div className="pb-ins-card__footer">
                <DiamondApertureBadge size={54} color="rgba(255,255,255,0.26)">
                  <CellularIconSvg size={22} />
                </DiamondApertureBadge>
                <ElipseDiamondCta
                  label="Doctor"
                  variant="glass"
                  onClick={() => {
                    fillDemoCredentials('doctor');
                    scrollToSection('auth-portal');
                  }}
                />
              </div>
            </article>
          </div>
        </div>
      </section>
    </div>
  );
}
