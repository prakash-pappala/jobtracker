const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

function getToken() {
  return localStorage.getItem('token')
}

async function request(method, path, body = null) {
  const headers = { 'Content-Type': 'application/json' }
  const token = getToken()
  if (token) headers['Authorization'] = 'Bearer ' + token

  const options = { method, headers }
  if (body) options.body = JSON.stringify(body)

  const res = await fetch(BASE_URL + path, options)

  if (res.status === 204) return null

  const data = await res.json()
  if (!res.ok) throw new Error(data.detail || 'Something went wrong')
  return data
}

export const api = {
  register: (email, password, name) =>
    request('POST', '/register', { email, password, name }),

  login: (email, password) =>
    request('POST', '/login', { email, password }),

  getApplications: () =>
    request('GET', '/applications'),

  createApplication: (body) =>
    request('POST', '/applications', body),

  updateApplication: (id, body) =>
    request('PATCH', '/applications/' + id, body),

  deleteApplication: (id) =>
    request('DELETE', '/applications/' + id),

  getStats: () =>
    request('GET', '/stats'),
}
