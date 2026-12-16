import { CONFIG, fetchData } from "../config.js";

// 2.8 Тэмцээний зурагт хуудас — images.json: { "winter-open-2027": [{ thumb, full, kind }, ...] }
// tools/buildPosters.mjs нь тэмцээн бүрт 3 SVG зураг (зурагт хуудас, хуваарь, шагнал) үүсгэнэ.
let images = null;

export async function loadImages() {
  images ??= await fetchData(CONFIG.data.images);
  return images;
}

export function getImages(tournamentId) {
  return images?.[tournamentId] || [];
}

export function getPoster(tournamentId) {
  return getImages(tournamentId)[0]?.thumb || "";
}
