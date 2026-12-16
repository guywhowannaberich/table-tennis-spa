import { renderPageLayout } from "../layouts/pageLayout.js";
import { renderNotification } from "../layouts/notificationLayout.js";
import { getUser } from "../fn/auth.js";
import { read, write } from "../fn/storage.js";
import { escapeHtml } from "../fn/escapeHtml.js";
import { getClubs } from "../services/playerService.js";
import { t } from "../i18n/i18n.js";

// Холбоо барих: мессежийн форм (шалгалттай, localStorage-д хадгална), түгээмэл асуулт, клубууд.
const KEY = "pp_messages";
const TOPICS = ["reg", "result", "club", "other"];

export function renderContactPage() {
  const app = document.getElementById("app");
  const user = getUser();
  const sent = read(KEY, []).length;
  const faq = [1, 2, 3, 4, 5]
    .map((n) => `<details class="app-faq"><summary>${t(`ct.q${n}`)}</summary><p>${t(`ct.a${n}`)}</p></details>`)
    .join("");
  const clubs = getClubs()
    .slice(0, 6)
    .map((c) => `<li><i class="fas fa-shield-halved"></i><span><strong>${c.name}</strong><small>${c.city} · ${c.address} · ${t("ct.coach")}: ${c.coach}</small></span></li>`)
    .join("");

  app.innerHTML = renderPageLayout({
    id: "contact",
    title: t("title.contact"),
    subtitle: t("ct.subtitle"),
    content: `
      <div class="columns is-variable is-6">
        <div class="column is-6">
          <form class="box" id="contactForm" novalidate>
            <div id="contactMsg">${sent ? renderNotification(t("ct.sentBefore", { count: sent }), "info") : ""}</div>
            <div class="field"><label class="label">${t("auth.name")}</label><input class="input" name="name" value="${escapeHtml(user?.name || "")}" maxlength="60" /><p class="help is-danger" data-err="name"></p></div>
            <div class="field"><label class="label">${t("auth.email")}</label><input class="input" name="email" type="email" value="${escapeHtml(user?.email || "")}" /><p class="help is-danger" data-err="email"></p></div>
            <div class="field"><label class="label">${t("ct.topic")}</label><div class="select is-fullwidth"><select name="topic">${TOPICS.map((x) => `<option value="${x}">${t("ct.topic." + x)}</option>`).join("")}</select></div></div>
            <div class="field"><label class="label">${t("ct.message")}</label><textarea class="textarea" name="message" rows="5" maxlength="1000"></textarea>
              <p class="help"><span id="charCount">0</span>/1000</p><p class="help is-danger" data-err="message"></p></div>
            <button class="button is-primary" type="submit"><span class="icon"><i class="fas fa-paper-plane"></i></span><span>${t("ct.send")}</span></button>
          </form>
        </div>
        <div class="column is-6">
          <h3 class="title is-5">${t("ct.faq")}</h3>
          ${faq}
          <h3 class="title is-5 mt-5">${t("ct.clubs")}</h3>
          <ul class="app-info-clubs">${clubs}</ul>
        </div>
      </div>`,
  });

  const form = document.getElementById("contactForm");
  form.message.addEventListener("input", () => (document.getElementById("charCount").textContent = form.message.value.length));
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    const err = {};
    if (d.name.trim().length < 2) err.name = t("auth.v.name");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())) err.email = t("auth.v.email");
    if (d.message.trim().length < 10) err.message = t("ct.v.message");
    form.querySelectorAll("[data-err]").forEach((el) => (el.textContent = err[el.dataset.err] || ""));
    if (Object.keys(err).length) return;
    const list = read(KEY, []);
    list.push({ ...d, at: new Date().toISOString() });
    write(KEY, list);
    form.message.value = "";
    document.getElementById("charCount").textContent = "0";
    document.getElementById("contactMsg").innerHTML = renderNotification(t("ct.sent"), "success");
  });
}
