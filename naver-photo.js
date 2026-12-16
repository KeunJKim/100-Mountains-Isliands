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
  const navigation = document.querySelector('.photo-nav');
  const previous = document.querySelector('#previous');
  const next = document.querySelector('#next');
  const position = document.querySelector('#position');
  const site = new URL('.', location.href);
  const photoFilename = /^[a-z0-9_.-]+\.(?:jpe?g|png|webp|avif)$/i;

  async function read(name, options) {
    const response = await fetch(new URL(name, site), options);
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
      if (!photoFilename.test(path.split('/').pop())) return null;
      const sitePhoto = url.origin === site.origin && ['photos/', 'blog-images/'].some(directory => path.startsWith(new URL(directory, site).pathname));
      const galleryPhoto = url.origin === 'https://raw.githubusercontent.com' && path.startsWith('/KeunJKim/100-Mountains-Isliands/main/.github/gallery-media/');
      if (!sitePhoto && !galleryPhoto) return null;
      return url;
    } catch {
      return null;
    }
  }

  function photoList(post, route, date) {
    const pins = route?.tracks?.find(track => track.date === date)?.pins
      || ((route?.date === date || (!route?.date && !route?.tracks?.length)) ? route?.pins : undefined) || [];
    const sameDate = !date || date === post.hikeDate;
    const originals = sameDate ? post.photos || [] : [];
    const {media = [], heroCaption} = sameDate ? post.journal || {} : {};
    const candidates = [
      {src: originals[0], caption: heroCaption},
      ...media,
      ...originals.slice(1).map(src => ({src})),
      ...pins,
    ];
    const ordered = new Map();
    for (const candidate of candidates) {
      const url = photoUrl(candidate.src);
      if (!url) continue;
      const file = url.pathname.split('/').pop();
      const existing = ordered.get(file);
      if (existing) {
        if (candidate.number && candidate.caption) existing.caption = candidate.caption;
        else existing.caption ||= candidate.caption;
      } else {
        ordered.set(file, {file, url, caption: candidate.caption});
      }
    }
    const photos = [...ordered.values()];
    if (post.journal?.photoViewerOrder === 'gps') {
      const numbers = new Map(pins.map(pin => [photoUrl(pin.src)?.pathname.split('/').pop(), pin.number]));
      photos.sort((a, b) => (numbers.get(a.file) ?? Infinity) - (numbers.get(b.file) ?? Infinity));
    }
    return photos;
  }

  function showPhotos(post, photos, selected) {
    let current = selected;
    let renderNumber = 0;

    async function render(index, updateAddress = false) {
      if (index < 0 || index >= photos.length) return;
      current = index;
      const currentRender = ++renderNumber;
      const photo = photos[index];
      if (updateAddress) {
        const address = new URL(location.href);
        address.searchParams.set('photo', photo.file);
        history.replaceState(history.state, '', address);
      }

      const focused = document.activeElement;
      previous.disabled = index === 0;
      next.disabled = index === photos.length - 1;
      if (focused === previous && previous.disabled) next.focus();
      if (focused === next && next.disabled) previous.focus();
      position.textContent = `${index + 1} / ${photos.length}`;
      navigation.hidden = photos.length < 2;
      if (figure.hidden) {
        status.textContent = '사진을 불러오는 중입니다.';
        status.hidden = false;
      }

      const preview = new Image();
      preview.src = photo.url.href;
      try {
        await preview.decode();
      } catch {
        if (currentRender !== renderNumber) return;
        figure.hidden = true;
        status.textContent = '사진을 불러오지 못했습니다.';
        status.hidden = false;
        return;
      }
      if (currentRender !== renderNumber) return;

      const title = photo.caption || `${post.title} 산행 사진`;
      image.alt = title;
      image.src = preview.src;
      caption.textContent = title;
      figure.hidden = false;
      status.hidden = true;
    }

    previous.addEventListener('click', () => render(current - 1, true));
    next.addEventListener('click', () => render(current + 1, true));
    document.addEventListener('keydown', event => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      render(current + (event.key === 'ArrowLeft' ? -1 : 1), true);
    });
    return render(selected);
  }

  async function show() {
    if (!/^[a-z0-9-]+$/i.test(postId || '') || !photoFilename.test(filename || '')) throw new Error('invalid selection');

    const publication = read('blog-publications.json', { cache: 'no-cache' }).then(data => {
      const records = data.entries.filter(item => item.postId === postId && /^\d+$/.test(naverLogNo(item.url)));
      return records.find(item => naverLogNo(item.url) === entry) || records.find(item => item.type === 'main') || records[0];
    }).catch(() => undefined);
    const photos = read('blog-posts.json');
    const routes = read('blog-routes.json?v=20261216-island-journals', { cache: 'no-cache' }).catch(() => ({}));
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
    const orderedPhotos = photoList(post, routeRecords[postId], published?.date || post.hikeDate);
    const selected = orderedPhotos.findIndex(photo => photo.file === filename);
    if (selected < 0) throw new Error('missing photo');
    document.title = post.title + ' · 사진 보기';
    await showPhotos(post, orderedPhotos, selected);
  }

  show().catch(() => {
    status.textContent = '사진을 불러오지 못했습니다. 위 단추로 네이버 글에 돌아갈 수 있습니다.';
  });
})();
