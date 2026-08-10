const API_BASE = import.meta.env.VITE_API_URL || '/api'

const TOKEN_KEY = 'exam_token'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

export async function api(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  }

  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.error || 'Request failed')
    err.status = res.status
    err.data = data
    throw err
  }
  return data
}

export const authApi = {
  login: (email, password) => api('/auth/login', { method: 'POST', body: { email, password } }),
  register: (payload) => api('/auth/register', { method: 'POST', body: payload }),
  me: () => api('/auth/me'),
}

export const examApi = {
  list: () => api('/exams'),
  get: (id) => api(`/exams/${id}`),
  create: (payload) => api('/exams', { method: 'POST', body: payload }),
}

export const questionApi = {
  list: (examId) => api(`/exams/${examId}/questions`),
  add: (examId, payload) =>
    api(`/exams/${examId}/questions`, { method: 'POST', body: payload }),
  remove: (examId, questionId) =>
    api(`/exams/${examId}/questions/${questionId}`, { method: 'DELETE' }),
}

export const attemptApi = {
  list: (params = {}) => {
    const query = new URLSearchParams(params).toString()
    return api(`/attempts${query ? `?${query}` : ''}`)
  },
  get: (id) => api(`/attempts/${id}`),
  start: (examId) => api('/attempts/start', { method: 'POST', body: { examId } }),
  logProctor: (attemptId, event) =>
    api(`/attempts/${attemptId}/proctor`, { method: 'POST', body: event }),
  submit: (attemptId, payload) =>
    api(`/attempts/${attemptId}/submit`, { method: 'POST', body: payload }),
}
