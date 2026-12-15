// Reading old Excel sheets in the browser before they are sent to the server.
import * as XLSX from 'xlsx';

/** League from a file or folder name: "CWL_State-12-2025" → { month: 12, year: 2025, part: 1 }, "6I-2026"/"6II-2026" → part 2. */
export function leagueFromName(name) {
  const m = String(name || '').match(/(?:^|[^0-9])0*(\d{1,2})(I{1,2})?[-_ .](20\d{2})(?!\d)/i);
  if (!m) return null;
  const month = Number(m[1]);
  if (month < 1 || month > 12) return null;
  return { month, year: Number(m[3]), part: m[2] ? 2 : 1 };
}

/** "3* 100% TH18" → { stars: 3, pct: 100, th: 18 }; "0* 0%" → th null; "-" or empty → null. */
export function parseHit(cell) {
  const s = String(cell ?? '').trim();
  const m = s.match(/^(\d)\s*\*\s*(\d+(?:\.\d+)?)\s*%(?:\s*TH\s*(\d+))?/i);
  if (!m) return null;
  return { stars: Number(m[1]), pct: Number(m[2]), th: m[3] ? Number(m[3]) : null };
}

const toNum = (v) => {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(String(v).replace('%', '').trim());
  return Number.isFinite(n) ? n : null;
};

/**
 * The "CWL Stats" sheet the site exported (Rank, Player Name, War N Attack, War N Defense, totals).
 * Returns { players, wars } or null when the workbook is not that kind of sheet.
 */
export function parseCwlStatsSheet(workbook) {
  for (const sheetName of workbook.SheetNames) {
    const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { header: 1, defval: null });
    const headerIdx = rows.findIndex((r) => r?.some((c) => /^player name$/i.test(String(c ?? '').trim())));
    if (headerIdx === -1) continue;
    const header = rows[headerIdx].map((c) => String(c ?? '').trim().toLowerCase());
    const col = (name) => header.indexOf(name);
    const nameCol = col('player name');
    const warCols = [];
    for (let w = 1; w <= 10; w++) {
      const a = col(`war ${w} attack`);
      const d = col(`war ${w} defense`);
      if (a === -1 && d === -1) break;
      warCols.push({ a, d });
    }
    if (!warCols.length) continue;

    const players = [];
    for (const r of rows.slice(headerIdx + 1)) {
      const name = String(r?.[nameCol] ?? '').trim();
      if (!name) continue;
      const wars = warCols.map(({ a, d }) => ({ atk: a === -1 ? null : parseHit(r[a]), def: d === -1 ? null : parseHit(r[d]) }));
      const sum = (key, field) => wars.reduce((n, w) => n + (w[key]?.[field] || 0), 0);
      players.push({
        rank: toNum(r[col('rank')]),
        name,
        // Totals from the sheet; worked out from the wars when a column is missing
        atk_stars: toNum(r[col('total atk stars')]) ?? sum('atk', 'stars'),
        atk_pct: toNum(r[col('total atk %')]) ?? sum('atk', 'pct'),
        def_stars: toNum(r[col('total def stars')]) ?? sum('def', 'stars'),
        def_pct: toNum(r[col('total def %')]) ?? sum('def', 'pct'),
        score: toNum(r[col('total score')]),
        attacks: wars.filter((w) => w.atk).length,
        wars,
      });
    }
    return { sheetName, wars: warCols.length, players };
  }
  return null;
}

/** Read a picked File into a workbook. */
export async function readWorkbook(file) {
  return XLSX.read(await file.arrayBuffer(), { type: 'array' });
}
