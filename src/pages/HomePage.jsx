import { useState, useEffect } from 'react';
import EventCard from '../components/EventCard';
import BookingModal from '../components/BookingModal';
import { fetchEvents } from '../utils/api';

const CATEGORIES = ['All', 'Technology', 'Music', 'Business', 'Workshop', 'Food', 'Entertainment'];

export default function HomePage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedEvent, setSelectedEvent] = useState(null); // for modal
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');

  // Load events on mount
  useEffect(() => {
    loadEvents();
  }, []);

  async function loadEvents() {
    setLoading(true);
    setError('');
    try {
      const data = await fetchEvents();
      setEvents(data);
    } catch (err) {
      setError('Could not load events. Is the backend running?');
    } finally {
      setLoading(false);
    }
  }

  // Filter + search logic
  const filtered = events.filter(ev => {
    const matchCat = filter === 'All' || ev.category?.toLowerCase() === filter.toLowerCase();
    const matchSearch = ev.name.toLowerCase().includes(search.toLowerCase()) ||
                        ev.location.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  // Stats for hero
  const totalEvents = events.length;
  const totalAvailable = events.filter(e => (e.availableTickets ?? 0) > 0).length;
  const totalBooked = events.reduce((sum, e) => sum + (e.bookedTickets || 0), 0);

  return (
    <div>
      {/* ── Hero ── */}
      <section className="hero">
        <div className="container">
          <h1>Find & Book <span>Experiences</span><br />That Matter</h1>
          <p>Discover top events near you. Book tickets instantly with zero hassle.</p>

          {/* Search */}
          <div style={{ maxWidth: 480, margin: '0 auto' }}>
            <input
              className="form-control"
              placeholder="🔍  Search events or locations..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ fontSize: '1rem', padding: '14px 18px', borderRadius: 10 }}
            />
          </div>

          {/* Stats */}
          <div className="hero-stats">
            <div className="hero-stat">
              <div className="num">{totalEvents}</div>
              <div className="lbl">Events</div>
            </div>
            <div className="hero-stat">
              <div className="num">{totalAvailable}</div>
              <div className="lbl">Available</div>
            </div>
            <div className="hero-stat">
              <div className="num">{totalBooked}+</div>
              <div className="lbl">Bookings</div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Events Section ── */}
      <section className="section">
        <div className="container">
          {/* Category filter chips */}
          <div className="filter-bar">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                className={`filter-chip ${filter === cat ? 'active' : ''}`}
                onClick={() => setFilter(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Loading */}
          {loading && (
            <div className="loading-wrap">
              <div className="spinner" />
              <p style={{ color: 'var(--text3)' }}>Loading events...</p>
            </div>
          )}

          {/* Error */}
          {error && !loading && (
            <div className="alert alert-error" style={{ marginBottom: 24 }}>
              ⚠️ {error}
              <button className="btn btn-outline btn-sm" style={{ marginLeft: 12 }} onClick={loadEvents}>
                Retry
              </button>
            </div>
          )}

          {/* Empty state */}
          {!loading && !error && filtered.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon">🔍</div>
              <h3>No events found</h3>
              <p>Try a different category or search term.</p>
            </div>
          )}

          {/* Events grid */}
          {!loading && !error && filtered.length > 0 && (
            <div className="events-grid">
              {filtered.map(event => (
                <EventCard
                  key={event.id}
                  event={event}
                  onClick={() => setSelectedEvent(event)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Booking Modal ── */}
      {selectedEvent && (
        <BookingModal
          event={selectedEvent}
          onClose={() => {
            setSelectedEvent(null);
            loadEvents(); // refresh ticket counts after booking
          }}
        />
      )}
    </div>
  );
}
