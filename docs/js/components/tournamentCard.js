import { t } from "../i18n/i18n.js";
import { CATEGORIES } from "../data/categories.js";
import { getEntrants } from "../fn/registration.js";
import { fmtRange, fmtMoney } from "../fn/format.js";
import { getPoster } from "../services/imageService.js";
import { statusTag, deadlineText, spotsBar } from "./ui.js";

// Тэмцээний карт: зурагт хуудас, төлөв, огноо, газар, хураамж, суудлын дүүргэлт.
// Зурагт хуудас дээр дарахад 2.8 зургийн modal нээгдэнэ (data-gallery).
export function renderTournamentCard(tr) {
  const totals = tr.categories.reduce(
    (acc, c) => {
      const e = getEntrants(tr, c.id);
      acc.taken += Math.min(e.total, e.capacity);
      acc.capacity += e.capacity;
      return acc;
    },
    { taken: 0, capacity: 0 }
  );
  const cats = tr.categories
    .map((c) => `<span class="tag is-light"><i class="fas ${CATEGORIES[c.id].icon} mr-1"></i>${t(CATEGORIES[c.id].key + ".short")}</span>`)
    .join("");
  const poster = getPoster(tr.id);

  return `
    <article class="app-tcard" style="--accent:${tr.color}">
      <button class="app-tcard-poster" type="button" data-gallery="${tr.id}" aria-label="${t("img.open", { name: tr.name })}">
        ${poster ? `<img src="${poster}" alt="" loading="lazy" />` : ""}
        <span class="app-tcard-level">${t("level." + tr.level)}</span>
        <span class="app-tcard-zoom"><i class="fas fa-images"></i></span>
      </button>
      <div class="app-tcard-body">
        <div class="app-tcard-top">${statusTag(tr.status)}<span class="app-tcard-deadline">${deadlineText(tr)}</span></div>
        <h3><a href="#/tournament?id=${tr.id}">${tr.name}</a></h3>
        <ul class="app-tcard-meta">
          <li><i class="fas fa-calendar-days"></i>${fmtRange(tr.start, tr.end)}</li>
          <li><i class="fas fa-location-dot"></i>${tr.city} · ${tr.venue}</li>
          <li><i class="fas fa-ticket"></i>${fmtMoney(tr.fee)} <span class="has-text-grey">· ${t("tr.prize")}: ${fmtMoney(tr.prize)}</span></li>
        </ul>
        <div class="tags">${cats}</div>
        ${spotsBar(totals.taken, totals.capacity)}
        <a class="button is-primary is-fullwidth mt-3" href="#/tournament?id=${tr.id}">
          ${tr.status === "open" ? t("tr.registerBtn") : t("tr.detailsBtn")}
        </a>
      </div>
    </article>`;
}
