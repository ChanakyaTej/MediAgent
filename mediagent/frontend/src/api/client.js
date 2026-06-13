import axios from 'axios';

/**
 * Axios instance pre-configured for the MediAgent API.
 * baseURL is '/api' — Vite dev server proxies this to the FastAPI backend.
 * timeout is generous (120 s) because LLM inference can be slow.
 */
const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api',
  timeout: 120000,
});

/* ── Request Interceptor ──────────────────────────────────────────── */
api.interceptors.request.use(
  (config) => {
    // Only set Content-Type for non-FormData payloads; Axios auto-sets
    // the correct multipart boundary header for FormData.
    if (config.data && !(config.data instanceof FormData)) {
      config.headers['Content-Type'] = 'application/json';
    }
    return config;
  },
  (error) => Promise.reject(error),
);

/* ── Response Interceptor ─────────────────────────────────────────── */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Build a user-friendly error message
    const message =
      error.response?.data?.detail ||
      error.response?.data?.message ||
      error.response?.statusText ||
      error.message ||
      'An unexpected error occurred';

    // Attach the extracted message for easy consumption
    const enriched = new Error(message);
    enriched.status = error.response?.status;
    enriched.original = error;
    return Promise.reject(enriched);
  },
);

/* ── Helper Functions ─────────────────────────────────────────────── */

/**
 * Upload a medical report file.
 * @param {File}     file               The file to upload.
 * @param {Function} [onUploadProgress]  Optional progress callback (receives AxiosProgressEvent).
 * @returns {Promise} Resolves with the server response data.
 */
export function uploadReport(file, onUploadProgress) {
  const formData = new FormData();
  formData.append('file', file);

  return api
    .post('/upload', formData, {
      onUploadProgress: (progressEvent) => {
        const percent = Math.round(
          (progressEvent.loaded * 100) / (progressEvent.total || 1)
        );

        if (onUploadProgress) {
          onUploadProgress(percent);
        }
      },
    })
    .then((res) => res.data);
}
/**
 * Fetch a paginated list of reports.
 * @param {number} [skip=0]    Number of records to skip.
 * @param {number} [limit=20]  Maximum records to return.
 * @returns {Promise}
 */
export function getReports(skip = 0, limit = 20) {
  return api
    .get('/reports', {
      params: { skip, limit },
    })
    .then((res) => res.data);
}

/**
 * Fetch a single report by ID.
 * @param {string|number} id Report identifier.
 * @returns {Promise}
 */
export function getReport(id) {
  return api
    .get(`/report/${id}`)
    .then((res) => res.data);
}

/**
 * Delete a report by ID.
 * @param {string|number} id  Report identifier.
 * @returns {Promise}
 */
export function deleteReport(id) {
  return api
    .delete(`/report/${id}`)
    .then((res) => res.data);
}

export function sendChatMessage(reportId, message, history = []) {
  return api.post(`/report/${reportId}/chat`, {
    message,
    history,
  });
}

export default api;
