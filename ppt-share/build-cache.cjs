const { createHash, randomUUID } = require('node:crypto');
const { mkdir, readFile, readdir, realpath, rename, rm, stat, writeFile } = require('node:fs/promises');
const { join } = require('node:path');
const { promisify } = require('node:util');
const { deserialize, serialize } = require('node:v8');
const zlib = require('node:zlib');

const gzip = promisify(zlib.gzip);
const gunzip = promisify(zlib.gunzip);

// Each path and its fixed-length content digest are part of the fingerprint.
async function hashTree(hash, directory, ignore, relative = '', ancestors = new Set()) {
  const { dev, ino } = await stat(directory, { bigint: true });
  const identity = ino ? `${dev}:${ino}` : await realpath(directory);
  if (ancestors.has(identity)) throw new Error(`Circular Slidev input directory: ${directory}`);
  const parents = new Set(ancestors).add(identity);
  for (const name of (await readdir(directory)).sort()) {
    if (name === '.git' || name === 'node_modules' || name === '.pnpm-store') continue;
    if (!relative && ignore?.(name)) continue;
    const path = join(directory, name);
    const key = relative + name;
    const entry = await stat(path);
    if (entry.isDirectory()) {
      hash.update(`dir:${key}\0`);
      await hashTree(hash, path, ignore, key + '/', parents);
    } else if (entry.isFile()) {
      hash.update(`file:${key}\0`).update(createHash('md5').update(await readFile(path)).digest());
    }
  }
}

function validRoutes(routes, slug) {
  if (!Array.isArray(routes)) return false;
  const prefix = `ppt-share/${slug}/`;
  const paths = new Set();
  for (const { path, data } of routes) {
    if (typeof path !== 'string' || !path.startsWith(prefix) || !Buffer.isBuffer(data)) return false;
    if (path.includes('\\') || path.split('/').some(part => !part || part === '.' || part === '..')) return false;
    if (paths.has(path)) return false;
    paths.add(path);
  }
  return paths.has(prefix + 'index.html');
}

async function createBuildCache(projectDir) {
  const shared = createHash('md5');
  const environment = Object.entries(process.env)
    .filter(([key]) => /^(VITE_|SLIDEV_|NODE_ENV$|BROWSERSLIST$|BROWSERSLIST_ENV$)/.test(key))
    .sort(([a], [b]) => a.localeCompare(b));
  shared.update(JSON.stringify([process.version, process.platform, process.arch, environment]));
  shared.update(await readFile(join(__dirname, '..', 'scripts', 'ppt-share.js')));
  const galleryFiles = new Set(['slides', 'gallery', 'index.ejs', 'preview.js', 'order.json']);
  await hashTree(shared, projectDir, name => galleryFiles.has(name) || name.startsWith('.build-'));
  const sharedDigest = shared.digest();
  // Vercel's static builder persists node_modules/** between deployments.
  const cacheDir = join(projectDir, '..', 'node_modules', '.cache', 'ppt-share');

  return async function cachedBuild(slug, url, build) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error(`Invalid Slidev directory: ${slug}`);
    const hash = createHash('md5').update(sharedDigest).update(url).update('\0');
    await hashTree(hash, join(projectDir, 'slides', slug));
    const key = hash.digest('hex');
    const cacheFile = join(cacheDir, slug + '.gz');
    try {
      // One checksummed archive keeps HTML, scripts, styles and media together.
      const cached = deserialize(await gunzip(await readFile(cacheFile)));
      if (cached.key === key && validRoutes(cached.routes, slug)) return { routes: cached.routes, hit: true };
    } catch (error) {
      if (error.code !== 'ENOENT') console.warn(`Ignoring unreadable PPT cache for ${slug}: ${error.message}`);
    }

    const routes = await build();
    const temporary = join(cacheDir, `${slug}-${randomUUID()}.tmp`);
    try {
      await mkdir(cacheDir, { recursive: true });
      await writeFile(temporary, await gzip(serialize({ key, routes }), { level: 1 }));
      await rename(temporary, cacheFile);
    } catch (error) {
      console.warn(`Could not save PPT cache for ${slug}: ${error.message}`);
    } finally {
      await rm(temporary, { force: true }).catch(() => {});
    }
    return { routes, hit: false };
  };
}

module.exports = { createBuildCache };
