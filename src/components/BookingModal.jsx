import { useState } from 'react';
import { createBooking } from '../utils/api';

function formatDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
}

export default function BookingModal({ event, onClose }) {
  // Form state
  const [form, setForm] = useState({ userName: '', userEmail: '', phone: '', numberOfTickets: 1 });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [booking, setBooking] = useState(null); // holds confirmed booking

  const available = event.availableTickets ?? (event.totalTickets - event.bookedTickets);

  // Validate form fields
  function validate() {
    const e = {};
    if (!form.userName.trim()) e.userName = 'Name is required.';
    if (!form.userEmail.trim()) e.userEmail = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.userEmail)) e.userEmail = 'Enter a valid email.';
    if (!form.numberOfTickets || form.numberOfTickets < 1) e.numberOfTickets = 'At least 1 ticket required.';
    if (form.numberOfTickets > available) e.numberOfTickets = `Only ${available} tickets available.`;
    if (form.phone && !/^\d{10}$/.test(form.phone.replace(/\s/g, '')))
      e.phone = 'Enter a valid 10-digit phone number.';
    return e;
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: name === 'numberOfTickets' ? parseInt(value) || '' : value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setLoading(true);
    setApiError('');
    try {
      const result = await createBooking({ ...form, eventId: event.id });
      setBooking(result.booking);
    } catch (err) {
      setApiError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // ── Confirmation Screen ──────────────────────────────────────────────────
  if (booking) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal" onClick={e => e.stopPropagation()}>
          <div className="confirm-screen">
            <div className="confirm-icon">🎉</div>
            <h2>Booking Confirmed!</h2>
            <p>You've successfully booked <strong>{booking.numberOfTickets}</strong> ticket(s) for</p>
            <p style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--text)' }}>{booking.eventName}</p>
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text3)', marginBottom: 4 }}>YOUR BOOKING ID</div>
              <div className="booking-id">{booking.id}</div>
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text3)' }}>
              A confirmation has been noted for <strong>{booking.userEmail}</strong>
            </p>
            <button className="btn btn-primary mt-2" onClick={onClose}>Done</button>
          </div>
        </div>
      </div>
    );
  }

  // ── Booking Form ─────────────────────────────────────────────────────────
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <div>
            <h2>Book Tickets</h2>
            <p style={{ color: 'var(--text2)', fontSize: '0.88rem', marginTop: 3 }}>
              {event.name} · {formatDate(event.date)} · {event.time}
            </p>
          </div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        {/* Form */}
        <form className="modal-body" onSubmit={handleSubmit} noValidate>

          {/* Event info strip */}
          <div className="alert alert-info" style={{ fontSize: '0.85rem' }}>
            📍 {event.location} &nbsp;|&nbsp; 🎟 {available} tickets available
          </div>

          {apiError && <div className="alert alert-error">{apiError}</div>}

          {/* Name */}
          <div className="form-group">
            <label className="form-label">Full Name <span>*</span></label>
            <input
              className="form-control"
              name="userName"
              placeholder="e.g. Ayush Srivastava"
              value={form.userName}
              onChange={handleChange}
            />
            {errors.userName && <span className="form-error">{errors.userName}</span>}
          </div>

          {/* Email */}
          <div className="form-group">
            <label className="form-label">Email Address <span>*</span></label>
            <input
              className="form-control"
              name="userEmail"
              type="email"
              placeholder="e.g. ayush@email.com"
              value={form.userEmail}
              onChange={handleChange}
            />
            {errors.userEmail && <span className="form-error">{errors.userEmail}</span>}
          </div>

          {/* Phone + Tickets */}
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input
                className="form-control"
                name="phone"
                placeholder="10-digit number"
                value={form.phone}
                onChange={handleChange}
              />
              {errors.phone && <span className="form-error">{errors.phone}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Number of Tickets <span>*</span></label>
              <input
                className="form-control"
                name="numberOfTickets"
                type="number"
                min={1}
                max={available}
                value={form.numberOfTickets}
                onChange={handleChange}
              />
              {errors.numberOfTickets && <span className="form-error">{errors.numberOfTickets}</span>}
            </div>
          </div>

          <div className="form-hint">
            Maximum {Math.min(available, 10)} tickets per booking.
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? '⏳ Processing...' : `Confirm Booking (${form.numberOfTickets || 0} ticket${form.numberOfTickets !== 1 ? 's' : ''})`}
          </button>
        </form>
      </div>
    </div>
  );
}
