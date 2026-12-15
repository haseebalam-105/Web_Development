/* auth.js - who is logged in.
   After login or register the server sends back a token (a signed JWT). We keep it in localStorage and
   send it with every request that needs a login (see apiFetch). Logging out just forgets it. */
const Auth = (() => {
  const TOKEN_KEY = "sapphire-token";
  const USER_KEY = "sapphire-user";

  const read = (key) => {
    try {
      return localStorage.getItem(key);
    } catch (error) {
      return null;
    }
  };

  const getToken = () => read(TOKEN_KEY);
  const getUser = () => {
    try {
      return JSON.parse(read(USER_KEY));
    } catch (error) {
      return null;
    }
  };
  const isLoggedIn = () => Boolean(getToken() && getUser());

  function save(data) {
    try {
      localStorage.setItem(TOKEN_KEY, data.token);
      localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    } catch (error) {
      /* storage blocked: the login only lasts until the page is closed */
    }
    changed();
    return data.user;
  }

  function logout() {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    } catch (error) {
      /* ignore */
    }
    changed();
  }

  const register = async ({ name, email, password }) => save(await apiFetch("/api/auth/register", { method: "POST", body: { name, email, password } }));
  const login = async ({ email, password }) => save(await apiFetch("/api/auth/login", { method: "POST", body: { email, password } }));

  // pages listen to "authchange" to redraw themselves when someone logs in or out
  const changed = () => {
    renderNav();
    window.dispatchEvent(new Event("authchange"));
  };

  // ----- header: "Login / Register"  or  "Hi, Name  Logout" -----
  function renderNav() {
    const nav = document.getElementById("auth-nav");
    if (!nav) {
      return;
    }
    nav.replaceChildren();
    const user = getUser();

    if (isLoggedIn()) {
      const hello = document.createElement("span");
      hello.textContent = `Hi, ${user.name.split(" ")[0]}`;
      const button = document.createElement("button");
      button.type = "button";
      button.id = "logout-btn";
      button.className = "btn btn-link btn-sm p-0 align-baseline";
      button.textContent = "Logout";
      button.addEventListener("click", logout);
      nav.append(hello, " ", button);
    } else {
      const next = encodeURIComponent(window.location.pathname.split("/").pop() || "index.html");
      const loginLink = document.createElement("a");
      loginLink.href = `login.html?next=${next}`;
      loginLink.textContent = "Login";
      const registerLink = document.createElement("a");
      registerLink.href = `register.html?next=${next}`;
      registerLink.textContent = "Register";
      nav.append(loginLink, " / ", registerLink);
    }
  }

  // another tab logged in or out
  window.addEventListener("storage", (event) => {
    if (event.key === TOKEN_KEY || event.key === USER_KEY) {
      renderNav();
      window.dispatchEvent(new Event("authchange"));
    }
  });

  renderNav();
  return { getToken, getUser, isLoggedIn, register, login, logout, renderNav };
})();
