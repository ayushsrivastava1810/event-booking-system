/**
 * Event Booking System — Backend Server
 * Tech: Node.js + Express + JSON file database
 * Internship Project
 */

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const DB_PATH = path.join(__dirname, 'db.json');

// ─── Middleware ──────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ─── Database Helpers ────────────────────────────────────────────────────────

// Read the JSON database file
function readDB() {
  const raw = fs.readFileSync(DB_PATH, 'utf-8');
  return JSON.parse(raw);
}

// Write back to the JSON database file
function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

// ─── Auth Middleware ─────────────────────────────────────────────────────────

// Protects admin-only routes
function authenticateAdmin(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer <token>

  if (!token) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.admin = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Invalid or expired token.' });
  }
}

// ─── Routes: Health Check ────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Event Booking System API is running.' });
});

// ─── Routes: Admin Auth ──────────────────────────────────────────────────────

// POST /api/admin/login
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required.' });
  }

  // Compare with env variables
  if (
    username === process.env.ADMIN_USERNAME &&
    password === process.env.ADMIN_PASSWORD
  ) {
    const token = jwt.sign(
      { username, role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );
    return res.json({ success: true, token, message: 'Login successful.' });
  }

  return res.status(401).json({ error: 'Invalid credentials.' });
});

// ─── Routes: Events (Public) ─────────────────────────────────────────────────

// GET /api/events — list all events
app.get('/api/events', (req, res) => {
  const db = readDB();
  const events = db.events.map(event => ({
    ...event,
    availableTickets: event.totalTickets - event.bookedTickets,
  }));
  res.json(events);
});

// GET /api/events/:id — get single event
app.get('/api/events/:id', (req, res) => {
  const db = readDB();
  const event = db.events.find(e => e.id === req.params.id);

  if (!event) {
    return res.status(404).json({ error: 'Event not found.' });
  }

  res.json({
    ...event,
    availableTickets: event.totalTickets - event.bookedTickets,
  });
});

// ─── Routes: Events (Admin Only) ─────────────────────────────────────────────

// POST /api/admin/events — create event
app.post('/api/admin/events', authenticateAdmin, (req, res) => {
  const { name, description, date, time, location, category, totalTickets } = req.body;

  // Validation
  if (!name || !description || !date || !time || !location || !category || !totalTickets) {
    return res.status(400).json({ error: 'All fields are required.' });
  }
  if (isNaN(totalTickets) || totalTickets < 1) {
    return res.status(400).json({ error: 'Total tickets must be a positive number.' });
  }

  const db = readDB();
  const newEvent = {
    id: 'evt-' + uuidv4().slice(0, 8),
    name,
    description,
    date,
    time,
    location,
    category,
    totalTickets: parseInt(totalTickets),
    bookedTickets: 0,
    price: 0,
    image: category.toLowerCase(),
  };

  db.events.push(newEvent);
  writeDB(db);

  res.status(201).json({ success: true, event: newEvent });
});

// PUT /api/admin/events/:id — edit event
app.put('/api/admin/events/:id', authenticateAdmin, (req, res) => {
  const db = readDB();
  const idx = db.events.findIndex(e => e.id === req.params.id);

  if (idx === -1) {
    return res.status(404).json({ error: 'Event not found.' });
  }

  const { name, description, date, time, location, category, totalTickets } = req.body;

  // Prevent reducing total tickets below already booked amount
  if (totalTickets && parseInt(totalTickets) < db.events[idx].bookedTickets) {
    return res.status(400).json({
      error: `Cannot reduce tickets below already booked count (${db.events[idx].bookedTickets}).`,
    });
  }

  db.events[idx] = {
    ...db.events[idx],
    ...(name && { name }),
    ...(description && { description }),
    ...(date && { date }),
    ...(time && { time }),
    ...(location && { location }),
    ...(category && { category }),
    ...(totalTickets && { totalTickets: parseInt(totalTickets) }),
  };

  writeDB(db);
  res.json({ success: true, event: db.events[idx] });
});

// DELETE /api/admin/events/:id — delete event
app.delete('/api/admin/events/:id', authenticateAdmin, (req, res) => {
  const db = readDB();
  const idx = db.events.findIndex(e => e.id === req.params.id);

  if (idx === -1) {
    return res.status(404).json({ error: 'Event not found.' });
  }

  const deleted = db.events.splice(idx, 1)[0];
  writeDB(db);

  res.json({ success: true, message: `Event "${deleted.name}" deleted.` });
});

// ─── Routes: Bookings ────────────────────────────────────────────────────────

// POST /api/bookings — create booking (public)
app.post('/api/bookings', (req, res) => {
  const { eventId, userName, userEmail, phone, numberOfTickets } = req.body;

  // Validate required fields
  if (!eventId || !userName || !userEmail || !numberOfTickets) {
    return res.status(400).json({ error: 'eventId, userName, userEmail, and numberOfTickets are required.' });
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(userEmail)) {
    return res.status(400).json({ error: 'Invalid email address.' });
  }

  const tickets = parseInt(numberOfTickets);
  if (isNaN(tickets) || tickets < 1) {
    return res.status(400).json({ error: 'Number of tickets must be at least 1.' });
  }

  const db = readDB();
  const eventIdx = db.events.findIndex(e => e.id === eventId);

  if (eventIdx === -1) {
    return res.status(404).json({ error: 'Event not found.' });
  }

  const event = db.events[eventIdx];
  const available = event.totalTickets - event.bookedTickets;

  // Overbooking prevention (FR11)
  if (tickets > available) {
    return res.status(409).json({
      error: `Only ${available} ticket(s) available. You requested ${tickets}.`,
    });
  }

  // Create booking
  const booking = {
    id: 'BK-' + Date.now().toString().slice(-6),
    eventId,
    eventName: event.name,
    userName,
    userEmail,
    phone: phone || '',
    numberOfTickets: tickets,
    bookedAt: new Date().toISOString(),
  };

  // Update ticket count
  db.events[eventIdx].bookedTickets += tickets;
  db.bookings.push(booking);
  writeDB(db);

  res.status(201).json({ success: true, booking });
});

// GET /api/admin/bookings — view all bookings (admin only)
app.get('/api/admin/bookings', authenticateAdmin, (req, res) => {
  const db = readDB();
  // Sort by newest first
  const sorted = [...db.bookings].sort(
    (a, b) => new Date(b.bookedAt) - new Date(a.bookedAt)
  );
  res.json(sorted);
});

// ─── Start Server ─────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`📌 Admin login: ${process.env.ADMIN_USERNAME} / ${process.env.ADMIN_PASSWORD}`);
});
