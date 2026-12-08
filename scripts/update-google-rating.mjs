// Daily update of the Google rating and review count shown on the Maewin and Family Trekking site.
// The site reads both numbers from google-rating.json (hero, "Why book with us", reviews, tour cards),
// so this script only has to rewrite that one file.
// Node 20, no dependencies. Run from anywhere: node scripts/update-google-rating.mjs
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = path.join(ROOT, 'google-rating.json');
const QUERY = 'Chiang mai trekking with maewin and family trekking tour, Chiang Mai';
const API = 'https://places.googleapis.com/v1/places';

const key = process.env.GOOGLE_PLACES_API_KEY;
if (!key) {
  console.log('GOOGLE_PLACES_API_KEY is not set. Nothing was changed.');
  process.exit(0);
}

function fail(msg) {
  console.error('Stopped without changes: ' + msg);
  process.exit(1);
}

async function google(url, fieldMask, body) {
  const res = await fetch(url, {
    method: body ? 'POST' : 'GET',
    headers: {
      'X-Goog-Api-Key': key,
      'X-Goog-FieldMask': fieldMask,
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) fail('Google answered ' + res.status + ' ' + (await res.text()).slice(0, 300));
  return res.json();
}

const stored = JSON.parse(await readFile(DATA, 'utf8'));

let place;
if (stored.placeId) {
  place = await google(API + '/' + encodeURIComponent(stored.placeId), 'id,displayName,rating,userRatingCount');
} else {
  const found = await google(API + ':searchText', 'places.id,places.displayName,places.rating,places.userRatingCount', { textQuery: QUERY });
  place = (found.places || []).find((p) => /maewin/i.test((p.displayName && p.displayName.text) || ''));
  if (!place) fail('no Google result with a name matching Maewin.');
}

const name = (place.displayName && place.displayName.text) || '(no name)';
const rating = place.rating;
const count = place.userRatingCount;
console.log('Google returned: ' + name + ' | rating ' + rating + ' | ' + count + ' reviews');

if (typeof rating !== 'number' || !(rating >= 1 && rating <= 5)) fail('rating is not between 1 and 5.');
if (!Number.isInteger(count) || count < 1) fail('review count is not a whole number of at least 1.');
if (Number(stored.count) > 0 && count < Number(stored.count) / 2) fail('review count ' + count + ' is less than half of the stored count ' + stored.count + '.');

const newRating = Number(rating.toFixed(1));
const changed = stored.rating !== newRating || stored.count !== count || stored.placeId !== place.id;
if (changed) {
  const next = { rating: newRating, count, placeId: place.id, updated: new Date().toISOString().slice(0, 10), source: 'Google Business Profile, Maewin and Family Trekking' };
  await writeFile(DATA, JSON.stringify(next, null, 2) + '\n');
}
console.log(changed ? 'google-rating.json updated.' : 'Numbers are unchanged.');
