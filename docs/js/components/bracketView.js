import { t } from "../i18n/i18n.js";
import { escapeHtml } from "../fn/escapeHtml.js";

// Шигшээ хүснэгтийг шат шатаар (багана) зурна. Тоглолт дээр hover хийхэд сет бүрийн оноо харагдана.
function roundName(i, total) {
  const left = total - i; // финал хүртэл үлдсэн шат
  if (left === 1) return t("br.final");
  if (left === 2) return t("br.semi");
  if (left === 3) return t("br.quarter");
  return t("br.roundOf", { n: 2 ** left });
}

function side(p, m, idx) {
  if (!p) return `<div class="app-br-side is-bye"><span class="app-br-seed"></span><span class="app-br-name">${t("br.bye")}</span><span class="app-br-score"></span></div>`;
  const won = m.winner && m.winner.key === p.key;
  const lost = m.winner && !won;
  const score = m.sets ? m.sets[idx] : "";
  return `
    <div class="app-br-side ${won ? "is-win" : ""} ${lost ? "is-lose" : ""} ${p.kind === "user" ? "is-user" : ""}">
      <span class="app-br-seed">${p.seed}</span>
      <span class="app-br-name" title="${escapeHtml(p.name)} · ${p.rating}">${escapeHtml(p.name)}</span>
      <span class="app-br-score">${score}</span>
    </div>`;
}

export function renderBracket({ rounds, champion }, { highlight = null } = {}) {
  if (!rounds.length) return `<p class="has-text-grey">${t("br.empty")}</p>`;
  const cols = rounds
    .map(
      (matches, r) => `
      <div class="app-br-round">
        <p class="app-br-title">${roundName(r, rounds.length)}</p>
        <div class="app-br-matches">
          ${matches
            .map((m) => {
              const games = m.games ? m.games.map(([a, b]) => `${a}:${b}`).join(", ") : "";
              const mine = highlight && [m.a, m.b].some((p) => p && p.email === highlight);
              return `<div class="app-br-match ${m.bye ? "is-bye" : ""} ${mine ? "is-mine" : ""}" ${games ? `title="${games}"` : ""}>
                ${side(m.a, m, 0)}${side(m.b, m, 1)}
                ${games ? `<div class="app-br-games">${games}</div>` : ""}
              </div>`;
            })
            .join("")}
        </div>
      </div>`
    )
    .join("");

  const champ = champion && rounds[rounds.length - 1][0].winner
    ? `<div class="app-br-round app-br-champ">
        <p class="app-br-title">${t("br.champion")}</p>
        <div class="app-br-matches"><div class="app-br-trophy"><i class="fas fa-trophy"></i><strong>${escapeHtml(champion.name)}</strong><small>${champion.club || ""} · ${champion.rating}</small></div></div>
      </div>`
    : "";

  return `<div class="app-bracket" style="--rounds:${rounds.length}">${cols}${champ}</div>`;
}
