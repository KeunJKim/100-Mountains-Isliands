(() => {
 'use strict';
 const records = window.JKBlogRecords;
 const pageSize = 30;
 const add = (tag,text) => { const node = document.createElement(tag); if (text) node.textContent = text; return node; };
 const button = (label,action) => {
  const node = add('button',label); node.type = 'button'; node.className = 'button'; node.onclick = action; return node;
 };
 const link = (label,href) => {
  const node = add('a',label); node.href = records.url(href); node.target = '_blank'; node.rel = 'noopener noreferrer'; return node;
 };
 const option = (value,text) => { const node = add('option',text); node.value = value; return node; };
 function attach({panel,read,save,posts,loggedIn,onEdit,onNew}) {
  let data, publications, index, pending, current = 0, busy = false, saved = false;
  const status = add('p'); status.setAttribute('role','status');
  const feedback = add('div'); feedback.setAttribute('role','status');
  const tools = add('div'); tools.className = 'row jk-record-tools';
  const search = add('input'); search.type = 'search'; search.placeholder = '산·섬 이름, 번호, 날짜 검색'; search.setAttribute('aria-label','산행 기록 검색');
  const category = add('select'); category.setAttribute('aria-label','기록 분류');
  category.append(option('','전체 분류'),...Object.entries(records.labels).map(([key,label]) => option(key,label)));
  const gaps = add('select'); gaps.setAttribute('aria-label','연결 상태');
  gaps.append(option('','전체 연결 상태'),option('article','산행홈 글 미등록'),option('naver','네이버 주소 미등록'),option('photos','사진 미등록'),option('gps','GPS 원본 미등록'),option('check','네이버 확인 필요'));
  const refresh = button('목록 새로고침',() => show(true));
  tools.append(search,category,gaps,refresh);
  const scroll = add('div'); scroll.className = 'jk-record-scroll'; scroll.tabIndex = 0; scroll.setAttribute('aria-label','산행 날짜별 연결 표');
  const table = add('table'); table.className = 'jk-record-table';
  const head = table.createTHead().insertRow();
  for (const title of ['산행일','장소·분류','산행홈','네이버','당일 사진','GPS 경로','관리']) {
   const th = add('th',title); th.scope = 'col'; head.append(th);
  }
  const rows = table.createTBody(); scroll.append(table);
  const pager = add('div'); pager.className = 'row jk-record-tools';
  const back = button('이전',() => {current--;render();}), next = button('다음',() => {current++;render();});
  const counts = add('span'); counts.setAttribute('aria-live','polite'); pager.append(back,counts,next);
  const edit = add('dialog'); edit.className = 'jk-record-dialog'; edit.setAttribute('aria-labelledby','record-publication-heading');
  panel.append(tools,status,feedback,scroll,pager,edit);
  const isMissing = {
   article:r => !r.posts.length, naver:r => !r.naver.length, photos:r => !r.photos.size && !r.posts.some(p => p.photos?.length),
   gps:r => !r.gps.size, check:r => r.naver.some(p => !p.checked) || r.group === 'mountain' && r.alps && !r.naver.some(p => p.type === 'alps')
  };
  function render() {
   if (!index || !loggedIn()) return;
   const query = search.value.normalize('NFKC').toLowerCase().split(/\s+/).filter(Boolean);
   const filtered = [...index.rows.values()].filter(r => {
    if (category.value && category.value !== r.group && !(category.value === 'alps' && r.alps)) return false;
    if (gaps.value && !isMissing[gaps.value](r)) return false;
    const label = `${r.place} ${r.date} ${r.date.replaceAll('-','.')} ${r.album} ${r.album.slice(2).padStart(3,'0')} ${records.labels[r.group]} ${r.alps ? '영남알프스' : ''} ${r.posts.map(p => p.title).join(' ')}`.normalize('NFKC').toLowerCase();
    return query.every(word => label.includes(word));
   }).sort((a,b) => b.date.localeCompare(a.date) || a.place.localeCompare(b.place,'ko') || a.id.localeCompare(b.id));
   const pages = Math.max(1,Math.ceil(filtered.length/pageSize)); current = Math.min(Math.max(0,current),pages-1);
   rows.replaceChildren();
   for (const r of filtered.slice(current*pageSize,(current+1)*pageSize)) {
    const tr = rows.insertRow();
    tr.insertCell().textContent = r.date || '날짜 미등록';
    const place = tr.insertCell();
    place.append(r.detail ? link(r.place,r.detail) : add('strong',r.place),add('small',records.labels[r.group]+(r.alps && r.group !== 'alps' ? ' · 영남알프스' : '')));
    const home = tr.insertCell();
    for (const post of r.posts) home.append(link(r.posts.length === 1 ? '산행기 보기' : post.title,`blog.html#post-${encodeURIComponent(post.id)}`));
    if (!r.posts.length) home.textContent = '글 없음';
    const naver = tr.insertCell();
    for (const pub of r.naver) naver.append(link(`${pub.type === 'alps' ? '영남알프스' : '원문'} · ${pub.checked ? '공개 확인' : '주소 연결'}`,pub.url));
    if (!r.naver.length) naver.textContent = '미등록';
    const photos = tr.insertCell();
    if (r.gallery) photos.append(link(`${r.photos.size}장 보기`,r.gallery));
    else photos.textContent = r.posts.some(p => p.photos?.length) ? '본문에 있음' : '미등록';
    const gps = tr.insertCell();
    for (const route of r.gps.values()) gps.append(link(route.label,route.url));
    if (!r.gps.size) gps.textContent = r.mapImage ? '코스 이미지' : '미등록';
    const actions = tr.insertCell();
    for (const post of r.posts) actions.append(button(r.posts.length === 1 ? '글 수정' : '수정: '+post.title,() => onEdit(post.id)));
    if (!r.posts.length) actions.append(button('글 작성',() => onNew(r)));
    actions.append(button('네이버 연결',() => editLinks(r)));
   }
   back.disabled = current === 0; next.disabled = current+1 === pages;
   counts.textContent = `${filtered.length.toLocaleString()}건 / 전체 ${index.rows.size.toLocaleString()}건 · ${current+1} / ${pages}쪽`;
   status.textContent = filtered.length ? '' : '조건에 맞는 기록이 없습니다.';
  }
  for (const field of [search,category,gaps]) field.addEventListener('input',() => {current=0;render();});
  async function hydrate(force=false) {
   if (!loggedIn()) throw Error('관리자 연결을 확인하세요.');
   if (force || !data || !publications) {
    pending ??= Promise.all([records.load(),read()]).then(result => { [data,publications]=result; }).finally(() => {pending=null;});
    await pending;
   }
   index = records.build(data,posts(),publications.data);
   return index;
  }
  async function show(force=false) {
   if (!loggedIn() || busy) return;
   busy=true; refresh.disabled=true; feedback.textContent=''; status.textContent='산행 기록과 연결 상태를 불러오는 중입니다.';
   try { await hydrate(force); render(); }
   catch(e) { status.textContent=e.message+' 목록 새로고침을 눌러 다시 확인하세요.'; }
   finally { busy=false;refresh.disabled=false; }
  }
  function editLinks(row) {
   if (!loggedIn() || saved) return;
   feedback.textContent='';
   const heading = add('h3',`${row.place} ${row.date || ''} 네이버 연결`); heading.id='record-publication-heading';
   const form = add('form'); const output = add('p'); output.setAttribute('role','status');
   const fields = [ ['main','네이버 원문'], ...(row.alps ? [['alps','네이버 영남알프스 글']] : []) ].map(([type,label]) => {
    const previous = row.naver.find(pub => pub.type === type);
    const caption = add('label',label), input = add('input'), confirmation = add('label'), check = add('input');
    input.type='url';input.placeholder='https://blog.naver.com/kunjkim/…';input.value=previous?.url || '';
    check.type='checkbox';check.checked=!!previous?.checked;
    input.addEventListener('input',() => {check.checked=false;});
    caption.append(input);confirmation.append(check,' 공개 글에서 산행일·사진·GPS를 확인했습니다.');
    form.append(caption,confirmation);return {type,input,check};
   });
   const actions=add('div');actions.className='row';
   const close=button('닫기',() => edit.close()), submit=add('button','연결 저장');submit.className='button primary';submit.type='submit';
   actions.append(submit,close);form.append(actions,output);edit.replaceChildren(heading,form);edit.showModal();
   form.onsubmit=async event => {
    event.preventDefault();if (!loggedIn() || saved) return;
    const updated = [];
    for (const field of fields) {
     const raw=field.input.value.trim(), address=records.naverUrl(raw);
     if (raw && !address) {output.textContent='kunjkim 네이버 블로그의 공개 글 주소를 입력하세요.';field.input.focus();return;}
     if (!address) continue;
     if (updated.some(item => item.url === address) || [...index.rows.values()].some(other => other !== row && other.naver.some(pub => pub.url === address))) {
      output.textContent='같은 네이버 글이 다른 기록이나 분류에 이미 연결되어 있습니다.';return;
     }
     const key=row.posts.length === 1 ? {postId:row.posts[0].id} : {recordId:row.id};
     updated.push({...key,type:field.type,url:address,date:row.date,checked:field.check.checked});
    }
    const types=new Set(fields.map(field => field.type));
    const matches=pub => pub.recordId === row.id || row.posts.some(post => post.id === pub.postId);
    const keep = publications.data.entries.filter(pub => !matches(pub) || !types.has(pub.type));
    const suppress = fields.filter(field => !field.input.value.trim() && row.naver.some(pub => pub.type === field.type));
    for (const field of suppress) updated.push({recordId:row.id,type:field.type,date:row.date,disabled:true});
    saved=true;submit.disabled=close.disabled=true;output.textContent='저장 중입니다.';
    try {
     const result = await save({version:1,entries:[...keep,...updated]},publications.sha);
     publications = {data:{version:1,entries:[...keep,...updated]},sha:result};
     index=records.build(data,posts(),publications.data);edit.close();render();feedback.textContent='네이버 연결 상태를 저장했습니다.';
    } catch(e) {output.textContent='저장 실패. 다른 곳에서 수정했으면 목록을 새로고침하세요. '+e.message;}
    finally {saved=false;submit.disabled=close.disabled=false;}
   };
  }
  return {show,hydrate};
 }
 window.JKBlogRecordManager = {attach};
})();
