import { renderNotification } from "../layouts/notificationLayout.js";
import { renderTable } from "../layouts/tableLayout.js";
import { getTournament } from "../services/tournamentService.js";
import { getImages } from "../services/imageService.js";
import { getUser } from "../fn/auth.js";
import { getEntrants, checkEligibility, addEntry, cancelEntry, getMyEntries, entryStatus } from "../fn/registration.js";
import { buildDraw, playDraw, hash } from "../fn/bracket.js";
import { getParams, setParams } from "../fn/params.js";
import { read, write } from "../fn/storage.js";
import { fmtRange, fmtMoney, fmtDate, fmtNum } from "../fn/format.js";
import { escapeHtml } from "../fn/escapeHtml.js";
import { openImageModal } from "../components/imageModal.js";
import { openTicketModal } from "../components/ticketModal.js";
import { renderBracket } from "../components/bracketView.js";
import { statusTag, deadlineText, spotsBar, avatar, startCountdowns } from "../components/ui.js";
import { CATEGORIES } from "../data/categories.js";
import { t } from "../i18n/i18n.js";

// Тэмцээний дэлгэрэнгүй: #/tournament?id=winter-open-2027&tab=entries&cat=ms
//   Мэдээлэл — танилцуулга, хуваарь, төрөл бүрийн суудал ба бүртгүүлэх форм
//   Оролцогчид — баталгаажсан ба хүлээлгийн жагсаалт
//   Шигшээ хүснэгт — чансаагаар сугалаа; дууссан/явагдаж буй тэмцээнд үр дүн, бусдад таамаглал загварчлах
const TABS = ["info", "entries", "bracket"];
const PRED_KEY = "pp_predictions"; // { "trId:cat": seed } — хэрэглэгчийн загварчилсан таамаглал

export function tournamentTitle() {
  return getTournament(getParams().id)?.name || t("title.tournament");
}

export function renderTournamentPage() {
  const app = document.getElementById("app");
  const p = getParams();
  const tr = getTournament(p.id);
  if (!tr) {
    app.innerHTML = `<section class="section"><div class="container">${renderNotification(t("tr.notFound"), "warning")}
      <a class="button is-primary" href="#/tournaments">${t("home.allBtn")}</a></div></section>`;
    return;
  }
  const tab = TABS.includes(p.tab) ? p.tab : "info";
  const cat = tr.categories.some((c) => c.id === p.cat) ? p.cat : tr.categories[0].id;
  const images = getImages(tr.id);

  const facts = [
    ["fa-calendar-days", t("tr.f.dates"), fmtRange(tr.start, tr.end)],
    ["fa-location-dot", t("tr.f.venue"), `${tr.venue}, ${tr.city}`],
    ["fa-hourglass-half", t("tr.f.deadline"), fmtDate(tr.regDeadline)],
    ["fa-ticket", t("tr.f.fee"), fmtMoney(tr.fee)],
    ["fa-sack-dollar", t("tr.f.prize"), fmtMoney(tr.prize)],
    ["fa-table-tennis-paddle-ball", t("tr.f.format"), t("tr.bestOf", { n: tr.bestOf })],
  ]
    .map(([icon, label, value]) => `<div class="app-fact"><i class="fas ${icon}"></i><span><small>${label}</small><strong>${value}</strong></span></div>`)
    .join("");

  const rules = [
    tr.minRating && t("tr.rule.rating", { min: tr.minRating }),
    tr.minBirthYear && t("tr.rule.minBirth", { year: tr.minBirthYear }),
    tr.maxBirthYear && t("tr.rule.maxBirth", { year: tr.maxBirthYear }),
  ].filter(Boolean);

  app.innerHTML = `
    <section class="app-tr-hero" style="--accent:${tr.color}">
      <div class="container app-tr-hero-grid">
        <button class="app-tr-poster" type="button" id="openGallery" aria-label="${t("img.open", { name: tr.name })}">
          ${images[0] ? `<img src="${images[0].thumb}" alt="" />` : ""}
          <span><i class="fas fa-images"></i> ${images.length}</span>
        </button>
        <div class="app-tr-head">
          <a class="app-back" href="#/tournaments"><i class="fas fa-arrow-left"></i> ${t("nav.tournaments")}</a>
          <div class="tags">${statusTag(tr.status)}<span class="tag is-light">${t("level." + tr.level)}</span>${rules.map((r) => `<span class="tag is-warning is-light">${r}</span>`).join("")}</div>
          <h1>${tr.name}</h1>
          <p class="app-tr-org"><i class="fas fa-flag"></i> ${tr.organizer}</p>
          ${tr.status === "open" || tr.status === "soon" || tr.status === "closed"
            ? `<div class="app-tr-count"><small>${t("tr.startsIn")}</small><div class="app-countdown is-small" data-countdown="${tr.start}"></div><span class="app-tcard-deadline">${deadlineText(tr)}</span></div>`
            : ""}
        </div>
      </div>
    </section>
    <section class="section pt-5">
      <div class="container">
        <div class="app-facts">${facts}</div>
        <div class="tabs is-boxed is-medium app-tabs">
          <ul>${TABS.map((x) => `<li class="${x === tab ? "is-active" : ""}"><a href="#" data-tab="${x}"><span class="icon"><i class="fas ${{ info: "fa-circle-info", entries: "fa-users", bracket: "fa-sitemap" }[x]}"></i></span><span>${t("tr.tab." + x)}</span></a></li>`).join("")}</ul>
        </div>
        <div id="tabContent"></div>
      </div>
    </section>`;

  document.getElementById("openGallery").addEventListener("click", () => openImageModal(tr));
  const content = document.getElementById("tabContent");
  const state = { tab, cat };

  function go(next) {
    Object.assign(state, next);
    setParams({ id: tr.id, tab: state.tab === "info" ? "" : state.tab, cat: state.tab === "info" ? "" : state.cat });
    app.querySelectorAll("[data-tab]").forEach((a) => a.parentElement.classList.toggle("is-active", a.dataset.tab === state.tab));
    if (state.tab === "info") renderInfo(tr, content, go);
    if (state.tab === "entries") renderEntries(tr, content, state.cat, go);
    if (state.tab === "bracket") renderBracketTab(tr, content, state.cat, go);
  }
  app.querySelectorAll("[data-tab]").forEach((a) =>
    a.addEventListener("click", (e) => {
      e.preventDefault();
      go({ tab: a.dataset.tab });
    })
  );
  go({});
  startCountdowns();
}

// Ангиллын товчнууд (оролцогчид, шигшээ таб)
function catPills(tr, current) {
  return `<div class="buttons app-cat-pills">${tr.categories
    .map((c) => `<button type="button" class="button is-small ${c.id === current ? "is-primary" : "is-light"}" data-cat="${c.id}"><i class="fas ${CATEGORIES[c.id].icon} mr-1"></i>${t(CATEGORIES[c.id].key)}</button>`)
    .join("")}</div>`;
}
function bindPills(root, go) {
  root.querySelectorAll("[data-cat]").forEach((b) => b.addEventListener("click", () => go({ cat: b.dataset.cat })));
}

// ---------- Мэдээлэл + бүртгүүлэх ----------
function renderInfo(tr, root, go) {
  const user = getUser();
  const mine = getMyEntries().filter((e) => e.tournamentId === tr.id);

  const schedule = tr.schedule
    .map((s) => `<li><span class="app-tl-date">${fmtDate(s.day)}<small>${s.time}</small></span><span>${s.text}</span></li>`)
    .join("");

  const cards = tr.categories
    .map((c) => {
      const meta = CATEGORIES[c.id];
      const e = getEntrants(tr, c.id);
      const my = mine.find((m) => m.category === c.id);
      const check = checkEligibility(tr, c.id, user);
      let action;
      if (my) {
        const st = entryStatus(tr, my);
        action = `
          <div class="app-my-entry">
            <span class="tag ${st.status === "confirmed" ? "is-success" : "is-warning"} is-medium"><i class="fas fa-check mr-1"></i>${st.status === "confirmed" ? t("reg.confirmed") : t("reg.waitlist", { pos: st.position })}</span>
            <div class="buttons mt-2">
              <button class="button is-small is-dark" type="button" data-ticket="${my.id}"><span class="icon"><i class="fas fa-ticket"></i></span><span>${t("reg.ticket")}</span></button>
              ${tr.status === "open" ? `<button class="button is-small is-danger is-light" type="button" data-cancel="${my.id}">${t("reg.cancel")}</button>` : ""}
            </div>
          </div>`;
      } else if (!user) {
        action = tr.status === "open"
          ? `<a class="button is-primary is-fullwidth" href="#/login?next=${encodeURIComponent(`#/tournament?id=${tr.id}`)}">${t("reg.loginToRegister")}</a>`
          : `<p class="has-text-grey is-size-7">${t("reg.err.closed")}</p>`;
      } else if (check.error) {
        action = `<p class="app-elig-msg"><i class="fas fa-circle-info"></i> ${t(check.error, check.vars)}${check.error === "reg.err.profile" ? ` <a href="#/profile">${t("nav.profile")}</a>` : ""}</p>`;
      } else {
        const full = e.total >= e.capacity;
        action = `
          <form class="app-reg-form" data-form="${c.id}">
            ${meta.doubles ? `
              <div class="field"><label class="label is-small">${t("reg.partner")} *</label>
                <input class="input is-small" name="partner" required maxlength="60" placeholder="${t("reg.partnerPh")}" /></div>
              <div class="field"><label class="label is-small">${t("reg.partnerRating")}</label>
                <input class="input is-small" name="partnerRating" type="number" min="800" max="3000" placeholder="1800" /></div>` : ""}
            <div class="field"><label class="label is-small">${t("reg.note")}</label>
              <input class="input is-small" name="note" maxlength="120" placeholder="${t("reg.notePh")}" /></div>
            <button class="button ${full ? "is-warning" : "is-primary"} is-fullwidth" type="submit">
              <span class="icon"><i class="fas ${full ? "fa-clock" : "fa-pen-to-square"}"></i></span>
              <span>${full ? t("reg.joinWaitlist") : t("reg.submit", { fee: fmtMoney(tr.fee) })}</span>
            </button>
          </form>`;
      }
      return `
        <div class="app-cat-card ${my ? "is-mine" : ""}">
          <div class="app-cat-head">
            <span class="app-cat-icon"><i class="fas ${meta.icon}"></i></span>
            <div><strong>${t(meta.key)}</strong><small>${meta.doubles ? t("reg.doubles") : t("reg.singles")} · ${t("reg.gender." + meta.gender)}</small></div>
          </div>
          ${spotsBar(e.total, e.capacity)}
          ${e.waitlist.length ? `<p class="is-size-7 has-text-warning-dark mb-2"><i class="fas fa-clock"></i> ${t("reg.waitCount", { count: e.waitlist.length })}</p>` : ""}
          ${action}
        </div>`;
    })
    .join("");

  root.innerHTML = `
    <div class="columns is-variable is-6">
      <div class="column is-5">
        <div class="content app-tr-text"><p>${tr.text}</p></div>
        <h3 class="title is-5 mt-5">${t("tr.schedule")}</h3>
        <ul class="app-timeline">${schedule}</ul>
      </div>
      <div class="column is-7">
        <h3 class="title is-5">${t("tr.categories")}</h3>
        <div id="regMsg"></div>
        <div class="app-cat-grid">${cards}</div>
      </div>
    </div>`;

  root.querySelectorAll("[data-form]").forEach((form) =>
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form));
      const res = addEntry(tr, form.dataset.form, data);
      if (res.error) {
        document.getElementById("regMsg").innerHTML = renderNotification(t(res.error, res.vars), "danger");
        return;
      }
      renderInfo(tr, root, go);
      const st = entryStatus(tr, res.entry);
      document.getElementById("regMsg").innerHTML = renderNotification(
        `<strong>${t("reg.success", { id: res.entry.id })}</strong> ${st.status === "confirmed" ? t("reg.successConfirmed") : t("reg.successWait", { pos: st.position })}`,
        st.status === "confirmed" ? "success" : "warning"
      );
      confetti();
      openTicketModal(res.entry, tr);
    })
  );
  root.querySelectorAll("[data-ticket]").forEach((b) =>
    b.addEventListener("click", () => openTicketModal(mine.find((m) => m.id === b.dataset.ticket), tr))
  );
  root.querySelectorAll("[data-cancel]").forEach((b) =>
    b.addEventListener("click", () => {
      if (!confirm(t("reg.cancelConfirm"))) return;
      cancelEntry(b.dataset.cancel);
      renderInfo(tr, root, go);
      document.getElementById("regMsg").innerHTML = renderNotification(t("reg.cancelled"), "info");
    })
  );
}

// ---------- Оролцогчид ----------
function renderEntries(tr, root, cat, go) {
  const e = getEntrants(tr, cat);
  const me = getUser()?.email;
  const columns = [
    { key: "n", label: "#", render: (r) => r.n },
    { key: "name", label: t("tr.col.player"), render: (r) => `<span class="app-cell-player">${avatar(r.name)}<span>${escapeHtml(r.name)}${r.email === me ? ` <span class="tag is-primary is-small">${t("reg.you")}</span>` : ""}${r.kind === "user" ? ` <i class="fas fa-globe has-text-grey" title="${t("reg.online")}"></i>` : ""}</span></span>` },
    { key: "club", label: t("tr.col.club"), render: (r) => escapeHtml(r.club) || "—" },
    { key: "rating", label: t("tr.col.rating"), className: "has-text-right", render: (r) => `<strong>${fmtNum(r.rating)}</strong>` },
  ];
  const num = (list, start = 0) => list.map((x, i) => ({ ...x, n: start + i + 1 }));
  root.innerHTML = `
    ${catPills(tr, cat)}
    <div class="app-section-head"><h3 class="title is-5 mb-0">${t("reg.confirmedList")} <span class="tag is-success is-light">${e.confirmed.length} / ${e.capacity}</span></h3></div>
    ${renderTable({ columns, rows: num(e.confirmed), empty: t("reg.noEntries") })}
    ${e.waitlist.length ? `<h3 class="title is-5 mt-5">${t("reg.waitList")} <span class="tag is-warning is-light">${e.waitlist.length}</span></h3>${renderTable({ columns, rows: num(e.waitlist) })}` : ""}`;
  bindPills(root, go);
}

// ---------- Шигшээ хүснэгт ----------
function renderBracketTab(tr, root, cat, go) {
  const e = getEntrants(tr, cat);
  const key = `${tr.id}:${cat}`;
  const preds = read(PRED_KEY, {});
  const real = tr.status === "finished" || tr.status === "live";
  const slots = buildDraw(e.confirmed);
  const roundsTotal = Math.log2(slots.length);

  let result;
  let banner;
  if (e.confirmed.length < 2) {
    root.innerHTML = `${catPills(tr, cat)}${renderNotification(t("br.notEnough"), "info")}`;
    bindPills(root, go);
    return;
  }
  if (real) {
    // Дууссан бол бүх шат, явагдаж буй бол эхний хагасыг "тоглогдсон" гэж харуулна
    result = playDraw(slots, { seed: hash(key), bestOf: tr.bestOf, upto: tr.status === "finished" ? Infinity : Math.floor(roundsTotal / 2) });
    banner = renderNotification(`<i class="fas ${tr.status === "finished" ? "fa-flag-checkered" : "fa-tower-broadcast"} mr-1"></i> ${t(tr.status === "finished" ? "br.finished" : "br.live")}`, tr.status === "finished" ? "dark" : "danger");
  } else if (preds[key]) {
    result = playDraw(slots, { seed: preds[key], bestOf: tr.bestOf });
    banner = renderNotification(`<i class="fas fa-wand-magic-sparkles mr-1"></i> ${t("br.predicted")}`, "warning");
  } else {
    result = playDraw(slots, { upto: 0 });
    banner = renderNotification(`<i class="fas fa-shuffle mr-1"></i> ${t("br.drawInfo")}`, "info");
  }

  root.innerHTML = `
    ${catPills(tr, cat)}
    ${banner}
    ${real ? "" : `<div class="buttons">
      <button class="button is-primary" type="button" id="simulate"><span class="icon"><i class="fas fa-wand-magic-sparkles"></i></span><span>${preds[key] ? t("br.again") : t("br.simulate")}</span></button>
      ${preds[key] ? `<button class="button is-light" type="button" id="clearSim">${t("br.clear")}</button>` : ""}
    </div>`}
    <p class="is-size-7 has-text-grey mb-3"><i class="fas fa-circle-info"></i> ${t("br.hint")}</p>
    <div class="app-bracket-wrap">${renderBracket(result, { highlight: getUser()?.email })}</div>`;
  bindPills(root, go);

  document.getElementById("simulate")?.addEventListener("click", () => {
    preds[key] = Math.floor(Math.random() * 1e9);
    write(PRED_KEY, preds);
    renderBracketTab(tr, root, cat, go);
    root.querySelector(".app-bracket")?.classList.add("is-animated");
  });
  document.getElementById("clearSim")?.addEventListener("click", () => {
    delete preds[key];
    write(PRED_KEY, preds);
    renderBracketTab(tr, root, cat, go);
  });
}

// Амжилттай бүртгүүлэхэд ширээний теннисний бөмбөгнүүд "буудна"
function confetti() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const wrap = document.createElement("div");
  wrap.className = "app-confetti";
  for (let i = 0; i < 28; i++) {
    const s = document.createElement("span");
    s.style.setProperty("--x", `${Math.random() * 100}vw`);
    s.style.setProperty("--d", `${0.9 + Math.random() * 1.2}s`);
    s.style.setProperty("--r", `${Math.random() * 720 - 360}deg`);
    s.style.setProperty("--c", ["#ff6b35", "#ffffff", "#1d4ed8", "#16a34a"][i % 4]);
    wrap.appendChild(s);
  }
  document.body.appendChild(wrap);
  setTimeout(() => wrap.remove(), 2600);
}
