import { renderSidebarPageLayout } from "../layouts/sidebarPageLayout.js";
import { renderTable, sortRows } from "../layouts/tableLayout.js";
import { getPlayers, getClubs } from "../services/playerService.js";
import { bindSidebar } from "../fn/sidebarEvents.js";
import { matches } from "../fn/search.js";
import { getParams, setParams } from "../fn/params.js";
import { fmtNum } from "../fn/format.js";
import { escapeHtml } from "../fn/escapeHtml.js";
import { avatar } from "../components/ui.js";
import { RANKS } from "../data/categories.js";
import { t } from "../i18n/i18n.js";

// Тамирчдын чансаа (2.7): хүйс, цол, клуб, гарын шүүлтүүр; хайлт; эрэмбэлэх хүснэгт эсвэл карт.
export function renderPlayersPage() {
  const app = document.getElementById("app");
  const all = getPlayers();
  const p = getParams();
  const state = {
    gender: ["m", "f"].includes(p.gender) ? p.gender : "",
    rank: p.rank || "",
    club: p.club || "",
    hand: ["R", "L"].includes(p.hand) ? p.hand : "",
    q: p.q || "",
    view: p.view === "cards" ? "cards" : "table",
    sort: p.sort ? { key: p.sort, dir: p.dir === "ascending" ? "ascending" : "descending" } : { key: "rating", dir: "descending" },
  };
  const option = (value, label, current) => `<option value="${value}" ${value === current ? "selected" : ""}>${label}</option>`;
  const seg = (name, values) => `
    <div class="buttons has-addons app-seg" data-seg="${name}">
      ${values.map(([v, l]) => `<button type="button" class="button is-small ${state[name] === v ? "is-primary" : ""}" data-v="${v}">${l}</button>`).join("")}
    </div>`;

  const sidebar = `
    <p class="menu-label">${t("pl.gender")}</p>
    ${seg("gender", [["", t("tr.all")], ["m", t("pl.men")], ["f", t("pl.women")]])}
    <p class="menu-label">${t("pl.rank")}</p>
    <div class="select is-fullwidth mb-4"><select id="rankSelect">${option("", t("tr.all"), state.rank)}${RANKS.filter((r) => r !== "none").map((r) => option(r, t("rank." + r), state.rank)).join("")}</select></div>
    <p class="menu-label">${t("pl.club")}</p>
    <div class="select is-fullwidth mb-4"><select id="clubSelect">${option("", t("tr.all"), state.club)}${getClubs().map((c) => option(c.id, c.name, state.club)).join("")}</select></div>
    <p class="menu-label">${t("pl.hand")}</p>
    ${seg("hand", [["", t("tr.all")], ["R", t("hand.R")], ["L", t("hand.L")]])}`;

  const main = `
    <div class="app-toolbar">
      <div class="control has-icons-left app-search">
        <input id="searchInput" class="input" type="search" value="${escapeHtml(state.q)}" placeholder="${t("pl.searchPh")}" />
        <span class="icon is-left"><i class="fas fa-magnifying-glass"></i></span>
      </div>
      <div class="buttons has-addons app-view-toggle">
        <button class="button ${state.view === "table" ? "is-primary" : ""}" data-view="table" type="button" title="${t("tr.viewTable")}"><i class="fas fa-list"></i></button>
        <button class="button ${state.view === "cards" ? "is-primary" : ""}" data-view="cards" type="button" title="${t("tr.viewCards")}"><i class="fas fa-grip"></i></button>
      </div>
    </div>
    <p class="app-count" id="resultCount"></p>
    <div id="results"></div>`;

  app.innerHTML = renderSidebarPageLayout({
    pageId: "players",
    pageTitle: t("title.players"),
    pageSubtitle: t("pl.subtitle"),
    sidebarContent: sidebar,
    mainContent: main,
    sidebarLabel: t("tr.filters"),
  });
  bindSidebar();
  const results = document.getElementById("results");

  const value = (r, k) => (k === "name" ? r.name : k === "club" ? r.club?.name || "" : r[k]);

  function draw() {
    const list = sortRows(
      all.filter(
        (x) =>
          (!state.gender || x.gender === state.gender) &&
          (!state.rank || x.rank === state.rank) &&
          (!state.club || x.clubId === state.club) &&
          (!state.hand || x.hand === state.hand) &&
          matches(x.searchText, state.q)
      ),
      state.sort,
      value
    );
    setParams({ ...state, view: state.view === "cards" ? "cards" : "", sort: state.sort.key === "rating" && state.sort.dir === "descending" ? "" : state.sort.key, dir: state.sort.key === "rating" && state.sort.dir === "descending" ? "" : state.sort.dir });
    document.getElementById("resultCount").textContent = t("pl.count", { count: list.length });

    if (state.view === "cards") {
      results.innerHTML = list.length
        ? `<div class="app-grid is-4">${list
            .map(
              (x) => `
            <a class="app-pcard" href="#/player?id=${x.id}">
              <span class="app-pcard-place">#${x.place}</span>
              ${avatar(x.name, null, "is-large")}
              <strong>${x.name}</strong>
              <small>${x.club?.name || ""}</small>
              <span class="tag is-light">${t("rank." + x.rank)}</span>
              <span class="app-pcard-rating">${fmtNum(x.rating)}</span>
              <span class="app-pcard-bar"><span style="width:${x.winRate}%"></span></span>
              <small>${t("pl.winRate")}: ${x.winRate}%</small>
            </a>`
            )
            .join("")}</div>`
        : `<p class="has-text-grey">${t("pl.empty")}</p>`;
      return;
    }

    results.innerHTML = renderTable({
      sort: state.sort,
      rows: list,
      empty: t("pl.empty"),
      columns: [
        { key: "place", label: "#", sortable: true, render: (x) => `<strong>${x.place}</strong>` },
        { key: "name", label: t("tr.col.player"), sortable: true, render: (x) => `<a class="app-cell-player" href="#/player?id=${x.id}">${avatar(x.name)}<span><strong>${x.name}</strong><small>${t("gender." + x.gender)} · ${x.age} ${t("pl.yrs")}</small></span></a>` },
        { key: "club", label: t("tr.col.club"), sortable: true, render: (x) => x.club?.name || "—" },
        { key: "rank", label: t("pl.rank"), render: (x) => `<span class="tag is-light">${t("rank." + x.rank)}</span>` },
        { key: "hand", label: t("pl.hand"), render: (x) => t("hand." + x.hand) },
        { key: "winRate", label: t("pl.winRate"), sortable: true, className: "has-text-right", render: (x) => `${x.winRate}%` },
        { key: "rating", label: t("tr.col.rating"), sortable: true, className: "has-text-right", render: (x) => `<span class="app-rating-pill">${fmtNum(x.rating)}</span>` },
      ],
    });
    results.querySelectorAll("[data-sort]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const key = btn.dataset.sort;
        state.sort = { key, dir: state.sort.key === key && state.sort.dir === "descending" ? "ascending" : "descending" };
        draw();
      })
    );
  }

  app.querySelectorAll("[data-seg]").forEach((group) =>
    group.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-v]");
      if (!btn) return;
      state[group.dataset.seg] = btn.dataset.v;
      group.querySelectorAll("[data-v]").forEach((b) => b.classList.toggle("is-primary", b === btn));
      draw();
    })
  );
  document.getElementById("rankSelect").addEventListener("change", (e) => ((state.rank = e.target.value), draw()));
  document.getElementById("clubSelect").addEventListener("change", (e) => ((state.club = e.target.value), draw()));
  document.getElementById("searchInput").addEventListener("input", (e) => ((state.q = e.target.value), draw()));
  app.querySelectorAll("[data-view]").forEach((btn) =>
    btn.addEventListener("click", () => {
      state.view = btn.dataset.view;
      app.querySelectorAll("[data-view]").forEach((b) => b.classList.toggle("is-primary", b === btn));
      draw();
    })
  );
  draw();
}
