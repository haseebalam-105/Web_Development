// The login token (a JWT) is kept in localStorage under the same name as in the instructor's app.
const KEY = "jwt_access_token";

export const getToken = () => localStorage.getItem(KEY);
export const setToken = (token) => localStorage.setItem(KEY, token);
export const removeToken = () => localStorage.removeItem(KEY);

// A JWT is  header.payload.signature  and the payload is base64 text of a JSON object.
// The browser can only READ it (to show the name, hide buttons). The server checks the signature.
export function getUser() {
  const token = getToken();
  if (!token) return null;
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const user = JSON.parse(decodeURIComponent(escape(atob(payload))));
    if (!user || typeof user !== "object" || !user._id || !Array.isArray(user.roles)) return null; // not a token of this app
    if (user.exp && user.exp * 1000 < Date.now()) return null; // expired
    return user;
  } catch (e) {
    return null;
  }
}

export const isLoggedIn = () => getUser() !== null;
export const isAdmin = () => {
  const user = getUser();
  return Boolean(user && user.roles && user.roles.includes("admin"));
};

export function logout() {
  removeToken();
  window.dispatchEvent(new Event("auth-expired"));
}
