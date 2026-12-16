// 2.8 Зургийн өгөгдөл үүсгэх скрипт: тэмцээн бүрт 3 SVG зураг (зурагт хуудас, хуваарь, шагнал)
// болон src/data/images.json-ийг үүсгэнэ. Ажиллуулах: npm run build:posters
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const src = path.join(root, "src");
const outDir = path.join(src, "img", "posters");
const tournaments = JSON.parse(fs.readFileSync(path.join(src, "data", "tournaments.json"), "utf8"));

const CAT = { ms: "Эрэгтэй ганцаарчилсан", ws: "Эмэгтэй ганцаарчилсан", md: "Эрэгтэй хос", wd: "Эмэгтэй хос", xd: "Холимог хос", u18b: "U18 хөвгүүд", u18g: "U18 охид", vet: "Ахмад 40+" };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const money = (n) => `${Number(n).toLocaleString("en-US")}₮`;
const date = (s) => s.replaceAll("-", ".");

// Урт гарчгийг мөрөнд хуваана (≈ max тэмдэгт)
function wrap(text, max) {
  const lines = [];
  let line = "";
  for (const word of text.split(" ")) {
    if ((line + " " + word).trim().length > max && line) {
      lines.push(line);
      line = word;
    } else line = (line + " " + word).trim();
  }
  if (line) lines.push(line);
  return lines;
}

function shell(tr, body, w = 600, h = 800) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Montserrat, Segoe UI, Arial, sans-serif">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${tr.color}"/><stop offset="1" stop-color="#0f172a"/></linearGradient>
    <radialGradient id="ball" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#ffd9c7"/></radialGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#bg)"/>
  <g opacity=".12" stroke="#fff" stroke-width="2" fill="none">
    <circle cx="${w - 60}" cy="120" r="180"/><circle cx="${w - 60}" cy="120" r="260"/><circle cx="40" cy="${h - 40}" r="200"/>
  </g>
  ${body}
  <g transform="translate(40 ${h - 56})" fill="#fff">
    <circle cx="12" cy="12" r="12" fill="#ff6b35"/><circle cx="30" cy="2" r="5" fill="#fff"/>
    <text x="48" y="19" font-size="20" font-weight="800">Ping Pong MN</text>
  </g>
</svg>`;
}

function poster(tr) {
  const title = wrap(tr.name.mn, 16).map((l, i) => `<text x="40" y="${470 + i * 58}" font-size="50" font-weight="800" fill="#fff">${esc(l)}</text>`).join("");
  return shell(
    tr,
    `<g transform="translate(330 250) rotate(-28)">
      <rect x="-14" y="70" width="28" height="110" rx="12" fill="#1e293b"/>
      <circle r="110" fill="#e11d48"/><circle r="110" fill="none" stroke="#0f172a" stroke-width="10"/>
    </g>
    <circle cx="470" cy="120" r="34" fill="url(#ball)"/>
    <path d="M60 330 Q 260 60 470 120" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="4 12" opacity=".7"/>
    <text x="40" y="70" font-size="18" font-weight="700" fill="#fff" opacity=".85" letter-spacing="4">${esc(tr.level.toUpperCase())} · ${esc(tr.city.en.toUpperCase())}</text>
    ${title}
    <text x="40" y="${470 + wrap(tr.name.mn, 16).length * 58 + 20}" font-size="26" font-weight="600" fill="#fff" opacity=".9">${date(tr.start)} – ${date(tr.end)}</text>
    <text x="40" y="${470 + wrap(tr.name.mn, 16).length * 58 + 58}" font-size="20" fill="#fff" opacity=".75">${esc(tr.venue.mn)}</text>`
  );
}

function schedule(tr) {
  const rows = tr.schedule
    .map((s, i) => `<g transform="translate(40 ${230 + i * 120})">
      <rect width="520" height="96" rx="14" fill="#fff" opacity=".12"/>
      <text x="24" y="40" font-size="24" font-weight="800" fill="#fff">${date(s.day)}</text>
      <text x="24" y="72" font-size="18" fill="#fff" opacity=".8">${s.time}</text>
      <text x="200" y="58" font-size="20" font-weight="600" fill="#fff">${esc(s.text.mn)}</text>
    </g>`)
    .join("");
  return shell(tr, `
    <text x="40" y="110" font-size="22" font-weight="700" fill="#fff" opacity=".8" letter-spacing="4">ХУВААРЬ · SCHEDULE</text>
    <text x="40" y="170" font-size="36" font-weight="800" fill="#fff">${esc(wrap(tr.name.mn, 26)[0])}</text>
    ${rows}`);
}

function prize(tr) {
  const cats = tr.categories
    .map((c, i) => `<g transform="translate(40 ${430 + i * 52})"><circle cx="10" cy="-7" r="7" fill="#ff6b35"/><text x="30" y="0" font-size="22" fill="#fff">${CAT[c.id]} — ${c.capacity} байр</text></g>`)
    .join("");
  return shell(tr, `
    <text x="40" y="110" font-size="22" font-weight="700" fill="#fff" opacity=".8" letter-spacing="4">ШАГНАЛ · PRIZE POOL</text>
    <g transform="translate(300 230)" fill="#facc15">
      <path d="M-70 -80 h140 v40 a70 70 0 0 1 -140 0z"/><rect x="-14" y="28" width="28" height="44"/><rect x="-56" y="72" width="112" height="20" rx="6"/>
      <path d="M-70 -66 h-30 a30 30 0 0 0 30 50z M70 -66 h30 a30 30 0 0 1 -30 50z" fill="none" stroke="#facc15" stroke-width="10"/>
    </g>
    <text x="300" y="380" font-size="54" font-weight="800" fill="#fff" text-anchor="middle">${money(tr.prize)}</text>
    ${cats}
    <text x="40" y="${450 + tr.categories.length * 52 + 30}" font-size="22" font-weight="700" fill="#fff">Хураамж: ${money(tr.fee)}</text>`);
}

fs.mkdirSync(outDir, { recursive: true });
const images = {};
for (const tr of tournaments) {
  images[tr.id] = [];
  for (const [kind, fn] of [["poster", poster], ["schedule", schedule], ["prize", prize]]) {
    const file = `${tr.id}-${kind}.svg`;
    fs.writeFileSync(path.join(outDir, file), fn(tr));
    const url = `./img/posters/${file}`;
    images[tr.id].push({ kind, thumb: url, full: url });
  }
}
fs.writeFileSync(path.join(src, "data", "images.json"), JSON.stringify(images, null, 2));
console.log(`posters: ${tournaments.length * 3} SVG, images.json`);
