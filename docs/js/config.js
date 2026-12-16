// 2.6 Тохиргоо — өгөгдлийн файлуудын зам нэг газар.
// index.html-ээс харьцангуй зам тул GitHub Pages (/table-tennis-spa/) дээр ч ажиллана.
export const CONFIG = {
  data: {
    tournaments: "./data/tournaments.json",
    players: "./data/players.json",
    clubs: "./data/clubs.json",
    guides: "./data/guides.json",
    txt: "./data/txt.json",
    images: "./data/images.json", // tools/buildPosters.mjs үүсгэнэ
    map: "./img/map.svg", // номын 2.10.1 map.svg (Монголын 22 аймаг)
  },
  currency: "₮",
  // Тэмцээний төлөвийг тооцох "өнөөдөр". Туршихдаа ?today=2027-01-15 гэж URL-д өгч болно.
  today() {
    const q = new URLSearchParams(window.location.hash.split("?")[1] || "").get("today");
    const d = q ? new Date(q) : new Date();
    return isNaN(d) ? new Date() : d;
  },
};

// Бүх service-д нийтлэг JSON/текст татах функц. Алдаа гарвал ойлгомжтой мессежтэй шиднэ.
export async function fetchData(path, as = "json") {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return as === "text" ? res.text() : res.json();
}
