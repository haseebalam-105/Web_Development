/* Drill 2 - live search
   A hardcoded list of 10 product names. Every keystroke (the "input" event) filters the list
   and redraws it. The page itself is never reloaded. */

const products = [
  "3 Piece - Printed Lawn Suit",
  "2 Piece - Embroidered Cambric Suit",
  "3 Piece - Embroidered Lawn Suit",
  "2 Piece - Printed Khaddar Suit",
  "Unstitched 3 Piece - Digital Print Suit",
  "Embroidered Cotton Kurta",
  "Printed Lawn Shirt",
  "Embroidered Chiffon Dupatta",
  "Embroidered Net Dupatta",
  "Cotton Trousers",
];

const searchInput = document.getElementById("search");
const list = document.getElementById("product-list");
const countText = document.getElementById("result-count");
const emptyMessage = document.getElementById("empty-message");

// Add the product name to the list, with the matching part wrapped in <mark>.
// DOM methods (textContent, createElement) are used instead of innerHTML, so typed text can never inject HTML.
function createItem(name, query) {
  const item = document.createElement("li");
  const start = query === "" ? -1 : name.toLowerCase().indexOf(query);

  if (start === -1) {
    item.textContent = name;
  } else {
    const mark = document.createElement("mark");
    mark.textContent = name.slice(start, start + query.length);
    item.append(name.slice(0, start), mark, name.slice(start + query.length));
  }
  return item;
}

function render() {
  const query = searchInput.value.trim().toLowerCase();          // not case-sensitive

  const matches = products.filter((name) => name.toLowerCase().includes(query));

  list.replaceChildren(...matches.map((name) => createItem(name, query)));
  countText.textContent = `Showing ${matches.length} of ${products.length} products`;
  emptyMessage.hidden = matches.length > 0;
}

searchInput.addEventListener("input", render);   // fires on every key, paste, cut and clear (the x button)

render();                                          // show all 10 products when the page opens
