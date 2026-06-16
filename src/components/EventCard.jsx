// Emoji map for event categories
const CATEGORY_EMOJI = {
  technology: '💻',
  music: '🎵',
  business: '💼',
  workshop: '🎨',
  food: '🍜',
  entertainment: '🎭',
  sports: '⚽',
  art: '🖼️',
};

// Format date nicely
function formatDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

// Ticket availability status
function ticketStatus(available, total) {
  if (available === 0) return { label: 'Sold Out', cls: 'sold' };
  if (available <= total * 0.15) return { label: `Only ${available} left!`, cls: 'low' };
  return { label: `${available} tickets available`, cls: 'ok' };
}

export default function EventCard({ event, onClick }) {
  const catKey = event.category?.toLowerCase() || 'default';
  const emoji = CATEGORY_EMOJI[catKey] || '🎪';
  const available = event.availableTickets ?? (event.totalTickets - event.bookedTickets);
  const status = ticketStatus(available, event.totalTickets);
  const pct = Math.round(((event.totalTickets - available) / event.totalTickets) * 100);

  return (
    <div className="event-card" onClick={onClick} role="button" tabIndex={0}
      onKeyDown={e => e.key === 'Enter' && onClick()}>

      {/* Coloured image area */}
      <div className={`event-card-image cat-${catKey} cat-default`}>
        <span>{emoji}</span>
        <div style={{ position: 'absolute', top: 12, left: 12 }}>
          <span className="badge badge-purple">{event.category}</span>
        </div>
      </div>

      {/* Body */}
      <div className="event-card-body">
        <div className="event-card-title">{event.name}</div>
        <div className="event-card-meta">
          <div className="meta-row"><span className="meta-icon">📅</span>{formatDate(event.date)}</div>
          <div className="meta-row"><span className="meta-icon">🕐</span>{event.time}</div>
          <div className="meta-row"><span className="meta-icon">📍</span>{event.location}</div>
        </div>

        {/* Booking fill progress */}
        <div>
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{
                width: `${pct}%`,
                background: status.cls === 'sold' ? '#ef4444' : status.cls === 'low' ? '#f59e0b' : '#6c47ff',
              }}
            />
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="event-card-footer">
        <span className={`ticket-info ${status.cls}`}>{status.label}</span>
        <button
          className="btn btn-primary btn-sm"
          disabled={available === 0}
          onClick={e => { e.stopPropagation(); onClick(); }}
        >
          {available === 0 ? 'Sold Out' : 'Book Now'}
        </button>
      </div>
    </div>
  );
}
