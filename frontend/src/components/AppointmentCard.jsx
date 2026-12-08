const STATUS_COLOUR_MAP = {
  booked: {
    background: '#dbeafe',
    color: '#1d4ed8',
    border: '1px solid #93c5fd',
  },
  'checked-in': {
    background: '#ccfbf1',
    color: '#005453',
    border: '1px solid #5eead4',
  },
  'in-consultation': {
    background: '#ffedd5',
    color: '#c2410c',
    border: '1px solid #fdba74',
  },
  completed: {
    background: '#dcfce7',
    color: '#15803d',
    border: '1px solid #86efac',
  },
  cancelled: {
    background: '#f3f4f6',
    color: '#4b5563',
    border: '1px solid #d1d5db',
  },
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

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const badgeStyle = STATUS_COLOUR_MAP[status] || STATUS_COLOUR_MAP.booked;

  return (
    <div className="appointment-card">
      <div className="pb-card-diamond-deco" aria-hidden="true" />

      <div className="appointment-header">
        <span className="appointment-no">{appointmentNo}</span>
        <div className="badges">
          {visitType === 'video' && <span className="video-tag">VIDEO</span>}
          <span className="pill-badge" style={badgeStyle}>
            {status}
          </span>
        </div>
      </div>

      <div className="appointment-meta">
        <div>
          <strong>Doctor</strong>
          <span>{doctorName}</span>
        </div>
        <div>
          <strong>Date</strong>
          <span>{formatDateDDMMYYYY(date)}</span>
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
          <strong>Fee</strong>
          <span style={{ color: 'var(--pb-deep-green)', fontWeight: 600 }}>
            ₹{fee}
          </span>
        </div>
      </div>

      {status === 'booked' && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 'auto', paddingTop: '0.25rem' }}>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}
