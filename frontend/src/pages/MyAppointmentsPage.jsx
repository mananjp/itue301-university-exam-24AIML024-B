import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard';
import { useAuth } from '../context/AuthContext';
import {
  ArrowRightSvg,
  DotPulseCluster,
  HeaderBracketDividers,
} from '../components/PolpharmaMotifs';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled',
];

const VISIT_TYPE_OPTIONS = ['All', 'in-person', 'video'];

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');

  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  useEffect(() => {
    let ignore = false;

    async function fetchMyAppointments() {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`${API_URL}/api/v1/appointments/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.status === 401) {
          logout();
          navigate('/');
          return;
        }

        if (!res.ok) {
          throw new Error('Failed to fetch appointments');
        }

        const data = await res.json();
        if (!ignore) {
          setAppointments(data.appointments || []);
        }
      } catch {
        if (!ignore) {
          setError('Unable to load your appointments. Please try again.');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchMyAppointments();
    return () => {
      ignore = true;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (appointmentNo) => {
    setActionError('');
    const target = appointments.find((a) => a.appointmentNo === appointmentNo);
    if (!target) return;

    try {
      const res = await fetch(
        `${API_URL}/api/v1/appointments/${target._id}/cancel`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setActionError(data.message || 'Unable to cancel appointment.');
        return;
      }

      setAppointments((prev) =>
        prev.map((item) =>
          item._id === target._id ? data.appointment : item
        )
      );
    } catch {
      setActionError('Network error while cancelling appointment.');
    }
  };

  const filteredAppointments = appointments.filter(
    (a) =>
      (statusFilter === 'All' || a.status === statusFilter) &&
      (typeFilter === 'All' || a.visitType === typeFilter)
  );

  const bookedCount = appointments.filter((a) => a.status === 'booked').length;
  const videoCount = appointments.filter((a) => a.visitType === 'video').length;

  return (
    <div className="pb-workspace pb-page-enter">
      <div className="container">
        <div className="pb-page-header">
          <HeaderBracketDividers />
          <div className="pb-page-title-row">
            <div>
              <div className="pb-pill-badge is-light" style={{ marginBottom: '0.85rem' }}>
                <DotPulseCluster />
                <span className="pb-caption">PATIENT VISIT LEDGER</span>
              </div>
              <h2 className="pb-h-m" style={{ color: 'var(--pb-deep-green)', marginBottom: 0 }}>
                My Appointments
              </h2>
              <p className="pb-page-subtitle">
                Filter your scheduled clinic and video consultations in real
                time, inspect live statuses, or cancel upcoming bookings.
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <span className="pb-pill-badge is-light pb-tabular">
                Total: {appointments.length} · Active: {bookedCount} · Video: {videoCount}
              </span>
              <Link to="/book" className="pb-btn pb-btn-coral">
                <span>Book New Slot</span>
                <span className="pb-btn-arrow">
                  <ArrowRightSvg size={15} />
                </span>
              </Link>
            </div>
          </div>
          <HeaderBracketDividers inverted />
        </div>

        <div className="filters-bar">
          <div className="form-group">
            <label htmlFor="statusFilter">Filter by Status</label>
            <select
              id="statusFilter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="typeFilter">Filter by Visit Type</label>
            <select
              id="typeFilter"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              {VISIT_TYPE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        {actionError && <div className="alert alert-error">{actionError}</div>}

        {loading && (
          <div className="loading-box">Loading your appointments...</div>
        )}

        {!loading && error && <div className="alert alert-error">{error}</div>}

        {!loading && !error && filteredAppointments.length === 0 && (
          <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
            <p style={{ margin: '0 0 1rem', color: 'var(--pb-ink-50)' }}>
              No appointments match the selected filters.
            </p>
            <Link to="/book" className="pb-btn pb-btn-deep">
              <span>Book an Appointment</span>
              <span className="pb-btn-arrow">
                <ArrowRightSvg size={15} />
              </span>
            </Link>
          </div>
        )}

        {!loading && !error && filteredAppointments.length > 0 && (
          <div className="appointments-grid">
            {filteredAppointments.map((appt) => (
              <AppointmentCard
                key={appt._id || appt.appointmentNo}
                appointmentNo={appt.appointmentNo}
                doctorName={appt.doctorId?.name || 'Unknown Doctor'}
                date={appt.date}
                timeSlot={appt.timeSlot}
                visitType={appt.visitType}
                status={appt.status}
                fee={appt.fee}
                onCancel={handleCancel}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
