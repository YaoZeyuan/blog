const { execFile } = require('node:child_process');
const { cp, mkdtemp, readdir, readFile, rm } = require('node:fs/promises');
const { createRequire } = require('node:module');
const { dirname, join, posix } = require('node:path');
const { promisify } = require('node:util');

const run = promisify(execFile);
const route = 'ppt-share';
const projectDir = join(hexo.base_dir, route);

async function staticRoutes(directory, prefix) {
  const routes = [];
  for (const file of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, file.name);
    const url = posix.join(prefix, file.name);
    if (file.isDirectory()) {
      routes.push(...await staticRoutes(path, url));
    } else if (file.isFile()) {
      routes.push({ path: url, data: await readFile(path) });
    }
  }
  return routes;
}

function coverUrl(background, url, files, prefix) {
  if (typeof background !== 'string' || !background) return '';
  if (/^https?:\/\//i.test(background)) return background;
  // Public files in Slidev are served under the presentation's base URL.
  const name = background.replace(/^(?:\.\/|\/)/, '');
  if (files.some(file => file.path === prefix + '/' + name)) {
    return url + name.split('/').map(encodeURIComponent).join('/');
  }
  return '';
}

async function readPinnedOrder() {
  const file = join(projectDir, 'order.json');
  const source = await readFile(file, 'utf8').catch(error => {
    if (error.code === 'ENOENT') return '{"pinned":[]}';
    throw error;
  });
  let config;
  try {
    config = JSON.parse(source.replace(/^\uFEFF/, ''));
  } catch (error) {
    throw new Error('Invalid ppt-share/order.json: ' + error.message);
  }
  if (!Array.isArray(config?.pinned) || !config.pinned.every(slug => typeof slug === 'string')) {
    throw new Error('ppt-share/order.json: "pinned" must be an array of slide folder names');
  }
  // The first occurrence wins. Stale names never create a card.
  const order = new Map();
  for (const slug of config.pinned) {
    if (!order.has(slug)) order.set(slug, order.size);
  }
  return order;
}

async function buildSlides() {
  const { createBuildCache } = require('../ppt-share/build-cache.cjs');
  const pinned = await readPinnedOrder();
  const slidesDir = join(projectDir, 'slides');
  const entries = await readdir(slidesDir, { withFileTypes: true }).catch(error => {
    if (error.code === 'ENOENT') return [];
    throw error;
  });
  const folders = entries
    .filter(folder => folder.isDirectory() && !folder.name.startsWith('.'))
    .map(folder => folder.name)
    .sort();
  const presentations = [];
  const routes = [];
  const projectRequire = createRequire(join(projectDir, 'package.json'));
  const slidev = projectRequire.resolve('@slidev/cli/bin/slidev.mjs');
  const vite = join(dirname(projectRequire.resolve('vite/package.json')), 'bin', 'vite.js');
  const cachedBuild = await createBuildCache(projectDir);

  for (const slug of folders) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      throw new Error(`Invalid Slidev presentation directory: ${slug}`);
    }

    const directory = join(slidesDir, slug);
    const isPage = (await readdir(directory)).includes('page.json');
    const prefix = posix.join(route, slug);
    const url = posix.join(hexo.config.root, prefix) + '/';
    const { routes: files, hit } = await cachedBuild(slug, url, async () => {
      // Slidev 51 writes an index.html next to its input during the build.
      const staging = await mkdtemp(join(projectDir, '.build-'));
      try {
        const stagedSlides = join(staging, 'slides', slug);
        await cp(directory, stagedSlides, { recursive: true });
        const destination = join(stagedSlides, '.output');
        hexo.log.info(`Building ${isPage ? 'Vue page' : 'Slidev'}: ${slug}`);
        const args = isPage
          ? [vite, 'build', stagedSlides, '--base', url, '--outDir', destination]
          : [slidev, 'build', join(stagedSlides, 'slides.md'), '--base', url, '--out', destination];
        await run(process.execPath, args, { cwd: projectDir, windowsHide: true, maxBuffer: 8 * 1024 * 1024 });
        return await staticRoutes(destination, prefix);
      } finally {
        await rm(staging, { recursive: true, force: true });
      }
    });
    if (hit) hexo.log.info(`PPT cache hit: ${slug}`);
    routes.push(...files);

    let options;
    if (isPage) {
      options = JSON.parse(await readFile(join(directory, 'page.json'), 'utf8'));
    } else {
      const source = await readFile(join(directory, 'slides.md'), 'utf8');
      const frontMatter = source.match(/^\uFEFF?---[ \t]*\r?\n((?:[^\r\n]*\r?\n)*?)---[ \t]*(?:\r?\n|$)/);
      options = frontMatter && hexo.render.renderSync({ text: frontMatter[1], engine: 'yaml' });
    }
    const date = options?.date instanceof Date ? options.date.toISOString().slice(0, 10) : options?.date;
    presentations.push({
      slug,
      title: typeof options?.title === 'string' ? options.title : slug,
      url, cover: coverUrl(options?.background, url, files, prefix),
      description: typeof options?.description === 'string' ? options.description : '',
      date: typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : ''
    });
  }

  presentations.sort((a, b) => {
    const rankA = pinned.get(a.slug) ?? pinned.size;
    const rankB = pinned.get(b.slug) ?? pinned.size;
    return rankA - rankB || b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug);
  });
  routes.push({ path: `${route}/preview.js`, data: await readFile(join(projectDir, 'preview.js')) });
  routes.push({
    path: `${route}/index.html`,
    data: await hexo.render.render({ path: join(projectDir, 'index.ejs') }, {
      presentations, siteTitle: hexo.config.title, root: hexo.config.root
    })
  });
  return routes;
}

if (!hexo.env.args.skipPpt) {
  hexo.extend.generator.register('ppt-share', buildSlides);
}
