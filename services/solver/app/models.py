from typing import Any, Literal, Optional

from pydantic import BaseModel, Field


class Period(BaseModel):
    start: str
    end: str


class ShiftType(BaseModel):
    id: str
    code: str
    startTime: str
    endTime: str
    isOvernight: bool = False


class Requirement(BaseModel):
    shiftTypeId: str
    dayPattern: str = "all"
    minStaff: int = 1


class Employee(BaseModel):
    id: str
    displayName: str


class Rule(BaseModel):
    ruleType: str
    classification: str
    parameters: dict[str, Any] = Field(default_factory=dict)


class CreateJobRequest(BaseModel):
    idempotencyKey: str
    organizationId: str
    departmentId: str
    period: Period
    mode: Literal["automatic", "semi_automatic", "manual"] = "automatic"
    lockedAssignments: list[Any] = Field(default_factory=list)
    rules: list[Rule] = Field(default_factory=list)
    employees: list[Employee] = Field(default_factory=list)
    shiftTypes: list[ShiftType] = Field(default_factory=list)
    requirements: list[Requirement] = Field(default_factory=list)
    timeLimitSeconds: int = 120


class Assignment(BaseModel):
    employeeId: str
    shiftTypeId: str
    departmentId: str
    startsAt: str
    endsAt: str


class JobResponse(BaseModel):
    jobId: str
    status: str
    solverStatus: str
    assignments: list[Assignment] = Field(default_factory=list)
    diagnostics: Optional[dict[str, Any]] = None