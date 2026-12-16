// Хайлт: том/жижиг үсэг, монгол үгийн түгээмэл нөхцөлийг ("Дарханд", "Эрдэнэтийн") таньдаг.
const SUFFIXES = ["ийн", "ын", "ний", "ны", "аас", "ээс", "оос", "өөс", "д", "т", "ад", "эд", "од"];

export function normalize(text) {
  return String(text || "").toLowerCase().trim();
}

function stems(word) {
  const out = [word];
  for (const s of SUFFIXES) {
    if (word.length > s.length + 3 && word.endsWith(s)) out.push(word.slice(0, -s.length));
  }
  return out;
}

// Бүх үг (нөхцөлгүй хэлбэрээр нь ч) searchText-д агуулагдаж байвал тохирно
export function matches(searchText, query) {
  const q = normalize(query);
  if (!q) return true;
  return q.split(/\s+/).every((word) => stems(word).some((s) => searchText.includes(s)));
}
