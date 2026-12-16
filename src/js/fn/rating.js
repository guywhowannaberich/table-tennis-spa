// Elo чансааны тооцоо (дүрэм хуудасны "Чансааны систем").
//   E = 1 / (1 + 10^((Rб − Rа)/400)),  R' = R + K × (S − E)
export function expected(ra, rb) {
  return 1 / (1 + 10 ** ((rb - ra) / 400));
}

export function kFactor(r) {
  if (r >= 2400) return 16;
  if (r >= 2100) return 24;
  return 32;
}

// results: [{ opp: 2100, win: true }, ...] — тоглолт бүрийн дараа чансаа шинэчлэгдэнэ
export function applyResults(start, results) {
  let r = start;
  const rows = results.map((m) => {
    const e = expected(r, m.opp);
    const k = kFactor(r);
    const delta = Math.round(k * ((m.win ? 1 : 0) - e));
    const row = { ...m, before: r, expected: e, k, delta, after: r + delta };
    r += delta;
    return row;
  });
  return { rows, final: r, total: r - start };
}
