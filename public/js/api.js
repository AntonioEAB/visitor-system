// ── Fetch wrapper centralizado ─────────────────────────────────────────────────
async function api(method, url, body) {
  const token = localStorage.getItem('token');
  const res = await fetch(url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  const data = await res.json();
  if (res.status === 401) { logout(); throw new Error('Sesión expirada'); }
  if (!data.success)      throw new Error(data.error || 'Error desconocido');
  return data;
}
