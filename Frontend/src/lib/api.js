// Frontend/src/lib/api.js
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.detail || `Request failed: ${response.status}`);
  }
  if (response.status === 204) return null;
  return response.json();
}

export function generateQuery(question) {
  return request('/api/queries/generate', {
    method: 'POST',
    body: JSON.stringify({ question }),
  });
}

// add to Frontend/src/lib/api.js
export function executeQuery(sqlQuery, naturalLanguage) {
  return request('/api/queries/execute', {
    method: 'POST',
    body: JSON.stringify({ sql_query: sqlQuery, natural_language: naturalLanguage }),
  });
}

// add to Frontend/src/lib/api.js
export function saveQuery(naturalLanguage, sqlQuery, title) {
  return request('/api/queries/save', {
    method: 'POST',
    body: JSON.stringify({ natural_language: naturalLanguage, sql_query: sqlQuery, title }),
  });
}

export function listSavedQueries() {
  return request('/api/queries');
}


// add to Frontend/src/lib/api.js
export function getSavedQuery(id) {
  return request(`/api/queries/${id}`);
}

export function rerunSavedQuery(id) {
  return request(`/api/queries/${id}/execute`, { method: 'POST' });
}

// add to Frontend/src/lib/api.js
export function getHistory() {
  return request('/api/queries/history');
}

// add to Frontend/src/lib/api.js
export function getSchema() {
  return request('/api/database/schema');
}

// add to Frontend/src/lib/api.js
export function deleteSavedQuery(id) {
  return request(`/api/queries/${id}`, { method: 'DELETE' });
}