import { openModal } from "./modal.js";
import { t } from "../i18n/i18n.js";
import { escapeHtml } from "../fn/escapeHtml.js";
import { fmtRange, fmtMoney, fmtDate } from "../fn/format.js";
import { hash, rng } from "../fn/bracket.js";
import { CATEGORIES } from "../data/categories.js";
import { entryStatus } from "../fn/registration.js";

// Бүртгэлийн тасалбар: дугаараас үүссэн 21×21 "код" зураг (QR-тай төстэй чимэглэл), мэдээлэл, хэвлэх товч.
function codeSvg(id) {
  const N = 21;
  const rand = rng(hash(id));
  let cells = "";
  const finder = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7" fill="none" stroke="currentColor" stroke-width="1"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`;
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const inFinder = (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12);
      if (!inFinder && rand() > 0.52) cells += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
    }
  }
  return `<svg viewBox="-1 -1 ${N + 2} ${N + 2}" class="app-ticket-code" aria-hidden="true" fill="currentColor">${finder(0.5, 0.5)}${finder(13.5, 0.5)}${finder(0.5, 13.5)}${cells}</svg>`;
}

export function openTicketModal(entry, tr) {
  const st = entryStatus(tr, entry);
  const statusText = st.status === "confirmed" ? t("reg.confirmed") : t("reg.waitlist", { pos: st.position });
  openModal({
    id: "ticketModal",
    className: "app-ticket-modal",
    content: `
      <div class="modal-content">
        <div class="app-ticket" style="--accent:${tr.color}">
          <div class="app-ticket-main">
            <p class="app-ticket-brand"><img src="./img/icon/logo.svg" alt="" width="28" height="28" /> Ping Pong MN</p>
            <h3>${escapeHtml(tr.name)}</h3>
            <dl>
              <div><dt>${t("ticket.player")}</dt><dd>${escapeHtml(entry.name)}${entry.partner ? ` / ${escapeHtml(entry.partner)}` : ""}</dd></div>
              <div><dt>${t("ticket.category")}</dt><dd>${t(CATEGORIES[entry.category].key)}</dd></div>
              <div><dt>${t("ticket.date")}</dt><dd>${fmtRange(tr.start, tr.end)}</dd></div>
              <div><dt>${t("ticket.venue")}</dt><dd>${escapeHtml(tr.venue)}, ${escapeHtml(tr.city)}</dd></div>
              <div><dt>${t("ticket.fee")}</dt><dd>${fmtMoney(entry.fee)}</dd></div>
              <div><dt>${t("ticket.status")}</dt><dd><span class="tag ${st.status === "confirmed" ? "is-success" : "is-warning"}">${statusText}</span></dd></div>
            </dl>
          </div>
          <div class="app-ticket-stub">
            ${codeSvg(entry.id)}
            <strong>${entry.id}</strong>
            <small>${t("ticket.issued")}: ${fmtDate(entry.createdAt.slice(0, 10))}</small>
          </div>
        </div>
        <div class="buttons is-centered mt-4">
          <button class="button is-light" type="button" id="printTicket" autofocus><span class="icon"><i class="fas fa-print"></i></span><span>${t("ticket.print")}</span></button>
        </div>
      </div>`,
  });
  document.getElementById("printTicket").addEventListener("click", () => {
    document.documentElement.classList.add("is-printing-ticket");
    window.print();
    document.documentElement.classList.remove("is-printing-ticket");
  });
}
