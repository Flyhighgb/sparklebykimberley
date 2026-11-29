// Runs after every build (npm run build). Removes pages marked "noindex" (such as hub pages
// with fewer than two tutorials) from the sitemap, so Google isn't sent to pages we ask it to skip.
import fs from 'node:fs/promises';
import path from 'node:path';

const DIST = path.resolve('dist');
const SITE = 'https://sparklebykimberley.co.uk';

async function* walk(dir) {
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(full);
    else if (e.name.endsWith('.html')) yield full;
  }
}

const skip = new Set();
for await (const file of walk(DIST)) {
  const html = await fs.readFile(file, 'utf8');
  if (/<meta name="robots" content="noindex"/.test(html)) {
    const rel = path.relative(DIST, file).replace(/\\/g, '/').replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '');
    skip.add(`${SITE}/${rel}`.replace(/\/$/, ''));
  }
}

const maps = (await fs.readdir(DIST)).filter((f) => /^sitemap-\d+\.xml$/.test(f));
let removed = 0;
for (const name of maps) {
  const file = path.join(DIST, name);
  const xml = await fs.readFile(file, 'utf8');
  const out = xml.replace(/<url><loc>([^<]+)<\/loc>.*?<\/url>/g, (m, loc) => (skip.has(loc.replace(/\/$/, '')) ? (removed++, '') : m));
  await fs.writeFile(file, out);
}
console.log(`[prune-sitemap] removed ${removed} noindex page(s) from the sitemap`);
