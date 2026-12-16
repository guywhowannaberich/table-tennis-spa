import { renderPageLayout } from "./pageLayout.js";

// 2.12 Сүлжээ (grid) layout — картуудыг жигд байрлуулна (1–3 багана).
export function renderGridPageLayout({ id, title, subtitle, items = [], before = "", after = "" }) {
  return renderPageLayout({
    id,
    title,
    subtitle,
    content: `${before}<div class="app-grid">${items.join("")}</div>${after}`,
  });
}
