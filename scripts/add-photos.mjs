#!/usr/bin/env node
// Adds photos to the gallery: resizes each one, strips all metadata (GPS,
// camera, timestamps) by re-encoding through BMP, writes a grid thumbnail,
// and appends an entry to photos.json for you to caption.
//
//   npm run photos -- ~/Desktop/new-pics            (a folder)
//   npm run photos -- a.HEIC b.jpg                  (individual files)
//
// macOS only (uses the built-in `sips`). Existing files are skipped.

import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(import.meta.url), '../..');
const PHOTO_DIR = join(ROOT, 'src/photos/portfolio');
const THUMB_DIR = join(PHOTO_DIR, 'thumbs');
const META = join(PHOTO_DIR, 'photos.json');
const EXTS = new Set(['.jpg', '.jpeg', '.png', '.heic', '.webp']);

const args = process.argv.slice(2);
if (args.length === 0) {
  console.error('usage: npm run photos -- <folder or image files...>');
  process.exit(1);
}

const inputs = args.flatMap((a) => {
  const p = resolve(a);
  if (statSync(p).isDirectory()) return readdirSync(p).sort().map((f) => join(p, f));
  return [p];
}).filter((p) => EXTS.has(extname(p).toLowerCase()));

const sips = (...a) => execFileSync('sips', a, { stdio: 'ignore' });
const meta = JSON.parse(readFileSync(META, 'utf8'));
const tmp = mkdtempSync(join(tmpdir(), 'add-photos-'));
const added = [];

try {
  for (const src of inputs) {
    const name = `${basename(src, extname(src))}.jpg`;
    const full = join(PHOTO_DIR, name);
    if (existsSync(full)) {
      console.log(`skip  ${name} (already in gallery)`);
      continue;
    }
    // BMP has no metadata block, so this round trip drops EXIF/GPS.
    const bmp = join(tmp, `${basename(src, extname(src))}.bmp`);
    sips('-s', 'format', 'bmp', src, '--out', bmp);
    sips('-Z', '1600', '-s', 'format', 'jpeg', '-s', 'formatOptions', '78', bmp, '--out', full);
    sips('-Z', '720', '-s', 'format', 'jpeg', '-s', 'formatOptions', '72', bmp, '--out', join(THUMB_DIR, name));
    if (!meta.some((m) => m.file === name)) meta.push({ file: name, location: null, date: null });
    added.push(name);
    console.log(`added ${name}`);
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

writeFileSync(META, `[\n${meta.map((m) => `  ${JSON.stringify(m).replace(/,"/g, ', "').replace(/":/g, '": ').replace(/^\{/, '{ ').replace(/\}$/, ' }')}`).join(',\n')}\n]\n`);

if (added.length) {
  console.log(`\n${added.length} photo(s) added. Fill in "location" and "date" for them in src/photos/portfolio/photos.json,`);
  console.log('and reorder the entries there to change the gallery order.');
}
