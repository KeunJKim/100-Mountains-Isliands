const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const write = (name, content) => fs.writeFileSync(path.join(root, name), content);
const blog = read('blog.html').replace(/<!-- Generated post links -->[\s\S]*?<!-- End generated post links -->/, '');
const site = new URL('./', blog.match(/<link rel="canonical" href="([^"]+)">/)[1]);
const posts = JSON.parse(read('blog-posts.json'));
const routes = JSON.parse(read('blog-routes.json'));
const {post: yeongdo, route: yeongdoRoute} = JSON.parse(read('journal-072.json'));
if (!posts.some(p => p.id === yeongdo.id || p.recordId === yeongdo.recordId)) posts.unshift(yeongdo);
routes[yeongdo.id] ??= yeongdoRoute;
const names = {
  mountain: 'BAC 100대명산', island: 'BAC 섬&산100', alps: '영남알프스',
  other: '명산외산행', overseas: '해외트래킹',
};
const escape = text => String(text).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);
const fileName = id => 'post-' + id + '.html';
const generated = '<!-- Generated from blog-posts.json -->';
const articleDate = post => post.hikeDate || post.certDate || '';
const dateLabel = post => articleDate(post).replaceAll('-', '.');
const titleDate = post => ['mountain', 'island'].includes(post.category) ? '' : dateLabel(post);
const articleTitle = post => [post.title, titleDate(post), '산행기'].filter(Boolean).join(' · ');
const dateValue = date => /^\d{4}-\d{2}-\d{2}/.test(date || '') && Number.isFinite(Date.parse(date)) ? date : '';
const latestUpdate = post => dateValue(post.updatedAt) || dateValue(post.createdAt);

function httpsUrl(address) {
  if (!address || typeof address !== 'string') return '';
  try {
    const url = new URL(address, site);
    return url.protocol === 'https:' ? url.href : '';
  } catch {
    return '';
  }
}

function link(address, label, className = '') {
  const url = httpsUrl(address);
  const style = className ? ' class="' + className + '"' : '';
  return url ? '<a' + style + ' href="' + escape(url) + '">' + escape(label) + '</a>' : '';
}

function replace(text, pattern, replacement) {
  if (!pattern.test(text)) throw new Error('블로그 양식을 확인하세요. ' + pattern);
  return text.replace(pattern, () => replacement);
}

function summary(post) {
  const body = post.body.trim().split(/\n\s*\n/).find(block => block.length > 22 && !/^https:|^#| \| /.test(block));
  return Array.from((post.summary || body || post.body).replace(/\s+/g, ' ').trim()).slice(0, 155).join('');
}

function lead(text, labels) {
  return text.split(/(https:\/\/[^\s<>"|]+)/g).map((part, i) => {
    if (i % 2 === 0) return escape(part).replace(/\n/g, '<br>');
    return link(part, labels[part] || part) || escape(part);
  }).join('');
}

function plainBody(post) {
  const labels = post.journal?.linkLabels || {};
  const headings = new Set(post.journal?.headings || []);
  const sections = post.body.trim().split(/\n\s*\n/).filter(Boolean).map(block => {
    if (headings.has(block) || block.startsWith('◆ ')) {
      return '<h3>' + escape(block.replace(/^◆\s*/, '')) + '</h3>';
    }
    const rows = block.split('\n').filter(Boolean).map(line => line.split(' | '));
    if (rows.every(row => row.length > 1)) {
      return '<table class="jk-journal-overview"><tbody>' + rows.map(row =>
        '<tr><th scope="row">' + lead(row[0], labels) + '</th>' +
        row.slice(1).map(cell => '<td>' + lead(cell, labels) + '</td>').join('') + '</tr>'
      ).join('') + '</tbody></table>';
    }
    return '<p class="jk-journal-description">' + lead(block, labels) + '</p>';
  });
  const gps = post.recordGps || (routes[post.id] && 'blog.html?view=gps#post-' + post.id);
  const resources = [
    link(gps, '이날 GPS 경로 보기', 'button'),
    link(post.recordGallery || routes[post.id]?.gallery, '이날 사진 모아 보기', 'button'),
    link(post.related, '관련 산행 기록', 'button'),
  ].filter(Boolean);
  if (resources.length) sections.push('<p class="row">' + resources.join(' ') + '</p>');
  return sections.join('\n');
}

function headingText(post, title) {
  if (!['mountain', 'island'].includes(post.category)) return escape(title);
  return escape(title).replace(/\([^()]+\)/g, '<span class="jk-title-region">$&</span>');
}

function fallbackCards() {
  return posts.map(post => {
    const date = dateLabel(post);
    const title = [post.title, titleDate(post)].filter(Boolean).join(' · ');
    const src = httpsUrl(post.photos?.[0]);
    const image = src ? '<img src="' + escape(src) + '" alt="' + escape(post.title) + '" loading="lazy">' : '';
    const meta = [names[post.category], date].filter(Boolean).join(' · ');
    return '<article class="card">' + image + '<div class="body"><div class="meta">' + escape(meta) +
      '</div><h3><a href="' + fileName(post.id) + '">' + headingText(post, title) + '</a></h3><p>' + escape(summary(post)) + '</p></div></article>';
  }).join('\n');
}

function articlePage(post) {
  const canonical = new URL(fileName(post.id), site).href;
  const title = articleTitle(post);
  const description = summary(post);
  const images = (post.photos || []).map(httpsUrl).filter(Boolean);
  const caption = post.journal?.heroCaption || post.title + ' 산행 사진';
  const article = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    mainEntityOfPage: canonical,
    url: canonical,
    inLanguage: 'ko-KR',
    headline: title,
    description,
    author: {'@type': 'Person', name: '김종근'},
    ...(images.length ? {image: images} : {}),
    ...(dateValue(post.createdAt) ? {datePublished: post.createdAt} : {}),
    ...(latestUpdate(post) ? {dateModified: latestUpdate(post)} : {}),
  };
  let page = replace(blog, /<title>[^<]*<\/title>/, '<title>' + escape(title + ' | 산길 바다길') + '</title>');
  const metadata = {
    description, 'og:type': 'article', 'og:title': title, 'og:description': description, 'og:url': canonical,
    'og:image': images[0], 'og:image:alt': caption,
    'twitter:title': title, 'twitter:description': description, 'twitter:image': images[0],
  };
  for (const [name, value] of Object.entries(metadata)) {
    const attribute = name.startsWith('og:') ? 'property' : 'name';
    const prefix = '<meta ' + attribute + '="' + name + '" content="';
    page = replace(page, new RegExp(prefix + '[^"]*">'), value ? prefix + escape(value) + '">' : '');
  }
  page = replace(page, /<link rel="canonical" href="[^"]+">/, '<link rel="canonical" href="' + escape(canonical) + '">');
  const structured = JSON.stringify(article).replaceAll('<', '\\u003c');
  page = replace(page, /<script type="application\/ld\+json">[^\n]*?<\/script>/,
    '<script type="application/ld+json">' + structured + '</script>');
  page = replace(page, /<body>/, '<body data-standalone-post="' + post.id + '">\n' + generated);
  page = replace(page, /<section id="list-view">/, '<section id="list-view" class="hidden">');
  page = replace(page, /<section id="article-view" class="reader hidden">/, '<section id="article-view" class="reader">');
  page = replace(page, /<button class="button" id="back">(.*?)<\/button>/,
    link('blog.html', '← 글 목록', 'button').replace('<a ', '<a id="back" '));
  page = replace(page, /<h2 id="article-title"><\/h2>/, '<h2 id="article-title">' + headingText(post, post.title) + '</h2>');
  const detail = [post.place, post.certDate && 'BAC 인증일 ' + post.certDate, articleDate(post) && '산행일 ' + articleDate(post)].filter(Boolean).join(' · ');
  page = replace(page, /<p id="article-detail" class="muted"><\/p>/, '<p id="article-detail" class="muted">' + escape(detail) + '</p>');
  const photo = images.length ?
    '<figure class="jk-journal-figure"><img src="' + escape(images[0]) + '" alt="' + escape(caption) +
    '"><figcaption>' + escape(caption) + '</figcaption></figure>' : '';
  page = replace(page, /<div class="photos" id="article-photos"><\/div>/, '<div class="photos jk-journal-hero" id="article-photos">' + photo + '</div>');
  return replace(page, /<div class="body" id="article-body"><\/div>/,
    '<div class="body jk-hiking-journal jk-journal-with-lead" id="article-body">\n' + plainBody(post) + '\n</div>');
}

const ids = new Set();
for (const post of posts) {
  if (!/^[a-z0-9-]+$/.test(post.id) || ids.has(post.id) || !post.title?.trim() || !post.body?.trim()) {
    throw new Error('게시글 ID, 제목 또는 본문을 확인하세요. ' + post.id);
  }
  const dest = path.join(root, fileName(post.id));
  if (fs.existsSync(dest) && !fs.readFileSync(dest, 'utf8').includes(generated)) throw new Error('기존 주소와 충돌합니다. ' + post.id);
  ids.add(post.id);
  write(fileName(post.id), articlePage(post));
}

const latest = posts.map(latestUpdate).filter(Boolean).sort().at(-1);
const blogLink = new URL('blog.html', site).href;
write('blog.html', replace(blog, /<div class="cards" id="cards"><\/div>/,
  '<div class="cards" id="cards"><!-- Generated post links -->\n' + fallbackCards() + '\n<!-- End generated post links --></div>'));

const sitemap = read('sitemap.xml').replace(/<!-- Generated post URLs -->[\s\S]*?<!-- End generated post URLs -->\r?\n?/, '');
const refreshed = latest ? sitemap.replace(/(<url><loc>[^<]*\/blog\.html<\/loc>)<lastmod>[^<]*<\/lastmod>/,
  (_, first) => first + '<lastmod>' + latest.slice(0, 10) + '</lastmod>') : sitemap;
if (!refreshed.includes('<loc>' + blogLink + '</loc>') || !refreshed.includes('</urlset>')) throw new Error('사이트맵의 블로그 주소를 확인하세요.');
const newUrls = posts.map(post => {
  const updated = latestUpdate(post);
  return '  <url><loc>' + escape(new URL(fileName(post.id), site).href) + '</loc>' +
    (updated ? '<lastmod>' + escape(updated.slice(0, 10)) + '</lastmod>' : '') + '</url>';
});
write('sitemap.xml', refreshed.replace('</urlset>',
  '<!-- Generated post URLs -->\n' + newUrls.join('\n') + '\n<!-- End generated post URLs -->\n</urlset>'));

const feedPosts = posts
  .map(post => ({post, published: dateValue(post.createdAt) || latestUpdate(post)}))
  .filter(({published}) => published)
  .sort((a, b) => Date.parse(b.published) - Date.parse(a.published))
  .slice(0, 30);
const feedUrl = new URL('blog-rss.xml', site).href;
const xml = text => escape(String(text).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, ''));
const feed = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
  '  <channel>',
  '    <title>산길 바다길 산행기</title>',
  '    <link>' + xml(blogLink) + '</link>',
  '    <description>직접 걸은 명산과 섬, 영남알프스의 산행일자·코스·사진·GPS 기록</description>',
  '    <language>ko</language>',
  '    <atom:link href="' + xml(feedUrl) + '" rel="self" type="application/rss+xml"/>',
  ...(latest ? ['    <lastBuildDate>' + new Date(latest).toUTCString() + '</lastBuildDate>'] : []),
  ...feedPosts.flatMap(({post, published}) => {
    const url = xml(new URL(fileName(post.id), site).href);
    return [
      '    <item>',
      '      <title>' + xml(articleTitle(post)) + '</title>',
      '      <link>' + url + '</link>',
      '      <guid isPermaLink="true">' + url + '</guid>',
      '      <pubDate>' + new Date(published).toUTCString() + '</pubDate>',
      '      <description>' + xml(plainBody(post)) + '</description>',
      '    </item>',
    ];
  }),
  '  </channel>',
  '</rss>',
].join('\n') + '\n';
write('blog-rss.xml', feed);
console.log(posts.length + '개의 산행기 주소와 최근 글 ' + feedPosts.length + '편의 RSS를 생성했습니다.');
