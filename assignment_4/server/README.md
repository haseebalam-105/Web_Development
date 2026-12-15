# Server - Sapphire store REST API

Node.js + Express backend with a MongoDB database (Mongoose). It serves the REST API under `/api/...` and also serves the frontend files from `../frontend`.

## What database it expects
- **MongoDB 6 or newer**, reachable at the address in `MONGODB_URI` (default `mongodb://127.0.0.1:27017/sapphire_store`).
- Database name: `sapphire_store`. You do not have to create it: MongoDB creates it on first use.
- Three collections are created automatically: `products`, `users`, `orders`. Unique indexes are created on `users.email` and `products.name`.
- Options: MongoDB Community Server on your computer, a Docker container (`docker run -d -p 27017:27017 --name mongo mongo:7`), or a free MongoDB Atlas cluster (put its connection string in `.env`).

## Run it
You need **Node.js 20.19 or newer**.

```bash
cd server
npm install
cp .env.example .env        # on Windows: copy .env.example .env   then edit .env
npm run seed                # copies the 12 products from data/products.json into MongoDB
npm start                   # http://localhost:3000
```

Open http://localhost:3000 in the browser. The same server sends the web pages and answers the API calls.
If you prefer VS Code Live Server for the pages (port 5500), keep `npm start` running as well: the pages then call the API on port 3000 (CORS is allowed for ports 5500 on localhost and 127.0.0.1).

`npm run seed -- --reset` empties the products collection first. `npm test` runs the API tests (15 tests) against a separate database called `sapphire_store_test`, which it deletes afterwards.

## .env settings
| Name | Meaning |
|---|---|
| `PORT` | port of the server (default 3000) |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | long random text that signs the login tokens (the server refuses to start without it) |
| `JWT_EXPIRES_IN` | how long a login lasts (default 2h) |
| `CORS_ORIGINS` | frontend addresses allowed to call the API from another port |
| `LOG_REQUESTS` | `false` switches the request logger off |

## API
| Method and path | Login needed | Success | Errors |
|---|---|---|---|
| `GET /api/products` | no | 200 list of products | - |
| `GET /api/products/:id` | no | 200 one product | 400 malformed id, 404 not found |
| `POST /api/auth/register` | no | 201 `{user, token}` | 400 invalid data, 409 email already used |
| `POST /api/auth/login` | no | 200 `{user, token}` | 400 missing fields, 401 wrong email or password |
| `GET /api/auth/me` | **yes** | 200 `{user}` | 401 |
| `POST /api/orders` | **yes** | 201 `{order}` | 400 invalid cart or details, 401 |
| `GET /api/orders` | **yes** | 200 the user's own orders | 401 |
| `GET /api/orders/:id` | **yes** | 200 one of the user's orders | 400, 401, 404 |

A protected route needs the header `Authorization: Bearer <token>`. Errors always come back as JSON: `{ "error": "message", "details": {...} }`.

## Code map
| File | Job |
|---|---|
| `src/server.js` | connects to MongoDB, then starts listening |
| `src/app.js` | builds the Express app and lists the middleware in order |
| `src/config.js`, `src/db.js` | settings from `.env`, database connection |
| `src/models/` | Mongoose models: `User`, `Product`, `Order` |
| `src/routes/` | `products.js`, `auth.js`, `orders.js` |
| `src/middleware/requestLogger.js` | custom middleware: logs every request with its status code and time |
| `src/middleware/auth.js` | custom middleware: checks the token on protected routes (401 otherwise) |
| `src/middleware/errorHandler.js` | 404 for unknown API routes and one place that turns errors into JSON |
| `src/utils/validation.js` | validation rules (the server checks everything again, the browser can be bypassed) |
| `src/seed.js`, `data/products.json` | seed script and the product data (this was `products.json` in Assignment 3) |
| `test/api.test.js` | automated API tests |

## Security notes
- Passwords are hashed with **bcrypt** (cost 10, salted); the password itself is never stored or sent back. Hashes are never included in API responses.
- Login uses a signed **JWT** (HS256) that expires. The same error message is returned for an unknown email and for a wrong password.
- The order total is calculated on the server from the prices in MongoDB; prices sent by the browser are ignored.
- The server only serves the `frontend` folder as static files, so `.env` and the server code cannot be downloaded.
- Not done (would be next steps): rate limiting for login attempts, HTTPS, token refresh, and storing the token in an httpOnly cookie instead of localStorage.
