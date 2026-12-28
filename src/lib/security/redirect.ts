const DEFAULT_SAFE_PATH = "/profile";

/**
 * Validates and normalizes an internal redirect path to prevent open redirects.
 * Only allows relative paths beginning with a single forward slash.
 */
export function sanitizeNextPath(
  rawPath: string | null | undefined,
  fallback: string = DEFAULT_SAFE_PATH,
): string {
  if (!rawPath) {
    return fallback;
  }

  const trimmed = rawPath.trim();

  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.startsWith("/\\") ||
    trimmed.includes("\\") ||
    /[\u0000-\u001F\u007F]/.test(trimmed)
  ) {
    return fallback;
  }

  try {
    const parsed = new URL(trimmed, "http://localhost");
    if (parsed.origin !== "http://localhost") {
      return fallback;
    }
    return `${parsed.pathname}${parsed.search}`;
  } catch {
    return fallback;
  }
}
