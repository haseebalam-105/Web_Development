import { h } from "../../lib/dom.js";
import store from "../../store/index.js";
import { setMenuColor } from "../../store/actions/theme.actions.js";

const COLORS = [
  ["Black", "#111111"],
  ["Plum", "#6b21a8"],
  ["Blue", "#1d4ed8"],
  ["Green", "#166534"],
  ["Red", "#b91c1c"],
];

// Changes the colour of the menu through the store: dispatch(action) -> reducer -> new state -> menu is drawn again
export default function MenuColorChanger() {
  const select = h(
    "select",
    {
      id: "menu-color",
      onchange: (event) => store.dispatch(setMenuColor(event.target.value)),
    },
    COLORS.map(([label, value]) => h("option", { value, selected: store.getState().theme.menuColor === value }, label))
  );

  return h(
    "div",
    {},
    h("h2", {}, "Store Example"),
    h("p", { className: "muted" }, "The chosen colour is saved in the store (state.theme.menuColor). The menu reads it from there."),
    h("div", { className: "field" }, h("label", { for: "menu-color" }, "Menu colour"), select)
  );
}
