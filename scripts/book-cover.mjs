#!/usr/bin/env node
// Saves a book's real published cover next to its entry, looked up by ISBN on Open Library, then Amazon.
//
//   npm run book:cover <folder-name>              e.g. npm run book:cover effective-cpp
//   npm run book:cover <folder-name> -- --force   replace a cover that is already there
//
// It checks that the ISBN belongs to a book with the same title before saving anything, refuses small thumbnails,
// and writes cover.webp plus the `cover` and `coverSource` lines in index.mdx. Look at the saved image before committing.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const MIN_WIDTH = 300;
const MAX_WIDTH = 800;

const fail = (message) => {
  console.error(message);
  process.exit(1);
};

const [slug, ...flags] = process.argv.slice(2);
if (!slug) fail('Usage: npm run book:cover <folder-name>');
const dir = join('src', 'content', 'books', slug);
const entry = join(dir, 'index.mdx');
if (!existsSync(entry)) fail(`Not found: ${entry}`);

const text = readFileSync(entry, 'utf8');
const field = (name) => text.match(new RegExp(`^${name}:\\s*(.+)$`, 'm'))?.[1].trim().replace(/^(['"])(.*)\1$/, '$2');
const isbn = field('isbn')?.replace(/[^0-9Xx]/g, '');
const title = field('title');
if (!isbn) fail(`${slug} has no isbn. Add it to ${entry} first.`);
if (field('cover') && !flags.includes('--force')) fail(`${slug} already has a cover. Add "-- --force" to replace it.`);

const page = `https://openlibrary.org/isbn/${isbn}`;
const record = await fetch(`${page}.json`);
if (!record.ok) fail(`Open Library has no book with ISBN ${isbn} (HTTP ${record.status}).`);
const found = await record.json();

const words = (s) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9+]+/g, ' ').trim();
const foundTitle = [found.title, found.subtitle].filter(Boolean).join(' ');
if (!words(foundTitle).startsWith(words(title))) fail(`ISBN ${isbn} is "${foundTitle}", not "${title}". Check the ISBN.`);

/** Amazon files covers under the older ISBN-10, which drops the 978 prefix and has its own check digit. */
function isbn10(isbn13) {
  if (isbn13.length === 10) return isbn13.toUpperCase();
  if (!isbn13.startsWith('978')) return null;
  const digits = isbn13.slice(3, 12);
  const check = (11 - ([...digits].reduce((sum, d, i) => sum + Number(d) * (10 - i), 0) % 11)) % 11;
  return digits + (check === 10 ? 'X' : check);
}

const short = isbn10(isbn);
const sources = [
  { image: `https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg?default=false`, credit: page },
  short && { image: `https://m.media-amazon.com/images/P/${short}.01._SCLZZZZZZZ_.jpg` },
].filter(Boolean);

let picked;
for (const source of sources) {
  try {
    const response = await fetch(source.image);
    if (!response.ok) continue;
    const picture = sharp(Buffer.from(await response.arrayBuffer()));
    const { width, height } = await picture.metadata();
    // Missing covers come back as a 1×1 image, and some are only thumbnails.
    if (width < MIN_WIDTH) continue;
    picked = { picture, width, height, credit: source.credit ?? source.image };
    break;
  } catch {
    // Unreachable or not an image: try the next source.
  }
}
if (!picked) fail(`No cover of at least ${MIN_WIDTH}px for ISBN ${isbn}. Save the publisher's image as ${join(dir, 'cover.webp')} instead.`);
const { picture, width, height, credit } = picked;
await picture.resize({ width: MAX_WIDTH, withoutEnlargement: true }).webp({ quality: 88 }).toFile(join(dir, 'cover.webp'));

const cleaned = text.replace(/^(cover|coverSource):.*\n/gm, '');
writeFileSync(entry, cleaned.replace(/^(isbn:.*)$/m, `$1\ncover: ./cover.webp\ncoverSource: ${credit}`));
console.log(`Saved ${join(dir, 'cover.webp')} (${width}×${height}) for "${foundTitle}". Open it and check it's the right cover.`);
