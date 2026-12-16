import { getTournaments, getUpcoming } from "../services/tournamentService.js";
import { getPlayers, getClubs } from "../services/playerService.js";
import { getUser } from "../fn/auth.js";
import { getEntrants } from "../fn/registration.js";
import { renderTournamentCard } from "../components/tournamentCard.js";
import { bindGallery } from "../components/imageModal.js";
import { avatar, startCountdowns } from "../components/ui.js";
import { fmtRange, fmtNum } from "../fn/format.js";
import { t } from "../i18n/i18n.js";

// Нүүр хуудас:
//   hero (ширээн дээр бөмбөг ойдог хөдөлгөөнт зураг) → дараагийн тэмцээний тоолуур →
//   бүртгэл нээлттэй тэмцээнүүд → чансааны тэргүүлэгчид (тугны тавцан) → 3 алхам → хэрэгслүүд → бүртгүүлэх.
const TOOLS = [
  { href: "#/overview", icon: "fa-map-location-dot", title: "nav.overview", text: "home.tool.map" },
  { href: "#/calculator", icon: "fa-calculator", title: "nav.calculator", text: "home.tool.calc" },
  { href: "#/guides", icon: "fa-book-open", title: "nav.guides", text: "home.tool.guides" },
  { href: "#/players", icon: "fa-ranking-star", title: "nav.players", text: "home.tool.players" },
];

export function renderHomePage() {
  const app = document.getElementById("app");
  const user = getUser();
  const all = getTournaments();
  const players = getPlayers();
  const upcoming = getUpcoming();
  const open = upcoming.filter((tr) => tr.status === "open");
  const next = upcoming[0];

  // Тоон үзүүлэлтийг өгөгдлөөс тоолно (гараар бичихгүй)
  const entries = all.reduce((sum, tr) => sum + tr.categories.reduce((s, c) => s + getEntrants(tr, c.id).total, 0), 0);
  const prize = open.reduce((s, tr) => s + tr.prize, 0);
  const stats = [
    [all.length, t("home.stat.tournaments")],
    [open.length, t("home.stat.open")],
    [entries, t("home.stat.entries")],
    [getClubs().length, t("home.stat.clubs")],
  ]
    .map(([v, l]) => `<div class="app-stat"><strong data-count="${v}">${v}</strong><span>${l}</span></div>`)
    .join("");

  const [p1, p2, p3, ...rest] = players.slice(0, 8);
  const podium = [p2, p1, p3]
    .filter(Boolean)
    .map(
      (p) => `
      <a class="app-podium-item is-${p.place}" href="#/player?id=${p.id}">
        ${avatar(p.name, null, "is-large")}
        <strong>${p.name}</strong>
        <small>${p.club?.name || ""}</small>
        <span class="app-podium-step"><b>${p.place}</b><em>${fmtNum(p.rating)}</em></span>
      </a>`
    )
    .join("");
  const list = rest
    .map(
      (p) => `
      <a class="app-rank-row" href="#/player?id=${p.id}">
        <b>${p.place}</b>${avatar(p.name)}<span>${p.name}<small>${p.club?.name || ""}</small></span><em>${fmtNum(p.rating)}</em>
      </a>`
    )
    .join("");

  const tools = TOOLS.map(
    (tool) => `
      <a class="app-tool" href="${tool.href}">
        <span class="app-tool-icon"><i class="fas ${tool.icon}"></i></span>
        <strong>${t(tool.title)}</strong>
        <span>${t(tool.text)}</span>
      </a>`
  ).join("");

  const steps = [1, 2, 3]
    .map(
      (n) => `
      <div class="app-step">
        <span class="app-step-n">${n}</span>
        <i class="fas ${["fa-user-plus", "fa-table-tennis-paddle-ball", "fa-ticket"][n - 1]}"></i>
        <strong>${t(`home.step${n}`)}</strong>
        <p>${t(`home.step${n}Text`)}</p>
      </div>`
    )
    .join("");

  const join = user
    ? { title: t("home.profileTitle", { name: user.name }), text: t("home.profileText"), href: "#/profile", btn: t("home.profileBtn") }
    : { title: t("home.joinTitle"), text: t("home.joinText"), href: "#/register", btn: t("home.joinBtn") };

  app.innerHTML = `
    <div class="app-home">
      <!-- 1. Hero -->
      <section class="app-hero">
        <div class="container app-hero-grid">
          <div class="app-hero-text">
            <span class="app-kicker"><i class="fas fa-bolt"></i> ${t("home.kicker", { count: open.length })}</span>
            <h1>${t("home.heroTitle")}</h1>
            <p>${t("home.heroText", { prize: fmtNum(prize) })}</p>
            <div class="buttons">
              <a class="button is-primary is-medium" href="#/tournaments?status=open"><span class="icon"><i class="fas fa-trophy"></i></span><span>${t("home.heroBtn")}</span></a>
              <a class="button is-medium app-btn-ghost" href="${user ? "#/profile" : "#/register"}">${user ? t("home.profileBtn") : t("header.register")}</a>
            </div>
          </div>
          <div class="app-hero-art" aria-hidden="true">
            <div class="app-table3d">
              <div class="app-table-top"><span class="app-table-line"></span><span class="app-table-net"></span></div>
              <span class="app-paddle is-left"></span>
              <span class="app-paddle is-right"></span>
              <span class="app-ball"></span>
              <span class="app-ball-shadow"></span>
            </div>
          </div>
        </div>
        <div class="container"><div class="app-stats">${stats}</div></div>
      </section>

      <!-- 2. Дараагийн тэмцээний тоолуур -->
      ${next ? `
      <section class="app-band app-next" style="--accent:${next.color}">
        <div class="container app-next-grid">
          <div>
            <p class="app-kicker">${t("home.nextTitle")}</p>
            <h2><a href="#/tournament?id=${next.id}">${next.name}</a></h2>
            <p class="app-next-meta"><i class="fas fa-calendar-days"></i> ${fmtRange(next.start, next.end)} · <i class="fas fa-location-dot"></i> ${next.city}</p>
          </div>
          <div class="app-countdown" data-countdown="${next.start}"></div>
          <a class="button is-white" href="#/tournament?id=${next.id}">${next.status === "open" ? t("tr.registerBtn") : t("tr.detailsBtn")}</a>
        </div>
      </section>` : ""}

      <!-- 3. Бүртгэл нээлттэй тэмцээнүүд -->
      <section class="section">
        <div class="container">
          <div class="app-section-head">
            <div><h2 class="app-display">${t("home.openTitle")}</h2><p class="app-subtitle">${t("home.openText")}</p></div>
            <a class="button is-light" href="#/tournaments">${t("home.allBtn")} <i class="fas fa-arrow-right ml-2"></i></a>
          </div>
          <div class="app-grid">${(open.length ? open : upcoming).slice(0, 3).map(renderTournamentCard).join("")}</div>
        </div>
      </section>

      <!-- 4. Чансааны тэргүүлэгчид -->
      <section class="section app-band-dark">
        <div class="container">
          <div class="app-section-head">
            <div><h2 class="app-display">${t("home.rankTitle")}</h2><p class="app-subtitle">${t("home.rankText")}</p></div>
            <a class="button is-white is-outlined" href="#/players">${t("home.rankBtn")} <i class="fas fa-arrow-right ml-2"></i></a>
          </div>
          <div class="columns is-vcentered">
            <div class="column is-7"><div class="app-podium">${podium}</div></div>
            <div class="column is-5"><div class="app-rank-list">${list}</div></div>
          </div>
        </div>
      </section>

      <!-- 5. Хэрхэн бүртгүүлэх вэ -->
      <section class="section">
        <div class="container has-text-centered">
          <h2 class="app-display">${t("home.stepsTitle")}</h2>
          <div class="app-steps">${steps}</div>
        </div>
      </section>

      <!-- 6. Хэрэгслүүд -->
      <section class="section app-band-soft">
        <div class="container">
          <h2 class="app-display">${t("home.toolsTitle")}</h2>
          <div class="app-tools">${tools}</div>
        </div>
      </section>

      <!-- 7. Бүртгүүлэх -->
      <section class="app-join">
        <div class="container">
          <h2>${join.title}</h2>
          <p>${join.text}</p>
          <a class="button is-white is-medium" href="${join.href}">${join.btn}</a>
        </div>
      </section>
    </div>`;

  bindGallery(app, (id) => all.find((tr) => tr.id === id));
  startCountdowns();
  animateCounters(app);
}

// Тоон үзүүлэлтийг 0-ээс өсгөж харуулна (дэлгэцэнд харагдах үед)
function animateCounters(root) {
  const els = root.querySelectorAll("[data-count]");
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  els.forEach((el) => {
    const end = Number(el.dataset.count);
    const t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / 900);
      el.textContent = Math.round(end * (1 - (1 - k) ** 3));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}
