const { createReadStream } = require('node:fs');
const { dirname, join, posix } = require('node:path');

// 仅把正文引用的 ./screenshots/slide-NN.png 放到文章路径下，草稿跟随 Hexo 的可见性。
hexo.extend.generator.register('slide-screenshots', ({ posts }) => {
  const routes = [];
  posts.forEach(post => {
    if (!post.raw?.includes('](./screenshots/slide-')) return;
    const base = post.path.endsWith('/') ? post.path : posix.dirname(post.path);
    const images = post.raw.matchAll(/!\[[^\n]*?\]\(\.\/(screenshots\/slide-\d+\.png)\)/g);
    const files = new Set(Array.from(images, match => match[1]));
    for (const name of files) {
      const source = join(dirname(post.full_source), name);
      routes.push({ path: posix.join(base, name), data: () => createReadStream(source) });
    }
  });
  return routes;
});
