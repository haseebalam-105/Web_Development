# Assignment 4 - A Real Backend: API, Database, and Login

**Reference site: same reference site as Assignment 2** - Sapphire (https://pk.sapphireonline.pk/), a Pakistani fashion store.

- **Name:** Haseeb Alam
- **Roll number:** SP24-BCS-142
- **Stack:** Node.js + Express, MongoDB (Mongoose), JWT login tokens, bcrypt password hashing. Frontend: HTML, Bootstrap 5.3 (CSS) and plain JavaScript.

The `products.json` file of Assignment 3 is gone from the frontend. Products now live in MongoDB and the pages load them from the REST API with `fetch()`. There are real user accounts, and only a logged-in user can place an order.

## Folders
```
assignment-4/
├── server/        backend (Express API, Mongoose models, seed script, tests) - see server/README.md
├── frontend/      the web pages (index, product, cart, checkout, login, register) + css/js/images
├── screenshots/   screenshots used in the completion report
├── Assignment-4-Completion.docx / .pdf
└── README.md
```

## How to run (short version)
1. Install and start **MongoDB** (local, Docker or Atlas). See `server/README.md` for the details.
2. In a terminal:
   ```bash
   cd server
   npm install
   cp .env.example .env     # Windows: copy .env.example .env  (then set JWT_SECRET)
   npm run seed
   npm start
   ```
3. Open **http://localhost:3000**. (VS Code Live Server on port 5500 also works while the server is running.)

## What changed from Assignment 3
| Area | Assignment 3 | Assignment 4 |
|---|---|---|
| Products | `products.json` file | MongoDB, `GET /api/products` and `GET /api/products/:id` |
| Product ids | numbers 1-12 | MongoDB ids (24 hex characters) |
| Cart | browser only | browser only (unchanged), sent to the server at checkout |
| Checkout | validated, then a fake confirmation | needs a login; `POST /api/orders` saves a real order for the user |
| Accounts | none | register and login pages, `POST /api/auth/register`, `POST /api/auth/login` |
| New pages / files | - | `login.html`, `register.html`, `js/api.js`, `js/auth.js`, `js/auth-pages.js`, `js/config.js` |

## Requirement checklist
| Requirement | Where |
|---|---|
| `GET /api/products`, `GET /api/products/:id` | `server/src/routes/products.js` |
| Register and login, hashed passwords, token authentication | `server/src/routes/auth.js` (bcrypt + JWT), `server/src/middleware/auth.js` |
| Protected route: `POST /api/orders` (order tied to the logged-in user) | `server/src/routes/orders.js` |
| Status codes 200, 201, 400, 401, 404, 409 | all routes; errors are JSON |
| Custom middleware | `requestLogger.js` (logger), `auth.js` (authentication check), `errorHandler.js` |
| Frontend calls the API with `fetch`, login and register pages | `frontend/js/api.js`, `products.js`, `auth.js`, `auth-pages.js`, `checkout.js`, `login.html`, `register.html` |
| Completion report with a successful API call screenshot | `Assignment-4-Completion.docx` / `.pdf` |

## Tests
- `npm test` in `server/`: 15 automated API tests (status codes, password hashing, token checks, orders, ownership of orders).
- Things to try by hand in the browser (they are also good for a demo):
  1. Open the home page: the products come from `GET /api/products` (see the Network tab).
  2. Add items to the cart and open `checkout.html` while logged out: you are asked to log in.
  3. Register an account, then log in with a wrong password (401 message) and with the right one.
  4. Place an order: the confirmation shows the order number and a total calculated by the server.
  5. In MongoDB (Compass or mongosh) look at `users` (only a bcrypt hash, no password) and `orders` (linked to your user).
