// 127.0.0.1 évite les problèmes de résolution IPv6 (::1) avec Docker sur Windows
const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/$/, '')
const TOKEN_KEY = 'sigis_access_token'

export class ApiError extends Error {
  constructor(status, detail) {
    super(typeof detail === 'string' ? detail : `Erreur API (${status})`)
    this.name = 'ApiError'
    this.status = status
    this.detail = detail
  }
}

export const tokenStorage = {
  get: () => sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY),
  set: (token, remember = false) => {
    sessionStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(TOKEN_KEY)
    if (remember) localStorage.setItem(TOKEN_KEY, token)
    else sessionStorage.setItem(TOKEN_KEY, token)
  },
  isRemembered: () => Boolean(localStorage.getItem(TOKEN_KEY)),
  clear: () => {
    sessionStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(TOKEN_KEY)
  },
}

export function notifyUnauthorized() {
  window.dispatchEvent(new CustomEvent('sigis:unauthorized'))
}

export async function apiRequest(path, { method = 'GET', body, headers = {}, blob = false } = {}) {
  const token = tokenStorage.get()
  const reqHeaders = { ...headers }
  if (token) reqHeaders.Authorization = `Bearer ${token}`
  if (body !== undefined && !(body instanceof FormData)) {
    reqHeaders['Content-Type'] = 'application/json'
  }

  let response
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers: reqHeaders,
      body: body instanceof FormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(0, 'Impossible de joindre le serveur SIGIS. Vérifiez que le backend est démarré.')
  }

  if (response.status === 204) return null

  if (!response.ok) {
    let detail
    try {
      const data = await response.json()
      detail = data.detail
      if (Array.isArray(detail)) {
        detail = detail.map((d) => `${(d.loc || []).slice(-1)[0]}: ${d.msg}`).join(' ; ')
      }
    } catch {
      detail = response.statusText
    }
    if (response.status === 401 && !path.startsWith('/api/auth/login')) {
      notifyUnauthorized()
    }
    throw new ApiError(response.status, detail || `Erreur ${response.status}`)
  }

  if (blob) return response.blob()
  return response.json()
}

export const api = {
  get: (path) => apiRequest(path),
  post: (path, body) => apiRequest(path, { method: 'POST', body }),
  put: (path, body) => apiRequest(path, { method: 'PUT', body }),
  patch: (path, body) => apiRequest(path, { method: 'PATCH', body }),
  delete: (path) => apiRequest(path, { method: 'DELETE' }),
  download: (path) => apiRequest(path, { blob: true }),
  login: async (username, password, portal = null, remember = false) => {
    const suffix = portal ? `/${portal}` : ''
    const data = await apiRequest(`/api/auth/login${suffix}`, { method: 'POST', body: { username, password, portal } })
    tokenStorage.set(data.access_token, remember)
    return data
  },
  me: () => apiRequest('/api/auth/me'),
  refresh: async () => {
    const data = await apiRequest('/api/auth/refresh', { method: 'POST' })
    tokenStorage.set(data.access_token, tokenStorage.isRemembered())
    return data
  },
  logout: async () => {
    try {
      if (tokenStorage.get()) await apiRequest('/api/auth/logout', { method: 'POST' })
    } finally {
      tokenStorage.clear()
    }
  },
}
