import { renderNotification } from "../layouts/notificationLayout.js";
import { getPlayer, getPlayers } from "../services/playerService.js";
import { getTournaments } from "../services/tournamentService.js";
import { expected } from "../fn/rating.js";
import { rng } from "../fn/bracket.js";
import { getParams } from "../fn/params.js";
import { fmtNum, fmtRange } from "../fn/format.js";
import { avatar, statusTag } from "../components/ui.js";
import { CATEGORIES } from "../data/categories.js";
import { t } from "../i18n/i18n.js";

// Тамирчны профайл: #/player?id=1
// Статистик, сүүлийн 12 сарын чансааны график (SVG), тоног төхөөрөмж, тэмцээнүүд,
// өөр тамирчинтай тоглоход хожих магадлалын таамаг (Elo).
export function playerTitle() {
  return getPlayer(getParams().id)?.name || t("title.player");
}

// Одоогийн чансаагаар төгсдөг, тогтмол seed-тэй 12 цэгийн түүх
function history(p) {
  const rand = rng(p.id * 7919);
  const pts = [p.rating];
  for (let i = 0; i < 11; i++) pts.unshift(pts[0] - Math.round((rand() - 0.35) * 60));
  return pts;
}

function sparkline(points) {
  const w = 560;
  const h = 160;
  const min = Math.min(...points) - 20;
  const max = Math.max(...points) + 20;
  const x = (i) => (i / (points.length - 1)) * (w - 20) + 10;
  const y = (v) => h - 20 - ((v - min) / (max - min)) * (h - 40);
  const line = points.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const area = `${line} L${x(points.length - 1)},${h - 10} L${x(0)},${h - 10} Z`;
  return `
    <svg class="app-spark" viewBox="0 0 ${w} ${h}" role="img" aria-label="${t("pp.history")}">
      <defs><linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".35"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
      <path d="${area}" fill="url(#sparkFill)"/>
      <path d="${line}" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
      ${points.map((v, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="${i === points.length - 1 ? 6 : 3.5}"><title>${v}</title></circle>`).join("")}
      <text x="${x(points.length - 1) - 6}" y="${y(points[points.length - 1]) - 12}" text-anchor="end">${points[points.length - 1]}</text>
    </svg>`;
}

export function renderPlayerPage() {
  const app = document.getElementById("app");
  const p = getPlayer(getParams().id);
  if (!p) {
    app.innerHTML = `<section class="section"><div class="container">${renderNotification(t("pp.notFound"), "warning")}<a class="button" href="#/players">${t("nav.players")}</a></div></section>`;
    return;
  }

  const pts = history(p);
  const change = pts[pts.length - 1] - pts[0];
  const events = getTournaments()
    .flatMap((tr) =>
      Object.entries(tr.seeds || {})
        .filter(([, list]) => list.some((s) => (Array.isArray(s) ? s.includes(p.id) : s === p.id)))
        .map(([cat]) => ({ tr, cat }))
    )
    .sort((a, b) => b.tr.start.localeCompare(a.tr.start));

  const others = getPlayers().filter((x) => x.id !== p.id);
  const stat = (v, l) => `<div class="app-stat"><strong>${v}</strong><span>${l}</span></div>`;

  app.innerHTML = `
    <section class="app-player-hero">
      <div class="container app-player-head">
        ${avatar(p.name, null, "is-xl")}
        <div>
          <a class="app-back" href="#/players"><i class="fas fa-arrow-left"></i> ${t("nav.players")}</a>
          <h1>${p.name}</h1>
          <p>${p.club ? `<i class="fas fa-shield-halved"></i> ${p.club.name} · ${p.club.city}` : ""}</p>
          <div class="tags mt-2">
            <span class="tag is-primary">#${p.place} ${t("pp.national")}</span>
            <span class="tag is-light">${t("rank." + p.rank)}</span>
            <span class="tag is-light">${t("grip." + p.grip)}</span>
            <span class="tag is-light">${t("hand." + p.hand)}</span>
          </div>
        </div>
      </div>
    </section>
    <section class="section">
      <div class="container">
        <div class="app-stats is-card">
          ${stat(fmtNum(p.rating), t("tr.col.rating"))}
          ${stat(`<span class="${change >= 0 ? "has-text-success" : "has-text-danger"}">${change >= 0 ? "+" : ""}${change}</span>`, t("pp.change12"))}
          ${stat(p.matches, t("pp.matches"))}
          ${stat(p.wins, t("pp.wins"))}
          ${stat(`${p.winRate}%`, t("pl.winRate"))}
          ${stat(p.age, t("pp.age"))}
        </div>
        <div class="columns is-variable is-6 mt-4">
          <div class="column is-7">
            <div class="box">
              <h3 class="title is-5">${t("pp.history")}</h3>
              ${sparkline(pts)}
            </div>
            <div class="box">
              <h3 class="title is-5">${t("pp.tournaments")}</h3>
              ${events.length
                ? `<ul class="app-pp-events">${events
                    .map(({ tr, cat }) => `<li><a href="#/tournament?id=${tr.id}&tab=bracket&cat=${cat}"><strong>${tr.name}</strong><small>${fmtRange(tr.start, tr.end)} · ${t(CATEGORIES[cat].key)}</small></a>${statusTag(tr.status)}</li>`)
                    .join("")}</ul>`
                : `<p class="has-text-grey">${t("pp.noEvents")}</p>`}
            </div>
          </div>
          <div class="column is-5">
            <div class="box">
              <h3 class="title is-5">${t("pp.about")}</h3>
              <p class="mb-4">${p.bio}</p>
              <dl class="app-dl">
                <div><dt>${t("pp.blade")}</dt><dd>${p.blade}</dd></div>
                <div><dt>${t("pp.rubber")}</dt><dd>${p.rubber}</dd></div>
                <div><dt>${t("pp.born")}</dt><dd>${p.birthYear}</dd></div>
              </dl>
            </div>
            <div class="box app-predict">
              <h3 class="title is-5"><i class="fas fa-wand-magic-sparkles"></i> ${t("pp.predict")}</h3>
              <div class="select is-fullwidth mb-3"><select id="oppSelect">
                ${others.map((o) => `<option value="${o.id}">${o.name} (${o.rating})</option>`).join("")}
              </select></div>
              <div id="predictResult"></div>
            </div>
          </div>
        </div>
      </div>
    </section>`;

  const sel = document.getElementById("oppSelect");
  const showPrediction = () => {
    const o = others.find((x) => x.id === Number(sel.value));
    const e = expected(p.rating, o.rating);
    const pa = Math.round(e * 100);
    document.getElementById("predictResult").innerHTML = `
      <div class="app-versus">
        <div>${avatar(p.name)}<strong>${pa}%</strong></div>
        <span>VS</span>
        <div>${avatar(o.name)}<strong>${100 - pa}%</strong></div>
      </div>
      <div class="app-prob"><span style="width:${pa}%"></span></div>
      <p class="is-size-7 has-text-grey mt-2">${t("pp.predictNote", { diff: Math.abs(p.rating - o.rating) })}</p>`;
  };
  sel.addEventListener("change", showPrediction);
  showPrediction();
}
