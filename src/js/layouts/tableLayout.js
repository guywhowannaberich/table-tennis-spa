// 2.7 Хүснэгтийн layout.
// columns: [{ key, label, render?(row), sortable?, className? }]
// Эрэмбэлэх боломжтой баганын гарчиг товч болж, aria-sort-оор чиглэлээ заана.
export function renderTable({ columns, rows, caption = "", sort = null, empty = "" }) {
  const head = columns
    .map((c) => {
      if (!c.sortable) return `<th class="${c.className || ""}">${c.label}</th>`;
      const active = sort?.key === c.key;
      const dir = active ? sort.dir : "none";
      const icon = !active ? "fa-sort" : sort.dir === "ascending" ? "fa-sort-up" : "fa-sort-down";
      return `<th class="${c.className || ""}" aria-sort="${dir}">
        <button class="app-sort" type="button" data-sort="${c.key}">${c.label} <i class="fas ${icon}"></i></button></th>`;
    })
    .join("");

  const body = rows.length
    ? rows.map((row) => `<tr>${columns.map((c) => `<td class="${c.className || ""}">${c.render ? c.render(row) : row[c.key] ?? ""}</td>`).join("")}</tr>`).join("")
    : `<tr><td colspan="${columns.length}" class="has-text-centered has-text-grey py-5">${empty}</td></tr>`;

  return `
    <div class="table-container app-table">
      <table class="table is-fullwidth is-hoverable">
        ${caption ? `<caption class="app-sr">${caption}</caption>` : ""}
        <thead><tr>${head}</tr></thead>
        <tbody>${body}</tbody>
      </table>
    </div>`;
}

// Хүснэгтийн мөрүүдийг эрэмбэлнэ. sort = { key, dir: "ascending" | "descending" }
export function sortRows(rows, sort, getValue = (r, k) => r[k]) {
  if (!sort) return rows;
  const mul = sort.dir === "ascending" ? 1 : -1;
  return [...rows].sort((a, b) => {
    const va = getValue(a, sort.key);
    const vb = getValue(b, sort.key);
    return (typeof va === "number" ? va - vb : String(va).localeCompare(String(vb))) * mul;
  });
}
