import { h } from "../../lib/dom.js";

// A "component" here is a function that gets data and returns an element.
export default function Counter({ count, onIncrement, onDecrement }) {
  return h(
    "div",
    {},
    h("button", { className: "btn small", onclick: onDecrement }, "-"),
    h("span", { style: { margin: "0 1rem", fontSize: "1.2rem" } }, count),
    h("button", { className: "btn small", onclick: onIncrement }, "+")
  );
}
