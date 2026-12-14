# Placify – Smart Placement Preparation Platform

Placify is a full-stack MERN (MongoDB, Express.js, React, Node.js) web application that helps software engineering students prepare systematically for technical placements with personalized company-specific roadmaps, preparation tracking, weighted readiness scoring, and performance analytics.

## Features

- **JWT & Cookie-Based Authentication**: Secure registration, login, bcrypt password hashing, `httpOnly` cookie + Bearer token verification, and persistent login via `/api/auth/me`.
- **Interactive Onboarding Wizard**: Collects target company, target role, preparation duration, skill level, baseline DSA/DBMS/OS/CN/OOP proficiency, primary languages, and daily study availability.
- **Deterministic Company Roadmap Generator**: Produces structured 4-phase roadmaps tailored to Amazon, Google, Microsoft, Adobe, Meta, Oracle, PayPal, Atlassian, or custom companies across all 9 preparation categories.
- **Preparation Tracker**: Track topic completion (`not_started`, `in_progress`, `completed`), proficiency sliders, solved problems, study notes, and timed study sessions.
- **Dynamic Readiness Scoring Engine**: Computes a 0–100 score across DSA (30%), Core CS (25%), Problem Solving (20%), Roadmap Completion (15%), and Consistency (10%), with rule-based strengths, weaknesses, and actionable recommendations.
- **Performance Analytics**: Recharts visualizations for weekly study hours, cumulative problems solved, category proficiency, phase completion trends, 14-day consistency, and readiness score progression.

## Project Structure

```text
Placify-MERN/
├── client/                     # React + Vite + Tailwind CSS frontend
│   ├── src/
│   │   ├── components/         # Reusable UI components & modals
│   │   ├── context/            # AuthContext & ToastContext
│   │   ├── hooks/              # useAuth, useToast
│   │   ├── layouts/            # AppLayout (sidebar) & AuthLayout
│   │   ├── pages/              # 10 application pages
│   │   ├── services/           # Axios API clients
│   │   └── utils/              # Constants & formatters
│   ├── .env.example
│   └── package.json
├── server/                     # Node.js + Express + Mongoose backend
│   ├── config/                 # MongoDB connection
│   ├── controllers/            # Route handlers
│   ├── middleware/             # Auth, validation & centralized error handling
│   ├── models/                 # User, Roadmap, Topic, UserProgress, PreparationSession, ReadinessHistory
│   ├── routes/                 # REST API routers
│   ├── services/               # Roadmap generator & readiness scoring engine
│   ├── utils/                  # ApiError & asyncHandler
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── README.md
```

## Environment Variables

### Server (`server/.env`)
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/placify
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

### Client (`client/.env`)
```env
VITE_API_URL=/api
```

## Running Locally

1. Ensure MongoDB is running locally (`mongodb://127.0.0.1:27017`).
2. Start the backend server:
   ```bash
   cd server
   npm install
   npm run dev
   ```
3. Start the frontend development server:
   ```bash
   cd client
   npm install
   npm run dev
   ```
4. Open `http://localhost:5173` in your browser.
