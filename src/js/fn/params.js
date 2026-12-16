// "#/tournaments?level=open&q=winter" → { level: "open", q: "winter" }
export function getParams() {
  return Object.fromEntries(new URLSearchParams(window.location.hash.split("?")[1] || ""));
}

// Хуудсыг дахин ачаалахгүйгээр URL-ийн query-г шинэчилнэ (шүүлтүүр хадгалагдана, back товч ажиллана)
export function setParams(params) {
  const base = window.location.hash.split("?")[0];
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== "" && v != null && v !== false)).toString();
  history.replaceState(null, "", `${base}${qs ? "?" + qs : ""}`);
}
