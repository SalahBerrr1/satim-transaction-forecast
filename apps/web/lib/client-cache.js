"use client"

/**
 * Lightweight client-side TTL cache with in-flight request deduplication.
 * Prevents redundant GET /api/* refetches when navigating between pages while
 * keeping data fresh via explicit invalidation on mutations and auth changes.
 */

const DEFAULT_TTL_MS = 30_000

const cache = new Map()
const inflight = new Map()

function isFresh(entry) {
  return Boolean(entry) && Date.now() < entry.expiresAt
}

export function getCachedJson(url) {
  const entry = cache.get(url)
  if (isFresh(entry)) return entry.data
  if (entry) cache.delete(url)
  return undefined
}

export async function cachedFetchJson(
  url,
  { ttlMs = DEFAULT_TTL_MS, force = false, signal } = {}
) {
  if (!force) {
    const hit = getCachedJson(url)
    if (hit !== undefined) return hit
  }

  let promise = !force ? inflight.get(url) : undefined
  if (!promise) {
    promise = fetch(url, { cache: "no-store" })
      .then(async (res) => {
        const payload = await res.json().catch(() => null)
        if (!res.ok) {
          const err = new Error(
            payload?.error || `Request failed (${res.status})`
          )
          err.status = res.status
          err.payload = payload
          throw err
        }
        cache.set(url, { data: payload, expiresAt: Date.now() + ttlMs })
        return payload
      })
      .finally(() => {
        if (inflight.get(url) === promise) {
          inflight.delete(url)
        }
      })
    inflight.set(url, promise)
  }

  if (!signal) return promise

  if (signal.aborted) {
    throw new DOMException("The operation was aborted.", "AbortError")
  }

  return new Promise((resolve, reject) => {
    const onAbort = () => {
      reject(new DOMException("The operation was aborted.", "AbortError"))
    }
    signal.addEventListener("abort", onAbort, { once: true })
    promise.then(
      (data) => {
        signal.removeEventListener("abort", onAbort)
        resolve(data)
      },
      (err) => {
        signal.removeEventListener("abort", onAbort)
        reject(err)
      }
    )
  })
}

export function invalidateCache(prefixes) {
  const list = Array.isArray(prefixes) ? prefixes : [prefixes]
  for (const key of Array.from(cache.keys())) {
    if (list.some((p) => key.startsWith(p))) {
      cache.delete(key)
    }
  }
  for (const key of Array.from(inflight.keys())) {
    if (list.some((p) => key.startsWith(p))) {
      inflight.delete(key)
    }
  }
}

export function invalidateAlertCache() {
  invalidateCache(["/api/alerts", "/api/brief"])
}

export function invalidateEventDependentCache() {
  invalidateCache([
    "/api/events",
    "/api/forecast",
    "/api/alerts",
    "/api/capacity-countdown",
    "/api/stress",
    "/api/trust",
    "/api/brief",
  ])
}

export function clearClientCache() {
  cache.clear()
  inflight.clear()
}
