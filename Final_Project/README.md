# Sapphire - Full Stack MERN App

A clothing store modelled on the Sapphire fashion brand (the same reference site as Assignments 1 to 4). It follows the structure and the flow of the instructor's `fullstack-mern-app`:

1. **The shop** - Express + EJS pages: product list with pagination and category filter, cookie based shopping cart, register / login with sessions and flash messages, a protected "My Account" page, a contact page.
2. **Super Admin (EJS)** - `/super-admin`: dashboard and product CRUD with image upload (multer). Only for users with the `admin` role.
3. **REST API** - `/api/...` with JWT login (`x-auth-token` header).
4. **Admin app** - `/admin`: a single page app that uses the REST API (login, products list with pagination, create / edit / delete with image upload, store examples). It is written in **plain JavaScript** (no React, no build step), see `admin/README.md`.

Stack: Node.js, Express 4, EJS + express-ejs-layouts, MongoDB + Mongoose, express-session, bcryptjs, jsonwebtoken, multer, node-cron, config.

## Run it

You need **Node.js 18 or newer** and **MongoDB** (local, Docker `docker run -d -p 27017:27017 mongo:7`, or an Atlas connection string).

```bash
npm install
npm run seed      # empties users, categories, products and fills in the starting data
npm run dev       # nodemon (or: npm start)
```

Open http://localhost:4000

The database address is in `config/development.json` (`"db": "mongodb://127.0.0.1:27017/sapphire_store"`). Change it there, or set an environment variable named `db`.

**Default admin** (created by `npm run seed`): `admin@admin.com` / `admin`. Change it with `ADMIN_EMAIL` and `ADMIN_PASSWORD` before running the seed. A user who registers on the site is a customer, not an admin.

### Settings (`config/`)
| File | Meaning |
|---|---|
| `development.json` | settings used when `NODE_ENV` is not set (`db`, `port`, `jwtPrivateKey`, `sessionSecret`, `cron`) |
| `test.json` | settings used by `npm test` (database `sapphire_store_test`) |
| `custom-environment-variables.json` | environment variables that override the files: `db`, `jwtPrivateKey`, `sessionSecret`, `CRON_ENABLED`, and `PORT` |

On a server set `NODE_ENV=production`, `db`, `jwtPrivateKey`, `sessionSecret` and `PORT`. **Never use the development keys in production.**

### Cron jobs
`croneJobs/` can set the data back to the starting data every 30 minutes (useful for a demo site). It is off by default; turn it on with `CRON_ENABLED=true` (or `"cron": "true"` in the config).

## Pages and routes

| Address | What |
|---|---|
| `/`, `/2` | all products, 12 per page |
| `/category/:slug`, `/category/:slug/:page` | products of one category |
| `/add-cart/:id`, `/remove-cart/:id`, `/clear-cart`, `/cart` | cart (a cookie with product ids; the same id twice is quantity 2) |
| `/register`, `/login`, `/logout` | accounts (session) |
| `/my-account` | protected: only for logged in users |
| `/contact-us` | contact page (adds an address to the footer with `contentFor("footer")`) |
| `/super-admin`, `/super-admin/products/...` | EJS admin panel (admin role) |
| `/admin` | admin app (plain JavaScript) |

### REST API
| Method and address | Needs | Answers |
|---|---|---|
| `POST /api/auth` `{email, password}` | - | 200 token (text), 400 |
| `POST /api/auth/register` `{name, email, password}` | - | 201, 400, 409 |
| `GET /api/public/products` | - | 200 (waits 1.5 s on purpose, for the loading example) |
| `GET /api/public/categories`, `GET /api/categories`, `GET /api/categories/:id` | - | 200, 400, 404 |
| `POST/PUT/DELETE /api/categories` | admin token | 201 / 200, 400, 401, 403, 404, 409 |
| `GET /api/products`, `GET /api/products/:id` | token | 200, 400, 401, 404 |
| `POST /api/products`, `PUT /api/products/:id` (multipart form, field `image`), `DELETE /api/products/:id` | admin token | 201 / 200, 400, 401, 403, 404 |

Send the token in the header `x-auth-token`.

## Folder structure
```
sapphire-mern-app/
├── app.js                  the Express app: middleware and routes in order
├── bin/www                 connects to MongoDB, starts the server
├── seed.js                 npm run seed
├── config/                 settings (development, test, environment variables)
├── croneJobs/              refresh jobs + the starting data (seedData.js)
├── middlewares/            sessionAuth, checkSessionAuth, super-admin, apiauth, apiadmin, upload
├── models/                 User, Category, Product
├── routes/
│   ├── index.js            login, register, logout, contact
│   ├── protected.js        my-account
│   ├── shop.js             products, cart, categories
│   ├── api/                auth, products, catagories, public/
│   └── super-admin/        dashbosrd.js, products.js
├── views/                  EJS: layout, header partial, site/, super-admin/
├── public/                 css, bootstrap, images (images/uploaded = product photos)
├── admin/                  the admin app (plain JavaScript)
└── test/api.test.js        npm test  (11 API tests, uses a *_test database)
```
(The names `catagories.js`, `dashbosrd.js` and `croneJobs` are kept exactly as in the instructor's project.)

## Images
The product photos are the Sapphire photos used in Assignment 2 (`public/images/uploaded/p1.webp` to `p16.webp`). Images uploaded in the admin panels are saved in the same folder.

## Differences from the instructor's template
The structure and flow are the same. These things were changed on purpose:

- The admin app is plain JavaScript instead of React (no Redux, no Material UI, no build step). The Redux ideas (store, reducers, actions, thunk) are kept in `admin/js/store/`.
- Updated packages (Mongoose 8, EJS 3, multer 2). The `faker` package is not used any more: the starting data is in `croneJobs/seedData.js`. Bootstrap 5 is served from `public/` instead of a CDN.
- Security and bug fixes:
  - `/super-admin` and the API write routes now need the admin role (before, anybody could open them).
  - Register no longer takes `roles` from the form (nobody can make himself admin); only name, email and password are used.
  - The session keeps only `{_id, name, email, roles}`, never the password hash. A new session id is created at login.
  - Delete uses a POST form instead of a link; upload accepts only images up to 5 MB and file names are cleaned.
  - `PUT /api/products/:id` accepts a multipart form (it used to erase the fields), and a login with an unknown email no longer crashes the API.
  - Unknown addresses such as `/abc` give a 404 page (before they showed the home page); pagination links and the cart quantity/total were fixed; the cart page has +, - and remove.
  - `croneJobs/clearUsers.js` had a bug (`req` was not defined); it is fixed.
