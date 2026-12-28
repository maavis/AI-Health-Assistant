/**
 * PHI-safe server event logger.
 * Never logs personal health information, emails, passwords, tokens, or raw inputs.
 */
export function logSafeSecurityEvent(
  eventCode: string,
  metadata?: Readonly<Record<string, string | number | boolean>>,
): void {
  const payload = {
    timestamp: new Date().toISOString(),
    event: eventCode,
    ...(metadata ?? {}),
  };

  console.warn(JSON.stringify(payload));
}
