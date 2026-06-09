type Bucket = { tokens: number; updatedAt: number };

const buckets = new Map<string, Bucket>();

const CAPACITY = 5;
const REFILL_PER_MS = CAPACITY / (60 * 1000);

export function consumeToken(key: string): boolean {
  const now = Date.now();
  const existing = buckets.get(key);
  if (!existing) {
    buckets.set(key, { tokens: CAPACITY - 1, updatedAt: now });
    return true;
  }
  const elapsed = now - existing.updatedAt;
  const refilled = Math.min(CAPACITY, existing.tokens + elapsed * REFILL_PER_MS);
  if (refilled < 1) {
    buckets.set(key, { tokens: refilled, updatedAt: now });
    return false;
  }
  buckets.set(key, { tokens: refilled - 1, updatedAt: now });
  return true;
}
