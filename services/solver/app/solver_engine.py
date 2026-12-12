from __future__ import annotations

from dataclasses import dataclass
from datetime import date, datetime, timedelta, timezone
from typing import Any

from ortools.sat.python import cp_model

from .models import Assignment, CreateJobRequest, ShiftType


@dataclass
class Slot:
    key: str
    day: date
    shift_type: ShiftType
    starts_at: datetime
    ends_at: datetime
    min_staff: int


def _parse_time(day: date, hhmm: str) -> datetime:
    h, m = [int(x) for x in hhmm.split(":")[:2]]
    return datetime(day.year, day.month, day.day, h, m, tzinfo=timezone.utc)


def _each_day(start: str, end: str) -> list[date]:
    cur = date.fromisoformat(start)
    last = date.fromisoformat(end)
    out: list[date] = []
    while cur <= last:
        out.append(cur)
        cur += timedelta(days=1)
    return out


def _min_rest_minutes(rules: list) -> int:
    for rule in rules:
        if rule.ruleType == "min_rest_between_shifts":
            return int(rule.parameters.get("minRestMinutes", 0))
    return 0


def _requirements_map(reqs: list, shift_types: list[ShiftType]) -> dict[str, int]:
    by_shift: dict[str, int] = {}
    for r in reqs:
        by_shift[r.shiftTypeId] = max(by_shift.get(r.shiftTypeId, 0), r.minStaff)
    for st in shift_types:
        by_shift.setdefault(st.id, 1)
    return by_shift


def build_slots(payload: CreateJobRequest) -> list[Slot]:
    min_by_shift = _requirements_map(payload.requirements, payload.shiftTypes)
    slots: list[Slot] = []
    for day in _each_day(payload.period.start, payload.period.end):
        for st in payload.shiftTypes:
            start = _parse_time(day, st.startTime)
            end = _parse_time(day, st.endTime)
            if st.isOvernight or end <= start:
                end += timedelta(days=1)
            key = f"{payload.departmentId}:{st.id}:{start.isoformat()}"
            slots.append(
                Slot(
                    key=key,
                    day=day,
                    shift_type=st,
                    starts_at=start,
                    ends_at=end,
                    min_staff=min_by_shift.get(st.id, 1),
                )
            )
    return slots


def _intervals_overlap(a_start: datetime, a_end: datetime, b_start: datetime, b_end: datetime) -> bool:
    return a_start < b_end and b_start < a_end


def solve_schedule(payload: CreateJobRequest) -> dict[str, Any]:
    employees = payload.employees
    slots = build_slots(payload)

    if not employees or not slots:
        return {
            "solverStatus": "INVALID_INPUT",
            "assignments": [],
            "diagnostics": {"reason": "missing employees or shift types"},
        }

    min_rest = _min_rest_minutes(payload.rules)
    model = cp_model.CpModel()
    x: dict[tuple[int, int], cp_model.IntVar] = {}

    for e_idx in range(len(employees)):
        for s_idx, slot in enumerate(slots):
            x[(e_idx, s_idx)] = model.NewBoolVar(f"x_{e_idx}_{s_idx}")

    for s_idx, slot in enumerate(slots):
        model.Add(sum(x[(e_idx, s_idx)] for e_idx in range(len(employees))) >= slot.min_staff)

    for e_idx in range(len(employees)):
        for s1 in range(len(slots)):
            for s2 in range(s1 + 1, len(slots)):
                if _intervals_overlap(
                    slots[s1].starts_at,
                    slots[s1].ends_at,
                    slots[s2].starts_at,
                    slots[s2].ends_at,
                ):
                    model.Add(x[(e_idx, s1)] + x[(e_idx, s2)] <= 1)

    if min_rest > 0:
        rest_delta = timedelta(minutes=min_rest)
        for e_idx in range(len(employees)):
            for s1 in range(len(slots)):
                for s2 in range(s1 + 1, len(slots)):
                    gap_ok = (
                        slots[s2].starts_at - slots[s1].ends_at >= rest_delta
                        or slots[s1].starts_at - slots[s2].ends_at >= rest_delta
                    )
                    if not gap_ok:
                        model.Add(x[(e_idx, s1)] + x[(e_idx, s2)] <= 1)

    model.Minimize(
        sum(
            x[(e_idx, s_idx)]
            for e_idx in range(len(employees))
            for s_idx in range(len(slots))
        )
    )

    solver = cp_model.CpSolver()
    solver.parameters.max_time_in_seconds = float(payload.timeLimitSeconds)
    status = solver.Solve(model)

    status_map = {
        cp_model.OPTIMAL: "OPTIMAL",
        cp_model.FEASIBLE: "FEASIBLE",
        cp_model.INFEASIBLE: "INFEASIBLE",
        cp_model.UNKNOWN: "UNKNOWN",
    }
    solver_status = status_map.get(status, "UNKNOWN")

    assignments: list[Assignment] = []
    if status in (cp_model.OPTIMAL, cp_model.FEASIBLE):
        for e_idx, emp in enumerate(employees):
            for s_idx, slot in enumerate(slots):
                if solver.Value(x[(e_idx, s_idx)]) == 1:
                    assignments.append(
                        Assignment(
                            employeeId=emp.id,
                            shiftTypeId=slot.shift_type.id,
                            departmentId=payload.departmentId,
                            startsAt=slot.starts_at.isoformat().replace("+00:00", "Z"),
                            endsAt=slot.ends_at.isoformat().replace("+00:00", "Z"),
                        )
                    )

    return {
        "solverStatus": solver_status,
        "assignments": [a.model_dump() for a in assignments],
        "diagnostics": {
            "slotCount": len(slots),
            "employeeCount": len(employees),
            "minRestMinutes": min_rest,
        },
    }