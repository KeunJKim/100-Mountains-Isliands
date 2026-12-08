(() => {
  'use strict';

  const slot = document.querySelector('[data-visit-counter]');
  const navigation = document.querySelector('#ux-navigation > nav');
  const header = document.querySelector('body > header, body > .topbar, body > .site-topbar');
  const preceding = document.querySelector('body > nav') || document.querySelector('main > nav');
  const main = document.querySelector('main');
  if (!slot && !navigation && !header && !preceding && !main) return;

  const scriptUrl = document.currentScript.src;
  const blogPage = 'blog.html';
  const endpoint = 'https://hits.sh/keunjkim.github.io/100-Mountains-Isliands/' + blogPage;
  const format = new Intl.NumberFormat('ko-KR');
  const dayFormat = new Intl.DateTimeFormat('sv-SE', {timeZone: 'Asia/Seoul', dateStyle: 'short'});
  const validCount = value => Number.isSafeInteger(value) && value >= 0;

  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = new URL('visit-counter.css?v=20261204-common', scriptUrl);
  document.head.append(css);

  const section = document.createElement('section');
  section.className = 'jk-visit-counter';
  section.setAttribute('aria-label', '산행 블로그 방문 현황');
  section.innerHTML = `
    <div class="jk-visit-counter-inner">
      <strong>산행 블로그 방문 현황</strong>
      <span class="visit-counter-totals"><span>오늘 / 누적</span><b>— / —</b></span>
      <span class="counter-periods">최근 7일 <b>—</b> / 최근 1개월 <b>—</b></span>
      <a href="${endpoint}/" target="_blank" rel="noopener noreferrer">방문 통계 확인 ↗</a>
      <small>조회수 기준 · Hits 집계</small>
    </div>`;

  if (slot || navigation || header) (slot || navigation || header).append(section);
  else if (preceding) preceding.after(section);
  else main.before(section);

  const totals = section.querySelector('.visit-counter-totals');
  const [weekly, monthly] = section.querySelectorAll('.counter-periods b');
  const hint = section.querySelector('small');

  fetch(new URL('visit-stats.json', scriptUrl), {cache: 'no-cache'})
    .then(response => {
      if (!response.ok) throw new Error('방문 통계 파일 연결 실패');
      return response.json();
    })
    .then(data => {
      const values = data.pages?.[blogPage];
      if (!values || ![values.total, values.weekly, values.monthly].every(validCount)) return;
      const today = values.todayOn === dayFormat.format(new Date()) && validCount(values.today)
        ? format.format(values.today) : '—';
      totals.querySelector('b').textContent = `${today} / ${format.format(values.total)}`;
      weekly.textContent = format.format(values.weekly);
      monthly.textContent = format.format(values.monthly);
      const updated = new Date(values.updatedAt);
      if (Number.isFinite(updated.getTime())) {
        hint.textContent = `${updated.toLocaleString('ko-KR', {timeZone: 'Asia/Seoul'})} 갱신`;
        hint.title = '조회수 기준 · 최근 저장된 통계';
      }
    })
    .catch(() => { hint.textContent = '방문 통계 불러오기 대기 · Hits 집계'; });

  // Only a real blog page load contributes to the existing blog counter.
  if (location.protocol === 'https:' && location.hostname === 'keunjkim.github.io'
      && (location.pathname.endsWith('/' + blogPage) || document.body.dataset.standalonePost)) {
    const badge = new Image();
    badge.className = 'counter-badge';
    badge.alt = '오늘·누적 방문 조회수';
    badge.referrerPolicy = 'no-referrer';
    badge.addEventListener('load', () => totals.replaceWith(badge), {once: true});
    badge.src = endpoint + '.svg?view=today-total&label=' + encodeURIComponent('오늘 / 누적')
      + '&color=ffe0a4&labelColor=234d64';
  }
})();
