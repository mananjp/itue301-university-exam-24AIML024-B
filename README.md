# MediSlot Clinic Appointment Booking System

**Course:** ITUE301 — Advanced Web Development Frameworks (Set B)  
**Tech Stack:** React (Vite) + Express.js + MongoDB with Mongoose (`jsonwebtoken`, `bcrypt`, `node-cache`, Node.js `events`)

---

## Project Structure

```text
├── backend/
│   ├── config/db.js
│   ├── events/appointmentEvents.js
│   ├── listeners/reminderListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── notFound.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   ├── routes/
│   │   ├── appointmentRoutes.js
│   │   ├── authRoutes.js
│   │   └── doctorRoutes.js
│   ├── utils/cache.js
│   ├── .env.example
│   ├── package.json
│   ├── seed.js
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppointmentCard.jsx
│   │   │   ├── NavBar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── BookAppointmentPage.jsx
│   │   │   ├── DoctorPanel.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── MyAppointmentsPage.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## MongoDB Setup

1. Ensure MongoDB is running locally on `mongodb://127.0.0.1:27017` (or provide your MongoDB Atlas URI).
2. Create `backend/.env` from `backend/.env.example`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/medislot
   JWT_SECRET=replace_with_a_strong_jwt_secret
   ```
3. Seed sample doctors (including an unavailable doctor) and starter accounts:
   ```bash
   cd backend
   npm install
   npm run seed
   ```
   Seeded accounts:
   - **Doctor:** `doctor@medislot.com` / `Doctor@123`
   - **Patient:** `patient@medislot.com` / `Patient@123`

---

## Running Backend & Frontend

### Backend
```bash
cd backend
npm install
npm start
# or: node server.js
```
The API listens on `http://localhost:5000` by default.

### Frontend
1. Create `frontend/.env` from `frontend/.env.example`:
   ```env
   VITE_API_URL=http://localhost:5000
   ```
2. Start the Vite dev server or build for production:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Production build:
   ```bash
   npm run build
   ```

---

## API Endpoints (`/api/v1`)

| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public | Register a patient (`role` forced to `patient`) |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user and issue 1h JWT |
| `GET` | `/api/v1/doctors` | Public | List doctors with fees (60s `node-cache`) |
| `PATCH` | `/api/v1/doctors/:id` | Doctor | Toggle `isAvailable` and invalidate cache |
| `POST` | `/api/v1/appointments` | Patient | Book appointment, compute fee, emit reminder event |
| `GET` | `/api/v1/appointments/my` | Patient | List logged-in patient's appointments (populated) |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Owner | Cancel own `booked` appointment |
| `PATCH` | `/api/v1/appointments/:id/status` | Doctor | Advance status (`booked` -> `checked-in` -> `in-consultation` -> `completed`) |

---

## Task 3: Richardson Maturity Model

**Level Reached: Level 2 (HTTP Verbs & Status Codes)**  
MediSlot models entities as distinct plural resource URIs (`/api/v1/doctors`, `/api/v1/appointments`) and applies standard HTTP methods (`GET`, `POST`, `PATCH`) paired with accurate status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because responses return JSON payloads without HATEOAS hypermedia action links.

---

## Task 2: Lazy Loading Bundle-Size Measurements

Measured via `npm run build` (`vite build`) before and after switching `DoctorPanel` to `React.lazy` + `Suspense`:

| Build Variant | Main JS Bundle (`index-*.js`) | Lazy Chunk (`DoctorPanel-*.js`) |
| :--- | :--- | :--- |
| **Before lazy loading** | `278.16 kB` (`gzip: 87.55 kB`) | — (bundled into main chunk) |
| **After lazy loading** | `277.28 kB` (`gzip: 87.61 kB`) | `2.32 kB` (`gzip: 1.11 kB`) |

---

## Task 5(b): Cache Response-Time Measurements (`GET /api/v1/doctors`)

Measured against the running Express + MongoDB backend (client round-trip time; server processing time in parentheses):

| Run # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| :--- | :--- | :--- |
| **Run 1** | 39.38 ms (7.90 ms) | 2.77 ms (0.51 ms) |
| **Run 2** | 3.07 ms (2.34 ms) | 1.81 ms (0.49 ms) |
| **Run 3** | 2.61 ms (1.54 ms) | 1.32 ms (0.39 ms) |
| **Average** | **15.02 ms (3.93 ms)** | **1.97 ms (0.46 ms)** |

**Interpretation:** Cache `HIT` responses are roughly 7–8× faster than `MISS` responses because `node-cache` serves the doctor list directly from RAM instead of querying and deserializing documents from MongoDB over TCP.

---

## Task 5(d): Scaling Analysis (3 Instances Behind a Load Balancer)

Running 3 Express instances breaks local in-memory state: `node-cache` becomes inconsistent across instances (invalidating on Instance A leaves stale data on B and C), the in-process `EventEmitter` loses pending 2-second reminders if an instance restarts and cannot share worker load, and the application-level `findOne` slot-clash check suffers from a race condition where two concurrent requests on different instances both pass the check before either inserts. To preserve **stateless service design**, replace `node-cache` with a shared Redis cache, replace the local `EventEmitter` with an external durable message queue (such as BullMQ/Redis or RabbitMQ) processed by background workers, and enforce slot uniqueness atomically in MongoDB using a partial unique compound index on `{ doctorId: 1, date: 1, timeSlot: 1 }` (`partialFilterExpression: { status: { $ne: 'cancelled' } }`).
