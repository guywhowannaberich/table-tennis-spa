import { renderGridPageLayout } from "../layouts/gridPageLayout.js";
import { renderNotification } from "../layouts/notificationLayout.js";
import { loadGuides } from "../services/dataService.js";
import { openGuideModal } from "../components/guideModal.js";
import { t, loc } from "../i18n/i18n.js";

// 2.12 Дүрэм ба гарын авлага — guides.json-оос картууд, дарахад modal-д бүтэн агуулга.
export async function renderGuidesPage() {
  const app = document.getElementById("app");
  app.innerHTML = `<section class="section"><div class="container app-loading"><span class="app-loader"></span>${t("common.loading")}</div></section>`;
  let guides;
  try {
    guides = await loadGuides();
  } catch (err) {
    app.innerHTML = `<section class="section"><div class="container">${renderNotification(t("common.loadError", { error: err.message }), "danger")}</div></section>`;
    return;
  }
  if (!window.location.hash.startsWith("#/guides")) return;

  const items = guides.map(
    (g) => `
      <button class="app-guide-card" type="button" data-guide="${g.id}" style="--accent:${g.color}">
        <span class="app-guide-icon"><i class="fas ${g.icon}"></i></span>
        <strong>${loc(g.title)}</strong>
        <span>${loc(g.summary)}</span>
        <span class="app-guide-more">${t("gd.read")} <i class="fas fa-arrow-right"></i></span>
      </button>`
  );

  const facts = `
    <div class="app-facts mb-5">
      <div class="app-fact"><i class="fas fa-ruler-combined"></i><span><small>${t("gd.table")}</small><strong>274 × 152.5 cm</strong></span></div>
      <div class="app-fact"><i class="fas fa-circle"></i><span><small>${t("gd.ball")}</small><strong>40 mm · 2.7 g</strong></span></div>
      <div class="app-fact"><i class="fas fa-arrows-up-down"></i><span><small>${t("gd.net")}</small><strong>15.25 cm</strong></span></div>
      <div class="app-fact"><i class="fas fa-flag-checkered"></i><span><small>${t("gd.game")}</small><strong>11 ${t("gd.points")}</strong></span></div>
    </div>`;

  app.innerHTML = renderGridPageLayout({ id: "guides", title: t("title.guides"), subtitle: t("gd.subtitle"), before: facts, items });
  app.querySelectorAll("[data-guide]").forEach((btn) =>
    btn.addEventListener("click", () => openGuideModal(guides.find((g) => g.id === btn.dataset.guide)))
  );
}
