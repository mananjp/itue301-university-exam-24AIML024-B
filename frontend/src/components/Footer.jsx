import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { MediSlotMark } from './PolpharmaMotifs';

export default function Footer() {
  const { token, role } = useAuth();

  return (
    <footer className="pb-footer">
      <div className="pb-footer-grid">
        <div>
          <div className="pb-footer-shapes" aria-hidden="true">
            <div className="pb-glass-square" />
            <div className="pb-glass-circle" />
          </div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.6rem',
              marginTop: '1.25rem',
            }}
          >
            <MediSlotMark size={26} />
            <span className="pb-t-m" style={{ fontFamily: 'var(--pb-heading-font)' }}>
              MediSlot
            </span>
          </div>
        </div>

        <div className="pb-footer-col2">
          <div>
            <div className="pb-t-s">Clinical Operations</div>
            <p className="pb-footer-head-p">
              MediSlot Multi-Speciality Outpatient Portal — Engineered for
              deterministic slot booking, video consultations, and live clinical
              triage.
            </p>
          </div>

          <div className="pb-footer-links-wrap">
            <div className="pb-footer-links-divider" aria-hidden="true" />
            <div className="pb-footer-links">
              {!token && (
                <Link to="/" className="pb-fter-link">
                  Patient &amp; Doctor Portal
                </Link>
              )}
              {token && role !== 'doctor' && (
                <>
                  <Link to="/book" className="pb-fter-link">
                    Book Appointment
                  </Link>
                  <Link to="/my-appointments" className="pb-fter-link">
                    My Appointments
                  </Link>
                </>
              )}
              {token && role === 'doctor' && (
                <Link to="/doctor" className="pb-fter-link">
                  Doctor Panel
                </Link>
              )}
              <a href="#top" className="pb-fter-link">
                Back to Top
              </a>
            </div>

            <div className="pb-footer-links">
              <span className="pb-fter-link is-small">09:00 – 12:30 Daily Slots</span>
              <span className="pb-fter-link is-small">20% Off Video Visits</span>
              <span className="pb-fter-link is-small">MongoDB + Express v1 API</span>
              <span className="pb-fter-link is-small">60s Specialist Cache</span>
            </div>
          </div>

          <div className="pb-footer-bottom">
            <div className="pb-footer-legal">
              <span>© {new Date().getFullYear()} MediSlot Clinic Platform</span>
              <span>ITUE301 · Precision Clinical Architecture</span>
            </div>
            <div className="pb-footer-bottom-divider" aria-hidden="true" />
          </div>
        </div>
      </div>
    </footer>
  );
}
