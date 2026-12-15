/* api.js - one function for every call to the backend.
   It builds the address, sends JSON, adds the login token when asked, and turns failures into an ApiError
   that carries the HTTP status code (401, 404, ...) so each page can react to it. */

class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.name = "ApiError";
    this.status = status;     // 0 means "could not reach the server at all"
    this.details = details;   // field-by-field messages from a 400 response
  }
}

async function apiFetch(path, { method = "GET", body, auth = false } = {}) {
  const headers = {};
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (auth && Auth.getToken()) {
    headers.Authorization = `Bearer ${Auth.getToken()}`;      // token-based authentication
  }

  let response;
  try {
    response = await fetch(API_BASE + path, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
  } catch (error) {
    throw new ApiError(0, "Cannot reach the server. Make sure it is running (npm start in the server folder).");
  }

  let data = null;
  try {
    data = await response.json();
  } catch (error) {
    /* some responses have no body */
  }

  if (!response.ok) {
    throw new ApiError(response.status, (data && data.error) || `Request failed (HTTP ${response.status}).`, data && data.details);
  }
  return data;
}
