import { read, write } from "./storage.js";
import { getUser } from "./auth.js";
import { getPlayer, getClub } from "../services/playerService.js";
import { CATEGORIES } from "../data/categories.js";

// Тэмцээний бүртгэл (localStorage: pp_entries).
// Төрөл бүрийн оролцогч = JSON-ий seeds (клубын тамирчид) + сайтаар бүртгүүлсэн хэрэглэгчид.
// Эхний capacity нь баталгаажсан, үлдсэн нь хүлээлгийн жагсаалт — хэн нэгэн цуцлахад
// хүлээлгийн эхний хүн автоматаар баталгаажна.
const KEY = "pp_entries";

const notify = () => window.dispatchEvent(new Event("entries-change"));
const all = () => read(KEY, []);

// Хос бол "А / Б", чансаа нь дундаж
function seedEntrant(seed) {
  if (Array.isArray(seed)) {
    const [a, b] = seed.map(getPlayer).filter(Boolean);
    if (!a || !b) return null;
    return { kind: "seed", key: `p${a.id}-${b.id}`, name: `${a.name} / ${b.name}`, rating: Math.round((a.rating + b.rating) / 2), club: a.club?.name || "", playerIds: [a.id, b.id] };
  }
  const p = getPlayer(seed);
  return p ? { kind: "seed", key: `p${p.id}`, name: p.name, rating: p.rating, club: p.club?.name || "", playerIds: [p.id] } : null;
}

function userEntrant(e) {
  const name = e.partner ? `${e.name} / ${e.partner}` : e.name;
  const rating = e.partner ? Math.round((e.rating + (e.partnerRating || e.rating)) / 2) : e.rating;
  return { kind: "user", key: e.id, entryId: e.id, email: e.email, name, rating, club: e.clubName || "", createdAt: e.createdAt };
}

// Тухайн төрлийн оролцогчид: { confirmed: [...], waitlist: [...] }
export function getEntrants(tr, catId) {
  const cat = tr.categories.find((c) => c.id === catId);
  const seeds = (tr.seeds?.[catId] || []).map(seedEntrant).filter(Boolean);
  const users = all()
    .filter((e) => e.tournamentId === tr.id && e.category === catId)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .map(userEntrant);
  const list = [...seeds, ...users];
  const cap = cat?.capacity ?? list.length;
  return { confirmed: list.slice(0, cap), waitlist: list.slice(cap), capacity: cap, total: list.length };
}

export function getMyEntries() {
  const user = getUser();
  if (!user) return [];
  return all()
    .filter((e) => e.email === user.email)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

// Хэрэглэгчийн бүртгэлийн байр суурь: confirmed эсвэл waitlist (дугаартай)
export function entryStatus(tr, entry) {
  const { confirmed, waitlist } = getEntrants(tr, entry.category);
  if (confirmed.some((x) => x.entryId === entry.id)) return { status: "confirmed" };
  const pos = waitlist.findIndex((x) => x.entryId === entry.id);
  return pos >= 0 ? { status: "waitlist", position: pos + 1 } : { status: "unknown" };
}

// Бүртгүүлж болох эсэхийг шалгана. Алдаа бол орчуулгын түлхүүр буцаана.
export function checkEligibility(tr, catId, user = getUser()) {
  const cat = CATEGORIES[catId];
  if (!user) return { error: "reg.err.login" };
  if (tr.status !== "open") return { error: "reg.err.closed" };
  if (!user.gender || !user.birthYear) return { error: "reg.err.profile" };
  if (cat.gender === "m" && user.gender !== "m") return { error: "reg.err.gender" };
  if (cat.gender === "f" && user.gender !== "f") return { error: "reg.err.gender" };
  if (tr.minRating && user.rating < tr.minRating) return { error: "reg.err.rating", vars: { min: tr.minRating } };
  if (tr.minBirthYear && user.birthYear < tr.minBirthYear) return { error: "reg.err.age", vars: { year: tr.minBirthYear } };
  if (tr.maxBirthYear && user.birthYear > tr.maxBirthYear) return { error: "reg.err.ageMax", vars: { year: tr.maxBirthYear } };
  if (all().some((e) => e.tournamentId === tr.id && e.category === catId && e.email === user.email)) return { error: "reg.err.duplicate" };
  return { ok: true };
}

// Бүртгэлийн дугаар: PP-27-W7K2
function ticketId(tr) {
  const yy = tr.start.slice(2, 4);
  const code = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `PP-${yy}-${code}`;
}

export function addEntry(tr, catId, { partner = "", partnerRating = 0, note = "" } = {}) {
  const user = getUser();
  const check = checkEligibility(tr, catId, user);
  if (check.error) return check;
  if (CATEGORIES[catId].doubles && !partner.trim()) return { error: "reg.err.partner" };

  const entry = {
    id: ticketId(tr),
    tournamentId: tr.id,
    category: catId,
    email: user.email,
    name: user.name,
    rating: user.rating,
    clubName: getClub(user.clubId)?.name || "",
    partner: partner.trim(),
    partnerRating: Number(partnerRating) || 0,
    note: note.trim(),
    fee: tr.fee,
    createdAt: new Date().toISOString(),
  };
  const list = all();
  list.push(entry);
  if (!write(KEY, list)) return { error: "auth.err.storage" };
  notify();
  return { ok: true, entry };
}

export function cancelEntry(id) {
  const user = getUser();
  write(KEY, all().filter((e) => !(e.id === id && e.email === user?.email)));
  notify();
}

export function getEntry(id) {
  return all().find((e) => e.id === id) || null;
}
