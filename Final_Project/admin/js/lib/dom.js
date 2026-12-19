// h("div", { className: "box", onclick: fn }, "text", childElement)  ->  a real DOM element.
// Text is always added as a text node (never as HTML), so nothing typed by a user can inject HTML.
export function h(tag, props = {}, ...children) {
  const element = document.createElement(tag);
  for (const [key, value] of Object.entries(props || {})) {
    if (value === undefined || value === null || value === false) continue;
    if (key === "className") element.className = value;
    else if (key === "style" && typeof value === "object") Object.assign(element.style, value);
    else if (key.startsWith("on") && typeof value === "function") element.addEventListener(key.slice(2), value);
    else if (key === "value" || key === "checked" || key === "disabled" || key === "selected") element[key] = value;
    else element.setAttribute(key, value === true ? "" : value);
  }
  appendChildren(element, children);
  return element;
}

function appendChildren(element, children) {
  for (const child of children.flat()) {
    if (child === null || child === undefined || child === false) continue;
    element.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
}

// empties a container and puts new content in it
export function mount(container, ...children) {
  container.replaceChildren();
  appendChildren(container, children);
}

export const imageUrl = (file) => "/images/uploaded/" + encodeURIComponent(file);
export const formatPrice = (price) => "Rs. " + Number(price).toLocaleString("en-US");
