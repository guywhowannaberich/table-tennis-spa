import { getLang } from "../i18n/i18n.js";
import { CONFIG } from "../config.js";

// Огноо, мөнгө, тоог хэлээс хамааруулж форматлана.
const locale = () => (getLang() === "mn" ? "mn-MN" : "en-GB");

export function fmtDate(iso, opts = { year: "numeric", month: "short", day: "numeric" }) {
  if (!iso) return "—";
  const d = new Date(iso + "T00:00:00");
  // Монгол locale зарим хөтөчид дэмжигдэхгүй тул "2027.01.17" хэлбэрээр гараар
  if (getLang() === "mn") {
    const p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())}`;
  }
  return d.toLocaleDateString(locale(), opts);
}

export function fmtRange(a, b) {
  return a === b ? fmtDate(a) : `${fmtDate(a)} – ${fmtDate(b)}`;
}

export function fmtMoney(n) {
  return `${Number(n || 0).toLocaleString("en-US")}${CONFIG.currency}`;
}

export function fmtNum(n) {
  return Number(n || 0).toLocaleString("en-US");
}

// Хоёр огнооны хоорондох бүтэн өдөр
export function daysBetween(from, to) {
  const a = new Date(from);
  const b = new Date(to);
  a.setHours(0, 0, 0, 0);
  b.setHours(0, 0, 0, 0);
  return Math.round((b - a) / 86400000);
}
