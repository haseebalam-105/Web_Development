/* Drill 1 - quantity stepper
   Two buttons change one number. The number can never go below MIN (1) or above MAX (99). */

const MIN = 1;
const MAX = 99;
const UNIT_PRICE = 5990;

const minusButton = document.getElementById("minus");
const plusButton = document.getElementById("plus");
const quantityOutput = document.getElementById("quantity");
const totalOutput = document.getElementById("total");
const hint = document.getElementById("limit-hint");

let quantity = MIN;

// Draw the current state on the page. Called after every change.
function render() {
  quantityOutput.textContent = quantity;
  totalOutput.textContent = (quantity * UNIT_PRICE).toLocaleString("en-US");

  // A disabled button cannot be clicked, so the limits are also visible to the user
  minusButton.disabled = quantity <= MIN;
  plusButton.disabled = quantity >= MAX;

  if (quantity <= MIN) {
    hint.textContent = "Minimum reached: the quantity cannot go below 1.";
  } else if (quantity >= MAX) {
    hint.textContent = "Maximum reached: the quantity cannot go above 99.";
  } else {
    hint.textContent = "Minimum 1, maximum 99.";
  }
}

plusButton.addEventListener("click", () => {
  quantity = Math.min(MAX, quantity + 1);
});

minusButton.addEventListener("click", () => {
  quantity = Math.max(MIN, quantity - 1);   // even if the button were enabled, the number stops at 1
});

// one extra listener redraws after either click (listeners on the same element run in the order they were added)
[plusButton, minusButton].forEach((button) => button.addEventListener("click", render));

render();
