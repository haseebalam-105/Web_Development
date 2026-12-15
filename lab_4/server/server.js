// Lab 4 - a minimal Express server with exactly ONE route: GET /api/products
const path = require("path");
const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

// Hardcoded data (a real database comes in Assignment 4)
const products = [
  { id: 1, name: "3 Piece - Printed Lawn Suit", price: 5990, description: "Printed lawn shirt, dyed cotton trouser and printed chiffon dupatta." },
  { id: 2, name: "2 Piece - Embroidered Cambric Suit", price: 7490, description: "Embroidered cambric shirt with a matching dyed trouser." },
  { id: 3, name: "Embroidered Cotton Kurta", price: 3990, description: "Ready-to-wear cotton kurta with fine embroidery." },
  { id: 4, name: "Printed Lawn Shirt", price: 2990, description: "Light, breathable lawn shirt with an all-over print." },
  { id: 5, name: "Embroidered Chiffon Dupatta", price: 3490, description: "Soft chiffon dupatta with embroidered borders." },
  { id: 6, name: "Cotton Trousers", price: 1990, description: "Straight-cut cotton trousers with an elastic back waist." },
];

// Middleware: lets a page opened from another port (for example VS Code Live Server on 5500) call this API
app.use(cors());

// THE ONE ROUTE: answer a GET request to /api/products with the array as JSON and status 200
app.get("/api/products", (req, res) => {
  res.status(200).json(products);
});

// Middleware (not a route): serves the HTML page in ../public, so http://localhost:3000 shows it
app.use(express.static(path.join(__dirname, "..", "public")));

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`API: http://localhost:${PORT}/api/products`);
});
