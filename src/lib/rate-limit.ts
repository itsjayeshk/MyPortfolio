type Entry = { count: number; resetAt: number };
const buckets = new Map<string, Entry>();

/** In-memory limiter is per process. Use an external store for multi-instance production deployments. */
export function rateLimit(key: string, limit = 8, windowMs = 60_000) {
  const now = Date.now();
  if (buckets.size > 10_000) {
    for (const [bucketKey, entry] of buckets) if (entry.resetAt <= now) buckets.delete(bucketKey);
  }
  const current = buckets.get(key);
  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1 };
  }
  if (current.count >= limit) return { allowed: false, remaining: 0 };
  current.count += 1;
  return { allowed: true, remaining: limit - current.count };
}
