(() => {
  'use strict';

  const query = new URLSearchParams(location.search);
  const postId = query.get('post');
  const filename = query.get('photo');
  const entry = query.get('entry');
  const back = document.querySelector('#back');
  const image = document.querySelector('#photo');
  const status = document.querySelector('#status');
  const caption = document.querySelector('#caption');
  const figure = image.closest('figure');
  const site = new URL('.', location.href);

  async function read(name) {
    const response = await fetch(new URL(name, site));
    if (!response.ok) throw new Error(name);
    return response.json();
  }

  function naverLogNo(address) {
    if (!address) return '';
    const url = new URL(address);
    if (url.origin !== 'https://blog.naver.com' && url.origin !== 'https://m.blog.naver.com') return '';
    return url.pathname.match(/^\/kunjkim\/(\d+)\/?$/)?.[1]
      || (url.searchParams.get('blogId') === 'kunjkim' ? url.searchParams.get('logNo') : '') || '';
  }

  function photoUrl(src) {
    if (typeof src !== 'string') return null;
    try {
      const url = new URL(src, site);
      const path = url.pathname;
      if (url.origin !== site.origin || !path.endsWith('/' + filename)) return null;
      if (![new URL('photos/', site).pathname, new URL('blog-images/', site).pathname].some(directory => path.startsWith(directory))) return null;
      return url;
    } catch {
      return null;
    }
  }

  async function show() {
    if (!/^[a-z0-9-]+$/i.test(postId || '') || !/^[a-z0-9_.-]+\.(?:jpe?g|png|webp|avif)$/i.test(filename || '')) throw new Error('invalid selection');

    const publication = read('blog-publications.json').then(data => {
      const records = data.entries.filter(item => item.postId === postId && /^\d+$/.test(naverLogNo(item.url)));
      return records.find(item => naverLogNo(item.url) === entry) || records.find(item => item.type === 'main') || records[0];
    }).catch(() => undefined);
    const photos = read('blog-posts.json');
    const routes = read('blog-routes.json').catch(() => ({}));
    const [published, posts, routeRecords] = await Promise.all([publication, photos, routes]);
    const post = posts.find(item => item.id === postId);
    const related = naverLogNo(post?.related);
    const logNo = published ? naverLogNo(published.url) : related;
    if (/^\d+$/.test(logNo)) back.href = 'https://blog.naver.com/kunjkim/' + logNo;
    back.addEventListener('click', event => {
      if (history.length > 1 && logNo && naverLogNo(document.referrer) === logNo) {
        event.preventDefault();
        history.back();
      }
    });

    if (!post) throw new Error('missing post');
    const route = routeRecords[postId];
    const pins = route?.tracks?.find(item => item.date === (published?.date || post.hikeDate))?.pins || route?.pins || [];
    const pin = pins.find(item => photoUrl(item.src));
    const media = post.journal?.media?.find(item => photoUrl(item.src));
    const photo = pin || media || (post.photos || []).map(src => ({src})).find(item => photoUrl(item.src));
    if (!photo) throw new Error('missing photo');

    const url = photoUrl(photo.src);
    const title = photo.caption || (post.photos?.[0] === photo.src && post.journal?.heroCaption) || (post.title + ' 산행 사진');
    image.alt = title;
    image.src = url.href;
    await image.decode();
    document.title = post.title + ' · 사진 보기';
    caption.textContent = title;
    figure.hidden = false;
    status.hidden = true;
  }

  show().catch(() => {
    status.textContent = '사진을 불러오지 못했습니다. 위 단추로 네이버 글에 돌아갈 수 있습니다.';
  });
})();
