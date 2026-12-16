import { CONFIG, fetchData } from "../config.js";
import { getLang, loc } from "../i18n/i18n.js";
import { AIMAGS } from "../data/categories.js";

// 2.6 Service давхарга — тэмцээний өгөгдөл.
//   loadTournaments() — JSON-ийг нэг удаа татаж санах ойд хадгална
//   getTournaments()  — одоогийн хэл дээрх, төлөвтэй (status) тэмцээнүүд
let raw = null;
let cache = { lang: null, list: [] };

export async function loadTournaments() {
  raw ??= await fetchData(CONFIG.data.tournaments);
  return raw;
}

// Тэмцээний төлөв: soon → open → closed → live → finished
export function statusOf(tr, today = CONFIG.today()) {
  const d = (s) => new Date(s + "T00:00:00");
  const day = new Date(today);
  day.setHours(0, 0, 0, 0);
  if (day < d(tr.regOpens)) return "soon";
  if (day <= d(tr.regDeadline)) return "open";
  if (day < d(tr.start)) return "closed";
  if (day <= d(tr.end)) return "live";
  return "finished";
}

const both = (v) => (v && typeof v === "object" ? `${v.mn} ${v.en}` : v || "");

export function getTournaments() {
  if (!raw) return [];
  if (cache.lang !== getLang()) {
    cache = {
      lang: getLang(),
      list: raw.map((tr) => ({
        ...tr,
        name: loc(tr.name),
        city: loc(tr.city),
        venue: loc(tr.venue),
        organizer: loc(tr.organizer),
        text: loc(tr.text),
        aimag: loc(AIMAGS[tr.mapId]),
        schedule: tr.schedule.map((s) => ({ ...s, text: loc(s.text) })),
        searchText: [tr.name, tr.city, tr.venue, tr.organizer, AIMAGS[tr.mapId]].map(both).join(" ").toLowerCase(),
      })),
    };
  }
  // Төлөв нь өдрөөс хамаардаг тул cache-лахгүй, дуудах бүрд тооцно
  return cache.list.map((tr) => ({ ...tr, status: statusOf(tr) }));
}

export function getTournament(id) {
  return getTournaments().find((tr) => tr.id === id) || null;
}

// Эхлэх огноогоор эрэмбэлсэн, удахгүй болох (бүртгэл нээлттэй эсвэл удахгүй) тэмцээнүүд
export function getUpcoming() {
  return getTournaments()
    .filter((tr) => ["open", "soon", "closed", "live"].includes(tr.status))
    .sort((a, b) => a.start.localeCompare(b.start));
}
