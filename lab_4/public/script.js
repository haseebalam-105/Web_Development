/* Lab 4 - fetch the product list from the server and draw it.
   fetch() returns a Promise, so we use async/await to read the code from top to bottom. */

// Opened from the Express server (http://localhost:3000)  -> same address, so no prefix.
// Opened with VS Code Live Server (port 5500)             -> the API is on port 3000.
const API_BASE = window.location.port === "5500" ? "http://localhost:3000" : "";

const statusText = document.getElementById("status");
const list = document.getElementById("product-list");

// Build one <li> for a product (DOM methods, so the text is never read as HTML)
function createItem(product) {
  const item = document.createElement("li");

  const details = document.createElement("div");
  const name = document.createElement("p");
  name.className = "product-name";
  name.textContent = product.name;
  const description = document.createElement("p");
  description.className = "product-description";
  description.textContent = product.description;
  details.append(name, description);

  const price = document.createElement("span");
  price.className = "product-price";
  price.textContent = `Rs. ${product.price.toLocaleString("en-US")}`;

  item.append(details, price);
  return item;
}

async function loadProducts() {
  try {
    const response = await fetch(`${API_BASE}/api/products`);

    // fetch only fails on network problems; an error status such as 404 or 500 must be checked by hand
    if (!response.ok) {
      throw new Error(`The server answered with status ${response.status}.`);
    }

    const products = await response.json();           // JSON text -> JavaScript array

    list.replaceChildren(...products.map(createItem));
    statusText.textContent = `${products.length} products loaded from the API.`;
  } catch (error) {
    console.error(error);
    statusText.className = "error";
    statusText.textContent = "Could not load the products. Is the server running? (cd server, then npm start)";
  }
}

loadProducts();
