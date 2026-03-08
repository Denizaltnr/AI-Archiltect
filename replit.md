# AI Decision Simulation Platform

## Overview
Interactive AI-powered decision engine where users enter scenarios and make decisions, and the system dynamically simulates consequences using LLM + probabilistic modeling (Monte Carlo simulation).

## Architecture

### Backend (FastAPI + Python 3.11)
- **Location**: `/backend/`
- **Framework**: FastAPI with Uvicorn
- **Port**: 8000
- **Database**: PostgreSQL via SQLAlchemy ORM
- **Auth**: JWT-based (bcrypt password hashing, PyJWT tokens)
- **Key Files**:
  - `main.py` - App entry, CORS config, router mounting
  - `config.py` - Environment variable configuration
  - `database.py` - SQLAlchemy engine/session setup
  - `models.py` - User, Scenario, Decision, SimulationResult models
  - `schemas.py` - Pydantic request/response models
  - `auth.py` - JWT auth, password hashing, token verification
  - `routes.py` - All API endpoints (auth, scenarios, simulate, history, community)
  - `simulation.py` - Monte Carlo engine (1000 iterations), risk scoring
  - `ai_service.py` - AI prompt templates, Mistral/OpenAI-compatible API integration with fallback

### Frontend (Next.js 15 + TypeScript + Tailwind CSS v4)
- **Location**: `/frontend/`
- **Framework**: Next.js App Router
- **Port**: 5000 (proxied to user)
- **Key Files**:
  - `src/lib/api.ts` - Axios service layer with JWT interceptors
  - `src/lib/auth-context.tsx` - React auth context provider
  - `src/app/` - Pages: login, register, dashboard, scenarios, simulate, history
  - `src/components/` - Navbar, RiskMeter, SimulationChart, ComparisonView
- **API Proxy**: Next.js rewrites `/api/*` to backend at `http://0.0.0.0:8000/*`

### Database Tables
- `users` - id, username, email, password_hash, created_at
- `scenarios` - id, user_id, title, description, category, initial_capital, initial_risk, parameters
- `decisions` - id, user_id, scenario_id, decision_text, decision_type, step_number, probability_weights
- `simulation_results` - id, scenario_id, decision_id, expected_value, variance, risk_index, best/worst/median, distribution, ai projections, monthly_projections

## Running
Single workflow `Start application` runs `bash start.sh` which starts both:
1. Backend: `uvicorn main:app --host 0.0.0.0 --port 8000`
2. Frontend: `next dev -p 5000 -H 0.0.0.0`

## Environment Variables
- `DATABASE_URL` - PostgreSQL connection string (auto-set by Replit)
- `SESSION_SECRET` - JWT signing secret
- `MISTRAL_API_KEY` - (Optional) Mistral AI API key for AI projections; falls back to algorithmic projections if not set

## Features
1. JWT authentication (register/login)
2. Preset & custom scenario creation
3. Monte Carlo simulation (1000 iterations)
4. Risk scoring & visualization (gauge meter)
5. 6-month projection charts (Recharts area/bar charts)
6. AI-generated projections (with fallback)
7. Decision history log
8. Decision comparison table
9. Community statistics
10. EN/TR language switcher (localStorage persisted)
11. Locale-aware AI analysis (Turkish prompts + fallback texts)

## Design System
- Dark theme with deep navy background (#050510)
- Glassmorphism cards (backdrop-blur, subtle borders, hover elevations)
- Indigo/purple gradient accents throughout
- CSS utility classes: glass-card, glass-card-static, btn-primary, input-field, gradient-text, stat-card
- Fade-in/slide-up animations with staggered delays
- Custom scrollbar styling
- Responsive layout with max-w-7xl container
