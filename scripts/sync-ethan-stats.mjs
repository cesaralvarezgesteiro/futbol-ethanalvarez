import fs from 'node:fs';

const RAW_HISTORIES = 'https://raw.githubusercontent.com/cesaralvarezgesteiro/preferente-eu/main/src/data/player-histories.json';
const res = await fetch(RAW_HISTORIES, { headers: { 'User-Agent': 'EthanStatsBot/1.0' } });
if (!res.ok) {
  console.log('Fetch failed:', res.status);
  process.exit(0);
}
const all = await res.json();
const ethan = all['ethan-alvarez-rodriguez'];
if (!ethan?.totals || !Array.isArray(ethan.career)) {
  console.log('Ethan data missing');
  process.exit(0);
}

const cur = ethan.career.find((c) => c.season === '2026-2027');
if (!cur) process.exit(0);

const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
let html = fs.readFileSync('index.html', 'utf8');
const before = html;

// Update KPI totals
html = html.replace(
  /(<div class="stat-label">Partidos Jugados<\/div>\s*<div class="stat-value">)\d+(<\/div>\s*<div class="stat-note">)\d+( como titular · )\d+( convocatorias<\/div>)/,
  `$1${ethan.totals.pj}$2${ethan.totals.pt}$3${ethan.totals.pc}$4`
);
html = html.replace(
  /(<div class="stat-label">Minutos Oficiales<\/div>\s*<div class="stat-value">)[\d.]+'(<\/div>)/,
  `$1${fmt(ethan.totals.min)}'$2`
);
html = html.replace(
  /(<div class="stat-label">Goles Totales<\/div>\s*<div class="stat-value">)\d+(<\/div>)/,
  `$1${ethan.totals.goals}$2`
);
html = html.replace(
  /(<div class="stat-label">Temporada 2026–2027<\/div>\s*<div class="stat-value">)\d+ PJ(<\/div>\s*<div class="stat-note">)\d+( titularidades · )[\d.]+( min en Preferente G2<\/div>)/,
  `$1${cur.pj} PJ$2${cur.pt}$3${fmt(cur.min)}$4`
);

// Update 2026-2027 row in table
html = html.replace(
  /(<td><strong>2026–2027<\/strong><\/td>[\s\S]*?<td>Defensa<\/td>\s*<td>)\d+ \/ \d+(<\/td>\s*<td>)[\d.]+'(<\/td>\s*<td>)\d+(<\/td>)/,
  `$1${cur.pj} / ${cur.pt}$2${fmt(cur.min)}'$3${cur.goals}$4`
);

// Update 2026-2027 entry in chart seasons array
html = html.replace(
  /(\{\s*label:\s*'26–27',\s*season:\s*'2026–2027',\s*club:\s*'Porriño Industrial F\.C\.',\s*cat:\s*'Senior · En curso',\s*min:\s*)\d+(,\s*pj:\s*)\d+(,\s*pt:\s*)\d+(,\s*goals:\s*)\d+(\s*\})/,
  `$1${cur.min}$2${cur.pj}$3${cur.pt}$4${cur.goals}$5`
);

if (html !== before) {
  fs.writeFileSync('index.html', html, 'utf8');
  console.log(`Updated index.html: 2026-2027=${cur.pj}PJ/${cur.min}min, totals=${ethan.totals.pj}PJ/${ethan.totals.min}min`);
} else {
  console.log('index.html already up to date.');
}
