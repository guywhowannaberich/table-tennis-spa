import { loadMap } from "../services/dataService.js";
import { getClubs } from "../services/playerService.js";
import { getTournaments } from "../services/tournamentService.js";
import { AIMAGS } from "../data/categories.js";
import { t, loc } from "../i18n/i18n.js";

// 2.10 Газрын зураг — номын map.js (аймгийн SVG).
// map.svg-ийн аймаг бүр <path id="MN037" data-name="Darkhan-Uul">. Клуб, тэмцээний mapId-аар холбоно.
// Клубтэй аймгийг өнгөөр, бүртгэл нээлттэй тэмцээнтэй аймгийг тод өнгөөр будаж, тэмцээний байршилд
// анивчдаг цэг тавина. Hover/focus хийхэд нэр, тоо гарна; гараар (Tab + Enter) ч сонгож болно.
function buildIndex() {
  const index = new Map();
  const get = (id) => {
    if (!index.has(id)) index.set(id, { clubs: [], tournaments: [] });
    return index.get(id);
  };
  getClubs().forEach((c) => get(c.mapId).clubs.push(c));
  getTournaments().forEach((tr) => get(tr.mapId).tournaments.push(tr));
  return index;
}

export async function mountMap(container, onSelect) {
  container.innerHTML = await loadMap();
  const svg = container.querySelector("svg");
  svg.setAttribute("aria-label", t("ov.mapLabel"));
  const tooltip = document.getElementById("mapTooltip");
  const index = buildIndex();
  const NS = "http://www.w3.org/2000/svg";
  const pins = document.createElementNS(NS, "g");
  pins.setAttribute("class", "app-map-pins");

  svg.querySelectorAll("path[id]").forEach((path) => {
    const info = index.get(path.id);
    const name = loc(AIMAGS[path.id]) || path.dataset.name;
    path.dataset.label = name;
    if (!info) return;
    const hasOpen = info.tournaments.some((tr) => tr.status === "open");
    path.classList.add(hasOpen ? "is-open" : "is-has");
    path.setAttribute("tabindex", "0");
    path.setAttribute("role", "button");
    path.setAttribute("aria-label", `${name}: ${tipText(info)}`);

    // Тэмцээнтэй аймгийн голд тоотой цэг
    if (info.tournaments.length) {
      const box = path.getBBox();
      const g = document.createElementNS(NS, "g");
      g.setAttribute("transform", `translate(${box.x + box.width / 2} ${box.y + box.height / 2})`);
      g.setAttribute("class", hasOpen ? "app-pin is-open" : "app-pin");
      g.innerHTML = `<circle class="app-pin-pulse" r="14"></circle><circle r="11"></circle><text y="4" text-anchor="middle">${info.tournaments.length}</text>`;
      pins.appendChild(g);
    }
  });
  svg.appendChild(pins);

  function tipText(info) {
    return `${t("ov.tipClubs", { count: info.clubs.length })} · ${t("ov.tipTournaments", { count: info.tournaments.length })}`;
  }

  function showTip(path, x, y) {
    const info = index.get(path.id);
    if (!info) return hideTip();
    tooltip.innerHTML = `<strong>${path.dataset.label}</strong><span>${tipText(info)}</span>`;
    const box = tooltip.parentElement.getBoundingClientRect();
    tooltip.style.left = `${Math.min(x - box.left + 12, box.width - 190)}px`;
    tooltip.style.top = `${y - box.top + 12}px`;
    tooltip.hidden = false;
  }
  const hideTip = () => (tooltip.hidden = true);
  const select = (path) => {
    const info = path && index.get(path.id);
    if (info) onSelect(path.id, path.dataset.label, info);
  };

  svg.addEventListener("mousemove", (e) => {
    const path = e.target.closest("path.is-has, path.is-open");
    path ? showTip(path, e.clientX, e.clientY) : hideTip();
  });
  svg.addEventListener("mouseleave", hideTip);
  svg.addEventListener("click", (e) => select(e.target.closest("path.is-has, path.is-open")));
  svg.addEventListener("focusin", (e) => {
    const path = e.target.closest("path[tabindex]");
    if (!path) return;
    const r = path.getBoundingClientRect();
    showTip(path, r.left + r.width / 2, r.top + r.height / 2);
  });
  svg.addEventListener("focusout", hideTip);
  svg.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      select(e.target.closest("path[tabindex]"));
    }
  });

  return { aimags: index.size };
}
