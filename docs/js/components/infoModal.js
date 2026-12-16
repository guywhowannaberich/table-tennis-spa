import { openModal } from "./modal.js";
import { t } from "../i18n/i18n.js";
import { fmtRange } from "../fn/format.js";
import { statusTag } from "./ui.js";

// 2.10 Аймгийн мэдээллийн modal — номын infoModal.js.
// Тухайн аймгийн тэмцээнүүдийг radio-оор сонгуулж, клубуудыг жагсаана.
// Сонгоогүй үед товчнууд идэвхгүй, сонгомогц идэвхжинэ.
export function openInfoModal(mapId, name, { clubs, tournaments }) {
  const trItems = tournaments
    .map(
      (tr, i) => `
      <label class="app-info-item">
        <input type="radio" name="infoPick" value="${tr.id}" ${tournaments.length === 1 ? "checked" : ""} ${i === 0 ? "autofocus" : ""} />
        <span>
          <strong>${tr.name}</strong>
          <small>${fmtRange(tr.start, tr.end)} · ${statusTag(tr.status, "is-small")}</small>
        </span>
      </label>`
    )
    .join("");
  const clubItems = clubs
    .map((c) => `<li><i class="fas fa-table-tennis-paddle-ball"></i><span><strong>${c.name}</strong><small>${c.address} · ${t("ov.tables", { count: c.tables })}</small></span></li>`)
    .join("");

  const modal = openModal({
    id: "infoModal",
    content: `
      <div class="modal-card app-info-modal">
        <header class="modal-card-head"><p class="modal-card-title"><i class="fas fa-location-dot mr-2"></i>${name}</p></header>
        <section class="modal-card-body">
          <h4 class="app-info-h">${t("ov.modalTournaments")}</h4>
          ${tournaments.length ? `<div class="app-info-list" role="radiogroup">${trItems}</div>` : `<p class="has-text-grey mb-3">${t("ov.noTournaments")}</p>`}
          <h4 class="app-info-h">${t("ov.modalClubs")}</h4>
          ${clubs.length ? `<ul class="app-info-clubs">${clubItems}</ul>` : `<p class="has-text-grey">${t("ov.noClubs")}</p>`}
        </section>
        <footer class="modal-card-foot app-info-foot">
          <a class="button is-primary" id="infoDetails" aria-disabled="true">${t("tr.detailsBtn")}</a>
          <a class="button is-light" href="#/tournaments?aimag=${mapId}">${t("ov.allInAimag")}</a>
        </footer>
      </div>`,
  });

  const details = modal.querySelector("#infoDetails");
  const sync = () => {
    const id = modal.querySelector("input[name=infoPick]:checked")?.value;
    details.toggleAttribute("disabled", !id);
    details.setAttribute("aria-disabled", String(!id));
    if (id) details.href = `#/tournament?id=${id}`;
    else details.removeAttribute("href");
  };
  modal.querySelector(".app-info-list")?.addEventListener("change", sync);
  sync();
}
