# 🎟️ Event Booking System
### Built for Internship Submission | Full-Stack Web Application

---

## 📁 Project Structure

```
event-booking-system/
├── server/
│   ├── index.js          ← Express backend (Node.js)
│   ├── db.json           ← JSON file database (no MongoDB needed)
│   └── package.json
├── src/
│   ├── components/       ← Reusable React components
│   ├── pages/            ← Page components
│   ├── context/          ← React Context (global state)
│   └── utils/            ← API helper functions
├── public/
├── index.html
├── package.json
├── vite.config.js
└── .env.example
```

---

## ⚙️ Tech Stack

| Layer    | Technology                    |
|----------|-------------------------------|
| Frontend | React 18 + Vite               |
| Backend  | Node.js + Express             |
| Database | JSON file (db.json)           |
| Styling  | Pure CSS (no frameworks)      |
| State    | React Context API             |

---

## 🚀 How to Run on Your PC

### ✅ Step 1 — Install Prerequisites

Make sure you have these installed:

1. **Node.js** (v18 or above) → https://nodejs.org/en/download
   - After installing, verify: open terminal → type `node -v` → should show `v18.x.x` or above

2. **npm** comes with Node.js automatically
   - Verify: `npm -v` → should show `9.x.x` or above

---

### ✅ Step 2 — Extract the Project

1. Extract the ZIP file you downloaded
2. You'll see the folder `event-booking-system`
3. Open that folder

---

### ✅ Step 3 — Set Up Environment Variables

#### For the Backend:
1. Go into the `server/` folder
2. Create a new file named exactly: `.env`
3. Paste this inside:

```
PORT=5000
JWT_SECRET=my_super_secret_key_change_this_in_production
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
```

> ⚠️ You can change the values above, but remember what you set for ADMIN_USERNAME and ADMIN_PASSWORD — that's how you log in as admin!

#### For the Frontend:
1. In the **root** folder (not inside server/), create a file named `.env`
2. Paste this inside:

```
VITE_API_URL=http://localhost:5000
```

---

### ✅ Step 4 — Install Dependencies

Open terminal in the **root** folder of the project:

```bash
# Install frontend dependencies
npm install

# Then go into server folder and install backend dependencies
cd server
npm install
cd ..
```

---

### ✅ Step 5 — Run the Project

You need **two terminals open at the same time**.

**Terminal 1 — Start Backend:**
```bash
cd server
npm start
```
You should see: `✅ Server running on http://localhost:5000`

**Terminal 2 — Start Frontend:**
```bash
# In the root folder
npm run dev
```
You should see: `Local: http://localhost:5173`

---

### ✅ Step 6 — Open in Browser

Go to: **http://localhost:5173**

---

## 🔐 Login Credentials

| Role  | Username | Password |
|-------|----------|----------|
| Admin | admin    | admin123 |

> Admin can create, edit, delete events and view all bookings.
> Regular users just browse and book — no login required.

---

## 📋 Features Implemented

### User Features
- ✅ Browse all available events
- ✅ View event details (date, time, location, available tickets)
- ✅ Book tickets (enter name, email, number of tickets)
- ✅ Receive booking confirmation with Booking ID
- ✅ Overbooking prevention

### Admin Features
- ✅ Secure admin login (JWT)
- ✅ Create new events
- ✅ Edit event details
- ✅ Delete events
- ✅ View all bookings

### System Features
- ✅ Fully responsive (mobile + desktop)
- ✅ Real-time ticket availability update
- ✅ Input validation
- ✅ JSON-based persistent storage

---

## 🧪 How to Test

1. Open http://localhost:5173
2. You'll see sample events loaded automatically
3. Click any event → Book tickets → Fill form → Confirm
4. Go to `/admin` to manage events (login: admin / admin123)

---

## 📌 Notes for Internship Submission

- No paid services or APIs used
- Runs completely offline (localhost)
- Data persists in `server/db.json`
- Clean, well-commented code throughout
- Follows the SRD requirements (FR1–FR17)

---

## ❓ Common Issues

**Port already in use?**
```bash
# Change port in server/.env
PORT=5001
# And update frontend .env
VITE_API_URL=http://localhost:5001
```

**npm install fails?**
- Make sure Node.js version is 18+
- Try: `npm install --legacy-peer-deps`

**Backend not connecting?**
- Make sure server terminal shows "Server running on port 5000"
- Check that both .env files are created correctly
