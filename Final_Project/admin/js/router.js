// A very small router for the admin app. The app lives under /admin (the "basename"),
// like  <Router basename="/admin">  in a React app. Links with data-link do not reload the page.
const BASENAME = "/admin";
const routes = [];
let notFound = () => null;
let onChange = () => {};

export function route(pattern, handler) {
  // "/products/edit/:id"  ->  a regular expression with a named group per :param
  const names = [];
  const source = pattern.replace(/:([A-Za-z]+)/g, (m, name) => {
    names.push(name);
    return "([^/]+)";
  });
  routes.push({ regex: new RegExp("^" + source + "/?$"), names, handler });
}

export const setNotFound = (handler) => (notFound = handler);
export const afterNavigate = (callback) => (onChange = callback);

export function currentPath() {
  const path = window.location.pathname;
  return path.startsWith(BASENAME) ? path.slice(BASENAME.length) || "/" : path;
}

export function currentQuery() {
  return new URLSearchParams(window.location.search);
}

export function navigate(path, { replace = false } = {}) {
  const url = BASENAME + (path === "/" ? "" : path);
  if (replace) window.history.replaceState({}, "", url);
  else window.history.pushState({}, "", url);
  render();
}

// finds the route of the current address and gives its page to main.js
let pageRoot = null;
export function start(root) {
  pageRoot = root;
  window.addEventListener("popstate", render);
  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[data-link]");
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    navigate(link.getAttribute("href").replace(BASENAME, "") || "/");
  });
  render();
}

function render() {
  const path = currentPath();
  let page = null;
  for (const { regex, names, handler } of routes) {
    const match = path.match(regex);
    if (match) {
      const params = Object.fromEntries(names.map((name, i) => [name, decodeURIComponent(match[i + 1])]));
      page = handler(params);
      break;
    }
  }
  if (page === null) page = notFound();
  pageRoot.replaceChildren(page);
  window.scrollTo(0, 0);
  onChange(path);
}

// link helper: <a data-link href="/admin/products/create">
export const linkTo = (path) => BASENAME + (path === "/" ? "" : path);
