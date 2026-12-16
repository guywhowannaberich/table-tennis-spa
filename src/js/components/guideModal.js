import { openModal } from "./modal.js";
import { t, loc } from "../i18n/i18n.js";

// 2.12 Дүрмийн modal — гарын авлагын хэсэг бүрийг жагсаалтаар, хэвлэх боломжтой.
export function openGuideModal(guide) {
  const sections = guide.sections
    .map((s) => `<h4>${loc(s.h)}</h4><ul>${loc(s.items).map((i) => `<li>${i}</li>`).join("")}</ul>`)
    .join("");
  openModal({
    id: "guideModal",
    className: "app-guide-modal",
    content: `
      <div class="modal-card">
        <header class="modal-card-head" style="--accent:${guide.color}">
          <p class="modal-card-title"><i class="fas ${guide.icon} mr-2"></i>${loc(guide.title)}</p>
        </header>
        <section class="modal-card-body content">${sections}</section>
        <footer class="modal-card-foot">
          <button class="button is-light" type="button" id="printGuide" autofocus><span class="icon"><i class="fas fa-print"></i></span><span>${t("ticket.print")}</span></button>
          <button class="button" type="button" data-close>${t("common.close")}</button>
        </footer>
      </div>`,
  });
  document.getElementById("printGuide").addEventListener("click", () => {
    document.documentElement.classList.add("is-printing-guide");
    window.print();
    document.documentElement.classList.remove("is-printing-guide");
  });
}
