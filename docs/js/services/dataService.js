import { CONFIG, fetchData } from "../config.js";

// 2.10–2.12 хуудсуудын өгөгдөл: клуб, дүрэм, танилцуулга текст, газрын зураг,.
// Бүгд "нэг удаа татаад cache-лах" ижил логиктой тул нэг ерөнхий функцээр хийв.
const cache = new Map();

function load(key, as = "json") {
  if (!cache.has(key)) {
    // Promise-ийг хадгална — зэрэг дуудвал нэг л fetch явна. Алдаа гарвал дараа дахин оролдоно.
    const p = fetchData(CONFIG.data[key], as).catch((err) => {
      cache.delete(key);
      throw err;
    });
    cache.set(key, p);
  }
  return cache.get(key);
}

export const loadGuides = () => load("guides"); // 2.12 дүрэм, гарын авлага
export const loadTexts = () => load("txt"); // 2.10 тоймын текст
export const loadMap = () => load("map", "text"); // 2.10 SVG газрын зураг
