const { execFile } = require('node:child_process');
const { cp, mkdtemp, readdir, readFile, rm } = require('node:fs/promises');
const { createRequire } = require('node:module');
const { join, posix } = require('node:path');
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

async function buildSlides() {
  const slidesDir = join(projectDir, 'slides');
  const entries = await readdir(slidesDir, { withFileTypes: true }).catch(error => {
    if (error.code === 'ENOENT') return [];
    throw error;
  });
  const folders = entries
    .filter(folder => folder.isDirectory() && !folder.name.startsWith('.'))
    .map(folder => folder.name)
    .sort();
  const escapeHtml = hexo.extend.helper.get('escape_html');
  const items = [];
  const routes = [];
  const slidevRequire = createRequire(join(projectDir, 'package.json'));
  const cli = slidevRequire.resolve('@slidev/cli/bin/slidev.mjs');
  // Slidev 51 writes an index.html next to its input during the build.
  const staging = await mkdtemp(join(projectDir, '.build-'));

  try {
    for (const slug of folders) {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
        throw new Error(`Invalid Slidev presentation directory: ${slug}`);
      }

      const stagedSlides = join(staging, 'slides', slug);
      await cp(join(slidesDir, slug), stagedSlides, { recursive: true });
      const entry = join(stagedSlides, 'slides.md');
      const prefix = posix.join(route, slug);
      const destination = join(stagedSlides, '.output');
      const source = await readFile(entry, 'utf8');
      const frontMatter = source.match(/^\uFEFF?---[ \t]*\r?\n((?:[^\r\n]*\r?\n)*?)---[ \t]*(?:\r?\n|$)/);
      const options = frontMatter && hexo.render.renderSync({ text: frontMatter[1], engine: 'yaml' });
      const title = typeof options?.title === 'string' ? options.title : slug;

      hexo.log.info(`Building Slidev presentation: ${slug}`);
      await run(process.execPath, [
        cli, 'build', entry,
        '--base', `${hexo.config.root}${prefix}/`,
        '--out', destination
      ], { cwd: projectDir, windowsHide: true, maxBuffer: 8 * 1024 * 1024 });

      routes.push(...await staticRoutes(destination, prefix));
      items.push(`<li><a href="./${slug}/">${escapeHtml(title)}</a></li>`);
    }
  } finally {
    await rm(staging, { recursive: true, force: true });
  }

  const list = items.length ? `<ul>${items.join('')}</ul>` : '<p>暂无演示。</p>';
  routes.push({
    path: `${route}/index.html`,
    layout: 'page',
    data: {
      title: '演示',
      layout: 'page',
      comments: false,
      content: `<div class="markdown-body">${list}</div>`
    }
  });
  return routes;
}

// Hexo may regenerate the blog while its preview server is running.
let slideRoutes;
hexo.extend.generator.register('ppt-share', async () => {
  slideRoutes ??= await buildSlides();
  return slideRoutes;
});
