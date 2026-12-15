# Lab 4 - Your First API Endpoint

Stack: Node.js + Express (the same stack as Assignment 4).

- `server/server.js` - the server. It has exactly one route: `GET /api/products`, which answers with a hardcoded array of 6 products as JSON and status `200`.
- `public/index.html`, `public/script.js`, `public/style.css` - one plain HTML page that `fetch`es the endpoint and draws the list.

## Run it
You need Node.js 18 or newer.

```bash
cd server
npm install
npm start
```

- Page: http://localhost:3000
- Raw JSON: http://localhost:3000/api/products

(If you open `public/index.html` with VS Code Live Server on port 5500, keep the server running too: the page then calls the API on port 3000.)

No database is used in this lab; the products are a hardcoded array in `server.js`. (Assignment 4 uses MongoDB.)
