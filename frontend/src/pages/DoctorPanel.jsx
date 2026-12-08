import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function DoctorPanel() {
  const { user, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const [appointmentId, setAppointmentId] = useState('');
  const [nextStatus, setNextStatus] = useState('checked-in');
  const [statusMessage, setStatusMessage] = useState('');
  const [statusError, setStatusError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (role !== 'doctor') {
    return <Navigate to="/my-appointments" replace />;
  }

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setStatusMessage('');
    setStatusError('');
    setSubmitting(true);

    try {
      const res = await fetch(
        `${API_URL}/api/v1/appointments/${appointmentId.trim()}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: nextStatus }),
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

      setStatusMessage(
        `Appointment ${data.appointment?.appointmentNo || ''} updated to ${data.appointment?.status}.`
      );
    } catch {
      setStatusError('Network error while updating appointment status.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Doctor Panel</h2>
        <p style={{ color: '#475569' }}>
          Welcome, {user?.name}. Manage consultation workflow and advance
          patient appointment statuses sequentially:
          <strong>
            {' '}
            booked &rarr; checked-in &rarr; in-consultation &rarr; completed
          </strong>
          .
        </p>

        {statusError && <div className="alert alert-error">{statusError}</div>}
        {statusMessage && (
          <div className="alert alert-success">{statusMessage}</div>
        )}

        <form onSubmit={handleStatusUpdate} style={{ maxWidth: '460px' }}>
          <div className="form-group">
            <label htmlFor="appointmentId">Appointment ID</label>
            <input
              id="appointmentId"
              type="text"
              value={appointmentId}
              onChange={(e) => setAppointmentId(e.target.value)}
              required
              placeholder="Enter MongoDB Appointment _id"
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
            {submitting ? 'Updating...' : 'Advance Appointment Status'}
          </button>
        </form>
      </div>
    </div>
  );
}
