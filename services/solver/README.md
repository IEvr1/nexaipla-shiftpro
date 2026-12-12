# ShiftPro OR-Tools solver (Phase 4 MVP)

FastAPI service that accepts scheduling snapshots and returns CP-SAT assignments.

## Local run

```bash
cd services/solver
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
set SOLVER_SERVICE_SECRET=dev-solver-secret
uvicorn app.main:app --reload --port 8080
```

Set in the Next.js app `.env.local`:

```env
SOLVER_SERVICE_URL=http://localhost:8080
SOLVER_SERVICE_SECRET=dev-solver-secret
```

## Tests

```bash
pytest
```

## API

- `GET /health` — liveness
- `POST /v1/jobs` — `Authorization: Bearer <JWT>` (HS256, `iss=shiftpro-app`, `aud=solver`)
- `GET /v1/jobs/{id}` — poll in-memory job (MVP)

## Constraints (MVP)

- Minimum staff per shift slot (from requirements)
- No overlapping shifts per employee
- Optional `min_rest_between_shifts` from rules snapshot