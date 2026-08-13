# AEGIS AI

**AI-Powered Disaster Intelligence and Emergency Response System**

A multi-agent AI system that helps emergency responders during disasters by analyzing reports, weather, maps, and imagery to generate ranked rescue plans. Six specialized agents (Commander, Vision, Weather, Planning, Resource, Communication) collaborate through a LangGraph pipeline backed by Google Gemini.

This is a solo-developer portfolio project — built with a deliberately simple, one-service architecture rather than enterprise-scale infrastructure.

---

## 1. Project Overview

| | |
|---|---|
| **Frontend** | HTML5, CSS3, vanilla JavaScript, Bootstrap 5, Chart.js, Leaflet.js, Font Awesome (no framework, no build step) |
| **Backend** | Python, FastAPI, Pydantic, Uvicorn |
| **AI** | LangGraph orchestration + Google Gemini API, YOLOv8 hook (placeholder) |
| **Database** | PostgreSQL via SQLAlchemy ORM |
| **Deployment** | Frontend → Vercel · Backend → Render · Database → Neon Postgres |

### The six agents

1. **Commander Agent** — coordinates the pipeline for each incident.
2. **Vision Agent** — analyzes disaster imagery for fire, flood, collapsed buildings, people, vehicles (falls back to incident-type defaults if no image or no Gemini key).
3. **Weather Agent** — reads flood/storm risk from stored weather data.
4. **Planning Agent** — generates a ranked rescue plan via Gemini (falls back to a rule-based template).
5. **Resource Agent** — checks live availability of ambulances, fire trucks, medical kits, etc.
6. **Communication Agent** — drafts the full incident report via Gemini (falls back to a templated report).

Every agent degrades gracefully without a `GEMINI_API_KEY` — the app is fully functional and demoable with zero external AI cost.

---

## 2. Folder Structure

```
Aegis-AI/
├── frontend/               # Static site — deploy as-is to Vercel
│   ├── *.html              # 10 pages (home, login, dashboard, analysis, agents, hospitals, map, settings, about, 404)
│   ├── css/                # variables.css (design tokens), style.css (shared), dashboard.css, map.css, auth.css
│   ├── js/                 # api.js (fetch client), main.js (auth guard/nav), one file per page
│   └── assets/
├── backend/
│   ├── main.py             # FastAPI app, CORS, router registration, table creation
│   ├── config.py           # Pydantic Settings (reads .env)
│   ├── database.py         # SQLAlchemy engine/session
│   ├── seed_data.py         # Populates demo hospitals/resources/weather/alerts
│   ├── routes/             # Thin HTTP handlers, one file per resource
│   ├── schemas/             # Pydantic request/response models
│   ├── models/              # SQLAlchemy ORM models (8 tables)
│   ├── services/            # Business logic; routes call services, never the reverse
│   ├── agents/               # LangGraph graph + the 6 agent modules + gemini_client.py
│   ├── core/                 # security.py (JWT/hashing), dependencies.py (auth guard)
│   ├── static/uploads/       # Reserved for future image upload support
│   └── tests/
├── render.yaml              # Render Blueprint for the backend
└── requirements.txt
```

---

## 3. Installation Guide (local development)

### Prerequisites
- Python 3.11+
- A PostgreSQL database (or use SQLite locally by setting `DATABASE_URL=sqlite:///./aegis_dev.db` — no local Postgres install needed)
- (Optional) A [Google AI Studio](https://aistudio.google.com/) Gemini API key
- (Optional) An OpenWeatherMap API key

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate        # Windows
# source .venv/bin/activate   # macOS/Linux

pip install -r requirements.txt
copy .env.example .env        # then fill in DATABASE_URL / JWT_SECRET_KEY / GEMINI_API_KEY

python seed_data.py           # creates tables + demo hospitals/resources/weather
uvicorn main:app --reload --port 8000
```

Visit `http://127.0.0.1:8000/docs` for interactive API docs.

### Frontend

The frontend is pure static files — no build step. Serve it with any static server so the browser sends real HTTP requests (not `file://`, which breaks CORS):

```bash
cd frontend
python -m http.server 5500
```

Visit `http://127.0.0.1:5500/login.html`, register an account, and log in.

By default `frontend/js/api.js` points at `http://127.0.0.1:8000` when running on localhost, and at a placeholder Render URL otherwise — update that placeholder once your backend is deployed (see §5).

---

## 4. API Documentation

All routes except `/auth/register` and `/auth/login` require `Authorization: Bearer <token>`.

| Method | Path | Description |
|---|---|---|
| POST | `/auth/register` | Create a user account |
| POST | `/auth/login` | Log in, returns JWT + user |
| POST | `/auth/logout` | No-op (JWTs are stateless) |
| GET | `/auth/me` | Current user profile |
| PATCH | `/auth/me` | Update full name |
| GET | `/alerts` | List disaster alerts (`?status=`, `?severity=`) |
| GET | `/weather` | Latest weather readings (`?location=`) |
| GET | `/hospitals` | List hospitals with bed capacity |
| GET | `/resources` | List rescue resources (`?resource_type=`, `?status=`) |
| GET | `/incidents` | List incidents (`?status_filter=`, `?limit=`) |
| GET | `/map` | Combined hospitals + incidents + resources for the map |
| GET | `/agents` | Status of the 6 agents (idle/error, last run) |
| GET | `/agents/logs` | Agent activity log (`?limit=`) |
| POST | `/analyze` | Runs Commander→Vision→Weather→Resource→Planning for a new incident |
| POST | `/generate-plan` | Re-generates the ranked plan for an existing incident |
| POST | `/report` | Runs the full pipeline + Communication Agent, saves a report |
| GET | `/reports/{incident_id}` | List reports for an incident |

`/hospitals`, `/incidents`, and the auth `/register`/`/me` routes aren't in the original spec's endpoint list — they were added because the Hospital Panel, Dashboard, and Settings pages need them to function; see inline comments in `routes/hospitals_routes.py` and `routes/analysis_routes.py`.

---

## 5. Deployment Guide

### Database — Neon Postgres
1. Create a project at [neon.tech](https://neon.tech) (free tier).
2. Copy the connection string (includes `?sslmode=require`).

### Backend — Render
1. Push this repo to GitHub.
2. In Render, "New +" → "Blueprint", point at the repo (it will read `render.yaml`).
3. Set the secret env vars Render doesn't auto-generate: `DATABASE_URL` (from Neon), `GEMINI_API_KEY`, `WEATHER_API_KEY`, `FRONTEND_ORIGIN` (your Vercel URL, set after step below).
4. Deploy. Render runs `seed_data.py` is **not** run automatically — run it once manually via Render's shell if you want demo data, or call `POST /auth/register` and use the app with real data from day one.

### Frontend — Vercel
1. In Vercel, "New Project" → import the same repo.
2. Set **Root Directory** to `frontend`.
3. No build command needed (static site). Deploy.
4. Update `frontend/js/api.js`'s `API_BASE_URL` placeholder to your actual Render URL, commit, and redeploy.
5. Go back to Render and set `FRONTEND_ORIGIN` to your Vercel URL (needed for CORS), then redeploy the backend.

---

## 6. Future Improvements

- Real YOLOv8 inference in the Vision Agent (currently a clean function boundary with a rule-based fallback — see `agents/vision_agent.py`).
- An actual image-upload endpoint (`analysis.html`'s file input is currently UI-only).
- Alembic migrations instead of `create_all()`.
- WebSocket push for live alerts instead of polling.
- Response-time tracking (the Dashboard's "Response Time" chart currently uses placeholder demo values — no dispatch/arrival timestamps exist yet).
- Role-based access control enforcement (the `role` field exists on `User` but isn't yet checked anywhere).
- Broader automated test coverage (see `backend/tests/`).
