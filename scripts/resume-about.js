const { readFile } = require('node:fs/promises');
const { join } = require('node:path');

hexo.extend.filter.register('after_generate', async function () {
  if (this.config.resume_about !== true) return;

  const page = await readFile(join(this.base_dir, 'about.html'), 'utf8');
  this.route.set('about/index.html', page);
});
