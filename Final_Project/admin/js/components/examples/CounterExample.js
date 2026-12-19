import { h, mount } from "../../lib/dom.js";
import Counter from "./Counter.js";
import CounterStatus from "./CounterStatus.js";

// The state (count) lives here. When it changes, the parts that show it are drawn again.
export default function CounterExample() {
  let count = 0;
  const holder = h("div");

  function draw() {
    mount(
      holder,
      Counter({ count, onIncrement: () => { count++; draw(); }, onDecrement: () => { count--; draw(); } }),
      CounterStatus({ count })
    );
  }
  draw();

  return h("div", {}, h("h2", {}, "Counter Example"), h("p", { className: "muted" }, "State kept in a variable, the view is drawn again after each change."), holder);
}
