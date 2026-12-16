import { expected } from "./rating.js";

// Шигшээ (single elimination) хүснэгт.
//   buildDraw(entrants)       — чансаагаар эрэмбэлж, стандарт байрлалаар (1 ба 2-р бай финалд л таарна)
//                              тавина. Хүрэлцэхгүй байрыг "чөлөөтэй" (bye) болгоно — шилдгүүд bye авна.
//   playDraw(slots, opts)     — Elo магадлалаар тоглолтыг загварчилж, сет бүрийн оноог гаргана.
//                              seed өгвөл үр дүн үргэлж ижил (давтагдах боломжтой).

// Тогтмол seed-тэй санамсаргүй тоо (mulberry32)
export function rng(seed) {
  let a = typeof seed === "number" ? seed : hash(String(seed));
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hash(str) {
  let h = 2166136261;
  for (const ch of str) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

// Стандарт байрлал: size=8 → [1, 8, 4, 5, 2, 7, 3, 6]
function seedOrder(size) {
  let order = [1, 2];
  while (order.length < size) {
    const n = order.length * 2 + 1;
    order = order.flatMap((s) => [s, n - s]);
  }
  return order;
}

export function buildDraw(entrants) {
  const sorted = [...entrants].sort((a, b) => b.rating - a.rating).map((e, i) => ({ ...e, seed: i + 1 }));
  let size = 2;
  while (size < sorted.length) size *= 2;
  return seedOrder(size).map((s) => sorted[s - 1] || null); // null = bye
}

// Нэг сетийн оноо: ялагч 11 (эсвэл 10:10-аас хойш 2-оор), ялагдагч 0–9
function gameScore(rand) {
  if (rand() < 0.18) {
    const extra = Math.floor(rand() * 4);
    return [12 + extra, 10 + extra];
  }
  return [11, Math.floor(rand() * 10)];
}

function playMatch(a, b, rand, bestOf) {
  const need = Math.ceil(bestOf / 2);
  // Тоглолтын магадлалыг сетийн магадлал руу зөөлрүүлнэ (сул тамирчин ч сет авч болно)
  const p = 0.5 + (expected(a.rating, b.rating) - 0.5) * 0.85;
  let wa = 0;
  let wb = 0;
  const games = [];
  while (wa < need && wb < need) {
    const [w, l] = gameScore(rand);
    if (rand() < p) {
      wa++;
      games.push([w, l]);
    } else {
      wb++;
      games.push([l, w]);
    }
  }
  return { winner: wa > wb ? a : b, sets: [wa, wb], games };
}

// rounds: [[{ a, b, winner, sets, games }...], ...]. upto — хэдэн шат тоглох (live үед хагас)
export function playDraw(slots, { seed = 1, bestOf = 5, upto = Infinity } = {}) {
  const rand = rng(seed);
  const rounds = [];
  let current = slots;
  let r = 0;
  while (current.length > 1) {
    const matches = [];
    const next = [];
    for (let i = 0; i < current.length; i += 2) {
      const a = current[i];
      const b = current[i + 1];
      let m;
      if (!a || !b) m = { a, b, winner: a || b, bye: true };
      else if (r < upto) m = { a, b, ...playMatch(a, b, rand, bestOf) };
      else m = { a, b, winner: null };
      matches.push(m);
      next.push(m.winner);
    }
    rounds.push(matches);
    current = next;
    r++;
  }
  const champion = rounds.length ? rounds[rounds.length - 1][0].winner : slots[0] || null;
  return { rounds, champion };
}
