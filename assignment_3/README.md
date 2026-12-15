# Assignment 3 - Making It Interactive: Cart, Validation, and Live Data

**Reference site: same reference site as Assignment 2** - Sapphire (https://pk.sapphireonline.pk/), a Pakistani fashion store.
This assignment takes the static Assignment 2 pages (Bootstrap 5.3 layout, header, product cards, footer) and makes them work with plain JavaScript (ES6+). No framework and no library other than Bootstrap's CSS.

- **Name:** Haseeb Alam
- **Roll number:** SP24-BCS-142

## How to run
Open the folder with a local web server (for example the **Live Server** extension in VS Code, or run `python -m http.server` in this folder and open http://localhost:8000).
A local server is needed because `fetch()` cannot read `products.json` when a page is opened directly from the disk (`file://`).
If that happens the page shows an error message instead of the products.

## Pages and files

| File | What it does |
|---|---|
| `index.html` | Home / listing page. The product grid is empty in the HTML and is built from `products.json` by `js/products.js`. |
| `product.html` | One product, chosen by the address (`product.html?id=4`). Name, price, description, image and quantity come from `products.json`. |
| `cart.html` | Lists the cart, lets the user change quantity or remove an item, shows the running total. |
| `checkout.html` | Checkout form (name, email, phone, address) with regular-expression validation and an order summary. |
| `products.json` | The 12 products (id, name, price, image, description). |
| `js/cart.js` | The cart: in-memory array, add / change quantity / remove / clear, totals, header badge. Loaded on every page. |
| `js/products.js` | `fetch()` of `products.json`, renders the grid and the product page, handles "Add to Cart". |
| `js/cart-page.js` | Draws `cart.html` from the cart array and handles its buttons. |
| `js/checkout.js` | Validation rules (regular expressions), error messages, order confirmation. |
| `css/style.css`, `css/bootstrap.min.css` | Styles (Assignment 2 styles plus a small Assignment 3 section at the bottom). |

## Where each requirement is done

1. **Working "Add to Cart" (DOM + events).** One click listener on the grid (event delegation) finds the product and calls `Cart.add()`. The header badge (`#cart-count`) is updated by `Cart.updateBadge()` every time the cart changes. The cart is an in-memory array (`items` in `cart.js`). It is also copied to `localStorage` so that it is still there when the browser moves to `cart.html` (each page load starts a fresh JavaScript run).
2. **Cart page.** `cart-page.js` builds the rows with `map()`, the total and item count use `reduce()` (`Cart.total()`, `Cart.count()`), `setQuantity()` uses `map()` and `remove()` uses `filter()`. Nothing is hard-coded: the page is re-rendered after every change. Quantity can be changed with the + and - buttons or by typing (values below 1 become 1, values above 99 become 99).
3. **Checkout validation (regular expressions).** `checkout.js` has one regex per field. The form uses `novalidate`, so these rules decide: an invalid field shows a clear message under it, and the submission is blocked (`preventDefault()`). The first invalid field gets the focus. Fields are also checked when the user leaves them and re-checked while typing.
   - Name: `/^(?=.{2,50}$)[A-Za-z]+\.?(?:[ '-][A-Za-z]+\.?)*$/`
   - Email: `/^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/`
   - Phone (Pakistani mobile): `/^(?:\+92|0092|0)[- ]?3\d{2}[- ]?\d{7}$/` (accepts 0300-1234567, 03001234567, +92 300 1234567)
   - Address: `/^(?=.*[A-Za-z])[A-Za-z0-9\s,.#\/'-]{10,150}$/`
4. **Dynamic product data (Fetch API).** `fetchProducts()` in `products.js` uses `fetch("products.json")` with `async`/`await`, checks `response.ok`, and returns `response.json()`. The grid and the product page are rendered from that data with template literals. If the request fails, the page shows an error message.

## Notes
- The order is not sent anywhere (there is no server yet). After a valid checkout the page shows an order confirmation and the cart is emptied.
- Lecture 12 array methods used: `map`, `filter`, `reduce`, `find`. Other ES6+ features: `const`/`let`, arrow functions, template literals, spread, destructuring, `async`/`await`, `URLSearchParams`.
