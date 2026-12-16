import { CONFIG, fetchData } from "../config.js";
import { getLang, loc } from "../i18n/i18n.js";
import { AIMAGS } from "../data/categories.js";

// 2.6 Service давхарга — тамирчин, клубын өгөгдөл.
// JSON-д текст бүр { mn, en } хэлбэртэй. Хэл солигдох бүрд нэг удаа хөрвүүлж cache-лана.
let raw = null;
let cache = { lang: null, players: [], clubs: [] };

export async function loadPlayers() {
  if (!raw) {
    const [players, clubs] = await Promise.all([fetchData(CONFIG.data.players), fetchData(CONFIG.data.clubs)]);
    raw = { players, clubs };
  }
  return raw;
}

function build() {
  if (!raw) return cache;
  if (cache.lang === getLang()) return cache;
  const clubs = raw.clubs.map((c) => ({
    ...c,
    name: loc(c.name),
    city: loc(c.city),
    address: loc(c.address),
    coach: loc(c.coach),
    aimag: loc(AIMAGS[c.mapId]),
  }));
  const byId = new Map(clubs.map((c) => [c.id, c]));
  const year = new Date().getFullYear();
  const players = raw.players
    .map((p) => ({
      ...p,
      name: loc(p.name),
      bio: loc(p.bio),
      club: byId.get(p.clubId) || null,
      age: year - p.birthYear,
      winRate: p.matches ? Math.round((p.wins / p.matches) * 1000) / 10 : 0,
      searchText: [p.name.mn, p.name.en, p.blade, p.rubber, byId.get(p.clubId)?.name].join(" ").toLowerCase(),
    }))
    .sort((a, b) => b.rating - a.rating)
    .map((p, i) => ({ ...p, place: i + 1 }));
  cache = { lang: getLang(), players, clubs };
  return cache;
}

export const getPlayers = () => build().players;
export const getClubs = () => build().clubs;
export const getPlayer = (id) => getPlayers().find((p) => p.id === Number(id)) || null;
export const getClub = (id) => getClubs().find((c) => c.id === id) || null;
