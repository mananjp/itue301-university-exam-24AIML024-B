import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNavTheme } from '../hooks/usePolpharmaMotion';
import { ArrowRightSvg, MediSlotMark } from './PolpharmaMotifs';

export default function NavBar() {
  const { user, token, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isDarkHeroRoute = location.pathname === '/' && !token;
  const onLight = useNavTheme(isDarkHeroRoute);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, token]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const handleLogout = () => {
    setMobileOpen(false);
    logout();
    navigate('/');
  };

  const brandTarget = token
    ? role === 'doctor'
      ? '/doctor'
      : '/my-appointments'
    : '/';

  const isActive = (path) => (location.pathname === path ? 'is-active' : '');

  return (
    <>
      <nav
        className={`navbar pb-nav ${onLight && !mobileOpen ? 'is-nav-on-light' : ''}`}
      >
        <Link to={brandTarget} className="navbar-brand pb-nav-brand">
          <MediSlotMark size={28} />
          <span className="pb-brand-word">MediSlot</span>
          <span className="pb-brand-sub">Clinic</span>
        </Link>

        <div className="navbar-links pb-nav-cluster">
          <div className="pb-nav-menu-pill">
            {!token && (
              <>
                <Link to="/" className={`pb-nav-link ${isActive('/')}`}>
                  Portal
                </Link>
                <span className="pb-nav-divider" aria-hidden="true" />
                <a href="#pillars" className="pb-nav-link">
                  Platform
                </a>
                <span className="pb-nav-divider" aria-hidden="true" />
                <a href="#specialists" className="pb-nav-link">
                  Specialists
                </a>
              </>
            )}

            {token && role === 'doctor' && (
              <Link to="/doctor" className={`pb-nav-link ${isActive('/doctor')}`}>
                Doctor Panel
              </Link>
            )}

            {token && role !== 'doctor' && (
              <>
                <Link to="/book" className={`pb-nav-link ${isActive('/book')}`}>
                  Book Appointment
                </Link>
                <span className="pb-nav-divider" aria-hidden="true" />
                <Link
                  to="/my-appointments"
                  className={`pb-nav-link ${isActive('/my-appointments')}`}
                >
                  My Appointments
                </Link>
              </>
            )}
          </div>

          {!token && (
            <a href="#auth-portal" className="pb-btn pb-btn-coral">
              <span>Sign In</span>
              <span className="pb-btn-arrow">
                <ArrowRightSvg size={15} />
              </span>
            </a>
          )}

          {token && (
            <>
              <span className="navbar-user pb-nav-user-pill">
                <span>{user?.name}</span>
                <span className="pb-role-chip">{role}</span>
              </span>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleLogout}
              >
                <span>Logout</span>
                <span className="pb-btn-arrow">
                  <ArrowRightSvg size={15} />
                </span>
              </button>
            </>
          )}
        </div>

        <button
          type="button"
          className="pb-nav-hamburger"
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          <span className="pb-hamburger-lines" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        </button>
      </nav>

      <div className={`pb-mobile-drawer ${mobileOpen ? 'is-open' : ''}`}>
        {!token && (
          <>
            <Link
              to="/"
              className="pb-mobile-link"
              onClick={() => setMobileOpen(false)}
            >
              Portal Login &amp; Register
            </Link>
            <a
              href="#pillars"
              className="pb-mobile-link"
              onClick={() => setMobileOpen(false)}
            >
              Platform Pillars
            </a>
            <a
              href="#specialists"
              className="pb-mobile-link"
              onClick={() => setMobileOpen(false)}
            >
              Specialists Directory
            </a>
          </>
        )}

        {token && role === 'doctor' && (
          <Link
            to="/doctor"
            className="pb-mobile-link"
            onClick={() => setMobileOpen(false)}
          >
            Doctor Panel
          </Link>
        )}

        {token && role !== 'doctor' && (
          <>
            <Link
              to="/book"
              className="pb-mobile-link"
              onClick={() => setMobileOpen(false)}
            >
              Book Appointment
            </Link>
            <Link
              to="/my-appointments"
              className="pb-mobile-link"
              onClick={() => setMobileOpen(false)}
            >
              My Appointments
            </Link>
          </>
        )}

        {token && (
          <div style={{ marginTop: 'auto', display: 'grid', gap: '0.85rem' }}>
            <div style={{ opacity: 0.78, fontSize: '0.95rem' }}>
              Signed in as {user?.name} ({role})
            </div>
            <button
              type="button"
              className="pb-btn pb-btn-coral"
              onClick={handleLogout}
            >
              <span>Logout</span>
              <span className="pb-btn-arrow">
                <ArrowRightSvg size={15} />
              </span>
            </button>
          </div>
        )}
      </div>
    </>
  );
}
