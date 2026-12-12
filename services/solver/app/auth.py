import os
from typing import Optional

import jwt
from fastapi import Header, HTTPException

ISSUER = "shiftpro-app"
AUDIENCE = "solver"


def verify_bearer(authorization: Optional[str] = Header(default=None)) -> None:
    secret = os.environ.get("SOLVER_SERVICE_SECRET", "")
    if not secret:
        raise HTTPException(status_code=503, detail="Solver secret not configured")

    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing bearer token")

    token = authorization.removeprefix("Bearer ").strip()
    try:
        jwt.decode(
            token,
            secret,
            algorithms=["HS256"],
            audience=AUDIENCE,
            issuer=ISSUER,
        )
    except jwt.PyJWTError as exc:
        raise HTTPException(status_code=401, detail="Invalid token") from exc