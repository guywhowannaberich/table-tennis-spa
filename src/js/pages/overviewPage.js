import { renderSplitPageLayout } from "../layouts/splitPageLayout.js";
import { renderNotification } from "../layouts/notificationLayout.js";
import { mountMap } from "../components/map.js";
import { openInfoModal } from "../components/infoModal.js";
import { loadTexts } from "../services/dataService.js";
import { getClubs } from "../services/playerService.js";
import { getTournaments } from "../services/tournamentService.js";
import { t, loc } from "../i18n/i18n.js";

// 2.10 Тойм хуудас — номын overviewPage.js.
// Зүүн талд Монголын аймгийн газрын зураг, баруун талд танилцуулга текст (txt.json) ба тоон мэдээлэл.
export async function renderOverviewPage() {
  const app = document.getElementById("app");
  const clubs = getClubs();
  const tournaments = getTournaments();

  app.innerHTML = renderSplitPageLayout({
    id: "overview",
    title: t("title.overview"),
    subtitle: t("ov.subtitle"),
    left: `
      <div class="box app-map-box">
        <div class="app-map-legend" aria-hidden="true">
          <span><i class="is-open"></i>${t("ov.legendOpen")}</span>
          <span><i class="is-has"></i>${t("ov.legendHas")}</span>
          <span><i></i>${t("ov.legendNone")}</span>
        </div>
        <div class="app-map" id="mnMap"><p class="has-text-grey">${t("common.loading")}</p></div>
        <div class="app-map-tip" id="mapTooltip" hidden></div>
        <p class="app-map-hint"><i class="fas fa-hand-pointer"></i> ${t("ov.hint")}</p>
      </div>`,
    right: `<div class="app-overview-text" id="overviewText"><p class="has-text-grey">${t("common.loading")}</p></div>`,
  });

  const mapEl = document.getElementById("mnMap");
  const textEl = document.getElementById("overviewText");

  // Газрын зураг, текст хоёрыг зэрэг ачаална. Нэг нь алдаа гарвал нөгөө нь харагдсаар байна.
  const [mapResult, textResult] = await Promise.allSettled([
    mountMap(mapEl, (mapId, name, info) => openInfoModal(mapId, name, info)),
    loadTexts(),
  ]);
  if (!document.body.contains(mapEl)) return; // ачаалах хооронд өөр хуудас руу шилжсэн

  if (mapResult.status === "rejected") {
    mapEl.innerHTML = renderNotification(t("common.loadError", { error: mapResult.reason.message }), "danger");
  }

  const tables = clubs.reduce((s, c) => s + c.tables, 0);
  const stats = `
    <div class="app-overview-stats">
      <div><strong>${mapResult.value?.aimags ?? "—"}</strong><span>${t("ov.statAimags")}</span></div>
      <div><strong>${clubs.length}</strong><span>${t("home.stat.clubs")}</span></div>
      <div><strong>${tables}</strong><span>${t("ov.statTables")}</span></div>
      <div><strong>${tournaments.length}</strong><span>${t("home.stat.tournaments")}</span></div>
    </div>`;

  const topClubs = [...clubs]
    .sort((a, b) => b.tables - a.tables)
    .slice(0, 5)
    .map((c) => `<li><span>${c.name}<small>${c.city}</small></span><b>${c.tables}</b></li>`)
    .join("");

  if (textResult.status === "fulfilled") {
    const ov = textResult.value.overview;
    const paragraphs = loc(ov.text).split(/\n\n+/).map((p) => `<p>${p}</p>`).join("");
    textEl.innerHTML = `<h2 class="title is-4">${loc(ov.title)}</h2>${stats}${paragraphs}
      <h3 class="title is-6 mt-4">${t("ov.bigClubs")}</h3><ul class="app-club-list">${topClubs}</ul>
      <a class="button is-primary mt-3" href="#/tournaments">${t("home.allBtn")}</a>`;
  } else {
    textEl.innerHTML = stats + renderNotification(t("common.loadError", { error: textResult.reason.message }), "danger");
  }
}
