// Validation rules (the same ideas as the checkout form on the frontend).
// The server must check everything again: the browser can be bypassed with Postman or curl.

const NAME_RE = /^(?=.{2,50}$)[A-Za-z]+\.?(?:[ '-][A-Za-z]+\.?)*$/;
const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
const PHONE_RE = /^(?:\+92|0092|0)[- ]?3\d{2}[- ]?\d{7}$/;
const ADDRESS_RE = /^(?=.*[A-Za-z])[A-Za-z0-9\s,.#/'-]{10,150}$/;
const PASSWORD_RE = /^(?=.*[A-Za-z])(?=.*\d).{8,72}$/;        // 8-72 chars (bcrypt reads at most 72), a letter and a digit
const OBJECT_ID_RE = /^[a-f\d]{24}$/i;

const isString = (value) => typeof value === "string";

function validateRegister(body = {}) {
  const errors = {};
  if (!isString(body.name) || !NAME_RE.test(body.name.trim())) {
    errors.name = "Name must be 2-50 letters (spaces, . ' - allowed).";
  }
  if (!isString(body.email) || body.email.trim().length > 254 || !EMAIL_RE.test(body.email.trim())) {
    errors.email = "Enter a valid email address.";
  }
  if (!isString(body.password) || !PASSWORD_RE.test(body.password)) {
    errors.password = "Password must be 8-72 characters and contain at least one letter and one number.";
  }
  return errors;
}

function validateShipping(shipping) {
  const errors = {};
  const s = shipping && typeof shipping === "object" ? shipping : {};
  if (!isString(s.name) || !NAME_RE.test(s.name.trim())) errors.name = "Enter a valid name.";
  if (!isString(s.email) || !EMAIL_RE.test(s.email.trim())) errors.email = "Enter a valid email address.";
  if (!isString(s.phone) || !PHONE_RE.test(s.phone.trim())) errors.phone = "Enter a valid Pakistani mobile number.";
  if (!isString(s.address) || !ADDRESS_RE.test(s.address.trim())) errors.address = "Enter a valid address (10-150 characters).";
  return errors;
}

// items must look like [{ productId: "<24 hex chars>", quantity: 1..99 }, ...]
function validateItems(items) {
  if (!Array.isArray(items) || items.length === 0) {
    return "The cart is empty. Send at least one item.";
  }
  if (items.length > 50) {
    return "Too many different items in one order (maximum 50).";
  }
  for (const item of items) {
    if (!item || !isString(item.productId) || !OBJECT_ID_RE.test(item.productId)) {
      return "Every item needs a valid productId.";
    }
    if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99) {
      return "Every quantity must be a whole number from 1 to 99.";
    }
  }
  return null;
}

module.exports = { validateRegister, validateShipping, validateItems, OBJECT_ID_RE, EMAIL_RE };
