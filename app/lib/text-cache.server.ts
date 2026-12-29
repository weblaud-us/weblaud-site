/**
 * A small in-memory cache for generated text files (llms.txt, llms-full.txt,
 * sitemap.xml). Each build waits on several backend reads; crawlers fetch
 * these files often, so each PM2 process keeps a short-lived copy.
 */

type Entry = { expires: number; value: Promise<string> };

const store = new Map<string, Entry>();

/** Withdrawn profile links must disappear within a minute. Bypass in development and tests. */
export const TEXT_CACHE_TTL_MS = import.meta.env.PROD && !import.meta.env.TEST ? 60_000 : 0;

export function cachedText(key: string, ttlMs: number, build: () => Promise<string>): Promise<string> {
  if (ttlMs <= 0) return build();
  const now = Date.now();
  const hit = store.get(key);
  if (hit && hit.expires > now) return hit.value;

  // Cache the promise, so concurrent requests share one build.
  const value = build();
  store.set(key, { expires: now + ttlMs, value });
  value.catch(() => {
    if (store.get(key)?.value === value) store.delete(key);
  });
  return value;
}

export function clearTextCache() {
  store.clear();
}
