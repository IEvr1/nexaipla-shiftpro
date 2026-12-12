export function getSolverServiceUrl(): string | null {
  const url = process.env.SOLVER_SERVICE_URL?.trim();
  return url && url.length > 0 ? url.replace(/\/$/, "") : null;
}

export function getSolverServiceSecret(): string | null {
  const secret = process.env.SOLVER_SERVICE_SECRET?.trim();
  return secret && secret.length > 0 ? secret : null;
}

export function isSolverServiceConfigured(): boolean {
  return Boolean(getSolverServiceUrl() && getSolverServiceSecret());
}