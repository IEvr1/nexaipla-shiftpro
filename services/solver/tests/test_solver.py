from app.models import CreateJobRequest, Employee, Period, Requirement, ShiftType
from app.solver_engine import solve_schedule


def _payload() -> CreateJobRequest:
    return CreateJobRequest(
        idempotencyKey="test-key",
        organizationId="00000000-0000-4000-8000-000000000001",
        departmentId="00000000-0000-4000-8000-000000000002",
        period=Period(start="2026-01-06", end="2026-01-08"),
        employees=[
            Employee(id="e1", displayName="A"),
            Employee(id="e2", displayName="B"),
            Employee(id="e3", displayName="C"),
        ],
        shiftTypes=[
            ShiftType(
                id="s1",
                code="DAY",
                startTime="08:00",
                endTime="16:00",
            )
        ],
        requirements=[Requirement(shiftTypeId="s1", minStaff=2)],
        rules=[],
        timeLimitSeconds=30,
    )


def test_solver_finds_feasible_assignment():
    result = solve_schedule(_payload())
    assert result["solverStatus"] in ("OPTIMAL", "FEASIBLE")
    assert len(result["assignments"]) >= 6


def test_solver_infeasible_when_understaffed():
    payload = _payload()
    payload.employees = [Employee(id="e1", displayName="A")]
    result = solve_schedule(payload)
    assert result["solverStatus"] == "INFEASIBLE"
    assert result["assignments"] == []