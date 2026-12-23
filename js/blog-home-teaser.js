/**
 * Homepage blog teaser – latest posts from assets/data/blogs.json.
 */
(function () {
  'use strict';

  var grid = document.getElementById('home-blog-teaser');
  if (!grid) return;

  var jsonUrl = grid.getAttribute('data-blog-json') || 'assets/data/blogs.json';
  var count = parseInt(grid.getAttribute('data-teaser-count') || '6', 10);
  if (!Number.isFinite(count) || count < 1) count = 6;

  var excluded = (grid.getAttribute('data-exclude-slugs') || '')
    .split(',')
    .map(function (s) {
      return s.trim();
    })
    .filter(Boolean);

  var defaultImg = 'images/blog/blog-default.png';

  function card(post) {
    var slug = post.slug;
    var href = '/blog/' + slug + '/';
    var art = document.createElement('article');
    art.className = 'blog-card';
    var a = document.createElement('a');
    a.className = 'blog-card__link';
    a.href = href;

    var imgWrap = document.createElement('div');
    imgWrap.className = 'blog-card__img';
    var img = document.createElement('img');
    img.width = 800;
    img.height = 500;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.alt = post.title || '';
    var raw = post.images;
    var src = defaultImg;
    if (typeof raw === 'string' && raw.trim()) {
      src = raw.trim().charAt(0) === '/' ? raw.trim() : raw.trim();
    }
    img.src = src.indexOf('/') === 0 ? src : 'images/blog/' + slug + '.webp';
    img.addEventListener('error', function () {
      img.src = defaultImg;
    });
    imgWrap.appendChild(img);

    var body = document.createElement('div');
    body.className = 'blog-card__body';
    var cat = document.createElement('span');
    cat.className = 'blog-card__category';
    cat.textContent = post.category || 'Article';
    var h3 = document.createElement('h3');
    h3.className = 'blog-card__title';
    h3.textContent = post.title || slug;
    var meta = document.createElement('p');
    meta.className = 'blog-card__meta';
    meta.textContent = post.excerpt ? String(post.excerpt).slice(0, 100) : '';

    body.appendChild(cat);
    body.appendChild(h3);
    body.appendChild(meta);
    a.appendChild(imgWrap);
    a.appendChild(body);
    art.appendChild(a);
    return art;
  }

  fetch(jsonUrl)
    .then(function (r) {
      return r.json();
    })
    .then(function (posts) {
      if (!Array.isArray(posts)) return;
      posts.sort(function (a, b) {
        return new Date(b.published_date || 0) - new Date(a.published_date || 0);
      });
      var valid = posts.filter(function (p) {
        if (!p.slug || excluded.indexOf(p.slug) !== -1) return false;
        return /^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(p.slug);
      });
      grid.textContent = '';
      var frag = document.createDocumentFragment();
      valid.slice(0, count).forEach(function (p) {
        frag.appendChild(card(p));
      });
      grid.appendChild(frag);
    })
    .catch(function () {
      grid.removeAttribute('aria-busy');
    })
    .finally(function () {
      grid.removeAttribute('aria-busy');
    });
})();