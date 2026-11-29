# Bus Booking System

A Full-Stack Web Application for Efficient and Real-Time Bus Reservation.

- **Frontend:** React + TypeScript, Vite, Tailwind CSS, React Router DOM, Axios
- **Backend:** Node.js + Express (TypeScript), cors, dotenv
- **Database:** MongoDB Atlas with Mongoose

## Requirements

- Windows, Linux or macOS; 4 GB RAM; dual-core CPU
- Node.js 20.19+ or 22.12+ (includes npm)
- A MongoDB Atlas cluster

## Setup

### 1. Backend (port 5000)

```
cd backend
npm install
```

Put your MongoDB Atlas connection string in `backend/.env` (create it from
`.env.example` if it does not exist):

```
MONGO_URL=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/busbooking?retryWrites=true&w=majority
```

In Atlas, allow your IP address under *Network Access*. URL-encode any special
characters in the password.

```
npm run seed     # replaces ALL buses and bookings in the database with sample data
npm run dev      # or: npm run build && npm start
```

You should see `Server running on 5000` and `DB connected`.

### 2. Frontend

In a second terminal:

```
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 and search **Bangalore** to **Chennai** on **04/15/2026**.

> macOS: AirPlay Receiver also uses port 5000. Turn it off in
> System Settings > General > AirDrop & Handoff if the backend cannot start.

## Scripts

| Script          | Backend                    | Frontend                  |
| --------------- | -------------------------- | ------------------------- |
| `npm run dev`   | Start with auto-reload     | Start Vite dev server     |
| `npm run build` | Compile to `dist/`         | Type-check and build      |
| `npm start`     | Run the compiled server    | Serve the built frontend  |
| `npm run seed`  | Load sample data           | -                         |

## API

| Method | Endpoint              | Purpose                                                    |
| ------ | --------------------- | ---------------------------------------------------------- |
| GET    | `/api/buses`          | Search buses (`departureCity`, `arrivalCity`, `date`)      |
| GET    | `/api/buses/:id`      | Bus details with seat layout                               |
| POST   | `/api/buses/:id/lock` | Temporarily lock seats: `{ holderId, seats }`              |
| POST   | `/api/bookings`       | Create booking: `{ busId, seatsBooked, passengers, holderId }` |

Errors are returned as `{ "message": "..." }` with status 400, 404, 409 or 500.

## Design notes

- **Seat locks** last 2 minutes and live in the backend's memory, so they reset
  when the server restarts and assume a single server process.
- **Double booking** is prevented in MongoDB itself: one atomic update books the
  seats only if all of them are still available.
- **Seats** are stored inside each bus document; bookings reference the bus id and
  seat numbers.
- **Travel date** is part of `departureTime` (e.g. `2026-04-15T22:00`).
- **Departure slots:** Morning 6 AM-12 PM, Afternoon 12-5 PM, Evening 5 PM-12 AM,
  Night 12-6 AM.

## Future scope (not implemented)

Payments, login/authentication and booking history.
"# busbooking" 
