const FIRST_MILLISECOND_TIMESTAMP = 1e12;

/** The terminal sends Unix timestamps in seconds. */
export function toDate(timestamp: unknown): Date | null {
  if (typeof timestamp !== 'number') return null;
  return new Date(timestamp < FIRST_MILLISECOND_TIMESTAMP ? timestamp * 1000 : timestamp);
}

/** `details` may arrive as an object or as a JSON string holding one. */
export function toDetails(value: unknown): Record<string, unknown> | null {
  if (value === null || value === undefined || value === 'null') return null;
  const decoded: unknown = typeof value === 'string' ? JSON.parse(value) : value;
  if (typeof decoded === 'object' && decoded !== null && !Array.isArray(decoded)) {
    return decoded as Record<string, unknown>;
  }
  throw new Error(`details must be a JSON object, got ${JSON.stringify(decoded)}`);
}
