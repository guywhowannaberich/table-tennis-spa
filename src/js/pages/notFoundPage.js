import { t } from "../i18n/i18n.js";

// 404 — бөмбөг ширээнээс унасан :)
export function renderNotFoundPage() {
  document.getElementById("app").innerHTML = `
    <section class="section app-404-wrap">
      <div class="container has-text-centered">
        <p class="app-404">4<span class="app-404-ball"></span>4</p>
        <h1 class="title is-3">${t("nf.title")}</h1>
        <p class="app-subtitle">${t("nf.text")}</p>
        <a class="button is-primary" href="#/home">${t("nf.home")}</a>
        <a class="button is-light" href="#/tournaments">${t("nav.tournaments")}</a>
      </div>
    </section>`;
}
