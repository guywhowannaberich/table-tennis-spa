import { renderPageLayout } from "../layouts/pageLayout.js";
import { renderNotification } from "../layouts/notificationLayout.js";
import { register, getUser } from "../fn/auth.js";
import { getClubs } from "../services/playerService.js";
import { safeNext } from "./loginPage.js";
import { RANKS, GRIPS } from "../data/categories.js";
import { t } from "../i18n/i18n.js";

// Бүртгүүлэх: хувийн мэдээлэл + тамирчны мэдээлэл (хүйс, төрсөн он, клуб, цол, чансаа, гар, барилт).
// Тэмцээний төрөлд тэнцэх эсэхийг эдгээрээр шалгана. Талбар бүрийг шалгаж, алдааг тухайн талбарт харуулна.
export function renderRegisterPage() {
  const app = document.getElementById("app");
  if (getUser()) {
    window.location.replace("#/profile");
    return;
  }
  const year = new Date().getFullYear();
  const opt = (v, l) => `<option value="${v}">${l}</option>`;

  app.innerHTML = renderPageLayout({
    id: "register",
    content: `
      <div class="app-auth-card is-wide">
        <div class="app-auth-side">
          <img src="./img/icon/logo.svg" alt="" width="72" height="72" />
          <h2>${t("reg.sideTitle")}</h2>
          <ul class="app-perks">
            <li><i class="fas fa-bolt"></i>${t("reg.perk1")}</li>
            <li><i class="fas fa-ticket"></i>${t("reg.perk2")}</li>
            <li><i class="fas fa-chart-line"></i>${t("reg.perk3")}</li>
          </ul>
        </div>
        <form class="app-auth-form" id="registerForm" novalidate>
          <h1 class="app-title">${t("title.register")}</h1><div class="app-line"></div>
          <div id="registerMsg"></div>
          <p class="app-form-section">${t("reg.sec.account")}</p>
          <div class="columns is-multiline">
            ${field("name", t("auth.name"), `<input class="input" name="name" maxlength="60" autocomplete="name" placeholder="${t("auth.namePh")}" />`, "is-12")}
            ${field("email", t("auth.email"), `<input class="input" name="email" type="email" autocomplete="email" />`)}
            ${field("phone", t("auth.phone"), `<input class="input" name="phone" type="tel" placeholder="9911 2233" />`)}
            ${field("password", t("auth.password"), `<input class="input" name="password" type="password" autocomplete="new-password" /><div class="app-strength"><span></span></div>`)}
            ${field("password2", t("auth.password2"), `<input class="input" name="password2" type="password" autocomplete="new-password" />`)}
          </div>
          <p class="app-form-section">${t("reg.sec.player")}</p>
          <div class="columns is-multiline">
            ${field("gender", t("pl.gender"), `<div class="select is-fullwidth"><select name="gender">${opt("", "—")}${opt("m", t("gender.m"))}${opt("f", t("gender.f"))}</select></div>`, "is-4")}
            ${field("birthYear", t("pp.born"), `<input class="input" name="birthYear" type="number" min="1930" max="${year - 6}" placeholder="2004" />`, "is-4")}
            ${field("hand", t("pl.hand"), `<div class="select is-fullwidth"><select name="hand">${opt("R", t("hand.R"))}${opt("L", t("hand.L"))}</select></div>`, "is-4")}
            ${field("clubId", t("pl.club"), `<div class="select is-fullwidth"><select name="clubId">${opt("", t("reg.noClub"))}${getClubs().map((c) => opt(c.id, c.name)).join("")}</select></div>`)}
            ${field("rank", t("pl.rank"), `<div class="select is-fullwidth"><select name="rank">${RANKS.map((r) => opt(r, t("rank." + r))).reverse().join("")}</select></div>`)}
            ${field("rating", t("tr.col.rating"), `<input class="input" name="rating" type="number" min="800" max="3000" value="1500" /><p class="help">${t("reg.ratingHelp")}</p>`)}
            ${field("grip", t("pp.grip"), `<div class="select is-fullwidth"><select name="grip">${GRIPS.map((g) => opt(g, t("grip." + g))).join("")}</select></div>`)}
          </div>
          <label class="checkbox"><input type="checkbox" name="agree" /> ${t("reg.agree")}</label>
          <p class="help is-danger" data-err="agree"></p>
          <button class="button is-primary is-fullwidth is-medium mt-4" type="submit">${t("header.register")}</button>
          <p class="mt-4 has-text-centered">${t("reg.haveAccount")} <a href="#/login">${t("header.login")}</a></p>
        </form>
      </div>`,
  });

  const form = document.getElementById("registerForm");
  form.password.addEventListener("input", () => {
    const v = form.password.value;
    const score = [v.length >= 8, /[A-ZА-ЯЁӨҮ]/.test(v), /\d/.test(v), /[^\w\s]/.test(v)].filter(Boolean).length;
    const bar = form.querySelector(".app-strength");
    bar.dataset.score = v ? score : "";
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    const errors = validate(d, year);
    form.querySelectorAll("[data-err]").forEach((el) => (el.textContent = errors[el.dataset.err] || ""));
    form.querySelectorAll("input, select").forEach((el) => el.classList.toggle("is-danger", Boolean(errors[el.name])));
    if (Object.keys(errors).length) {
      form.querySelector(".is-danger")?.focus();
      return;
    }
    const res = await register(d);
    if (res.error) {
      document.getElementById("registerMsg").innerHTML = renderNotification(t(res.error), "danger");
      return;
    }
    window.location.hash = safeNext();
  });
}

function field(name, label, control, size = "is-6") {
  return `<div class="column ${size}"><div class="field"><label class="label">${label}</label><div class="control">${control}</div><p class="help is-danger" data-err="${name}"></p></div></div>`;
}

function validate(d, year) {
  const e = {};
  if (d.name.trim().length < 2) e.name = t("auth.v.name");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())) e.email = t("auth.v.email");
  if (d.phone && !/^[\d\s+()-]{8,15}$/.test(d.phone)) e.phone = t("auth.v.phone");
  if (d.password.length < 6) e.password = t("auth.v.password");
  if (d.password !== d.password2) e.password2 = t("auth.v.match");
  if (!d.gender) e.gender = t("auth.v.required");
  const by = Number(d.birthYear);
  if (!by || by < 1930 || by > year - 6) e.birthYear = t("auth.v.birth");
  const r = Number(d.rating);
  if (!r || r < 800 || r > 3000) e.rating = t("auth.v.rating");
  if (!d.agree) e.agree = t("auth.v.agree");
  return e;
}
