import { renderPageLayout } from "../layouts/pageLayout.js";
import { renderNotification } from "../layouts/notificationLayout.js";
import { getUser, updateUser, changePassword } from "../fn/auth.js";
import { getMyEntries, cancelEntry, entryStatus } from "../fn/registration.js";
import { getTournament } from "../services/tournamentService.js";
import { getClubs, getClub, getPlayers } from "../services/playerService.js";
import { getParams, setParams } from "../fn/params.js";
import { fmtRange, fmtMoney, fmtNum } from "../fn/format.js";
import { escapeHtml } from "../fn/escapeHtml.js";
import { openTicketModal } from "../components/ticketModal.js";
import { avatar, statusTag, startCountdowns } from "../components/ui.js";
import { CATEGORIES, RANKS, GRIPS } from "../data/categories.js";
import { t } from "../i18n/i18n.js";

// Миний профайл: зураг, тамирчны мэдээлэл, миний бүртгэлүүд (тасалбар, цуцлах), мэдээлэл засах, нууц үг.
const TABS = ["entries", "edit", "security"];

export function renderProfilePage() {
  const app = document.getElementById("app");
  const user = getUser();
  if (!user) {
    window.location.replace(`#/login?next=${encodeURIComponent("#/profile")}`);
    return;
  }
  const tab = TABS.includes(getParams().tab) ? getParams().tab : "entries";
  const entries = getMyEntries().map((e) => ({ ...e, tr: getTournament(e.tournamentId) })).filter((e) => e.tr);
  const withStatus = entries.map((e) => ({ ...e, st: entryStatus(e.tr, e) }));
  const confirmed = withStatus.filter((e) => e.st.status === "confirmed").length;
  const fees = entries.reduce((s, e) => s + (e.fee || 0), 0);
  const next = withStatus.filter((e) => ["open", "closed", "soon"].includes(e.tr.status)).sort((a, b) => a.tr.start.localeCompare(b.tr.start))[0];
  const club = getClub(user.clubId);
  // Сайтын тамирчдын жагсаалттай харьцуулсан байр
  const place = getPlayers().filter((p) => p.rating > user.rating).length + 1;

  app.innerHTML = renderPageLayout({
    id: "profile",
    content: `
      <div class="app-profile-head box">
        <label class="app-photo" title="${t("prof.photo")}">
          ${avatar(user.name, user.photo, "is-xl")}
          <span class="app-photo-edit"><i class="fas fa-camera"></i></span>
          <input type="file" id="photoInput" accept="image/*" hidden />
        </label>
        <div class="app-profile-info">
          <h1 class="title is-3 mb-1">${escapeHtml(user.name)}</h1>
          <p class="has-text-grey">${escapeHtml(user.email)}${user.phone ? ` · ${escapeHtml(user.phone)}` : ""}</p>
          <div class="tags mt-2">
            <span class="tag is-primary">${fmtNum(user.rating)} ${t("prof.pts")}</span>
            <span class="tag is-light">${t("rank." + user.rank)}</span>
            ${club ? `<span class="tag is-light"><i class="fas fa-shield-halved mr-1"></i>${club.name}</span>` : ""}
            ${user.gender ? `<span class="tag is-light">${t("gender." + user.gender)} · ${user.birthYear}</span>` : ""}
            <span class="tag is-warning is-light">≈ #${place} ${t("prof.inRanking")}</span>
          </div>
          ${user.photo ? `<button class="button is-small is-light mt-2" id="removePhoto" type="button">${t("prof.removePhoto")}</button>` : ""}
        </div>
        <div class="app-stats is-mini">
          <div class="app-stat"><strong>${entries.length}</strong><span>${t("prof.entries")}</span></div>
          <div class="app-stat"><strong>${confirmed}</strong><span>${t("reg.confirmed")}</span></div>
          <div class="app-stat"><strong>${fmtMoney(fees)}</strong><span>${t("prof.fees")}</span></div>
        </div>
      </div>
      ${next ? `<div class="app-next-mini" style="--accent:${next.tr.color}">
        <span><small>${t("prof.nextEvent")}</small><a href="#/tournament?id=${next.tr.id}"><strong>${next.tr.name}</strong></a></span>
        <div class="app-countdown is-small" data-countdown="${next.tr.start}"></div></div>` : ""}
      <div id="profileMsg"></div>
      <div class="tabs is-boxed app-tabs"><ul>
        ${TABS.map((x) => `<li class="${x === tab ? "is-active" : ""}"><a href="#" data-tab="${x}"><span class="icon"><i class="fas ${{ entries: "fa-ticket", edit: "fa-user-pen", security: "fa-shield" }[x]}"></i></span><span>${t("prof.tab." + x)}</span></a></li>`).join("")}
      </ul></div>
      <div id="profileTab"></div>`,
  });

  const root = document.getElementById("profileTab");
  const msg = (text, type = "success") => (document.getElementById("profileMsg").innerHTML = renderNotification(text, type));
  const show = (name) => {
    setParams({ tab: name === "entries" ? "" : name });
    app.querySelectorAll("[data-tab]").forEach((a) => a.parentElement.classList.toggle("is-active", a.dataset.tab === name));
    if (name === "entries") renderEntriesTab(root, withStatus);
    if (name === "edit") renderEditTab(root, user, msg);
    if (name === "security") renderSecurityTab(root, msg);
  };
  app.querySelectorAll("[data-tab]").forEach((a) => a.addEventListener("click", (e) => (e.preventDefault(), show(a.dataset.tab))));
  show(tab);
  startCountdowns();

  // Зургийг 192px болгож жижигрүүлээд data URL болгон хадгална (localStorage-д багтаах)
  document.getElementById("photoInput").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const url = await resizeImage(file, 192);
      if (!updateUser({ photo: url })) return msg(t("auth.err.storage"), "danger");
      renderProfilePage();
    } catch {
      msg(t("prof.photoError"), "danger");
    }
  });
  document.getElementById("removePhoto")?.addEventListener("click", () => {
    updateUser({ photo: null });
    renderProfilePage();
  });
}

function renderEntriesTab(root, entries) {
  if (!entries.length) {
    root.innerHTML = `<div class="app-empty"><i class="fas fa-table-tennis-paddle-ball"></i><p>${t("prof.noEntries")}</p>
      <a class="button is-primary" href="#/tournaments?status=open">${t("home.heroBtn")}</a></div>`;
    return;
  }
  root.innerHTML = `<div class="app-entry-list">${entries
    .map(
      (e) => `
      <div class="app-entry" style="--accent:${e.tr.color}">
        <div class="app-entry-main">
          <a href="#/tournament?id=${e.tr.id}"><strong>${e.tr.name}</strong></a>
          <small>${fmtRange(e.tr.start, e.tr.end)} · ${e.tr.city} · ${t(CATEGORIES[e.category].key)}${e.partner ? ` · ${t("reg.partner")}: ${escapeHtml(e.partner)}` : ""}</small>
          <div class="tags mt-1">
            ${statusTag(e.tr.status)}
            <span class="tag ${e.st.status === "confirmed" ? "is-success" : "is-warning"} is-light">${e.st.status === "confirmed" ? t("reg.confirmed") : t("reg.waitlist", { pos: e.st.position })}</span>
            <span class="tag is-light"><i class="fas fa-hashtag mr-1"></i>${e.id}</span>
          </div>
        </div>
        <div class="buttons">
          <button class="button is-small is-dark" type="button" data-ticket="${e.id}"><span class="icon"><i class="fas fa-ticket"></i></span><span>${t("reg.ticket")}</span></button>
          <a class="button is-small is-light" href="#/tournament?id=${e.tr.id}&tab=bracket&cat=${e.category}"><span class="icon"><i class="fas fa-sitemap"></i></span></a>
          ${e.tr.status === "open" ? `<button class="button is-small is-danger is-light" type="button" data-cancel="${e.id}">${t("reg.cancel")}</button>` : ""}
        </div>
      </div>`
    )
    .join("")}</div>`;
  root.querySelectorAll("[data-ticket]").forEach((b) =>
    b.addEventListener("click", () => {
      const e = entries.find((x) => x.id === b.dataset.ticket);
      openTicketModal(e, e.tr);
    })
  );
  root.querySelectorAll("[data-cancel]").forEach((b) =>
    b.addEventListener("click", () => {
      if (!confirm(t("reg.cancelConfirm"))) return;
      cancelEntry(b.dataset.cancel);
      renderProfilePage();
    })
  );
}

function renderEditTab(root, user, msg) {
  const opt = (v, l, cur) => `<option value="${v}" ${String(v) === String(cur) ? "selected" : ""}>${l}</option>`;
  root.innerHTML = `
    <form class="box" id="editForm">
      <div class="columns is-multiline">
        <div class="column is-6"><label class="label">${t("auth.name")}</label><input class="input" name="name" value="${escapeHtml(user.name)}" maxlength="60" required /></div>
        <div class="column is-6"><label class="label">${t("auth.phone")}</label><input class="input" name="phone" value="${escapeHtml(user.phone)}" /></div>
        <div class="column is-3"><label class="label">${t("pl.gender")}</label><div class="select is-fullwidth"><select name="gender">${opt("m", t("gender.m"), user.gender)}${opt("f", t("gender.f"), user.gender)}</select></div></div>
        <div class="column is-3"><label class="label">${t("pp.born")}</label><input class="input" name="birthYear" type="number" min="1930" max="2020" value="${user.birthYear}" /></div>
        <div class="column is-3"><label class="label">${t("tr.col.rating")}</label><input class="input" name="rating" type="number" min="800" max="3000" value="${user.rating}" /></div>
        <div class="column is-3"><label class="label">${t("pl.hand")}</label><div class="select is-fullwidth"><select name="hand">${opt("R", t("hand.R"), user.hand)}${opt("L", t("hand.L"), user.hand)}</select></div></div>
        <div class="column is-4"><label class="label">${t("pl.club")}</label><div class="select is-fullwidth"><select name="clubId">${opt("", t("reg.noClub"), user.clubId)}${getClubs().map((c) => opt(c.id, c.name, user.clubId)).join("")}</select></div></div>
        <div class="column is-4"><label class="label">${t("pl.rank")}</label><div class="select is-fullwidth"><select name="rank">${RANKS.map((r) => opt(r, t("rank." + r), user.rank)).join("")}</select></div></div>
        <div class="column is-4"><label class="label">${t("pp.grip")}</label><div class="select is-fullwidth"><select name="grip">${GRIPS.map((g) => opt(g, t("grip." + g), user.grip)).join("")}</select></div></div>
        <div class="column is-12"><label class="label">${t("prof.bio")}</label><textarea class="textarea" name="bio" rows="3" maxlength="300">${escapeHtml(user.bio)}</textarea></div>
      </div>
      <button class="button is-primary" type="submit"><span class="icon"><i class="fas fa-floppy-disk"></i></span><span>${t("prof.save")}</span></button>
    </form>`;
  document.getElementById("editForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget));
    if (d.name.trim().length < 2) return msg(t("auth.v.name"), "danger");
    const rating = Number(d.rating);
    if (!rating || rating < 800 || rating > 3000) return msg(t("auth.v.rating"), "danger");
    updateUser({ ...d, name: d.name.trim(), birthYear: Number(d.birthYear), rating });
    renderProfilePage();
    msg(t("prof.saved"));
  });
}

function renderSecurityTab(root, msg) {
  root.innerHTML = `
    <form class="box app-narrow" id="passForm">
      <div class="field"><label class="label">${t("prof.oldPass")}</label><input class="input" name="old" type="password" autocomplete="current-password" required /></div>
      <div class="field"><label class="label">${t("prof.newPass")}</label><input class="input" name="next" type="password" autocomplete="new-password" required /></div>
      <button class="button is-primary" type="submit">${t("prof.changePass")}</button>
      <p class="help mt-3">${t("prof.securityNote")}</p>
    </form>`;
  document.getElementById("passForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.currentTarget;
    if (f.next.value.length < 6) return msg(t("auth.v.password"), "danger");
    const res = await changePassword(f.old.value, f.next.value);
    if (res.error) return msg(t(res.error), "danger");
    f.reset();
    msg(t("prof.passChanged"));
  });
}

function resizeImage(file, size) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = size;
      const s = Math.min(img.width, img.height);
      canvas.getContext("2d").drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
      URL.revokeObjectURL(img.src);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}
