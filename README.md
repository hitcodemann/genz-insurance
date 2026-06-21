# GenZ Insurance Copilot

An AI-powered Intent-to-Policy Conversion Platform that helps Gen Z users improve financial literacy, build financial habits, and discover suitable insurance products through personalized AI guidance and gamification.

## Quick Start (Easiest — Double-click)

**Just double-click `start.bat`** (or run `start.ps1` in PowerShell).

This automatically:
1. Installs npm packages (if needed)
2. Starts embedded PostgreSQL (no manual DB setup required)
3. Seeds demo data
4. Launches backend (http://localhost:5000) and frontend (http://localhost:5173)

Open **http://localhost:5173** in your browser.

## Quick Start (Docker)

**Prerequisites:** [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running.

```bash
docker-compose up --build
```

Then open **http://localhost:5173** in your browser.

## Local Development (Manual)

### Prerequisites
- Node.js 20+ (already installed on your machine)

### 1. Backend

```bash
cd backend
npm install
npm run start:all    # Starts embedded PostgreSQL + API + seeds demo data
```

The app uses **embedded PostgreSQL** — no separate database installation needed. Data is stored in `backend/pgdata/`.

### 2. Frontend (new terminal)

```bash
cd frontend
npm install
npm run dev      # Starts app on http://localhost:5173
```

## Demo Accounts

| Role  | Email                      | Password     |
|-------|----------------------------|--------------|
| Admin | admin@genzinsurance.com    | admin123     |
| User  | alex@demo.com              | password123  |
| User  | priya@demo.com             | password123  |
| User  | jordan@demo.com            | password123  |
| User  | sam@demo.com               | password123  |
| User  | taylor@demo.com            | password123  |

## Features

### User Features
- **Registration & Login** — Email/password auth with rich user profiles
- **AI Financial Copilot** — ChatGPT-style chatbot for insurance education
- **Financial Readiness Score** — 0–100 score with breakdown and suggestions
- **Insurance Readiness Dashboard** — Gaps, savings progress, timeline
- **Gamification** — Daily challenges, quizzes, XP, streaks, badges
- **Marketplace** — Browse, search, and filter insurance products
- **Personalized Recommendations** — AI-matched products with confidence scores
- **Analytics Tracking** — Engagement, clicks, and conversions tracked

### Admin Features
- Analytics dashboard with charts and KPIs
- User management
- Marketplace product CRUD

### AI Integration
- OpenAI GPT-4o-mini for personalized chat (optional)
- Built-in fallback responses work without an API key
- Context-aware recommendation engine with explainable AI

## Environment Variables

### Backend (`backend/.env`)
```
PORT=5000
DATABASE_URL=postgresql://genz_user:genz_password@localhost:5432/genz_insurance
JWT_SECRET=your-secret-key
OPENAI_API_KEY=sk-...   # Optional — fallback responses used if empty
FRONTEND_URL=http://localhost:5173
```

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, Recharts, React Router
- **Backend:** Node.js, Express, PostgreSQL, JWT, bcrypt
- **AI:** OpenAI API (optional)
- **Infrastructure:** Docker, Docker Compose, Nginx

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Get profile |
| PUT | /api/auth/me | Update profile |
| GET | /api/readiness | Get readiness score |
| GET | /api/readiness/dashboard | Full dashboard data |
| POST | /api/chat/message | Send copilot message |
| GET | /api/marketplace | List products |
| GET | /api/recommendations | Get personalized recs |
| GET | /api/gamification/challenges | Daily challenges |
| GET | /api/admin/dashboard | Admin analytics |

## License

MIT — Built for hackathon demonstration.
