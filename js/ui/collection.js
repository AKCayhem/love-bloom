/** The Collection panel: progress bar, world map and the list of languages. */
import { LAND_ROWS, LOCATIONS } from "../data/geo.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const $ = (id) => document.getElementById(id);

/**
 * @param languages      all languages
 * @param found          Set of found language indexes (kept up to date by the caller)
 * @param onSelectFound  called with a language index when a found language is tapped
 */
export function createCollection({ languages, found, onSelectFound }) {
  const total = languages.length;
  const panel = $("panel");

  drawLand();
  const pins = createPins();
  const chips = createChips();

  $("open").addEventListener("click", () => panel.classList.add("on"));
  $("close").addEventListener("click", closePanel);

  /** Draws the dotted world map from the compact LAND_ROWS bit rows. */
  function drawLand() {
    let path = "";
    LAND_ROWS.forEach((row, j) => {
      for (let q = 0; q < row.length; q++) {
        const bits = parseInt(row[q], 16);
        for (let b = 0; b < 4; b++) {
          if ((bits >> (3 - b)) & 1) path += `M${(q * 4 + b) * 3 + 1.5} ${j * 3 + 1.5}h.01`;
        }
      }
    });
    $("land").setAttribute("d", path);
  }

  function createPins() {
    return languages.map(({ name }, index) => {
      const [lat, lon] = LOCATIONS[name] || [0, 0];
      const circle = document.createElementNS(SVG_NS, "circle");
      circle.setAttribute("cx", lon + 180);
      circle.setAttribute("cy", 80 - lat);
      circle.setAttribute("r", 1.7);
      circle.appendChild(document.createElementNS(SVG_NS, "title"));
      circle.addEventListener("click", () => found.has(index) && onSelectFound(index));
      $("pins").appendChild(circle);
      return { index, circle };
    });
  }

  function createChips() {
    return languages
      .map((_, index) => index)
      .sort((a, b) => languages[a].name.localeCompare(languages[b].name))
      .map((index) => {
        const button = document.createElement("button");
        button.addEventListener("click", () => found.has(index) && onSelectFound(index));
        $("chips").appendChild(button);
        return { index, button };
      });
  }

  function closePanel() {
    panel.classList.remove("on");
  }

  /** Updates every part of the panel (and the top-left counter) from `found`. */
  function render() {
    for (const { index, button } of chips) {
      const isFound = found.has(index);
      button.className = "chip" + (isFound ? " f" : "");
      button.textContent = (isFound ? "" : "? ") + languages[index].name;
    }
    for (const { index, circle } of pins) {
      const isFound = found.has(index);
      circle.setAttribute("class", isFound ? "f" : "");
      circle.firstChild.textContent = isFound ? languages[index].name : "Not found yet";
    }
    $("nl").innerHTML = `${found.size} <i>/ ${total}</i>`;
    $("open").textContent = `Collection ${found.size}/${total}`;
    $("sum").textContent =
      `${found.size} of ${total} languages found. Greyed names are still hidden in the flower.`;
    $("bar").firstChild.style.width = `${(found.size / total) * 100}%`;
  }

  return { render, closePanel };
}
