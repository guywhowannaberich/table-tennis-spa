import { t } from "../i18n/i18n.js";
import { getUpcoming } from "../services/tournamentService.js";

// 2.13 Footer — массиваас үүсгэж, хэл солигдоход дахин зурагдана.
const MENU = [
  { href: "#/home", key: "nav.home" },
  { href: "#/tournaments", key: "nav.tournaments" },
  { href: "#/players", key: "nav.players" },
  { href: "#/contact", key: "nav.contact" },
  { href: "#/register", key: "header.register" },
  { href: "#/profile", key: "nav.profile" },
];

const TOOLS = [
  { href: "#/overview", key: "nav.overview", icon: "fa-map-location-dot" },
  { href: "#/calculator", key: "nav.calculator", icon: "fa-calculator" },
  { href: "#/guides", key: "nav.guides", icon: "fa-book-open" },
];

const links = (list) =>
  list.map((l) => `<a href="${l.href}">${l.icon ? `<i class="fas ${l.icon}"></i> ` : ""}${l.text ?? t(l.key)}</a>`).join("");

export function renderFooter() {
  const upcoming = getUpcoming()
    .slice(0, 4)
    .map((tr) => ({ href: `#/tournament?id=${tr.id}`, text: tr.name }));
  return `
    <div class="container app-footer-grid">
      <a class="app-footer-brand" href="#/home">
        <img src="./img/icon/logo.svg" alt="" width="52" height="52" />
        <span><strong>Ping Pong MN</strong><small>${t("brand.tagline")}</small></span>
      </a>
      <div>
        <p class="app-footer-title">${t("footer.menu")}</p>
        <nav class="app-footer-links is-two">${links(MENU)}</nav>
      </div>
      <div>
        <p class="app-footer-title">${t("footer.upcoming")}</p>
        <nav class="app-footer-links">${links(upcoming)}</nav>
      </div>
      <div>
        <p class="app-footer-title">${t("footer.tools")}</p>
        <nav class="app-footer-links">${links(TOOLS)}</nav>
        <p class="app-footer-note">${t("footer.note")}</p>
      </div>
    </div>
    <p class="app-footer-copy">${t("footer.copy", { year: new Date().getFullYear() })}</p>`;
}

export function mountFooter(el) {
  if (el) el.innerHTML = renderFooter();
}
