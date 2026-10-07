export function h(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs || {})) {
    if (value == null || value === false) continue;
    if (key === "class") node.className = String(value);
    else if (key === "dataset" && typeof value === "object") {
      for (const [name, item] of Object.entries(value)) node.dataset[name] = String(item);
    } else if (key.startsWith("on") && typeof value === "function") {
      node.addEventListener(key.slice(2).toLowerCase(), value);
    }     else if (key === "style" && typeof value === "object") {
      Object.assign(node.style, value);
    } else if (key === "value" && "value" in node) node.value = String(value);
    else if (key === "checked" && "checked" in node) node.checked = true;
    else if (key === "disabled" && "disabled" in node) node.disabled = true;
    else node.setAttribute(key, value === true ? "" : String(value));
  }
  const list = Array.isArray(children) ? children : [children];
  for (const child of list) {
    if (child == null || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}
