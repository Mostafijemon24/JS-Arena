const NS = "http://www.w3.org/2000/svg";

const PATHS = {
  home: "M4 11.5 12 4l8 7.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z",
  learn: "M12 3 20 7.5v9L12 21l-8-4.5v-9z",
  practice: "M12 3.5 20.5 12 12 20.5 3.5 12z",
  progress: "M5 19V11M12 19V5M19 19v-7",
  profile: "M12 12a3.2 3.2 0 1 0-3.2-3.2A3.2 3.2 0 0 0 12 12zm0 2c-3.4 0-6.5 1.7-6.5 3.6V19h13v-1.4C18.5 15.7 15.4 14 12 14z",
};

export function icon(name) {
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("icon");
  const path = document.createElementNS(NS, "path");
  path.setAttribute("d", PATHS[name] || PATHS.home);
  path.setAttribute("fill", name === "profile" ? "currentColor" : "none");
  path.setAttribute("stroke", "currentColor");
  path.setAttribute("stroke-width", name === "profile" ? "0" : "1.8");
  path.setAttribute("stroke-linecap", "round");
  path.setAttribute("stroke-linejoin", "round");
  svg.append(path);
  return svg;
}
