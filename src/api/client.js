const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

function getToken() {
  return localStorage.getItem('stagelink_token');
}

export async function api(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  let res;
  try {
    res = await fetch(url, { ...options, headers });
  } catch (e) {
    throw new Error(
      'erreur of database.'
    );
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Erreur serveur');
  return data;
}

export const auth = {
  login: (email, password) =>
    api('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (body) =>
    api('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  me: () => api('/auth/me'),
};

export const offers = {
  list: (params) => {
    const q = new URLSearchParams(params).toString();
    return api(`/offers${q ? `?${q}` : ''}`);
  },
  get: (id) => api(`/offers/${id}`),
  create: (data) => api('/offers', { method: 'POST', body: JSON.stringify(data) }),
};

export const applications = {
  my: () => api('/applications/me'),
  apply: (offerId, message) =>
    api('/applications', { method: 'POST', body: JSON.stringify({ offerId, message }) }),
  byOffer: (offerId) => api(`/applications/offer/${offerId}`),
};

export const internships = {
  list: () => api('/internships'),
  get: (id) => api(`/internships/${id}`),
  create: (data) => api('/internships', { method: 'POST', body: JSON.stringify(data) }),
};

export const evaluations = {
  forProfessor: () => api('/evaluations/for-professor'),
  byInternship: (id) => api(`/evaluations/internship/${id}`),
  create: (data) => api('/evaluations', { method: 'POST', body: JSON.stringify(data) }),
};

export const companies = {
  encadreurs: () => api('/companies/encadreurs'),
  createEncadreur: (data) => api('/companies/encadreurs', { method: 'POST', body: JSON.stringify(data) }),
  professors: () => api('/companies/professors'),
};
