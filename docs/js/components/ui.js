import { t } from "../i18n/i18n.js";
import { escapeHtml } from "../fn/escapeHtml.js";
import { daysBetween } from "../fn/format.js";
import { CONFIG } from "../config.js";

// Олон хуудсанд давтагддаг жижиг хэсгүүд: төлөвийн шошго, аватар, тоолуур, дэвшилтийн мөр.
const STATUS = {
  soon: { cls: "is-info", icon: "fa-hourglass-start" },
  open: { cls: "is-success", icon: "fa-door-open" },
  closed: { cls: "is-warning", icon: "fa-lock" },
  live: { cls: "is-danger", icon: "fa-tower-broadcast" },
  finished: { cls: "is-dark", icon: "fa-flag-checkered" },
};

export function statusTag(status, extra = "") {
  const s = STATUS[status] || STATUS.soon;
  return `<span class="tag ${s.cls} app-status app-status-${status} ${extra}"><i class="fas ${s.icon}"></i>${t("status." + status)}</span>`;
}

// Нэрийн эхний үсгүүдээр өнгөт аватар (зураггүй үед)
const COLORS = ["#e8491d", "#1d4ed8", "#16a34a", "#7c3aed", "#0891b2", "#ca8a04", "#db2777", "#475569"];
export function avatar(name, photo = null, size = "") {
  if (photo) return `<img class="app-avatar ${size}" src="${photo}" alt="" />`;
  const parts = String(name).replace(/[^\p{L}\s.-]/gu, "").split(/[\s.]+/).filter(Boolean);
  const initials = (parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : (parts[0] || "?").slice(0, 2)).toUpperCase();
  let h = 0;
  for (const ch of String(name)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return `<span class="app-avatar ${size}" style="--c:${COLORS[h % COLORS.length]}" aria-hidden="true">${escapeHtml(initials)}</span>`;
}

// Бүртгэлийн эцсийн хугацаа хүртэлх өдөр: "5 хоног үлдлээ"
export function deadlineText(tr) {
  const days = daysBetween(CONFIG.today(), tr.regDeadline);
  if (tr.status === "soon") return t("tr.opensIn", { days: daysBetween(CONFIG.today(), tr.regOpens) });
  if (tr.status !== "open") return "";
  return days <= 0 ? t("tr.lastDay") : t("tr.daysLeft", { days });
}

// Суудлын дүүргэлт
export function spotsBar(taken, capacity) {
  const pct = Math.min(100, Math.round((taken / Math.max(capacity, 1)) * 100));
  const cls = pct >= 100 ? "is-danger" : pct >= 75 ? "is-warning" : "is-success";
  return `
    <div class="app-spots">
      <progress class="progress is-small ${cls}" value="${Math.min(taken, capacity)}" max="${capacity}"></progress>
      <span>${t("tr.spots", { taken: Math.min(taken, capacity), capacity })}</span>
    </div>`;
}

// Секунд тутам шинэчлэгдэх тоолуур. data-countdown="2027-01-17" элементүүдийг ажиллуулна.
let timer = null;
export function startCountdowns() {
  clearInterval(timer);
  const tick = () => {
    const els = document.querySelectorAll("[data-countdown]");
    if (!els.length) return clearInterval(timer);
    els.forEach((el) => {
      const diff = Math.max(0, new Date(el.dataset.countdown + "T09:00:00") - new Date());
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff / 3600000) % 24);
      const m = Math.floor((diff / 60000) % 60);
      const s = Math.floor((diff / 1000) % 60);
      el.innerHTML = [
        [d, t("time.d")],
        [h, t("time.h")],
        [m, t("time.m")],
        [s, t("time.s")],
      ]
        .map(([v, l]) => `<span><strong>${String(v).padStart(2, "0")}</strong><small>${l}</small></span>`)
        .join("");
    });
  };
  tick();
  timer = setInterval(tick, 1000);
}
