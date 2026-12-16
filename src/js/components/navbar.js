import { getUser, logout } from "../fn/auth.js";
import { getMyEntries } from "../fn/registration.js";
import { escapeHtml } from "../fn/escapeHtml.js";
import { t, getLang, setLang } from "../i18n/i18n.js";
import { currentTheme, toggleTheme } from "../fn/theme.js";

// Дээд цэс. Цэсийн мөрүүдийг NAV_ITEMS массиваас үүсгэнэ.
const NAV_ITEMS = [
  { href: "#/home", key: "nav.home", icon: "fa-house" },
  { href: "#/tournaments", key: "nav.tournaments", icon: "fa-trophy" },
  { href: "#/players", key: "nav.players", icon: "fa-ranking-star" },
  { href: "#/overview", key: "nav.overview", icon: "fa-map-location-dot" },
  { href: "#/calculator", key: "nav.calculator", icon: "fa-calculator" },
  { href: "#/guides", key: "nav.guides", icon: "fa-book-open" },
  { href: "#/contact", key: "nav.contact", icon: "fa-envelope" },
];

let root = null;

// 2 давхар толгой:
//   1) дээд мөр: зүүнд хайлт, голд лого, баруунд хэл + горим + нэвтрэх хэсэг
//   2) цэсний зурвас (доош гүйлгэхэд дээрээ наалдаж үлдэнэ)
export function renderNavbar() {
  const links = NAV_ITEMS.map(
    (item) => `<a class="navbar-item" href="${item.href}"><i class="fas ${item.icon}"></i><span>${t(item.key)}</span></a>`
  ).join("");
  const other = getLang() === "mn" ? "en" : "mn";

  return `
    <header class="app-header">
      <div class="container app-topbar">
        <button class="app-top-btn" id="searchToggle" type="button" aria-label="${t("header.search")}" title="${t("header.search")}">
          <i class="fas fa-magnifying-glass"></i>
        </button>
        <a class="app-logo" href="#/home">
          <img src="./img/icon/logo.svg" alt="" width="46" height="46" />
          <span class="app-logo-text">
            <strong>Ping Pong <em>MN</em></strong>
            <small>${t("brand.tagline")}</small>
          </span>
        </a>
        <div class="app-top-right">
          <button class="app-top-btn app-lang" id="langToggle" type="button" data-lang="${other}" title="${t("header.lang")}">
            <i class="fas fa-globe"></i><span>${other.toUpperCase()}</span>
          </button>
          <button class="app-top-btn" id="themeToggle" type="button">${themeIcon()}</button>
          <div class="app-auth" id="authArea">${renderAuthArea()}</div>
          <button class="navbar-burger" type="button" aria-label="${t("nav.menu")}" aria-expanded="false">
            <span aria-hidden="true"></span><span aria-hidden="true"></span><span aria-hidden="true"></span><span aria-hidden="true"></span>
          </button>
        </div>
      </div>
      <nav class="app-navbar" id="topNavbar" aria-label="${t("nav.menu")}">
        <div class="container app-navbar-links">${links}</div>
      </nav>
    </header>
  `;
}

// нэвтрээгүй — "Нэвтрэх" + "Бүртгүүлэх"; нэвтэрсэн — зураг, нэр, бүртгэлийн тоо + "Гарах"
function renderAuthArea() {
  const user = getUser();
  if (!user) {
    return `
      <a class="app-login-link" href="#/login"><i class="fas fa-circle-user"></i><span>${t("header.login")}</span></a>
      <a class="button is-primary app-register-btn" href="#/register">${t("header.register")}</a>`;
  }
  const count = getMyEntries().length;
  const avatar = user.photo ? `<img class="app-nav-avatar" src="${user.photo}" alt="" />` : `<i class="fas fa-circle-user"></i>`;
  return `
    <a class="app-login-link app-user" href="#/profile" title="${t("nav.profile")}">
      ${avatar}<span>${escapeHtml(user.name.split(" ").pop())}</span>
      ${count ? `<span class="app-badge" title="${t("prof.myEntries")}">${count}</span>` : ""}
    </a>
    <button class="button is-small app-logout" id="logoutBtn" type="button" title="${t("header.logout")}">
      <span class="icon"><i class="fas fa-right-from-bracket"></i></span><span>${t("header.logout")}</span>
    </button>`;
}

function refreshAuthArea() {
  const area = document.getElementById("authArea");
  if (!area) return;
  area.innerHTML = renderAuthArea();
  document.getElementById("logoutBtn")?.addEventListener("click", () => {
    logout();
    window.location.hash = "#/home";
  });
}

function setMenuOpen(open) {
  const burger = document.querySelector(".app-header .navbar-burger");
  const menu = document.getElementById("topNavbar");
  if (!burger || !menu) return;
  burger.classList.toggle("is-active", open);
  menu.classList.toggle("is-active", open);
  burger.setAttribute("aria-expanded", String(open));
}

function initMenu() {
  const burger = document.querySelector(".app-header .navbar-burger");
  const menu = document.getElementById("topNavbar");
  burger?.addEventListener("click", () => setMenuOpen(!menu.classList.contains("is-active")));
  menu?.addEventListener("click", (e) => {
    if (e.target.closest("a")) setMenuOpen(false);
  });
}

// Одоогийн хуудасны цэсийг тодруулна. Дэд хуудас (#/tournament) нь эх цэсээ (#/tournaments) тодруулна.
const PARENT = { "#/tournament": "#/tournaments", "#/player": "#/players" };
export function setActiveNavLink(hash) {
  const target = PARENT[hash] || hash;
  document.querySelectorAll("#topNavbar .navbar-item").forEach((a) => {
    const on = a.getAttribute("href") === target;
    a.classList.toggle("is-active", on);
    if (on) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
}

// 🔍 товч → Тэмцээн хуудасны хайлтын талбар руу шилжиж, курсорыг тэнд тавина.
function focusPageSearch() {
  const input = document.getElementById("searchInput");
  if (!input) return false;
  input.scrollIntoView({ block: "center", behavior: "smooth" });
  input.focus({ preventScroll: true });
  return true;
}

function initSearch() {
  document.getElementById("searchToggle")?.addEventListener("click", () => {
    if (focusPageSearch()) return;
    window.location.hash = "#/tournaments";
    window.addEventListener("hashchange", () => setTimeout(focusPageSearch, 0), { once: true });
  });
}

const themeIcon = () => `<i class="fas ${currentTheme() === "dark" ? "fa-sun" : "fa-moon"}"></i>`;
function syncThemeButton() {
  const btn = document.getElementById("themeToggle");
  if (!btn) return;
  const label = t(currentTheme() === "dark" ? "header.themeLight" : "header.themeDark");
  btn.innerHTML = themeIcon();
  btn.title = label;
  btn.setAttribute("aria-label", label);
}

function bindAll() {
  initMenu();
  initSearch();
  document.getElementById("langToggle")?.addEventListener("click", (e) => setLang(e.currentTarget.dataset.lang));
  document.getElementById("themeToggle")?.addEventListener("click", toggleTheme);
  syncThemeButton();
  refreshAuthArea();
}

// Хэл солигдоход app.js үүнийг дуудна
export function renderNavbarInto() {
  if (!root) return;
  root.innerHTML = renderNavbar();
  bindAll();
  setActiveNavLink(window.location.hash.split("?")[0]);
}

// Window-ийн listener-уудыг нэг л удаа бүртгэнэ
export function mountNavbar(el) {
  if (!el) return;
  root = el;
  root.innerHTML = renderNavbar();
  bindAll();
  window.addEventListener("auth-change", refreshAuthArea);
  window.addEventListener("entries-change", refreshAuthArea);
  window.addEventListener("theme-change", syncThemeButton);
  window.addEventListener("resize", () => {
    if (window.innerWidth > 1023) setMenuOpen(false);
  });
  // Доош гүйлгэхэд дээд мөрийг нууж, цэсийн зурвасыг үлдээнэ
  let last = 0;
  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    document.querySelector(".app-header")?.classList.toggle("is-compact", y > 80 && y > last);
    last = y;
  }, { passive: true });
}
