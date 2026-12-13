import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');

function migrate(slug, alt) {
  const src = fs.readFileSync(path.join(ROOT, 'dist/blog', `${slug}.html`), 'utf8');
  const canonical = `https://php777.pro/blog/${slug}/`;
  let html = src
    .replace(
      /<link rel="canonical" href="[^"]+">/,
      `<link rel="canonical" href="${canonical}">`,
    )
    .replace(/https:\/\/php777\.pro\/blog\/[^"]+\.html/g, canonical)
    .replace(/\.\.\/index\.html/g, '/index.html')
    .replace(/\.\.\/slots\.html/g, '/slots.html')
    .replace(/\.\.\/live-casino\.html/g, '/live-casino.html')
    .replace(/\.\.\/sportsbook\.html/g, '/sportsbook.html')
    .replace(/\.\.\/help-center\.html/g, '/help-center.html')
    .replace(/href="index\.html"/g, 'href="/blog/"')
    .replace(
      /php777-deposit-methods-infographic\.html/g,
      '/blog/php777-deposit-methods-infographic/',
    )
    .replace(/href="\.\.\/favicon/g, 'href="/favicon')
    .replace(/href="\.\.\/css/g, 'href="/css')
    .replace(/src="\.\.\/js/g, 'src="/js')
    .replace(/<img([^>]*?)alt=""([^>]*)>/g, `<img$1alt="${alt}"$2>`)
  html = html.replace(
    /<script src="\/js\/load-partials\.js"><\/script>/,
    '<script src="/js/load-partials.js" defer></script>',
  );
  const dir = path.join(ROOT, 'blog', slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  console.log('wrote', dir);
}

migrate('how-to-start-php777-asia', 'How to register and start playing at PHP777');
migrate('top-10-php777-slots-asia', 'Top 10 PHP777 slot games for Asian players');