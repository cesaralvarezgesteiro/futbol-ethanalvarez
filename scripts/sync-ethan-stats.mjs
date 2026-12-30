import fs from 'node:fs';

const URL = 'https://preferente.eu/jugadores/ethan-alvarez-rodriguez/';
const res = await fetch(URL, { headers: { 'User-Agent': 'EthanStatsBot/1.0' } });
if (!res.ok) {
  console.log('Fetch failed:', res.status);
  process.exit(0);
}
const html = await res.text();

const strip = (s) => s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const num = (s) => Number.parseInt(String(s).replace(/[^\d]/g, ''), 10);
const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

const curRow = html.match(/<tr[^>]*>\s*<td[^>]*>\s*2026-2027[\s\S]*?<\/tr>/i)?.[0];
const totRow = html.match(/<tr[^>]*>\s*<td[^>]*>\s*Total Carrera[\s\S]*?<\/tr>/i)?.[0];

if (!curRow || !totRow) {
  console.log('Could not locate 2026-2027 or Total Carrera rows');
  process.exit(0);
}

const curTds = [...curRow.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((m) => strip(m[1]));
const totTds = [...totRow.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((m) => strip(m[1]));

// 2026-2027 columns: [season, age, pos, club, comp, role, pc, pj, pt, min, goals, ...]
const cur = {
  pc: num(curTds[6]),
  pj: num(curTds[7]),
  pt: num(curTds[8]),
  min: num(curTds[9]),
  goals: num(curTds[10]),
};
// Total Carrera columns: [label(colspan), pc, pj, pt, min, goals, ...]
const tot = {
  pc: num(totTds[1]),
  pj: num(totTds[2]),
  pt: num(totTds[3]),
  min: num(totTds[4]),
  goals: num(totTds[5]),
};

if (!cur.pj || !tot.pj || !tot.min) {
  console.log('Parsed invalid numbers:', { cur, tot });
  process.exit(0);
}

let out = fs.readFileSync('index.html', 'utf8');
const before = out;

out = out.replace(
  /(<div class="stat-label">Partidos Jugados<\/div>\s*<div class="stat-value">)\d+(<\/div>\s*<div class="stat-note">)\d+( como titular · )\d+( convocatorias<\/div>)/,
  `$1${tot.pj}$2${tot.pt}$3${tot.pc}$4`
);
out = out.replace(
  /(<div class="stat-label">Minutos Oficiales<\/div>\s*<div class="stat-value">)[\d.]+'(<\/div>)/,
  `$1${fmt(tot.min)}'$2`
);
out = out.replace(
  /(<div class="stat-label">Goles Totales<\/div>\s*<div class="stat-value">)\d+(<\/div>)/,
  `$1${tot.goals}$2`
);
out = out.replace(
  /(<div class="stat-label">Temporada 2026–2027<\/div>\s*<div class="stat-value">)\d+ PJ(<\/div>\s*<div class="stat-note">)\d+( titularidades · )[\d.]+( min en Preferente G2<\/div>)/,
  `$1${cur.pj} PJ$2${cur.pt}$3${fmt(cur.min)}$4`
);
out = out.replace(
  /(<td><strong>2026–2027<\/strong><\/td>[\s\S]*?<td>Defensa<\/td>\s*<td>)\d+ \/ \d+(<\/td>\s*<td>)[\d.]+'(<\/td>\s*<td>)\d+(<\/td>)/,
  `$1${cur.pj} / ${cur.pt}$2${fmt(cur.min)}'$3${cur.goals}$4`
);
out = out.replace(
  /(\{\s*label:\s*'26–27',\s*season:\s*'2026–2027',\s*club:\s*'Porriño Industrial F\.C\.',\s*cat:\s*'Senior · En curso',\s*min:\s*)\d+(,\s*pj:\s*)\d+(,\s*pt:\s*)\d+(,\s*goals:\s*)\d+(\s*\})/,
  `$1${cur.min}$2${cur.pj}$3${cur.pt}$4${cur.goals}$5`
);

if (out !== before) {
  fs.writeFileSync('index.html', out, 'utf8');
  console.log('Updated index.html:', { cur, tot });
} else {
  console.log('Verified sync OK (up to date):', { cur, tot });
}
