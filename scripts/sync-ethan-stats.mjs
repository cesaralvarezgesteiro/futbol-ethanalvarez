import fs from 'node:fs';

const URL = 'https://preferente.eu/jugadores/ethan-alvarez-rodriguez/';
const res = await fetch(URL, { headers: { 'User-Agent': 'EthanStatsBot/1.0' } });
if (!res.ok) {
  console.log('Fetch failed:', res.status);
  process.exit(0);
}
const html = await res.text();
const rowMatch = html.match(/2026-2027[\s\S]{0,900}?Porriño Industrial[\s\S]{0,900}?<\/tr>/i);
if (!rowMatch) {
  console.log('2026-2027 row not found');
  process.exit(0);
}
const nums = [...rowMatch[0].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((m) =>
  m[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
);
console.log('Parsed 2026-2027 cells:', nums.slice(0, 12));
