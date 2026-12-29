import { h } from "../../lib/dom.js";

export default function CounterStatus({ count }) {
  const text = count === 0 ? "The counter is zero" : count > 0 ? "The counter is positive" : "The counter is negative";
  return h("p", { className: "counter-box", style: { color: count < 0 ? "#b91c1c" : "#166534" } }, text);
}
