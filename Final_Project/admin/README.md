# Admin app (plain JavaScript)

The admin panel at **http://localhost:4000/admin**. It talks to the REST API with `fetch`/XMLHttpRequest and the login token (`x-auth-token`).
There is no React, no Redux and no build step: the browser loads the files in this folder as ES modules and Express serves them (`/admin-assets/...`).

| Folder / file | Job |
|---|---|
| `index.html` | the one page; loads `js/main.js` |
| `js/main.js` | entry point: registers the routes, draws the menu |
| `js/router.js` | small router (History API, base path `/admin`) |
| `js/lib/dom.js` | `h()` helper that builds DOM elements (text is never read as HTML) |
| `js/services/apiClient.js` | every API call: adds the token, turns errors into `ApiError`, upload progress |
| `js/services/auth.js` | keeps the token in localStorage, reads the user/roles from it |
| `js/store/` | a small Redux-like store: `reducers/`, `actions/` (including a thunk), `subscribe` |
| `js/components/layout/NavBar.js` | the menu (its colour comes from the store) |
| `js/components/views/auth/` | `AuthCheck` (login + admin check), `Login`, `Register` |
| `js/products/` | `Products` (list + pagination + delete), `SingleProduct`, `ProductDetails`, `ProductForm` (create and edit, image upload) |
| `js/components/examples/`, `js/components/store-examples/` | counter example, store examples (menu colour, thunk that fetches products) |
