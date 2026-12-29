// Everything that talks to the REST API goes through this file (like an axios instance).
// It adds the login token in the header  x-auth-token  and turns error answers into ApiError.
import { getToken, removeToken } from "./auth.js";

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.name = "ApiError";
    this.status = status; // 0 = the server could not be reached
  }
}

function readBody(text, contentType) {
  if (contentType && contentType.includes("application/json")) {
    try {
      return JSON.parse(text);
    } catch (e) {
      return text;
    }
  }
  return text; // for example the token of /api/auth, which is plain text
}

function errorMessage(body, status) {
  if (body && typeof body === "object" && body.error) return body.error;
  if (typeof body === "string" && body.length < 200 && body.trim()) return body;
  return "Request failed (HTTP " + status + ")";
}

// url, options: { method, body (object or FormData), auth (default true), onUploadProgress(percent) }
export function request(url, { method = "GET", body, auth = true, onUploadProgress } = {}) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest(); // XMLHttpRequest, because only it reports the upload progress
    xhr.open(method, url);
    if (auth && getToken()) xhr.setRequestHeader("x-auth-token", getToken());

    let payload = body;
    if (body && !(body instanceof FormData)) {
      xhr.setRequestHeader("Content-Type", "application/json");
      payload = JSON.stringify(body);
    }

    if (onUploadProgress && xhr.upload) {
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) onUploadProgress(Math.round((event.loaded / event.total) * 100));
      };
    }

    xhr.onload = () => {
      const data = readBody(xhr.responseText, xhr.getResponseHeader("Content-Type"));
      if (xhr.status >= 200 && xhr.status < 300) return resolve(data);
      if (xhr.status === 401 && auth) {
        removeToken(); // the token is wrong or expired
        window.dispatchEvent(new Event("auth-expired"));
      }
      reject(new ApiError(xhr.status, errorMessage(data, xhr.status)));
    };
    xhr.onerror = () => reject(new ApiError(0, "Cannot reach the server. Is it running?"));
    xhr.send(payload);
  });
}

export const api = {
  get: (url, options) => request(url, { ...options, method: "GET" }),
  post: (url, body, options) => request(url, { ...options, method: "POST", body }),
  put: (url, body, options) => request(url, { ...options, method: "PUT", body }),
  delete: (url, options) => request(url, { ...options, method: "DELETE" }),
};
