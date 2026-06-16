import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchEvents, fetchBookings, createEvent, updateEvent, deleteEvent } from '../utils/api';

// Format date
function fmt(dateStr) {
  if (!dateStr) return '-';
  const d = new Date(dateStr + (dateStr.includes('T') ? '' : 'T00:00:00'));
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

// Empty event form
const EMPTY_FORM = {
  name: '', description: '', date: '', time: '', location: '',
  category: 'Technology', totalTickets: '',
};

const CATEGORIES = ['Technology', 'Music', 'Business', 'Workshop', 'Food', 'Entertainment', 'Sports', 'Art'];

export default function AdminDashboard() {
  const { isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState('overview');
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ text: '', type: '' });

  // Event form state
  const [showForm, setShowForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null); // null = create, obj = edit
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [formLoading, setFormLoading] = useState(false);

  // Redirect if not admin
  useEffect(() => {
    if (!isAdmin) navigate('/admin/login');
  }, [isAdmin]);

  // Load data on mount
  useEffect(() => {
    loadAll();
  }, []);

  async function loadAll() {
    setLoading(true);
    try {
      const [evts, bkgs] = await Promise.all([fetchEvents(), fetchBookings()]);
      setEvents(evts);
      setBookings(bkgs);
    } catch (e) {
      showMsg('Failed to load data: ' + e.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  function showMsg(text, type = 'success') {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: '', type: '' }), 3500);
  }

  // ── Form ─────────────────────────────────────────────────────────────────────
  function openCreate() {
    setEditingEvent(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setShowForm(true);
  }

  function openEdit(event) {
    setEditingEvent(event);
    setForm({
      name: event.name,
      description: event.description,
      date: event.date,
      time: event.time,
      location: event.location,
      category: event.category,
      totalTickets: event.totalTickets,
    });
    setFormErrors({});
    setShowForm(true);
  }

  function validateForm() {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Event name is required.';
    if (!form.description.trim()) errs.description = 'Description is required.';
    if (!form.date) errs.date = 'Date is required.';
    if (!form.time) errs.time = 'Time is required.';
    if (!form.location.trim()) errs.location = 'Location is required.';
    if (!form.totalTickets || isNaN(form.totalTickets) || form.totalTickets < 1)
      errs.totalTickets = 'Enter a valid number of tickets.';
    return errs;
  }

  async function handleFormSubmit(e) {
    e.preventDefault();
    const errs = validateForm();
    if (Object.keys(errs).length > 0) { setFormErrors(errs); return; }
    setFormLoading(true);
    try {
      if (editingEvent) {
        await updateEvent(editingEvent.id, form);
        showMsg(`✅ "${form.name}" updated successfully.`);
      } else {
        await createEvent(form);
        showMsg(`✅ "${form.name}" created successfully.`);
      }
      setShowForm(false);
      await loadAll();
    } catch (err) {
      showMsg(err.message, 'error');
    } finally {
      setFormLoading(false);
    }
  }

  async function handleDelete(event) {
    if (!window.confirm(`Delete "${event.name}"? This cannot be undone.`)) return;
    try {
      await deleteEvent(event.id);
      showMsg(`🗑️ "${event.name}" deleted.`);
      await loadAll();
    } catch (err) {
      showMsg(err.message, 'error');
    }
  }

  // ── Stats ─────────────────────────────────────────────────────────────────────
  const totalTicketsSold = events.reduce((s, e) => s + (e.bookedTickets || 0), 0);
  const totalCapacity = events.reduce((s, e) => s + (e.totalTickets || 0), 0);

  // ── Sidebar links ─────────────────────────────────────────────────────────────
  const sidebarLinks = [
    { id: 'overview',  icon: '📊', label: 'Overview' },
    { id: 'events',    icon: '🎪', label: 'Manage Events' },
    { id: 'bookings',  icon: '🎟', label: 'All Bookings' },
  ];

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div style={{ padding: '0 20px 20px', borderBottom: '1px solid rgba(255,255,255,0.1)', marginBottom: 8 }}>
          <div style={{ fontFamily: 'var(--font-head)', color: 'white', fontWeight: 800, fontSize: '1.1rem' }}>
            🎟 EventHub
          </div>
          <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.78rem', marginTop: 2 }}>Admin Panel</div>
        </div>

        <div className="sidebar-section-label">Navigation</div>
        {sidebarLinks.map(l => (
          <button key={l.id} className={`sidebar-link ${tab === l.id ? 'active' : ''}`}
            onClick={() => setTab(l.id)}>
            <span className="sidebar-icon">{l.icon}</span>{l.label}
          </button>
        ))}

        <div style={{ flex: 1 }} />
        <div style={{ padding: '0 12px 8px' }}>
          <button className="sidebar-link" onClick={() => { logout(); navigate('/'); }}>
            <span className="sidebar-icon">🚪</span>Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="admin-main">

        {/* Global message */}
        {msg.text && (
          <div className={`alert alert-${msg.type === 'error' ? 'error' : 'success'}`}
            style={{ marginBottom: 20 }}>
            {msg.text}
          </div>
        )}

        {/* ── Overview ── */}
        {tab === 'overview' && (
          <>
            <div className="admin-page-title">Dashboard Overview</div>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">🎪</div>
                <div className="stat-label">Total Events</div>
                <div className="stat-value">{events.length}</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">🎟</div>
                <div className="stat-label">Total Bookings</div>
                <div className="stat-value">{bookings.length}</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">🪑</div>
                <div className="stat-label">Tickets Sold</div>
                <div className="stat-value">{totalTicketsSold}</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">📈</div>
                <div className="stat-label">Occupancy</div>
                <div className="stat-value">
                  {totalCapacity > 0 ? Math.round((totalTicketsSold / totalCapacity) * 100) : 0}%
                </div>
              </div>
            </div>

            {/* Recent bookings table */}
            <div style={{ marginTop: 8 }}>
              <div style={{ fontFamily: 'var(--font-head)', fontWeight: 700, fontSize: '1.1rem', marginBottom: 14 }}>
                Recent Bookings
              </div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Booking ID</th>
                      <th>Event</th>
                      <th>Name</th>
                      <th>Tickets</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.slice(0, 5).map(b => (
                      <tr key={b.id}>
                        <td><code style={{ color: 'var(--primary)', fontWeight: 600 }}>{b.id}</code></td>
                        <td>{b.eventName}</td>
                        <td>{b.userName}</td>
                        <td><span className="badge badge-purple">{b.numberOfTickets}</span></td>
                        <td>{fmt(b.bookedAt)}</td>
                      </tr>
                    ))}
                    {bookings.length === 0 && (
                      <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--text3)', padding: '28px' }}>No bookings yet.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* ── Manage Events ── */}
        {tab === 'events' && (
          <>
            <div className="admin-page-title">
              <span>Manage Events</span>
              <button className="btn btn-primary btn-sm" onClick={openCreate}>+ Add Event</button>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Event</th>
                    <th>Date</th>
                    <th>Location</th>
                    <th>Category</th>
                    <th>Tickets</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {events.map(ev => {
                    const avail = ev.totalTickets - ev.bookedTickets;
                    return (
                      <tr key={ev.id}>
                        <td style={{ fontWeight: 600 }}>{ev.name}</td>
                        <td>{fmt(ev.date)}</td>
                        <td style={{ maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ev.location}</td>
                        <td><span className="badge badge-purple">{ev.category}</span></td>
                        <td>
                          <span className={avail === 0 ? 'badge badge-red' : avail <= ev.totalTickets * 0.15 ? 'badge badge-orange' : 'badge badge-green'}>
                            {avail}/{ev.totalTickets}
                          </span>
                        </td>
                        <td>
                          <div className="table-actions">
                            <button className="btn btn-outline btn-sm" onClick={() => openEdit(ev)}>Edit</button>
                            <button className="btn btn-danger btn-sm" onClick={() => handleDelete(ev)}>Delete</button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {events.length === 0 && (
                    <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--text3)', padding: '28px' }}>No events. Click "Add Event" to create one.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* ── All Bookings ── */}
        {tab === 'bookings' && (
          <>
            <div className="admin-page-title">All Bookings</div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Booking ID</th>
                    <th>Event</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Tickets</th>
                    <th>Booked On</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map(b => (
                    <tr key={b.id}>
                      <td><code style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.85rem' }}>{b.id}</code></td>
                      <td>{b.eventName}</td>
                      <td>{b.userName}</td>
                      <td style={{ fontSize: '0.85rem' }}>{b.userEmail}</td>
                      <td style={{ fontSize: '0.85rem' }}>{b.phone || '-'}</td>
                      <td><span className="badge badge-purple">{b.numberOfTickets}</span></td>
                      <td style={{ fontSize: '0.85rem' }}>{fmt(b.bookedAt)}</td>
                    </tr>
                  ))}
                  {bookings.length === 0 && (
                    <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--text3)', padding: '28px' }}>No bookings yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>

      {/* ── Event Form Modal ── */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" style={{ maxWidth: 620 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingEvent ? 'Edit Event' : 'Create New Event'}</h2>
              <button className="modal-close" onClick={() => setShowForm(false)}>✕</button>
            </div>
            <form className="modal-body" onSubmit={handleFormSubmit}>

              <div className="form-group">
                <label className="form-label">Event Name <span>*</span></label>
                <input className="form-control" placeholder="e.g. Tech Summit 2025"
                  value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                {formErrors.name && <span className="form-error">{formErrors.name}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">Description <span>*</span></label>
                <textarea className="form-control" rows={3} placeholder="Brief description of the event..."
                  value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
                {formErrors.description && <span className="form-error">{formErrors.description}</span>}
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Date <span>*</span></label>
                  <input className="form-control" type="date"
                    value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
                  {formErrors.date && <span className="form-error">{formErrors.date}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Time <span>*</span></label>
                  <input className="form-control" type="time"
                    value={form.time} onChange={e => setForm(f => ({ ...f, time: e.target.value }))} />
                  {formErrors.time && <span className="form-error">{formErrors.time}</span>}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Location <span>*</span></label>
                <input className="form-control" placeholder="e.g. India Gate Lawns, New Delhi"
                  value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} />
                {formErrors.location && <span className="form-error">{formErrors.location}</span>}
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select className="form-control" value={form.category}
                    onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Total Tickets <span>*</span></label>
                  <input className="form-control" type="number" min={1} placeholder="e.g. 200"
                    value={form.totalTickets} onChange={e => setForm(f => ({ ...f, totalTickets: e.target.value }))} />
                  {formErrors.totalTickets && <span className="form-error">{formErrors.totalTickets}</span>}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 12 }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={formLoading}>
                  {formLoading ? '⏳ Saving...' : editingEvent ? 'Update Event' : 'Create Event'}
                </button>
                <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
