# ATTEST

**The Governance Layer Between Artificial Intelligence and the Physical World.**

> AI proposes. Humans approve. Deterministic rules enforce.

WRO Future Innovators — Senior Division · The Future of Work

---

## Architecture

```
Human SOP → AI Compiler → Work Agreement → Human Approval
         → Deterministic Evaluator → FastAPI Gatekeeper
         → Authorized/Denied → Accountability Ledger
```

- **Backend**: FastAPI + Python deterministic rules engine + HMAC hash-linked ledger
- **Frontend**: Vanilla HTML/CSS/JS with GSAP animations and Lenis smooth scroll

## Quick Start

### Backend

Set the `ATTEST_LEDGER_SECRET` environment variable to a secure random value before starting the backend. The application requires it and does not use a hardcoded fallback.

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

API docs: http://localhost:8000/docs

### Frontend

```bash
cd frontend
python -m http.server 3000
```

Open: http://localhost:3000

Or serve the frontend through FastAPI by adding a static mount in `main.py`.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | API status |
| GET | `/api/agreements` | List work agreements |
| GET | `/api/agreements/{id}` | Get a single agreement |
| POST | `/api/agreements/{id}/approve` | Human approves an agreement |
| POST | `/api/agreements/{id}/reject` | Human rejects an agreement |
| POST | `/api/evaluate` | Evaluate an action proposal |
| GET | `/api/ledger` | Get all ledger records |
| GET | `/api/ledger/verify` | Verify ledger chain integrity |
| GET | `/api/demo/scenarios` | List demo scenarios |
| POST | `/api/demo/run/{id}` | Run a demo scenario |

## Constraint Types

1. **THRESHOLD** — measurable boundary (e.g. distance >= 50cm)
2. **SEQUENCING** — required order of operations (e.g. scan before move)
3. **PROHIBITED ACTION** — explicitly forbidden operation (e.g. RED object → APPROVED tray)

## Decision States

- **ALLOW** (emerald) — all constraints satisfied
- **DENY** (vermilion) — a constraint is violated
- **MISSING INFORMATION** (neutral) — fail-closed: required data absent

## Technical Honesty

- The ledger is **tamper-evident**, not immutable
- HMAC authenticates record integrity with a shared secret — it does **not** prove human identity
- Demo results in the frontend are **client-side simulations**, not live backend calls
- No deployment, certification, or compliance claims are made

## Project Structure

```
ATTEST/
├── backend/
│   ├── main.py          # FastAPI app & routes
│   ├── models.py        # Pydantic models
│   ├── governance.py    # Deterministic rules engine
│   ├── ledger.py        # HMAC hash-linked ledger
│   └── requirements.txt
└── frontend/
    ├── index.html       # 9-section single-page site
    ├── css/style.css    # Design system
    ├── js/main.js       # Animations & interactions
    └── assets/
```
