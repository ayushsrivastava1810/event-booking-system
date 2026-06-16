// API base URL from environment variable
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Helper: get auth header from localStorage token
function authHeader() {
  const token = localStorage.getItem('adminToken');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// ─── Events ──────────────────────────────────────────────────────────────────

export async function fetchEvents() {
  const res = await fetch(`${BASE}/api/events`);
  if (!res.ok) throw new Error('Failed to fetch events');
  return res.json();
}

export async function fetchEvent(id) {
  const res = await fetch(`${BASE}/api/events/${id}`);
  if (!res.ok) throw new Error('Event not found');
  return res.json();
}

export async function createEvent(data) {
  const res = await fetch(`${BASE}/api/admin/events`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeader() },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Failed to create event');
  return json;
}

export async function updateEvent(id, data) {
  const res = await fetch(`${BASE}/api/admin/events/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...authHeader() },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Failed to update event');
  return json;
}

export async function deleteEvent(id) {
  const res = await fetch(`${BASE}/api/admin/events/${id}`, {
    method: 'DELETE',
    headers: { ...authHeader() },
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Failed to delete event');
  return json;
}

// ─── Bookings ─────────────────────────────────────────────────────────────────

export async function createBooking(data) {
  const res = await fetch(`${BASE}/api/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Booking failed');
  return json;
}

export async function fetchBookings() {
  const res = await fetch(`${BASE}/api/admin/bookings`, {
    headers: { ...authHeader() },
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Failed to fetch bookings');
  return json;
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export async function adminLogin(username, password) {
  const res = await fetch(`${BASE}/api/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Login failed');
  return json;
}
