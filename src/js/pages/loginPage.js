import { renderPageLayout } from "../layouts/pageLayout.js";
import { renderNotification } from "../layouts/notificationLayout.js";
import { login, getUser } from "../fn/auth.js";
import { getParams } from "../fn/params.js";
import { t } from "../i18n/i18n.js";

// Нэвтрэх. ?next=#/tournament?id=... өгвөл нэвтэрсний дараа тэр хуудас руу буцна.
export function safeNext() {
  const next = getParams().next || "";
  return next.startsWith("#/") ? next : "#/profile";
}

export function renderLoginPage() {
  const app = document.getElementById("app");
  if (getUser()) {
    window.location.replace(safeNext());
    return;
  }
  const next = getParams().next ? `?next=${encodeURIComponent(getParams().next)}` : "";
  app.innerHTML = renderPageLayout({
    id: "login",
    content: `
      <div class="app-auth-card">
        <div class="app-auth-side">
          <img src="./img/icon/logo.svg" alt="" width="72" height="72" />
          <h2>${t("login.sideTitle")}</h2>
          <p>${t("login.sideText")}</p>
        </div>
        <form class="app-auth-form" id="loginForm" novalidate>
          <h1 class="app-title">${t("title.login")}</h1><div class="app-line"></div>
          <div id="loginMsg"></div>
          <div class="field"><label class="label" for="loginEmail">${t("auth.email")}</label>
            <div class="control has-icons-left"><input class="input" id="loginEmail" name="email" type="email" autocomplete="email" required />
            <span class="icon is-left"><i class="fas fa-envelope"></i></span></div></div>
          <div class="field"><label class="label" for="loginPass">${t("auth.password")}</label>
            <div class="control has-icons-left"><input class="input" id="loginPass" name="password" type="password" autocomplete="current-password" required />
            <span class="icon is-left"><i class="fas fa-lock"></i></span></div></div>
          <button class="button is-primary is-fullwidth mt-4" type="submit">${t("header.login")}</button>
          <p class="mt-4 has-text-centered">${t("login.noAccount")} <a href="#/register${next}">${t("header.register")}</a></p>
        </form>
      </div>`,
  });

  document.getElementById("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.currentTarget;
    const msg = document.getElementById("loginMsg");
    if (!f.email.value.trim() || !f.password.value) {
      msg.innerHTML = renderNotification(t("auth.err.fill"), "danger");
      return;
    }
    const res = await login(f.email.value, f.password.value);
    if (res.error) {
      msg.innerHTML = renderNotification(t(res.error), "danger");
      return;
    }
    window.location.hash = safeNext();
  });
}
