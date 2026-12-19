# IncidentIQ

MERN-stack incident management platform. See [PROJECT.md](./PROJECT.md) for the full project overview, roles, features, and data model.

## Tech Stack

- **Frontend:** React 19 + Vite, React Router, Axios
- **Backend:** Node.js + Express 5
- **Database:** MongoDB + Mongoose
- **Dev tooling:** Nodemon, Concurrently

## Project Structure

```
IncidentIQ/
├── PROJECT.md            # Project overview and requirements
├── package.json          # Root scripts (run client + server together)
├── client/               # React frontend (Vite)
│   ├── index.html
│   ├── vite.config.js    # Dev server + /api proxy to port 5000
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       └── index.css
└── server/               # Express + Mongoose API
    ├── .env              # Local environment variables (not committed)
    ├── .env.example      # Environment variable template
    └── src/
        ├── index.js      # Entry point: loads env, connects DB, starts server
        ├── app.js        # Express app, middleware, routes
        ├── config/db.js  # MongoDB connection
        ├── models/       # Mongoose schemas (Users, Incidents, ActivityLogs)
        ├── controllers/  # Route handlers
        ├── routes/       # API routes
        └── middleware/   # Auth, error handling, etc.
```

## Prerequisites

- Node.js 18+ (tested on Node 24)
- npm
- MongoDB running locally on `mongodb://127.0.0.1:27017`

## Getting Started

Install all dependencies (root, server, client):

```bash
npm run install:all
```

Run both the API and the React dev server:

```bash
npm run dev
```

| Service | URL |
|---|---|
| React client | http://localhost:5173 |
| Express API | http://localhost:5000 |
| Health check | http://localhost:5000/api/health |

Other scripts:

```bash
npm run dev:server   # API only (nodemon)
npm run dev:client   # React only (Vite)
npm run build        # Production build of the React client
npm start            # Start API with plain node
```

## Environment Variables (`server/.env`)

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `5000` | Express server port |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/incidentiq` | MongoDB connection string |
| `CLIENT_URL` | `http://localhost:5173` | Allowed CORS origin |
| `JWT_SECRET` | — | Secret for signing auth tokens (update before production) |
| `JWT_EXPIRES_IN` | `1d` | Auth token lifetime |

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Server + database health check |
