type ClassValue = string | false | null | undefined;

/**
 * Combines conditional CSS class names into a single space-delimited string.
 */
export function cn(...classes: readonly ClassValue[]): string {
  return classes.filter(Boolean).join(" ");
}

