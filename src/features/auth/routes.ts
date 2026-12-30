export const defaultPostAuthPath = "/home";

const protectedRouteRoots = [
  "/home",
  "/practice",
  "/stories",
  "/profile",
  "/progress",
  "/onboarding",
  "/admin",
  "/learn",
];
const safePostAuthRoots = protectedRouteRoots;

function matchesRouteRoot(pathname: string, routeRoot: string) {
  return pathname === routeRoot || pathname.startsWith(`${routeRoot}/`);
}

export function isProtectedRoute(pathname: string) {
  return protectedRouteRoots.some((routeRoot) =>
    matchesRouteRoot(pathname, routeRoot),
  );
}

export function sanitizePostAuthPath(
  value: string | null | undefined,
  fallback = defaultPostAuthPath,
) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return fallback;
  }

  try {
    const parsed = new URL(value, "https://urdugo.invalid");

    if (
      parsed.origin !== "https://urdugo.invalid" ||
      !safePostAuthRoots.some((routeRoot) =>
        matchesRouteRoot(parsed.pathname, routeRoot),
      )
    ) {
      return fallback;
    }

    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return fallback;
  }
}

export function buildSignInPath(nextPath: string) {
  const safeNextPath = sanitizePostAuthPath(nextPath);
  return `/sign-in?next=${encodeURIComponent(safeNextPath)}`;
}
