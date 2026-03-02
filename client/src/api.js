const BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';

// attach the jwt token to every request if we have one
function headers() {
  const h = { 'Content-Type': 'application/json' };
  const token = localStorage.getItem('token');
  if (token) h['Authorization'] = `Bearer ${token}`;
  return h;
}

async function request(path, opts = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { ...headers(), ...(opts.headers || {}) },
    ...opts
  });

  const ct = res.headers.get('content-type') || '';
  const body = ct.includes('application/json')
    ? await res.json()
    : { message: await res.text() };

  if (!res.ok) throw new Error(body.message || 'Request failed');
  return body;
}

export async function fetchAssignments() {
  return request('/assignments');
}

export async function fetchAssignmentDetails(id) {
  return request(`/assignments/${id}`);
}

export async function executeQuery(id, query) {
  return request(`/assignments/${id}/execute`, {
    method: 'POST',
    body: JSON.stringify({ query })
  });
}

export async function getHint(id, query) {
  return request(`/assignments/${id}/hint`, {
    method: 'POST',
    body: JSON.stringify({ query })
  });
}
