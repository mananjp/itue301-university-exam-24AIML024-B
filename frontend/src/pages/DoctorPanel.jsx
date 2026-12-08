import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  ArrowRightSvg,
  CheckMarkSvg,
  DiamondApertureBadge,
  DotPulseCluster,
  HeaderBracketDividers,
  ProgressRingSvg,
} from '../components/PolpharmaMotifs';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const NEXT_STATUS_BY_CURRENT = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};

const NEXT_STAGE_PROGRESS = {
  'checked-in': { progress: 0.5, label: 'Checked-In', caption: 'STAGE 02 · ARRIVAL' },
  'in-consultation': { progress: 0.75, label: 'In Consultation', caption: 'STAGE 03 · CLINICAL VISIT' },
  completed: { progress: 1, label: 'Completed', caption: 'STAGE 04 · DISCHARGED' },
};

const STATUS_BADGE_MAP = {
  booked: { background: '#dbeafe', color: '#1d4ed8', border: '1px solid #93c5fd' },
  'checked-in': { background: '#ccfbf1', color: '#005453', border: '1px solid #5eead4' },
  'in-consultation': { background: '#ffedd5', color: '#c2410c', border: '1px solid #fdba74' },
  completed: { background: '#dcfce7', color: '#15803d', border: '1px solid #86efac' },
  cancelled: { background: '#f3f4f6', color: '#4b5563', border: '1px solid #d1d5db' },
};

function formatDateDDMMYYYY(rawDate) {
  if (!rawDate) return '';
  const d = new Date(rawDate);
  if (Number.isNaN(d.getTime())) return String(rawDate);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const year = d.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

export default function DoctorPanel() {
  const { user, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const [appointmentId, setAppointmentId] = useState('');
  const [nextStatus, setNextStatus] = useState('checked-in');
  const [statusMessage, setStatusMessage] = useState('');
  const [statusError, setStatusError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [queue, setQueue] = useState([]);
  const [loadingQueue, setLoadingQueue] = useState(true);
  const [advancingId, setAdvancingId] = useState('');

  const [doctors, setDoctors] = useState([]);
  const [togglingId, setTogglingId] = useState('');
  const [rosterMessage, setRosterMessage] = useState('');

  useEffect(() => {
    if (role !== 'doctor') return;
    let ignore = false;

    async function loadDoctorData() {
      setLoadingQueue(true);
      try {
        const [apptsRes, docsRes] = await Promise.all([
          fetch(`${API_URL}/api/v1/appointments`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${API_URL}/api/v1/doctors`),
        ]);

        if (apptsRes.status === 401) {
          logout();
          navigate('/');
          return;
        }

        if (apptsRes.ok) {
          const apptsData = await apptsRes.json();
          if (!ignore && apptsData?.appointments) {
            setQueue(apptsData.appointments);
            const firstActionable = apptsData.appointments.find(
              (a) => NEXT_STATUS_BY_CURRENT[a.status]
            );
            if (firstActionable) {
              setAppointmentId(firstActionable._id);
              setNextStatus(NEXT_STATUS_BY_CURRENT[firstActionable.status]);
            }
          }
        }

        if (docsRes.ok) {
          const docsData = await docsRes.json();
          if (!ignore && docsData?.doctors) {
            setDoctors(docsData.doctors);
          }
        }
      } catch {
        // Queue errors stay non-fatal so manual ID form remains usable
      } finally {
        if (!ignore) {
          setLoadingQueue(false);
        }
      }
    }

    loadDoctorData();
    return () => {
      ignore = true;
    };
  }, [role, token, logout, navigate]);

  if (role !== 'doctor') {
    return <Navigate to="/my-appointments" replace />;
  }

  const submitStatusTransition = async (targetIdentifier, targetStatus) => {
    setStatusMessage('');
    setStatusError('');

    const res = await fetch(
      `${API_URL}/api/v1/appointments/${encodeURIComponent(targetIdentifier.trim())}/status`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: targetStatus }),
      }
    );

    if (res.status === 401) {
      logout();
      navigate('/');
      return;
    }

    const data = await res.json();
    if (!res.ok) {
      setStatusError(data.message || 'Unable to update appointment status.');
      return;
    }

    const updated = data.appointment;
    if (updated?._id) {
      setQueue((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item))
      );
      if (NEXT_STATUS_BY_CURRENT[updated.status]) {
        setNextStatus(NEXT_STATUS_BY_CURRENT[updated.status]);
      }
    }

    setStatusMessage(
      `Appointment ${updated?.appointmentNo || ''} updated to ${updated?.status}.`
    );
  };

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await submitStatusTransition(appointmentId, nextStatus);
    } catch {
      setStatusError('Network error while updating appointment status.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickAdvance = async (appt) => {
    const targetNext = NEXT_STATUS_BY_CURRENT[appt.status];
    if (!targetNext) return;
    setAppointmentId(appt._id);
    setNextStatus(targetNext);
    setAdvancingId(appt._id);
    try {
      await submitStatusTransition(appt._id, targetNext);
    } catch {
      setStatusError('Network error while updating appointment status.');
    } finally {
      setAdvancingId('');
    }
  };

  const handleSelectAppointment = (appt) => {
    setAppointmentId(appt._id);
    if (NEXT_STATUS_BY_CURRENT[appt.status]) {
      setNextStatus(NEXT_STATUS_BY_CURRENT[appt.status]);
    }
    setStatusError('');
    setStatusMessage('');
  };

  const handleToggleAvailability = async (doc) => {
    setRosterMessage('');
    setTogglingId(doc._id);
    try {
      const res = await fetch(`${API_URL}/api/v1/doctors/${doc._id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isAvailable: !doc.isAvailable }),
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (res.ok && data.doctor) {
        setDoctors((prev) =>
          prev.map((d) => (d._id === doc._id ? data.doctor : d))
        );
        setRosterMessage(
          `${data.doctor.name} marked ${data.doctor.isAvailable ? 'Available' : 'Unavailable'} (cache invalidated).`
        );
      }
    } catch {
      // Non-blocking error
    } finally {
      setTogglingId('');
    }
  };

  const stageMeta = NEXT_STAGE_PROGRESS[nextStatus] || NEXT_STAGE_PROGRESS['checked-in'];

  return (
    <div className="pb-workspace pb-page-enter">
      <div className="container">
        <div className="pb-page-header">
          <HeaderBracketDividers />
          <div className="pb-page-title-row">
            <div>
              <div className="pb-pill-badge is-light" style={{ marginBottom: '0.85rem' }}>
                <DotPulseCluster />
                <span className="pb-caption">DOCTOR WORKFLOW ORCHESTRATION</span>
              </div>
              <h2 className="pb-h-m" style={{ color: 'var(--pb-deep-green)', marginBottom: 0 }}>
                Doctor Panel
              </h2>
              <p className="pb-page-subtitle">
                Welcome, {user?.name}. Advance patient appointments strictly
                through the clinical sequence:{' '}
                <strong>
                  booked &rarr; checked-in &rarr; in-consultation &rarr; completed
                </strong>
                .
              </p>
            </div>
          </div>
          <HeaderBracketDividers inverted />
        </div>

        <div className="pb-doctor-grid-layout">
          <div className="card">
            <div
              className="pb-caption"
              style={{ color: 'var(--pb-vibrant-green)', marginBottom: '0.65rem' }}
            >
              SEQUENTIAL STATUS TRANSITION
            </div>

            <div className="pb-stage-chips" aria-label="Target clinical status">
              {['checked-in', 'in-consultation', 'completed'].map((stage) => (
                <button
                  key={stage}
                  type="button"
                  onClick={() => setNextStatus(stage)}
                  className={`pb-stage-chip ${nextStatus === stage ? 'is-active' : ''}`}
                >
                  <span
                    className={`pb-status-dot ${nextStatus === stage ? '' : 'is-hollow'}`}
                  />
                  <span>{stage}</span>
                </button>
              ))}
            </div>

            {statusError && <div className="alert alert-error">{statusError}</div>}
            {statusMessage && (
              <div
                className="alert alert-success"
                style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}
              >
                <DiamondApertureBadge size={36} color="#16ABA9">
                  <CheckMarkSvg size={13} />
                </DiamondApertureBadge>
                <span>{statusMessage}</span>
              </div>
            )}

            <form onSubmit={handleStatusUpdate}>
              <div className="form-group">
                <label htmlFor="appointmentId">Appointment ID or MS Number</label>
                <input
                  id="appointmentId"
                  type="text"
                  value={appointmentId}
                  onChange={(e) => setAppointmentId(e.target.value)}
                  required
                  placeholder="Enter Appointment _id or MS... number"
                />
              </div>

              <div className="form-group">
                <label htmlFor="nextStatus">Next Status</label>
                <select
                  id="nextStatus"
                  value={nextStatus}
                  onChange={(e) => setNextStatus(e.target.value)}
                >
                  <option value="checked-in">checked-in</option>
                  <option value="in-consultation">in-consultation</option>
                  <option value="completed">completed</option>
                </select>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
              >
                <span>
                  {submitting ? 'Updating...' : 'Advance Appointment Status'}
                </span>
                <span className="pb-btn-arrow">
                  <ArrowRightSvg size={16} />
                </span>
              </button>
            </form>
          </div>

          <div
            className="card"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '1rem',
            }}
          >
            <ProgressRingSvg
              progress={stageMeta.progress}
              size={270}
              centerCaption={stageMeta.caption}
              centerLabel={stageMeta.label}
            />
            <p
              style={{
                margin: 0,
                textAlign: 'center',
                fontSize: '0.88rem',
                color: 'var(--pb-ink-50)',
              }}
            >
              Select an appointment below or paste either its MongoDB{' '}
              <code>_id</code> or <code>MS...</code> number to advance it one
              step at a time.
            </p>
          </div>
        </div>

        {/* Live Appointments Queue */}
        <div className="card" style={{ marginTop: '1.75rem' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1rem',
              flexWrap: 'wrap',
            }}
          >
            <div>
              <div
                className="pb-caption"
                style={{ color: 'var(--pb-vibrant-green)', marginBottom: '0.35rem' }}
              >
                LIVE CLINIC APPOINTMENTS QUEUE
              </div>
              <h3 className="pb-h-s" style={{ color: 'var(--pb-deep-green)', marginBottom: 0 }}>
                Patient Visit Queue
              </h3>
            </div>
            <span className="pb-pill-badge is-light pb-tabular">
              {queue.length} Total Bookings
            </span>
          </div>

          {loadingQueue ? (
            <div className="loading-box" style={{ marginTop: '1rem' }}>
              Loading clinic appointments...
            </div>
          ) : queue.length === 0 ? (
            <p style={{ color: 'var(--pb-ink-50)', marginTop: '1rem', marginBottom: 0 }}>
              No appointments booked yet.
            </p>
          ) : (
            <div className="pb-pipeline-table" style={{ marginTop: '1.25rem' }}>
              <div className="pb-pipeline-head pb-caption">
                <span>Appointment</span>
                <span>Patient &amp; Doctor</span>
                <span>Schedule</span>
                <span>Status</span>
                <span style={{ textAlign: 'right' }}>Actions</span>
              </div>

              {queue.map((appt, idx) => {
                const badgeStyle =
                  STATUS_BADGE_MAP[appt.status] || STATUS_BADGE_MAP.booked;
                const nextStep = NEXT_STATUS_BY_CURRENT[appt.status];
                const isSelected = appointmentId === appt._id;

                return (
                  <div key={appt._id} className="pb-pipeline-row-wrap">
                    <div className="pb-pipeline-top-bracket" aria-hidden="true" />
                    <div
                      className="pb-pipeline-row"
                      style={
                        isSelected
                          ? { backgroundColor: 'rgba(22, 171, 169, 0.08)' }
                          : undefined
                      }
                    >
                      <div>
                        <div className="pb-tabular" style={{ fontWeight: 500, color: 'var(--pb-deep-green)' }}>
                          {appt.appointmentNo}
                        </div>
                        <div
                          className="pb-tabular"
                          style={{ fontSize: '0.73rem', color: 'var(--pb-ink-40)', wordBreak: 'break-all' }}
                        >
                          {appt._id}
                        </div>
                      </div>

                      <div>
                        <div style={{ fontWeight: 500 }}>
                          {appt.patientId?.name || 'Patient'}
                        </div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--pb-ink-50)' }}>
                          {appt.doctorId?.name || 'Doctor'}
                        </div>
                      </div>

                      <div className="pb-tabular" style={{ fontSize: '0.86rem' }}>
                        <div>{formatDateDDMMYYYY(appt.date)}</div>
                        <div style={{ color: 'var(--pb-ink-50)' }}>
                          {appt.timeSlot} · {appt.visitType}
                        </div>
                      </div>

                      <div>
                        <span className="pill-badge" style={badgeStyle}>
                          {appt.status}
                        </span>
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'flex-end',
                          gap: '0.5rem',
                          flexWrap: 'wrap',
                        }}
                      >
                        <button
                          type="button"
                          className="pb-btn pb-btn-mist"
                          style={{ height: '2.1rem', padding: '0 0.8rem', fontSize: '0.78rem' }}
                          onClick={() => handleSelectAppointment(appt)}
                        >
                          {isSelected ? 'Loaded' : 'Select'}
                        </button>
                        {nextStep && (
                          <button
                            type="button"
                            className="pb-btn pb-btn-coral"
                            style={{ height: '2.1rem', padding: '0 0.85rem', fontSize: '0.78rem' }}
                            disabled={advancingId === appt._id}
                            onClick={() => handleQuickAdvance(appt)}
                          >
                            {advancingId === appt._id
                              ? 'Updating...'
                              : `Advance → ${nextStep}`}
                          </button>
                        )}
                      </div>
                    </div>
                    {idx === queue.length - 1 && (
                      <div className="pb-pipeline-bottom-bracket" aria-hidden="true" />
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Live Specialist Availability Registry (PATCH /api/v1/doctors/:id) */}
        {doctors.length > 0 && (
          <div className="card" style={{ marginTop: '1.75rem' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '1rem',
                flexWrap: 'wrap',
              }}
            >
              <div>
                <div
                  className="pb-caption"
                  style={{ color: 'var(--pb-vibrant-green)', marginBottom: '0.35rem' }}
                >
                  CACHE-INVALIDATING AVAILABILITY CONTROL
                </div>
                <h3 className="pb-h-s" style={{ color: 'var(--pb-deep-green)', marginBottom: 0 }}>
                  Practitioner Availability
                </h3>
              </div>
              {rosterMessage && (
                <span
                  className="pill-badge"
                  style={{
                    background: '#ccfbf1',
                    color: '#005453',
                    border: '1px solid #5eead4',
                  }}
                >
                  {rosterMessage}
                </span>
              )}
            </div>

            <div className="pb-pipeline-table" style={{ marginTop: '1.25rem' }}>
              <div className="pb-pipeline-head pb-caption">
                <span>Practitioner</span>
                <span>Specialization</span>
                <span>Fee</span>
                <span>Status</span>
                <span style={{ textAlign: 'right' }}>Action</span>
              </div>

              {doctors.map((doc, idx) => (
                <div key={doc._id} className="pb-pipeline-row-wrap">
                  <div className="pb-pipeline-top-bracket" aria-hidden="true" />
                  <div className="pb-pipeline-row">
                    <div className="pb-cell-flex" style={{ fontWeight: 500 }}>
                      <span
                        className={`pb-status-dot ${doc.isAvailable ? '' : 'is-hollow'}`}
                      />
                      <span>{doc.name}</span>
                    </div>
                    <div style={{ color: 'var(--pb-ink-50)' }}>{doc.specialization}</div>
                    <div className="pb-tabular">₹{doc.consultationFee}</div>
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
                    <div style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        className="pb-btn pb-btn-mist"
                        style={{
                          height: '2.2rem',
                          padding: '0 0.95rem',
                          fontSize: '0.82rem',
                        }}
                        disabled={togglingId === doc._id}
                        onClick={() => handleToggleAvailability(doc)}
                      >
                        {togglingId === doc._id
                          ? 'Updating...'
                          : doc.isAvailable
                            ? 'Set Unavailable'
                            : 'Set Available'}
                      </button>
                    </div>
                  </div>
                  {idx === doctors.length - 1 && (
                    <div className="pb-pipeline-bottom-bracket" aria-hidden="true" />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
