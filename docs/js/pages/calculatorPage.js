import { renderPageLayout } from "../layouts/pageLayout.js";
import { renderTable } from "../layouts/tableLayout.js";
import { getPlayers } from "../services/playerService.js";
import { getUpcoming, getTournament } from "../services/tournamentService.js";
import { getUser } from "../fn/auth.js";
import { applyResults } from "../fn/rating.js";
import { getParams, setParams } from "../fn/params.js";
import { fmtMoney, fmtNum, daysBetween } from "../fn/format.js";
import { CATEGORIES, AIMAGS, DISTANCE_KM } from "../data/categories.js";
import { t, loc } from "../i18n/i18n.js";

// 2.11 Тооцоолуур — 2 хэрэгсэл:
//   1) Чансааны тооцоолуур (Elo): тоглолт бүрийн өрсөлдөгч, хожил/хожигдлоор шинэ чансаа
//   2) Тэмцээний зардал: хураамж, зам, байр, хоол — нийт дүн ба задаргаа
const TRANSPORT = {
  bus: { perKm: 120 },
  car: { perKm: 260 },
  plane: { perKm: 0, fixed: 380000 },
};

export function renderCalculatorPage() {
  const app = document.getElementById("app");
  const tab = getParams().tab === "cost" ? "cost" : "rating";
  app.innerHTML = renderPageLayout({
    id: "calculator",
    title: t("title.calculator"),
    subtitle: t("calc.subtitle"),
    content: `
      <div class="tabs is-toggle is-fullwidth app-tabs">
        <ul>
          <li class="${tab === "rating" ? "is-active" : ""}"><a href="#" data-tab="rating"><span class="icon"><i class="fas fa-chart-line"></i></span><span>${t("calc.ratingTab")}</span></a></li>
          <li class="${tab === "cost" ? "is-active" : ""}"><a href="#" data-tab="cost"><span class="icon"><i class="fas fa-wallet"></i></span><span>${t("calc.costTab")}</span></a></li>
        </ul>
      </div>
      <div id="calcContent"></div>`,
  });
  const root = document.getElementById("calcContent");
  const show = (name) => {
    setParams({ tab: name === "cost" ? "cost" : "" , id: getParams().id });
    app.querySelectorAll("[data-tab]").forEach((a) => a.parentElement.classList.toggle("is-active", a.dataset.tab === name));
    name === "cost" ? renderCost(root) : renderRating(root);
  };
  app.querySelectorAll("[data-tab]").forEach((a) => a.addEventListener("click", (e) => (e.preventDefault(), show(a.dataset.tab))));
  show(tab);
}

// ---------- 1. Elo ----------
function renderRating(root) {
  const players = getPlayers();
  const user = getUser();
  const state = {
    start: user?.rating || 1500,
    rows: [
      { opp: players[5].rating, oppId: players[5].id, win: true },
      { opp: players[2].rating, oppId: players[2].id, win: false },
      { opp: 1700, oppId: "", win: true },
    ],
  };
  const playerOptions = (sel) =>
    `<option value="">${t("calc.custom")}</option>` +
    players.map((p) => `<option value="${p.id}" ${String(sel) === String(p.id) ? "selected" : ""}>${p.name} — ${p.rating}</option>`).join("");

  root.innerHTML = `
    <div class="columns is-variable is-6">
      <div class="column is-6">
        <div class="box">
          <div class="field">
            <label class="label">${t("calc.myRating")}</label>
            <input class="input is-medium" id="startRating" type="number" min="500" max="3200" value="${state.start}" />
            ${user ? `<p class="help">${t("calc.fromProfile")}</p>` : ""}
          </div>
          <label class="label">${t("calc.matches")}</label>
          <div id="matchRows"></div>
          <button class="button is-light is-small mt-2" type="button" id="addRow"><span class="icon"><i class="fas fa-plus"></i></span><span>${t("calc.addMatch")}</span></button>
        </div>
      </div>
      <div class="column is-6"><div id="ratingResult"></div></div>
    </div>`;

  const rowsEl = document.getElementById("matchRows");
  function drawRows() {
    rowsEl.innerHTML = state.rows
      .map(
        (r, i) => `
        <div class="app-match-row" data-i="${i}">
          <div class="select is-small"><select data-f="oppId">${playerOptions(r.oppId)}</select></div>
          <input class="input is-small" type="number" data-f="opp" value="${r.opp}" min="500" max="3200" ${r.oppId ? "disabled" : ""} />
          <div class="buttons has-addons">
            <button type="button" class="button is-small ${r.win ? "is-success" : ""}" data-win="1">${t("calc.win")}</button>
            <button type="button" class="button is-small ${!r.win ? "is-danger" : ""}" data-win="0">${t("calc.loss")}</button>
          </div>
          <button type="button" class="delete" data-del aria-label="${t("calc.remove")}"></button>
        </div>`
      )
      .join("");
  }
  function drawResult() {
    const res = applyResults(state.start, state.rows);
    const max = Math.max(...res.rows.map((r) => Math.abs(r.delta)), 1);
    document.getElementById("ratingResult").innerHTML = `
      <div class="app-result-big ${res.total >= 0 ? "is-up" : "is-down"}">
        <small>${t("calc.newRating")}</small>
        <strong>${fmtNum(res.final)}</strong>
        <span>${res.total >= 0 ? "▲ +" : "▼ "}${res.total}</span>
      </div>
      ${renderTable({
        rows: res.rows.map((r, i) => ({ ...r, n: i + 1 })),
        columns: [
          { key: "n", label: "#" },
          { key: "opp", label: t("calc.opp"), render: (r) => fmtNum(r.opp) },
          { key: "expected", label: t("calc.chance"), render: (r) => `${Math.round(r.expected * 100)}%` },
          { key: "k", label: "K" },
          { key: "delta", label: "Δ", render: (r) => `<span class="app-delta ${r.delta >= 0 ? "is-up" : "is-down"}"><span style="width:${(Math.abs(r.delta) / max) * 60}px"></span>${r.delta >= 0 ? "+" : ""}${r.delta}</span>` },
          { key: "after", label: t("calc.after"), render: (r) => `<strong>${fmtNum(r.after)}</strong>` },
        ],
      })}
      <p class="is-size-7 has-text-grey">${t("calc.formula")}</p>`;
  }

  rowsEl.addEventListener("change", (e) => {
    const row = e.target.closest("[data-i]");
    if (!row) return;
    const r = state.rows[row.dataset.i];
    if (e.target.dataset.f === "oppId") {
      r.oppId = e.target.value;
      const p = players.find((x) => String(x.id) === r.oppId);
      if (p) r.opp = p.rating;
      drawRows();
    }
    if (e.target.dataset.f === "opp") r.opp = Number(e.target.value) || 0;
    drawResult();
  });
  rowsEl.addEventListener("input", (e) => {
    if (e.target.dataset.f !== "opp") return;
    state.rows[e.target.closest("[data-i]").dataset.i].opp = Number(e.target.value) || 0;
    drawResult();
  });
  rowsEl.addEventListener("click", (e) => {
    const row = e.target.closest("[data-i]");
    if (!row) return;
    if (e.target.closest("[data-win]")) state.rows[row.dataset.i].win = e.target.closest("[data-win]").dataset.win === "1";
    else if (e.target.closest("[data-del]")) state.rows.splice(row.dataset.i, 1);
    else return;
    drawRows();
    drawResult();
  });
  document.getElementById("addRow").addEventListener("click", () => {
    state.rows.push({ opp: 1800, oppId: "", win: true });
    drawRows();
    drawResult();
  });
  document.getElementById("startRating").addEventListener("input", (e) => {
    state.start = Number(e.target.value) || 0;
    drawResult();
  });
  drawRows();
  drawResult();
}

// ---------- 2. Зардал ----------
function renderCost(root) {
  const list = getUpcoming();
  const pre = getTournament(getParams().id);
  const tr0 = pre && list.some((x) => x.id === pre.id) ? pre : list[0];
  const aimagOptions = (sel) => Object.entries(AIMAGS).sort((a, b) => loc(a[1]).localeCompare(loc(b[1]))).map(([id, n]) => `<option value="${id}" ${id === sel ? "selected" : ""}>${loc(n)}</option>`).join("");

  root.innerHTML = `
    <div class="columns is-variable is-6">
      <div class="column is-6">
        <form class="box" id="costForm">
          <div class="field"><label class="label">${t("calc.tournament")}</label>
            <div class="select is-fullwidth"><select name="tr">${list.map((x) => `<option value="${x.id}" ${x.id === tr0?.id ? "selected" : ""}>${x.name}</option>`).join("")}</select></div></div>
          <div class="field"><label class="label">${t("calc.events")}</label><div id="catChecks" class="app-checks"></div></div>
          <label class="checkbox mb-4"><input type="checkbox" name="split" checked /> ${t("calc.split")}</label>
          <div class="columns">
            <div class="column"><label class="label">${t("calc.from")}</label><div class="select is-fullwidth"><select name="from">${aimagOptions("MN1")}</select></div></div>
            <div class="column"><label class="label">${t("calc.transport")}</label><div class="select is-fullwidth"><select name="transport">
              ${Object.keys(TRANSPORT).map((k) => `<option value="${k}">${t("calc.tr." + k)}</option>`).join("")}</select></div></div>
          </div>
          <div class="columns">
            <div class="column"><label class="label">${t("calc.hotel")}</label><input class="input" name="hotel" type="number" min="0" step="5000" value="60000" /></div>
            <div class="column"><label class="label">${t("calc.food")}</label><input class="input" name="food" type="number" min="0" step="5000" value="30000" /></div>
          </div>
          <div class="field"><label class="label">${t("calc.people")}</label><input class="input" name="people" type="number" min="1" max="20" value="1" /></div>
        </form>
      </div>
      <div class="column is-6"><div id="costResult"></div></div>
    </div>`;

  const form = document.getElementById("costForm");
  const checks = document.getElementById("catChecks");
  const drawChecks = () => {
    const tr = getTournament(form.tr.value);
    checks.innerHTML = tr.categories
      .map((c, i) => `<label class="checkbox app-check"><input type="checkbox" name="cat" value="${c.id}" ${i === 0 ? "checked" : ""} /> <i class="fas ${CATEGORIES[c.id].icon}"></i> ${t(CATEGORIES[c.id].key)}</label>`)
      .join("");
  };

  function calc() {
    const tr = getTournament(form.tr.value);
    const people = Math.max(1, Number(form.people.value) || 1);
    const cats = [...form.querySelectorAll("input[name=cat]:checked")].map((x) => x.value);
    const fees = cats.reduce((s, c) => s + (CATEGORIES[c].doubles && form.split.checked ? tr.fee / 2 : tr.fee), 0) * people;
    const from = form.from.value;
    // Аймаг хооронд Улаанбаатараар дамжина гэж тооцно (нэг талдаа)
    const km = from === tr.mapId ? 0 : DISTANCE_KM[from] + DISTANCE_KM[tr.mapId];
    const mode = TRANSPORT[form.transport.value];
    const travel = km === 0 ? 0 : (mode.fixed ?? km * 2 * mode.perKm) * (form.transport.value === "car" ? 1 : people);
    const days = daysBetween(tr.start, tr.end) + 1;
    const nights = km === 0 ? 0 : days;
    const hotel = nights * (Number(form.hotel.value) || 0) * Math.ceil(people / 2);
    const food = days * (Number(form.food.value) || 0) * people;
    const parts = [
      ["fees", fees, "#e8491d"],
      ["travel", travel, "#1d4ed8"],
      ["hotel", hotel, "#7c3aed"],
      ["food", food, "#16a34a"],
    ];
    const total = parts.reduce((s, [, v]) => s + v, 0);
    document.getElementById("costResult").innerHTML = `
      <div class="app-result-big">
        <small>${t("calc.total")}</small>
        <strong>${fmtMoney(Math.round(total))}</strong>
        <span>${t("calc.perPerson")}: ${fmtMoney(Math.round(total / people))}</span>
      </div>
      <div class="app-stack">${parts.map(([k, v, c]) => (v ? `<span style="flex:${v};--c:${c}" title="${t("calc.part." + k)}"></span>` : "")).join("")}</div>
      <ul class="app-breakdown">
        ${parts.map(([k, v, c]) => `<li><i style="--c:${c}"></i><span>${t("calc.part." + k)}</span><strong>${fmtMoney(Math.round(v))}</strong></li>`).join("")}
      </ul>
      <p class="is-size-7 has-text-grey">${t("calc.costNote", { km: fmtNum(km), days, nights })}</p>
      <a class="button is-primary mt-3" href="#/tournament?id=${tr.id}">${tr.status === "open" ? t("tr.registerBtn") : t("tr.detailsBtn")}</a>`;
    setParams({ tab: "cost", id: tr.id });
  }

  form.tr.addEventListener("change", () => (drawChecks(), calc()));
  form.addEventListener("input", calc);
  form.addEventListener("change", calc);
  drawChecks();
  calc();
}
