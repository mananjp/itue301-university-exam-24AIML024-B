import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  ArrowRightSvg,
  CheckMarkSvg,
  DiamondApertureBadge,
  DotPulseCluster,
  HeaderBracketDividers,
  PinchedConnectorSvg,
} from '../components/PolpharmaMotifs';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorsError, setDoctorsError] = useState('');

  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(getTodayDateString());
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [bookedAppointmentNo, setBookedAppointmentNo] = useState('');

  useEffect(() => {
    let ignore = false;

    async function fetchDoctors() {
      setLoadingDoctors(true);
      setDoctorsError('');
      try {
        const res = await fetch(`${API_URL}/api/v1/doctors`);
        if (!res.ok) {
          throw new Error('Failed to load doctors');
        }
        const data = await res.json();
        if (!ignore) {
          const list = data.doctors || [];
          setDoctors(list);
          const firstAvailable = list.find((d) => d.isAvailable);
          if (firstAvailable) {
            setDoctorId(firstAvailable._id);
          } else if (list.length > 0) {
            setDoctorId(list[0]._id);
          }
        }
      } catch {
        if (!ignore) {
          setDoctorsError('Unable to load doctors list. Please try again.');
        }
      } finally {
        if (!ignore) {
          setLoadingDoctors(false);
        }
      }
    }

    fetchDoctors();
    return () => {
      ignore = true;
    };
  }, []);

  // Payable fee derived during render from selected doctor and visit type
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setBookedAppointmentNo('');
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/api/v1/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ doctorId, date, timeSlot, visitType }),
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.message || 'Could not book appointment.');
        return;
      }

      setBookedAppointmentNo(data.appointment?.appointmentNo || 'Confirmed');
    } catch {
      setSubmitError('Network error while booking appointment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pb-workspace pb-page-enter">
      <div className="container">
        <div className="pb-page-header">
          <HeaderBracketDividers />
          <div className="pb-page-title-row">
            <div>
              <div className="pb-pill-badge is-light" style={{ marginBottom: '0.85rem' }}>
                <DotPulseCluster />
                <span className="pb-caption">SLOT RESERVATION</span>
              </div>
              <h2 className="pb-h-m" style={{ color: 'var(--pb-deep-green)', marginBottom: 0 }}>
                Book an Appointment
              </h2>
              <p className="pb-page-subtitle">
                Choose a specialist, consultation date, 30-minute clinic slot,
                and visit format. Telehealth video visits automatically apply a
                20% fee reduction.
              </p>
            </div>
            <Link to="/my-appointments" className="pb-btn pb-btn-mist">
              <span>View My Appointments</span>
              <span className="pb-btn-arrow">
                <ArrowRightSvg size={15} />
              </span>
            </Link>
          </div>
          <HeaderBracketDividers inverted />
        </div>

        {loadingDoctors && (
          <div className="loading-box">Loading doctors...</div>
        )}
        {doctorsError && <div className="alert alert-error">{doctorsError}</div>}

        {!loadingDoctors && !doctorsError && (
          <div className="pb-booking-grid">
            <div className="card">
              <form onSubmit={handleSubmit}>
                {submitError && <div className="alert alert-error">{submitError}</div>}

                {/* Quick interactive specialist tiles */}
                <div style={{ marginBottom: '1rem' }}>
                  <div
                    className="pb-caption"
                    style={{ color: 'var(--pb-ink-50)', marginBottom: '0.65rem' }}
                  >
                    Select Practitioner
                  </div>
                  <div className="pb-doctor-grid">
                    {doctors.map((doc) => {
                      const active = doc._id === doctorId;
                      return (
                        <button
                          key={doc._id}
                          type="button"
                          onClick={() => setDoctorId(doc._id)}
                          className={`pb-doctor-tile ${active ? 'is-selected' : ''} ${
                            !doc.isAvailable ? 'is-unavailable' : ''
                          }`}
                        >
                          <div className="pb-doctor-tile__top">
                            <span className="pb-doctor-tile__name">{doc.name}</span>
                            <span
                              className={`pb-status-dot ${
                                doc.isAvailable ? '' : 'is-hollow'
                              }`}
                              title={doc.isAvailable ? 'Available' : 'Unavailable'}
                            />
                          </div>
                          <div className="pb-doctor-tile__meta">
                            <span>{doc.specialization}</span>
                            <span className="pb-tabular" style={{ fontWeight: 500 }}>
                              ₹{doc.consultationFee}
                              {!doc.isAvailable ? ' · Unavailable' : ''}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Controlled Select synchronized with tiles */}
                <div className="form-group">
                  <label htmlFor="doctor">Doctor</label>
                  <select
                    id="doctor"
                    value={doctorId}
                    onChange={(e) => setDoctorId(e.target.value)}
                    required
                  >
                    <option value="">-- Select a doctor --</option>
                    {doctors.map((doc) => (
                      <option key={doc._id} value={doc._id}>
                        {doc.name} ({doc.specialization}) — ₹{doc.consultationFee}
                        {!doc.isAvailable ? ' [Unavailable]' : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="date">Date</label>
                  <input
                    id="date"
                    type="date"
                    min={getTodayDateString()}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                  />
                </div>

                {/* Quick time slot chips + controlled select */}
                <div style={{ marginBottom: '0.75rem' }}>
                  <div
                    className="pb-caption"
                    style={{ color: 'var(--pb-ink-50)', marginBottom: '0.65rem' }}
                  >
                    Morning Clinic Windows
                  </div>
                  <div className="pb-slot-grid">
                    {TIME_SLOTS.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setTimeSlot(slot)}
                        className={`pb-slot-chip ${timeSlot === slot ? 'is-selected' : ''}`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="timeSlot">Time Slot</label>
                  <select
                    id="timeSlot"
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    required
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Pinched organic visit type pills + controlled select */}
                <div style={{ marginBottom: '0.5rem' }}>
                  <div
                    className="pb-caption"
                    style={{ color: 'var(--pb-ink-50)', marginBottom: '0.6rem' }}
                  >
                    Consultation Format
                  </div>
                  <div className="pb-connected-pills">
                    <button
                      type="button"
                      className={`pb-connected-pill ${
                        visitType === 'in-person' ? 'is-active' : ''
                      }`}
                      onClick={() => setVisitType('in-person')}
                    >
                      <span className="pb-connected-pill__bg">
                        In-Person (Full Fee)
                      </span>
                    </button>
                    <PinchedConnectorSvg />
                    <button
                      type="button"
                      className={`pb-connected-pill ${
                        visitType === 'video' ? 'is-active' : ''
                      }`}
                      onClick={() => setVisitType('video')}
                    >
                      <span className="pb-connected-pill__bg">
                        Video (20% Off)
                      </span>
                    </button>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="visitType">Visit Type</label>
                  <select
                    id="visitType"
                    value={visitType}
                    onChange={(e) => setVisitType(e.target.value)}
                    required
                  >
                    <option value="in-person">In-Person (Full Fee)</option>
                    <option value="video">Video Consultation (20% Off)</option>
                  </select>
                </div>

                <div className="fee-banner">
                  <span>Payable fee: ₹{payableFee !== null ? payableFee : '___'}</span>
                  {selectedDoctor && visitType === 'video' && (
                    <span className="video-tag">20% TELEHEALTH SAVING</span>
                  )}
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                  disabled={submitting || !doctorId}
                >
                  <span>{submitting ? 'Booking...' : 'Confirm Booking'}</span>
                  <span className="pb-btn-arrow">
                    <ArrowRightSvg size={16} />
                  </span>
                </button>
              </form>
            </div>

            {/* Right Sticky Summary & Confirmation Card */}
            <aside className="pb-summary-sticky">
              <div className="card">
                <div
                  className="pb-caption"
                  style={{ color: 'var(--pb-vibrant-green)', marginBottom: '0.5rem' }}
                >
                  LIVE BOOKING SUMMARY
                </div>
                <h3
                  className="pb-h-s"
                  style={{ color: 'var(--pb-deep-green)', marginBottom: '1rem' }}
                >
                  {selectedDoctor ? selectedDoctor.name : 'Select a Specialist'}
                </h3>

                <div className="appointment-meta">
                  <div>
                    <strong>Specialization</strong>
                    <span>{selectedDoctor?.specialization || '—'}</span>
                  </div>
                  <div>
                    <strong>Availability</strong>
                    <span>
                      {selectedDoctor
                        ? selectedDoctor.isAvailable
                          ? 'Open for Booking'
                          : 'Currently Unavailable'
                        : '—'}
                    </span>
                  </div>
                  <div>
                    <strong>Selected Date</strong>
                    <span>{date || '—'}</span>
                  </div>
                  <div>
                    <strong>Time Slot</strong>
                    <span>{timeSlot}</span>
                  </div>
                  <div>
                    <strong>Visit Type</strong>
                    <span style={{ textTransform: 'capitalize' }}>{visitType}</span>
                  </div>
                  <div>
                    <strong>Computed Fee</strong>
                    <span style={{ color: 'var(--pb-deep-green)', fontWeight: 600 }}>
                      ₹{payableFee !== null ? payableFee : '___'}
                    </span>
                  </div>
                </div>
              </div>

              {bookedAppointmentNo && (
                <div className="alert alert-success pb-success-panel" style={{ marginBottom: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                    <DiamondApertureBadge size={48} color="#16ABA9">
                      <CheckMarkSvg size={16} />
                    </DiamondApertureBadge>
                    <div>
                      <div className="pb-caption" style={{ color: 'var(--pb-vibrant-green)' }}>
                        RESERVATION CONFIRMED
                      </div>
                      <div className="pb-t-m pb-tabular" style={{ color: 'var(--pb-deep-green)' }}>
                        {bookedAppointmentNo}
                      </div>
                    </div>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.92rem' }}>
                    Appointment booked successfully! Your appointment number is{' '}
                    <strong>{bookedAppointmentNo}</strong>.
                  </p>
                  <Link to="/my-appointments" className="pb-btn pb-btn-deep">
                    <span>Open My Appointments</span>
                    <span className="pb-btn-arrow">
                      <ArrowRightSvg size={15} />
                    </span>
                  </Link>
                </div>
              )}
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
