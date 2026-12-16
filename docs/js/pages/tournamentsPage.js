import { renderSidebarPageLayout } from "../layouts/sidebarPageLayout.js";
import { renderTable, sortRows } from "../layouts/tableLayout.js";
import { renderNotification } from "../layouts/notificationLayout.js";
import { renderTournamentCard } from "../components/tournamentCard.js";
import { bindGallery } from "../components/imageModal.js";
import { statusTag } from "../components/ui.js";
import { getTournaments } from "../services/tournamentService.js";
import { getEntrants } from "../fn/registration.js";
import { bindSidebar } from "../fn/sidebarEvents.js";
import { matches } from "../fn/search.js";
import { getParams, setParams } from "../fn/params.js";
import { fmtRange, fmtMoney } from "../fn/format.js";
import { escapeHtml } from "../fn/escapeHtml.js";
import { CATEGORIES, LEVELS, AIMAGS } from "../data/categories.js";
import { t, loc } from "../i18n/i18n.js";

// Тэмцээнүүд хуудас (2.7): зүүн талд төлөв/түвшин/аймаг/төрлийн шүүлтүүр, баруун талд хайлт,
// "Карт / Хүснэгт" харагдац, эрэмбэлэлт. Бүх сонголт URL-д хадгалагдана (?status=open&view=table).
const STATUSES = ["all", "open", "soon", "closed", "live", "finished"];

export function renderTournamentsPage() {
  const app = document.getElementById("app");
  const all = getTournaments();
  const p = getParams();
  const state = {
    status: STATUSES.includes(p.status) ? p.status : "all",
    level: p.level || "",
    aimag: p.aimag || "",
    cat: p.cat || "",
    q: p.q || "",
    view: p.view === "table" ? "table" : "cards",
    sort: p.sort ? { key: p.sort, dir: p.dir === "descending" ? "descending" : "ascending" } : { key: "start", dir: "ascending" },
  };

  const count = (s) => (s === "all" ? all.length : all.filter((tr) => tr.status === s).length);
  const aimags = [...new Set(all.map((tr) => tr.mapId))];
  const cats = [...new Set(all.flatMap((tr) => tr.categories.map((c) => c.id)))];
  const option = (value, label, current) => `<option value="${value}" ${value === current ? "selected" : ""}>${label}</option>`;

  const sidebar = `
    <p class="menu-label">${t("tr.filterStatus")}</p>
    <ul class="menu-list app-status-menu">
      ${STATUSES.map((s) => `<li><a href="#" data-status="${s}" class="${s === state.status ? "is-active" : ""}">
        <span>${s === "all" ? t("tr.all") : t("status." + s)}</span><span class="tag is-rounded">${count(s)}</span></a></li>`).join("")}
    </ul>
    <p class="menu-label">${t("tr.filterLevel")}</p>
    <div class="select is-fullwidth mb-4"><select id="levelSelect">
      ${option("", t("tr.all"), state.level)}${LEVELS.map((l) => option(l, t("level." + l), state.level)).join("")}
    </select></div>
    <p class="menu-label">${t("tr.filterAimag")}</p>
    <div class="select is-fullwidth mb-4"><select id="aimagSelect">
      ${option("", t("tr.all"), state.aimag)}${aimags.map((id) => option(id, loc(AIMAGS[id]), state.aimag)).join("")}
    </select></div>
    <p class="menu-label">${t("tr.filterCat")}</p>
    <div class="select is-fullwidth mb-4"><select id="catSelect">
      ${option("", t("tr.all"), state.cat)}${cats.map((c) => option(c, t(CATEGORIES[c].key), state.cat)).join("")}
    </select></div>
    <button class="button is-small is-light is-fullwidth" id="resetFilters" type="button"><span class="icon"><i class="fas fa-rotate-left"></i></span><span>${t("tr.reset")}</span></button>`;

  const main = `
    <div class="app-toolbar">
      <div class="control has-icons-left app-search">
        <input id="searchInput" class="input" type="search" value="${escapeHtml(state.q)}" placeholder="${t("tr.searchPh")}" />
        <span class="icon is-left"><i class="fas fa-magnifying-glass"></i></span>
      </div>
      <div class="select"><select id="sortSelect">
        ${[["start", "ascending"], ["start", "descending"], ["fee", "ascending"], ["prize", "descending"]]
          .map(([k, d]) => `<option value="${k}|${d}" ${state.sort.key === k && state.sort.dir === d ? "selected" : ""}>${t(`tr.sort.${k}.${d}`)}</option>`)
          .join("")}
      </select></div>
      <div class="buttons has-addons app-view-toggle">
        <button class="button ${state.view === "cards" ? "is-primary is-selected" : ""}" data-view="cards" type="button" title="${t("tr.viewCards")}"><i class="fas fa-grip"></i></button>
        <button class="button ${state.view === "table" ? "is-primary is-selected" : ""}" data-view="table" type="button" title="${t("tr.viewTable")}"><i class="fas fa-list"></i></button>
      </div>
    </div>
    <p class="app-count" id="resultCount"></p>
    <div id="results"></div>`;

  app.innerHTML = renderSidebarPageLayout({
    pageId: "tournaments",
    pageTitle: t("title.tournaments"),
    pageSubtitle: t("tr.subtitle"),
    sidebarContent: sidebar,
    mainContent: main,
    sidebarLabel: t("tr.filters"),
  });
  bindSidebar();

  const results = document.getElementById("results");

  function filtered() {
    const list = all.filter(
      (tr) =>
        (state.status === "all" || tr.status === state.status) &&
        (!state.level || tr.level === state.level) &&
        (!state.aimag || tr.mapId === state.aimag) &&
        (!state.cat || tr.categories.some((c) => c.id === state.cat)) &&
        matches(tr.searchText, state.q)
    );
    return sortRows(list, state.sort);
  }

  function draw() {
    const list = filtered();
    setParams({
      status: state.status === "all" ? "" : state.status,
      level: state.level,
      aimag: state.aimag,
      cat: state.cat,
      q: state.q,
      view: state.view === "table" ? "table" : "",
      sort: state.sort.key === "start" && state.sort.dir === "ascending" ? "" : state.sort.key,
      dir: state.sort.key === "start" && state.sort.dir === "ascending" ? "" : state.sort.dir,
    });
    document.getElementById("resultCount").textContent = t("tr.count", { count: list.length });

    if (!list.length) {
      results.innerHTML = renderNotification(t("tr.empty"), "warning");
      return;
    }
    if (state.view === "cards") {
      results.innerHTML = `<div class="app-grid">${list.map(renderTournamentCard).join("")}</div>`;
      bindGallery(results, (id) => all.find((tr) => tr.id === id));
      return;
    }
    results.innerHTML = renderTable({
      sort: state.sort,
      rows: list,
      columns: [
        { key: "name", label: t("tr.col.name"), sortable: true, render: (tr) => `<a href="#/tournament?id=${tr.id}"><strong>${tr.name}</strong></a><br><small class="has-text-grey">${t("level." + tr.level)}</small>` },
        { key: "start", label: t("tr.col.date"), sortable: true, render: (tr) => fmtRange(tr.start, tr.end) },
        { key: "city", label: t("tr.col.city"), sortable: true },
        { key: "status", label: t("tr.col.status"), render: (tr) => statusTag(tr.status) },
        { key: "fee", label: t("tr.col.fee"), sortable: true, className: "has-text-right", render: (tr) => fmtMoney(tr.fee) },
        { key: "prize", label: t("tr.col.prize"), sortable: true, className: "has-text-right", render: (tr) => fmtMoney(tr.prize) },
        {
          key: "entries",
          label: t("tr.col.entries"),
          className: "has-text-right",
          render: (tr) => tr.categories.reduce((s, c) => s + getEntrants(tr, c.id).total, 0),
        },
      ],
    });
    results.querySelectorAll("[data-sort]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const key = btn.dataset.sort;
        state.sort = { key, dir: state.sort.key === key && state.sort.dir === "ascending" ? "descending" : "ascending" };
        draw();
      })
    );
  }

  app.querySelectorAll("[data-status]").forEach((a) =>
    a.addEventListener("click", (e) => {
      e.preventDefault();
      state.status = a.dataset.status;
      app.querySelectorAll("[data-status]").forEach((x) => x.classList.toggle("is-active", x === a));
      draw();
    })
  );
  const onSelect = (id, key) => document.getElementById(id).addEventListener("change", (e) => {
    state[key] = e.target.value;
    draw();
  });
  onSelect("levelSelect", "level");
  onSelect("aimagSelect", "aimag");
  onSelect("catSelect", "cat");
  document.getElementById("sortSelect").addEventListener("change", (e) => {
    const [key, dir] = e.target.value.split("|");
    state.sort = { key, dir };
    draw();
  });
  document.getElementById("searchInput").addEventListener("input", (e) => {
    state.q = e.target.value;
    draw();
  });
  app.querySelectorAll("[data-view]").forEach((btn) =>
    btn.addEventListener("click", () => {
      state.view = btn.dataset.view;
      app.querySelectorAll("[data-view]").forEach((b) => b.classList.toggle("is-primary", b === btn));
      draw();
    })
  );
  document.getElementById("resetFilters").addEventListener("click", () => {
    window.location.hash = "#/tournaments?reset=1";
  });

  draw();
}
