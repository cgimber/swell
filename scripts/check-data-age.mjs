#!/usr/bin/env node
// Exits 1 if the cached data is too old: even the freshest station's record in
// data/<station>.json is older than the limit (default 3 h), or there is none.
// The update-data workflow runs this only when every attempt to refresh the
// cache failed, so a run fails only once the page would be showing stale data.
// Usage: node scripts/check-data-age.mjs [maxHours]
import { readFile } from 'node:fs/promises';
import { STATIONS } from '../src/config.js';

const maxHours = Number(process.argv[2] ?? 3);
const dir = new URL('../data/', import.meta.url);
let newest = -Infinity;
for (const { id } of STATIONS) {
  try {
    const t = Date.parse(JSON.parse(await readFile(new URL(`${id}.json`, dir), 'utf8')).time);
    if (Number.isFinite(t)) newest = Math.max(newest, t);
  } catch { /* missing or unreadable: doesn't count */ }
}
const ageH = (Date.now() - newest) / 3.6e6;
if (!Number.isFinite(ageH)) {
  console.error('::error::No cached data in data/ and it could not be refreshed.');
  process.exit(1);
}
const msg = `the newest cached record is ${ageH.toFixed(1)} h old (limit ${maxHours} h)`;
if (ageH > maxHours) {
  console.error(`::error::Couldn't refresh the cached data, and ${msg}.`);
  process.exit(1);
}
console.log(`::warning::Couldn't refresh the cached data this time, but ${msg}, so this run isn't failing.`);
