(() => {
 'use strict';
 const root = new URL('./', document.baseURI);
 const fileNames = {
  visits: 'records-to-complete.json', details: 'hike-details.json', defaults: 'gps-summary-defaults.json',
  guides: 'destination-guides.json', photos: 'photos.json', photoPlaces: 'local-photo-records.json',
  alps: 'yeongnam-alps.json', gpx: 'gpx-hikes.json', hidden: 'other-hikes-hidden.json',
  tranggle: 'tranggle-supplements.json', ramblr: 'ramblr-supplements.json', routes: 'blog-routes.json'
 };
 const labels = {mountain:'BAC 100대명산', island:'BAC 섬&산100', alps:'영남알프스', other:'명산외산행', overseas:'해외트래킹'};
 const normalize = value => String(value || '').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
 const dated = date => /^\d{4}-\d{2}-\d{2}$/.test(date || '') && !isNaN(Date.parse(date)) && new Date(date).toISOString().slice(0,10) === date;
 const keyFor = (album, date) => `${album}:${date}`;
 const groupFor = (album, hint) => /^m-\d+$/.test(album) ? 'mountain' : /^i-\d+$/.test(album) ? 'island' : album.startsWith('a-') ? 'alps' : hint && labels[hint] ? hint : 'other';
 const listUrl = (album, date) => /^[mi]-\d+$/.test(album) ? `${album.startsWith('m-') ? 'mountains.html?mountain=' : 'islands.html?island='}${album.slice(2)}&date=${date}` : '';
 const photoUrl = (album, date) => `gallery.html?${new URLSearchParams({album,date})}`;
 function url(value) {
  if (!value) return '';
  try {
   const address = new URL(value, root);
   return address.protocol === 'https:' || address.origin === root.origin ? address.href : '';
  } catch { return ''; }
 }
 function naverUrl(value) {
  if (!value) return '';
  try {
   const address = new URL(value);
   if (address.protocol !== 'https:' || !['blog.naver.com','m.blog.naver.com'].includes(address.hostname)) return '';
   const match = address.pathname.match(/^\/kunjkim\/(\d+)\/?$/i);
   const id = match?.[1] || (address.pathname === '/PostView.naver' && address.searchParams.get('blogId')?.toLowerCase() === 'kunjkim' ? address.searchParams.get('logNo') : '');
   return /^\d+$/.test(id || '') ? `https://blog.naver.com/kunjkim/${id}` : '';
  } catch { return ''; }
 }
 function load() {
  return Promise.all(Object.entries(fileNames).map(async ([name, file]) => {
   const response = await fetch(file, {cache:'no-cache'});
   if (!response.ok) throw Error(`${file} 자료를 불러오지 못했습니다.`);
   return [name, await response.json()];
  })).then(entries => Object.fromEntries(entries));
 }
 function build(data, posts, publications) {
  const rows = new Map(), albums = new Map(), linkDates = new Map(), photoDates = new Map();
  const hiddenAlbums = new Set(data.photos.hiddenAlbumIds || []), hiddenTracks = new Set(data.hidden.hidden || []);
  const names = new Map();
  function remember(album, name, group) {
   if (!album || !name) return;
   if (!albums.has(album)) albums.set(album, {name,group:groupFor(album,group)});
   const key = normalize(name), ids = names.get(key) || new Set();
   ids.add(album); names.set(key, ids);
  }
  for (const [album,item] of Object.entries(data.guides.items)) remember(album,item.name);
  for (const item of data.photos.customAlbums || []) remember(item.id,item.name,item.group);
  for (const item of data.photoPlaces) remember(item.albumId,item.place,item.category);
  function hidden(album, date) {
   if (/^[mi]-\d+$/.test(album)) {
    return (data.details[album.startsWith('m-') ? 'mountains' : 'islands'][album.slice(2)]?.hiddenVisitDates || []).includes(date);
   }
   return false;
  }
  function row(album, date, place, category, id) {
   if ((!dated(date) && !id) || hidden(album,date)) return null;
   const key = id || keyFor(album,date);
   if (!rows.has(key)) rows.set(key,{id:key,album,date,place:albums.get(album)?.name || place || '장소 미등록',
    group:groupFor(album,category || albums.get(album)?.group),alps:false,detail:listUrl(album,date),photos:new Set(),gps:new Map(),posts:[],naver:[],mapImage:false});
   return rows.get(key);
  }
  function track(value, href, label, identity) {
   const target = url(href);
   if (!value || !target) return;
   value.gps.set(identity || target,{url:target,label});
   if (value.date) {
    const dates = linkDates.get(target) || new Set();
    dates.add(value.date); linkDates.set(target,dates);
   }
  }
  for (const visit of data.visits) {
   const value = row(visit.albumId,visit.date,visit.place);
   if (value && visit.url && !value.detail) value.detail = visit.url;
  }
  for (const kind of ['mountains','islands']) {
   const prefix = kind === 'mountains' ? 'm-' : 'i-';
   for (const [number,details] of Object.entries(data.details[kind])) {
    for (const date of new Set([details.hikeDate,...Object.keys(details.visitsByDate || {})])) if (date) row(prefix+number,date);
   }
   for (const [number,dates] of Object.entries(data.defaults[kind])) {
    for (const [date,record] of Object.entries(dates)) {
     const value = row(prefix+number,date);
     if (record.source) track(value,record.source,'GPS 원본');
    }
   }
  }
  for (const p of data.photos.photos) {
   if (!p.albumId || hiddenAlbums.has(p.albumId) || p.sourceType === 'shared-map-image' || !dated(p.date)) continue;
   const value = row(p.albumId,p.date,p.title?.split(' · ')[0],p.group);
   const address = url(p.src);
   if (!value || !address) continue;
   value.photos.add(address);
   if (p.group === 'alps') value.alps = true;
   const dates = photoDates.get(address) || new Set();
   dates.add(p.date); photoDates.set(address,dates);
  }
  function findAlbum(place,date, tripId) {
   const direct = `o-${tripId}`;
   if (albums.has(direct) || rows.has(keyFor(direct,date))) return direct;
   const candidates = [...(names.get(normalize(place)) || [])];
   const exact = candidates.filter(album => rows.has(keyFor(album,date)));
   return exact.length === 1 ? exact[0] : candidates.length === 1 ? candidates[0] : '';
  }
  for (const record of data.tranggle.records) {
   const album = record.albumId || (record.mountainNo ? 'm-'+record.mountainNo : '');
   if (!album) continue;
   const value = row(album,record.date,record.place);
   if (!value) continue;
   if (record.hasOriginalGpx || record.gps?.routes?.some(r => r.length > 1)) {
    track(value,`tranggle-records.html?${new URLSearchParams({album,date:record.date})}`,'트랭글 GPS 원본');
   } else if (record.image) value.mapImage = true;
  }
  const alpsTrips = new Map(data.alps.map(r => [String(r.id),r]));
  for (const record of data.gpx) {
   const trip = String(record.id).replace(/^ramblr-/,'');
   if (hiddenTracks.has(trip) || hiddenTracks.has(record.id) || hiddenTracks.has(record.filename)) continue;
   const alps = alpsTrips.get(trip);
   const album = alps?.mountain ? 'm-'+alps.mountain : findAlbum(record.place,record.date,trip) || 'o-'+trip;
   const value = row(album,record.date,record.place,alps ? 'alps' : 'other');
   if (!value) continue;
   if (alps) value.alps = true;
   if (!value.detail) value.detail = record.filename;
   track(value,record.source || record.filename,'GPS 원본');
   if (record.filename) linkDates.set(url(record.filename),new Set([record.date]));
  }
  for (const record of data.alps) {
   const single = record.summits?.length === 1 ? record.summits[0] : '';
   const album = record.mountain ? 'm-'+record.mountain : findAlbum(single || record.title,record.date,record.id) || 'o-'+record.id;
   const value = row(album,record.date,single || record.title,'alps');
   if (!value) continue;
   value.alps = true;
   if (record.kind === 'local-photo') continue;
   if (record.source) track(value,record.source,'GPS 원본');
   if (!value.detail && record.url) value.detail = record.url;
  }
  for (const record of Object.values(data.ramblr)) if (record.source && dated(record.date)) {
   linkDates.set(url(record.source),new Set([record.date]));
  }
  const byPost = new Map();
  for (const post of posts) {
   const date = post.hikeDate || '';
   const album = post.listIds?.[0] || findAlbum(post.place,date,'');
   const selected = rows.get(post.recordId);
   const value = (selected?.date === date ? selected : null) || (album && row(album,date,post.place,post.category)) || row('',date,post.place || post.title,post.category,`post:${post.id}`);
   value.posts.push(post); byPost.set(post.id,value);
   const route = data.routes[post.id];
   const own = route?.tracks?.find(item => item.date === date) || (route?.date === date ? route : null);
   if (own?.segments?.length) track(value,`blog.html?view=gps#post-${encodeURIComponent(post.id)}`,'블로그 GPS 지도');
   else if (own?.image) value.mapImage = true;
   const gps = url(post.recordGps);
   if (gps && linkDates.get(gps)?.has(date)) track(value,gps,'GPS 원본');
   const mirror = naverUrl(post.related);
   if (mirror) value.naver.push({type:'main',url:mirror,checked:false});
  }
  for (const pub of publications.entries) {
   const value = pub.postId ? byPost.get(pub.postId) : rows.get(pub.recordId);
   if (!value || (pub.date && pub.date !== value.date)) continue;
   const address = naverUrl(pub.url);
   if (!address && !pub.disabled) continue;
   value.naver = value.naver.filter(p => p.type !== pub.type && p.url !== address);
   if (pub.disabled) continue;
   value.naver.push({...pub,url:address});
  }
  const alpsIds = new Set(data.alps.filter(record => record.mountain).map(record => 'm-'+record.mountain));
  for (const value of rows.values()) {
   if (alpsIds.has(value.album)) value.alps = true;
   value.gallery = value.album && value.photos.size ? photoUrl(value.album,value.date) : '';
  }
  return {rows,byPost,linkDates,photoDates};
 }
 function audit(index, input) {
  const errors = [], warnings = [];
  const keys = input.refs.map(ref => keyFor(ref.id,input.date));
  const selected = index.rows.get(input.recordId);
  if (input.date && !dated(input.date)) errors.push('산행일이 올바른 날짜인지 확인하세요.');
  if (selected && (input.date !== selected.date || keys.length && !keys.includes(selected.id) && !input.refs.some(ref => ref.id === selected.album))) {
   errors.push('선택한 산행 기록과 글의 장소 또는 날짜가 다릅니다. 통합 기록 관리에서 해당 산행을 다시 선택하세요.');
  }
  if (!input.date) warnings.push('산행일이 비어 있습니다. 날짜가 확인되지 않은 글인지 확인하세요.');
  const previous = index.byPost.get(input.id);
  const matches = [...index.rows.values()].filter(item => item.date === input.date && normalize(item.place) === normalize(input.place));
  const record = selected || keys.map(key => index.rows.get(key)).find(Boolean) || (previous?.date === input.date ? previous : null) || (matches.length === 1 ? matches[0] : null);
  const existing = record?.posts.filter(post => post.id !== input.id && post.hikeDate === input.date) || [];
  if (existing.length) warnings.push(`같은 산행 기록에 글 ${existing.length}편이 있습니다. 중복 발행인지 확인하세요.`);
  const checkedLinks = new Set([input.related,input.gps,...(input.body.match(/https?:\/\/[^\s<>]+/g) || [])]);
  for (const raw of checkedLinks) {
   const address = url(raw);
   if (!address || !input.date) continue;
   const parsed = new URL(address);
   const knownDate = parsed.origin === root.origin ? parsed.searchParams.get('date') : '';
   const dates = index.linkDates.get(address);
   if (dated(knownDate) && knownDate !== input.date || dates?.size && !dates.has(input.date)) {
    errors.push(`연결 주소의 날짜가 산행일(${input.date})과 다릅니다.`);
    break;
   }
  }
  if (input.date && input.photos.some(photo => {
   const dates = index.photoDates.get(url(photo));
   return dates?.size && !dates.has(input.date);
  })) errors.push('첨부된 사진 중 갤러리에 다른 산행일로 등록된 사진이 있습니다.');
  if (!input.photos.length && !input.files) warnings.push('본문 사진이 없습니다. 갤러리 자료만 연결할지 확인하세요.');
  const ownGps = record && [...record.gps.values()].some(gps => gps.url === url(input.gps));
  if (input.gps && !ownGps) errors.push('선택한 GPS가 해당 날짜의 기록과 연결되어 있지 않습니다.');
  if (!input.gps && !record?.gps.size) warnings.push(record?.mapImage ? '코스 이미지가 있으며 GPS 원본은 등록되어 있지 않습니다.' : '이 날짜의 GPS 원본을 확인할 수 없습니다.');
  else if (!input.gps && !record.mapImage && ![...record.gps.values()].some(ref => checkedLinks.has(ref.url) || ref.url.includes('view=gps#post-'+encodeURIComponent(input.id || '')) && input.id)) {
   warnings.push('당일 GPS 자료가 있습니다. 본문에 연결할 경로를 선택했는지 확인하세요.');
  }
  const candidate = naverUrl(input.related);
  if (candidate && [...index.rows.values()].some(item => item !== record && item.date && item.date !== input.date && item.naver.some(link => link.url === candidate))) {
   errors.push('이 네이버 글 주소는 이미 다른 산행 날짜에 연결되어 있습니다.');
  }
  if (!candidate && !record?.naver.length) warnings.push('네이버 글 주소가 아직 연결되지 않았습니다. 네이버 발행 후 통합 기록 관리에서 추가할 수 있습니다.');
  if (record?.alps && record.group === 'mountain' && !record.naver.some(pub => pub.type === 'alps')) warnings.push('영남알프스 분류의 네이버 글 연결을 확인하세요.');
  return {errors,warnings,record};
 }
 window.JKBlogRecords = {labels,dated,url,naverUrl,load,build,audit};
})();
