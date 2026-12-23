const PREFIX = 'keris_cache_v1:'
const DEFAULT_TTL_MS = 5 * 60 * 1000

const memoryCache = new Map()
const inFlight = new Map()

function readStorage(key) {
  try {
    if (typeof sessionStorage === 'undefined') return null
    const raw = sessionStorage.getItem(PREFIX + key)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed.ts !== 'number' || !('data' in parsed)) return null
    return parsed
  } catch {
    return null
  }
}

function writeStorage(key, entry) {
  try {
    if (typeof sessionStorage === 'undefined') return
    sessionStorage.setItem(PREFIX + key, JSON.stringify(entry))
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

function removeStorage(key) {
  try {
    if (typeof sessionStorage === 'undefined') return
    if (key) {
      sessionStorage.removeItem(PREFIX + key)
      return
    }
    const keysToRemove = []
    for (let i = 0; i < sessionStorage.length; i++) {
      const k = sessionStorage.key(i)
      if (k && k.startsWith(PREFIX)) keysToRemove.push(k)
    }
    keysToRemove.forEach((k) => sessionStorage.removeItem(k))
  } catch {
    // Ignore storage errors
  }
}

export function getCached(key, { ttlMs = DEFAULT_TTL_MS } = {}) {
  let entry = memoryCache.get(key)
  if (!entry) {
    entry = readStorage(key)
    if (entry) memoryCache.set(key, entry)
  }
  if (!entry) return null
  return {
    data: entry.data,
    isFresh: Date.now() - entry.ts < ttlMs,
  }
}

export function fetchWithCache(key, fetcher, { ttlMs = DEFAULT_TTL_MS, force = false } = {}) {
  if (!force) {
    const cached = getCached(key, { ttlMs })
    if (cached && cached.isFresh) return Promise.resolve(cached.data)
  }

  if (inFlight.has(key)) return inFlight.get(key)

  const promise = Promise.resolve()
    .then(fetcher)
    .then((data) => {
      const entry = { data, ts: Date.now() }
      memoryCache.set(key, entry)
      writeStorage(key, entry)
      return data
    })
    .finally(() => {
      inFlight.delete(key)
    })

  inFlight.set(key, promise)
  return promise
}

export function findInCachedList(listKey, id) {
  const cached = getCached(listKey)
  if (!cached || !Array.isArray(cached.data)) return null
  return cached.data.find((item) => String(item.id) === String(id)) ?? null
}

export function invalidateCache(key) {
  if (!key) {
    memoryCache.clear()
    removeStorage(null)
    return
  }
  memoryCache.delete(key)
  removeStorage(key)
  const prefix = `${key}:`
  for (const k of [...memoryCache.keys()]) {
    if (k.startsWith(prefix)) memoryCache.delete(k)
  }
  try {
    if (typeof sessionStorage !== 'undefined') {
      const keysToRemove = []
      for (let i = 0; i < sessionStorage.length; i++) {
        const k = sessionStorage.key(i)
        if (k && k.startsWith(PREFIX + prefix)) keysToRemove.push(k)
      }
      keysToRemove.forEach((k) => sessionStorage.removeItem(k))
    }
  } catch {
    // Ignore storage errors
  }
}
