from __future__ import annotations

import uuid
from typing import Any

from fastapi import Depends, FastAPI

from .auth import verify_bearer
from .models import CreateJobRequest, JobResponse
from .solver_engine import solve_schedule

app = FastAPI(title="ShiftPro Solver", version="0.1.0")

_JOBS: dict[str, dict[str, Any]] = {}


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/v1/jobs", dependencies=[Depends(verify_bearer)])
def create_job(payload: CreateJobRequest) -> JobResponse:
    existing = _JOBS.get(payload.idempotencyKey)
    if existing:
        return JobResponse(**existing)

    job_id = str(uuid.uuid4())
    result = solve_schedule(payload)
    record = {
        "jobId": job_id,
        "status": "completed",
        "solverStatus": result["solverStatus"],
        "assignments": result["assignments"],
        "diagnostics": result.get("diagnostics"),
    }
    _JOBS[payload.idempotencyKey] = record
    _JOBS[job_id] = record
    return JobResponse(**record)


@app.get("/v1/jobs/{job_id}", dependencies=[Depends(verify_bearer)])
def get_job(job_id: str) -> JobResponse:
    record = _JOBS.get(job_id)
    if not record:
        return JobResponse(
            jobId=job_id,
            status="failed",
            solverStatus="INVALID_INPUT",
            assignments=[],
            diagnostics={"reason": "unknown job"},
        )
    return JobResponse(**record)