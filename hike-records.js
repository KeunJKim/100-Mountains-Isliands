/* 100개의 산과 100개의 섬 — 원본 인증 기록을 보존하는 보충 산행 기록 편집기 */
(() => {
'use strict';
const OWNER='KeunJKim', REPO='100-Mountains-Isliands', FILE='hike-details.json';
const API=`https://api.github.com/repos/${OWNER}/${REPO}/contents/${FILE}`;
const BLANK=()=>({version:1,mountains:{},islands:{}});
let publicData=BLANK();
let linkedGpsData={mountains:{},islands:{}};
let introductionGuides={items:{}};
let blogPostsPromise;
function blogPosts(){return blogPostsPromise||(blogPostsPromise=fetch('blog-posts.json?v='+Date.now(),{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('블로그 조회 실패');return r.json()}).then(p=>Array.isArray(p)?p:[]).catch(()=>{blogPostsPromise=null;return null;}));}
function blogButton(kind,rec,values){
 const button=el('a','산행 블로그 확인 중','ux-edit-btn ux-blog-link');button.style.textDecoration='none';button.setAttribute('aria-disabled','true');
 blogPosts().then(posts=>{
  const category={mountains:'mountain',islands:'island',overseas:'overseas',other:'other',alps:'mountain'}[kind];
  if(!posts){button.textContent='산행 블로그 조회 재시도';button.href='blog.html?filter='+category;button.removeAttribute('aria-disabled');return;}
  const visit=visitOn(kind,rec,values.hikeDate);
  const album=visit?.editUrl?visit.albumId:albumOf(kind,rec);
  const name=String(rec.name||rec.island||'').normalize('NFKC').replace(/\s/g,'');
  const onDate=p=>p.hikeDate===values.hikeDate;
  let linked;try{const url=new URL(values.blogUrl,location.href);if(url.origin===location.origin&&url.pathname.endsWith('/blog.html')&&url.hash.startsWith('#post-'))linked=posts.find(p=>p.id===decodeURIComponent(url.hash.slice(6))&&onDate(p));}catch{}
  const postId=visit?.postId||rec.postId;
  linked||=posts.find(p=>p.id===postId&&(onDate(p)||(!p.hikeDate&&!values.hikeDate)));
  linked||=posts.find(p=>p.category===category&&onDate(p)&&(Array.isArray(p.listIds)?p.listIds.includes(album):String(p.place||'').normalize('NFKC').replace(/\s/g,'').split(/[·,，/]/).includes(name)));
  if(linked){button.href='blog.html#post-'+encodeURIComponent(linked.id);button.textContent='산행 블로그에서 보기 →';button.removeAttribute('aria-disabled');}
  else{button.textContent='산행 블로그에서 보기 · 작성된 글 없음';button.title='이 산행일에 연결된 블로그 글이 아직 없습니다.';}
 });return button;
}
let sessionToken=''; // 보안: 페이지 메모리에만 유지, 로컬 저장·쿠키·서버 기록 금지
const fields=[
 ['introduction','장소 소개 (목록·상세 화면 공통)','textarea','예: 낙엽 깔린 산길과 능선에서 가을 풍경을 만납니다.'],
 ['hikeDate','산행일','date','선택한 산·섬을 방문한 날'],
 ['route','산행 코스','text','예: 주차장 → 능선 → 정상 → 원점회귀'],
 ['distanceKm','산행거리 (km)','number','예: 8.7'],
 ['duration','산행시간','text','예: 4시간 20분'],
 ['summitElevationM','정상 고도 (m)','number','예: 1240'],
 ['elevationGainM','누적 상승 고도 (m)','number','예: 650'],
 ['start','출발지·들머리','text','예: 제2주차장 / 선착장'],
 ['parking','주차장·교통편','text','예: 주차장 또는 여객선 이용'],
 ['difficulty','난이도','select','쉬움 / 보통 / 어려움'],
 ['weather','날씨·계절','text','예: 맑음, 겨울'],
 ['notes','산행 메모·후기','textarea','현장에서 느낀 점, 주의사항'],
 ['blogUrl','연결할 산행기 주소','url','https://로 시작하는 산행 글 주소']
];
function fieldsFor(values){return [...fields,...(values.supplementExempt?[['supplementExemptReason','보충 목록 제외 사유·인증 방식','textarea','인증 장소와 GPS 미보유 사유']]:[]),...(Object.hasOwn(values,'referenceRoute')?[['referenceRoute','참고 코스 (실제 GPS 기록 아님)','textarea','일반적인 산행 코스'],['referenceRouteSource','참고 코스 출처 주소','url','https://로 시작하는 참고 자료 주소']]:[])];}
const validNumber=(n)=>Number.isFinite(n)&&n>=0&&n<=15000;
const el=(tag,txt,cls)=>{const d=document.createElement(tag);if(txt!==undefined&&txt!==null)d.textContent=String(txt);if(cls)d.className=cls;return d};
const albumOf=(kind,rec)=>rec.albumId||(kind==='mountains'?'m-'+rec.no:kind==='islands'?'i-'+rec.no:'');
const hiddenDates=(kind,rec)=>[...new Set(recordKeys(rec).flatMap(key=>publicData[kind]?.[key]?.hiddenVisitDates||[]))];
function changeVisibility(content,kind,id,date,hide){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date))throw Error('삭제할 산행 날짜를 선택해 주세요.');
 const group=kind,old=content[group]?.[id]||{},dates=Array.isArray(old.hiddenVisitDates)?old.hiddenVisitDates:[];
 content[group]??={};
 content[group][id]={...old,hiddenVisitDates:hide?[...new Set([...dates,date])]:dates.filter(d=>d!==date),updatedAt:new Date().toISOString()};
 return content;
}
const keyOf=rec=>String(rec.no);
const isDate=value=>/^\d{4}-\d{2}-\d{2}$/.test(value||'');
const visitFields=fields.map(([key])=>key).filter(key=>key!=='hikeDate'&&key!=='introduction');
const takeVisit=values=>Object.fromEntries(visitFields.filter(key=>Object.hasOwn(values,key)).map(key=>[key,values[key]]));
const sourceVisits=(kind,rec)=>kind!=='islands'?(rec.visits||[]):[{date:rec.visit,route:rec.route,distanceKm:rec.distance,duration:rec.duration,notes:rec.memo,blogUrl:rec.blog}];
const visitOn=(kind,rec,date)=>sourceVisits(kind,rec).find(visit=>(visit.date||'')===date);
const recordKeys=rec=>[...new Set([keyOf(rec),...(rec.visits||[]).map(visit=>visit.storageNo).filter(Boolean)])];
function storageRecord(kind,rec,date,data=publicData){
 if(!date)return rec;
 const key=visitOn(kind,rec,date)?.storageNo||recordKeys(rec).find(id=>{
  const stored=data[kind]?.[id];
  return stored?.hikeDate===date||Object.hasOwn(stored?.visitsByDate||{},date);
 });
 return key&&key!==keyOf(rec)?{...rec,no:key,visits:(rec.visits||[]).filter(visit=>visit.storageNo===key)}:rec;
}
const legacyDate=(kind,rec,extra)=>extra.hikeDate||sourceVisits(kind,rec).find(v=>isDate(v.date))?.date||'';
function datesOf(kind,rec,parent){
 const savedDates=recordKeys(rec).flatMap(key=>{const extra=publicData[kind]?.[key]||{};return [extra.hikeDate,...Object.keys(extra.visitsByDate||{})];});
 const gps=linkedGpsData[kind]?.[keyOf(rec)]||{};
 const dates=[...sourceVisits(kind,rec).map(v=>v.date),...savedDates,...Object.keys(gps)];
 if(parent)dates.push(...Array.from(parent.querySelectorAll('.visit'),visitDate));
 return [...new Set(dates.filter(isDate))].filter(date=>!hiddenDates(kind,rec).includes(date)).sort().reverse();
}
function manualVisit(kind,rec,extra,date){
 const stored=extra.visitsByDate?.[date]||{};
 return date===legacyDate(kind,rec,extra)?{...stored,...takeVisit(extra)}:stored;
}
function baseline(kind,rec,date){
 const visit=sourceVisits(kind,rec).find(v=>(v.date||'')===date)||{};
 return {hikeDate:date,route:visit.route||'',distanceKm:visit.distanceKm??'',duration:visit.duration||'',
  summitElevationM:kind==='islands'?'':(rec.height??''),elevationGainM:visit.elevationGainM??'',start:visit.start||'',
  parking:visit.parking||'',difficulty:visit.difficulty||'',weather:visit.weather||'',notes:visit.notes||'',blogUrl:visit.blogUrl||''};
}
function mergeVisitChanges(content,kind,rec,date,changes,isNew){
 const group=kind,id=keyOf(rec),old=content[group]?.[id]||{};
 content[group]??={};
 const updated={...old,updatedAt:new Date().toISOString()};
 const datedChanges=takeVisit(changes);
 for(const [key,value]of Object.entries(changes))if(!visitFields.includes(key))updated[key]=value;
 if(isNew&&(old.hikeDate===date||old.hiddenVisitDates?.includes(date)||Object.hasOwn(old.visitsByDate||{},date)))throw Error("이미 등록된 날짜입니다. 상세창을 다시 열어 확인해 주세요.");
 if(date){
  const values={...manualVisit(kind,rec,old,date),...datedChanges};
  updated.visitsByDate={...old.visitsByDate,[date]:values};
  const primary=legacyDate(kind,rec,old);
  if(!primary||primary===date)Object.assign(updated,values,{hikeDate:date});
 }
 content[group][id]=updated;
}
function gpsDefaults(kind,rec,date){
 if(!date||hiddenDates(kind,rec).includes(date))return {};
 for(const [parent,entry]of activePanels){if(!parent.isConnected||entry.kind!==kind||keyOf(entry.rec)!==keyOf(rec))continue;
  const visit=[...parent.querySelectorAll('.visit')].find(v=>visitDate(v)===date);
  const gps=visit?.jkGpsRecords?.[0];
  if(!gps){if(visit?.jkTranggleDefaults)return visit.jkTranggleDefaults;continue;}
  const point=gps.routes?.flat()?.[0];
  return {distanceKm:gps.distanceKm,duration:gps.elapsed||'',route:gps.course&&!/확인 중|미확인|원본 제목/.test(gps.course)?gps.course:'GPS 이동 경로 참조 · 세부 지명 미확인',start:gps.startName||(point?'GPS 출발점 ('+point[0].toFixed(4)+', '+point[1].toFixed(4)+')':'')};
 }
 return linkedGpsData[kind]?.[keyOf(rec)]?.[date]||{};
}
function infoOf(kind,rec,date){
 const storage=storageRecord(kind,rec,date),extra=publicData[kind]?.[keyOf(storage)]||{};
 const place={...extra,...publicData[kind]?.[keyOf(rec)]};
 const guideId=albumOf(kind,rec);
 const values={...baseline(kind,rec,date),...manualVisit(kind,storage,extra,date),
  introduction:typeof place.introduction==='string'?place.introduction:(window.JKDestinationGuides||introductionGuides).items?.[guideId]?.summary||rec.introduction||''};
 values.hasRecordedRoute=Boolean(String(values.route||'').trim());
 for(const key of ['supplementExempt','supplementExemptReason','referenceRoute','referenceRouteSource'])if(Object.hasOwn(place,key))values[key]=place[key];
 for(const [key,value]of Object.entries(gpsDefaults(kind,rec,date)))if((values[key]===''||values[key]==null)&&value!==undefined&&value!==null)values[key]=value;
 return values;
}
async function loadPublic(){
 try{const resp=await fetch(FILE+'?v='+Date.now(),{cache:'no-store'});
  if(!resp.ok)throw Error('산행 기록 파일을 불러올 수 없습니다.');
  const doc=await resp.json();if(!doc||!doc.mountains||!doc.islands)throw Error('기록 형식에 문제가 있습니다.');
  publicData=doc;
 }catch(e){console.warn('보충 산행 기록 불러오기:',e.message)}
}
const ready=Promise.all([loadPublic(),fetch('gps-summary-defaults.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(data=>{if(data?.mountains&&data?.islands)linkedGpsData=data;}).catch(()=>{}),fetch('destination-guides.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(data=>{if(data?.items)introductionGuides=data;}).catch(()=>{})]);
function addRow(list,label,value){
 if(value===null||value===undefined||value==='')return;
 if(typeof value==='string'&&value.trim()==='')return;
 const dt=el('dt',label);const dd=el('dd');
 if(label==='연결한 산행기'&&/^https:\/\//i.test(String(value))){
  const a=el('a','산행기 열기 ↗');a.href=value;a.target='_blank';a.rel='noopener noreferrer';dd.append(a);
 }else{dd.textContent=String(value)}list.append(dt,dd);
}
function readable(n,key){if(n===''||n===null||n===undefined)return '';
 if(key==='distanceKm')return n+' km';
 if(key==='summitElevationM'||key==='elevationGainM')return n+' m';
 return String(n);
}
function summaryValues(box,kind,rec){
 const dates=datesOf(kind,rec,box.parentElement).filter(date=>!rec.summaryDate||date===rec.summaryDate);
 return (dates.length?dates:['']).map(date=>infoOf(kind,rec,date));
}
function revealRecordPart(target){
 if(!target.hasAttribute('tabindex'))target.tabIndex=-1;
 target.focus({preventScroll:true});
 target.scrollIntoView({block:'start'});
}
function mapTargets(parent){
 const targets=new Map();
 for(const visit of parent.querySelectorAll('.visit:not(.ux-deleted-visit)')){
  const date=visitDate(visit);
  const map=visit.querySelector('.hike-map,.tranggle-gps-map');
  const image=visit.querySelector('.shealth-reference img,.tranggle-reference img');
  if(date&&(map||image&&!targets.has(date)))targets.set(date,map||image);
 }
 for(const view of parent.querySelectorAll('.jk-gps-large-dialog[open][data-hike-date]')){
  if(view.dataset.hikeDate)targets.set(view.dataset.hikeDate,view);
 }
 return targets;
}
function updateMapButtons(box){
 const buttons=box.querySelectorAll('.ux-date-map-button');
 if(!buttons.length)return;
 const targets=mapTargets(box.parentElement);
 for(const button of buttons){
  const target=targets.get(button.closest('.ux-date-record').dataset.hikeDate);
  const isReference=target?.hasAttribute('data-reference-trail')||target?.querySelector('[data-reference-trail]');
  const text=target?(isReference?'참고 등산로 지도 보기 ↓':target.matches('img')?'지도 이미지 보기 ↓':'GPS 지도 보기 ↓'):'지도 미등록';
  if(button.disabled===Boolean(target))button.disabled=!target;
  if(button.textContent!==text)button.textContent=text;
  const location=button.nextElementSibling;
  if(location?.classList.contains('ux-date-location-link')){
   if(button.hidden===Boolean(target))button.hidden=!target;
   if(location.hidden!==Boolean(target))location.hidden=Boolean(target);
  }
 }
}
const visitOrigins=new WeakMap();
function groupDatedVisits(box){
 const parent=box.parentElement;
 if(!parent.matches('dialog'))return;
 const cards=new Map([...box.querySelectorAll('.ux-date-record')].map(card=>[card.dataset.hikeDate,card]));
 for(const visit of parent.querySelectorAll('.visit')){
  const date=visitDate(visit),card=date&&cards.get(date);
  if(!card)continue;
  if(!card.contains(visit)){
   let content=card.querySelector(':scope > .ux-date-content');
   if(!content){content=el('div',null,'ux-date-content');card.append(content);}
   const origin=document.createComment('산행 기록의 원래 위치');
   visit.before(origin);
   visitOrigins.set(visit,origin);
   content.append(visit);
  }
  const lastGps=[...visit.querySelectorAll(':scope > :is(.tranggle-reference,.shealth-reference)')].at(-1);
  if(lastGps)for(const photos of visit.querySelectorAll(':scope > :is(.local-photo-panel,.jk-source-panel)')){
   if(photos.compareDocumentPosition(lastGps)&Node.DOCUMENT_POSITION_FOLLOWING)visit.append(photos);
  }
 }
}
function releaseDatedVisits(box,restore){
 for(const visit of box.querySelectorAll('.ux-date-content > .visit')){
  const origin=visitOrigins.get(visit);
  if(restore&&origin?.isConnected)origin.replaceWith(visit);
  else origin?.remove();
  visitOrigins.delete(visit);
 }
}
function summaryCard(box,kind,rec,values){
 const date=values.hikeDate,card=el('section',null,'ux-date-record'),dl=el('dl',null,'ux-info');
 card.dataset.hikeDate=date;
 card.toggleAttribute('data-recorded-route',values.hasRecordedRoute);
 if(date)card.append(el('h4',date.replaceAll('-','.')+' 산행'));
 dl.dataset.summaryKind=kind;
 const rows=[['hikeDate','산행일'],['route','산행 코스'],['distanceKm','산행거리'],['duration','산행시간'],['summitElevationM','정상 고도'],['elevationGainM','누적 상승 고도'],['start','들머리'],['parking','주차·교통'],['difficulty','난이도'],['weather','날씨·계절'],['notes','산행 메모'],['blogUrl','연결한 산행기']];
 if(kind==='islands'){
  const certification=rec.peak||'미등록',height=Number.isFinite(rec.certElevationM)?rec.certElevationM+' m':'높이 확인 중';
  const islandRows=[['산행일',values.hikeDate],['인증지',certification],['인증지 높이',height],['산행거리',readable(values.distanceKm,'distanceKm')],['산행시간',values.duration],['들머리',values.start],['산행 코스',values.route]];
  islandRows.forEach(([label,value],i)=>{addRow(dl,label,value===null||value===undefined||String(value).trim()===''?'미등록':value);dl.lastElementChild.previousElementSibling.dataset.summaryPosition=String(i);});
  rows.filter(([k])=>!['hikeDate','distanceKm','duration','start','route'].includes(k)).forEach(([k,n])=>addRow(dl,n,readable(values[k],k)));
 }else rows.forEach(([k,n])=>addRow(dl,n,readable(values[k],k)));
 card.append(dl.childElementCount?dl:el('p','입력된 상세 산행 정보가 없습니다.','ux-empty'));
 if(Object.keys(gpsDefaults(kind,rec,date)).length)card.append(el('p','빈 항목은 같은 날짜의 GPS 기록에서 연결합니다. 직접 수정한 값을 우선하며, 산행시간은 GPS 기록 시작·종료 간격입니다.','ux-help'));
 const attached=visitOn(kind,rec,date),album=attached?.photoAlbumId||attached?.albumId||albumOf(kind,rec),postId=attached?.postId||rec.postId;
 const edit=el(attached?.editUrl?'a':'button',date?'이 산행 정보 추가·수정·삭제':'산행 정보 추가','ux-edit-btn');
 if(attached?.editUrl){edit.href=attached.editUrl;edit.classList.add('jk-owner-actions');}
 else{edit.type='button';edit.onclick=()=>renderForm(box,kind,rec,{selectedDate:date});}
 const photos=el('a','사진 갤러리에서 사진 보기·관리 →','ux-edit-btn');
 if(album)photos.href='gallery.html?album='+encodeURIComponent(album)+(date?'&date='+encodeURIComponent(date):'');
 else if(postId)photos.href='gallery.html?post='+encodeURIComponent(postId)+(date?'&date='+encodeURIComponent(date):'');
 else {photos.textContent='사진 갤러리 →';photos.href='gallery.html?group='+(kind==='alps'?'alps':'other');}
 photos.style.textDecoration='none';
 const actions=el('div',null,'ux-actions');actions.append(edit);
 const gpsUrls=attached?.gpsUrls||(rec.gpsUrl&&attached?[rec.gpsUrl]:[]);
 if(gpsUrls.length&&!attached?.gpsRecords?.length){
  gpsUrls.forEach((url,index)=>{const gps=el('a',gpsUrls.length===1?'GPS 지도·기록 보기 →':'GPS 지도·기록 '+(index+1)+' 보기 →','ux-edit-btn');gps.href=url;actions.append(gps);});
 }else if(date&&box.parentElement.matches('dialog')){
  const gps=el('button','지도 미등록','ux-date-map-button');gps.type='button';gps.disabled=true;
  gps.onclick=()=>{const target=mapTargets(box.parentElement).get(date);if(target)revealRecordPart(target);};
  actions.append(gps);
  const fromAlps=kind==='alps'||(kind==='mountains'&&new URLSearchParams(location.search).get('returnTo')==='alps');
  if(fromAlps&&/^[가-힣]+(?:산|봉)$/.test(rec.name)){
   const locationMap=el('a','정상 위치 지도 ↗','ux-edit-btn ux-date-location-link');
   locationMap.href='https://map.naver.com/p/search/'+encodeURIComponent(rec.name+' 영남알프스 정상');
   locationMap.target='_blank';locationMap.rel='noopener noreferrer';
   locationMap.title='이 날짜의 실제 GPS 경로는 미등록입니다. 정상 위치를 엽니다.';
   gps.hidden=true;actions.append(locationMap);
  }
 }
 actions.append(photos,blogButton(kind,rec,values));
 for(const [index,url] of (attached?.sourceUrls||[]).entries()){
  const source=el('a',index?'램블러 원본 '+(index+1)+' ↗':'램블러 원본 ↗','ux-edit-btn');
  source.href=url;source.target='_blank';source.rel='noopener noreferrer';actions.append(source);
 }
 card.append(actions);
 return card;
}
function showRecordDates(box,cards){
 const inListDetail=box.parentElement.matches('dialog');
 const dated=cards.filter(card=>card.dataset.hikeDate&&(inListDetail||card.hasAttribute('data-recorded-route')));
 if(cards.length<2||!dated.length)return;
 const nav=el('div',null,'ux-course-dates');
 nav.setAttribute('role','group');nav.setAttribute('aria-label',inListDetail?'산행일 전체 바로가기':'등록된 산행 코스 바로가기');
 nav.append(el('span',inListDetail?'산행일 전체 · '+dated.length+'회':'등록된 산행 코스'));
 for(const card of dated){
  const date=card.dataset.hikeDate,button=el('button',date.replaceAll('-','.'));
  button.type='button';button.setAttribute('aria-label',date+(inListDetail?' 산행 상세 보기':' 산행 코스 보기'));
  button.onclick=()=>revealRecordPart(card.querySelector('h4'));
  nav.append(button);
 }
 box.append(nav);
}
const editorExits=new WeakMap();
function labelDetailReturn(parent,editing){
 const button=parent.querySelector(':scope > .jk-bottom-close > button');
 if(!button)return;
 button.textContent=editing?'닫기 · 산행 상세로':'닫기 · 목록으로';
 button.setAttribute('aria-label',editing?'수정창 닫고 산행 상세로 돌아가기':'산행 상세 닫고 목록으로 돌아가기');
}
function renderSummary(box,kind,rec,values=summaryValues(box,kind,rec)){
 const parent=box.parentElement;
 if(!parent)return;
 editorExits.delete(parent);
 labelDetailReturn(parent,false);
 delete parent.dataset.uxEditDate;
 const active=document.activeElement;
 const focusedDate=box.contains(active)&&active.matches('.ux-date-record > h4')?active.parentElement.dataset.hikeDate:'';
 box.dataset.summaryFingerprint=JSON.stringify(values);
 const heading=el('h3','나의 상세 산행 정보');
 releaseDatedVisits(box,true);
 box.replaceChildren(heading);
 if(!rec.listDetail)box.append(el('p','기존 BAC 인증일과 인증지 정보는 그대로 보존합니다. 아래 정보에서 추가·수정하거나 날짜별 산행 기록을 삭제·복원할 수 있습니다.'));
 renderReference(box,values[0]);
 const trail=publicData[kind]?.[keyOf(rec)]?.referenceTrail;
 if(kind==='mountains'&&trail?.points?.length>1&&typeof window.JKRenderReferenceMap==='function'){
  const visit=[...parent.querySelectorAll('.visit')].find(v=>visitDate(v)===trail.date);
  if(visit&&!visit.querySelector('.hike-map,.tranggle-gps-map')){
   const map=el('div',null,'hike-map');
   map.setAttribute('data-reference-trail','');
   map.setAttribute('aria-label',rec.name+' 참고 등산로');
   const source=el('a','© OpenStreetMap 기여자 · 등산로 출처 ↗');
   source.href='https://www.openstreetmap.org/copyright';source.target='_blank';source.rel='noopener';
   for(const p of visit.querySelectorAll(":scope > p.muted"))if(p.textContent.startsWith("산행 날짜 기록만"))p.remove();
   visit.prepend(el('h4',rec.name+' 참고 등산로 · 당일 GPS 미확보'),el('p',values[0].referenceRoute,'hike-course'),map,source);
   const heading=visit.querySelector('h3');
   if(heading)visit.prepend(heading);
   window.JKRenderReferenceMap(map,[trail.points],trail.points);
  }
 }
 const cards=values.map(value=>summaryCard(box,kind,rec,value));
 showRecordDates(box,cards);
 box.append(...cards);
 groupDatedVisits(box);
 applyVisibility(parent,kind,rec);
 updateMapButtons(box);
 if(focusedDate){
  const replacement=cards.find(card=>card.dataset.hikeDate===focusedDate)?.querySelector('h4');
  if(replacement){replacement.tabIndex=-1;replacement.focus({preventScroll:true});}
 }
 const actions=el('div',null,'ux-actions jk-owner-actions');
 if(values[0].hikeDate&&!rec.summaryDate){
  const add=el('button','다른 날짜의 산행 정보 추가','ux-edit-btn');add.type='button';
  add.onclick=()=>renderForm(box,kind,rec);actions.append(add);
 }
 const place=el('button','장소 공통 정보 수정','ux-edit-btn');place.type='button';
 place.onclick=()=>renderForm(box,kind,rec,{placeOnly:true});
 actions.append(place);box.append(actions);
 renderTrash(box,kind,rec);
}
function renderReference(box,values){
 if(!values.supplementExempt&&!values.referenceRoute)return;
 const section=el('section',null,'ux-reference-info');
 section.append(el('h4',values.referenceRoute?'참고 코스 · 실제 GPS 미확보':'인증 안내 · 보충 목록 제외'));
 if(values.supplementExemptReason)section.append(el('p',values.supplementExemptReason));
 if(values.referenceRoute){section.append(el('p',values.referenceRoute,'ux-reference-route'),el('p','아래 코스는 공개 안내를 바탕으로 정리한 참고용입니다. 본인이 걸은 실제 경로·거리·시간 또는 GPX 기록으로 간주하지 않습니다. 상세 내용은 산행 정보 수정에서 개별 변경할 수 있습니다.','ux-help'));
 if(/^https:\/\/[^\s]+$/i.test(values.referenceRouteSource||'')){const a=el('a','참고 코스 출처 ↗');a.href=values.referenceRouteSource;a.target='_blank';a.rel='noopener noreferrer';section.append(a);}}
 box.append(section);
}
function fieldNode(field,value){
 const [key,label,type,hint]=field,container=el('label',label,(type==='textarea'||key==='route')?'ux-full':'');
 let input;
 if(type==='textarea'){input=el('textarea');input.rows=4;}
 else if(type==='select'){
  input=el('select');[['','선택 안 함'],['쉬움','쉬움'],['보통','보통'],['어려움','어려움']].forEach(([val,name])=>{const o=el('option',name);o.value=val;input.append(o)});
 } else {input=el('input');input.type=type;if(type==='number'){input.min='0';input.max='15000';input.step='any'} }
 input.name=key;input.setAttribute('aria-label',label);if(hint&&type!=='date'&&type!=='select')input.placeholder=hint;
 input.value=value===null||value===undefined?'':String(value);
 container.append(input);return container;
}
function status(box,msg,error=false){box.classList.remove('ux-save-success');box.textContent=msg;box.style.color=error?'#ffc7c7':'#ffe0a4'}
const savedMessage='GitHub에 저장되었습니다. GitHub Pages에 배포되면 모든 방문자에게 표시됩니다.';
function savedNotice(){const notice=el('p',savedMessage,'ux-status ux-save-success');notice.setAttribute('role','status');return notice;}
function apiError(response,obj){return `GitHub 요청 실패 (${response.status}): ${obj?.message||'계정·권한·연결을 확인하세요.'}`}
function b64ToText(b64){const bytes=Uint8Array.from(atob(b64.replace(/\s/g,'')),c=>c.charCodeAt(0));return new TextDecoder().decode(bytes)}
function textToB64(txt){const u=new TextEncoder().encode(txt);let binary='';for(let i=0;i<u.length;i+=32768)binary+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(binary)}
async function saveToGitHub(kind,rec,changes,token,{date='',hide,isNew=false}={}){
 const headers={'Accept':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','Authorization':'Bearer '+token};
 const user=await fetch('https://api.github.com/user',{headers});const who=await user.json().catch(()=>({}));
 if(!user.ok)throw Error(apiError(user,who));
 if(String(who.login||'').toLowerCase()!==OWNER.toLowerCase())throw Error('저장소 소유자 KeunJKim 계정의 GitHub 토큰이 아닙니다.');
 const get=await fetch(API+'?ref=main',{headers,cache:'no-store'});const raw=await get.json().catch(()=>({}));
 if(!get.ok&&get.status!==404)throw Error(apiError(get,raw));
 const content=get.ok?JSON.parse(b64ToText(raw.content)):BLANK();
 if(!content.mountains||!content.islands)throw Error('원본 기록 구조가 올바르지 않아 저장을 중단했습니다.');
 const group=kind,storage=storageRecord(kind,rec,date,content);
 const id=keyOf(storage);if(typeof hide==='boolean')changeVisibility(content,kind,id,date,hide);else mergeVisitChanges(content,kind,storage,date,changes,isNew);
 // 명산·섬 목록에 저장된 인증일 등 기존 JSON 자료는 수정하지 않습니다.
 const body={message:typeof hide==='boolean'?`${hide?'Hide':'Restore'} ${group} hiking visit #${id} ${date}`:`Update ${group} hiking details #${id}`,content:textToB64(JSON.stringify(content,null,2)+'\n'),branch:'main'};
 if(get.ok)body.sha=raw.sha;
 const put=await fetch(API,{method:'PUT',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify(body)});
 const answer=await put.json().catch(()=>({}));if(!put.ok)throw Error(apiError(put,answer));
 publicData=content;refreshVisibility();window.dispatchEvent(new CustomEvent('jk-hike-details-updated',{detail:content}));
}
function gpsCompanionButton(box,kind,rec,form){
 const button=el('button','GPX 독립 창 열기 ↗','ux-edit-btn');button.type='button';
 const notice=el('span','','ux-help');notice.setAttribute('role','status');
 button.onclick=()=>{
  const date=form.elements.hikeDate?.value,scope=box.closest('dialog,[role="dialog"],#detail')||box.parentElement;
  const visit=[...scope.querySelectorAll('.visit')].find(v=>visitDate(v)===date);
  const gps=visit?.jkGpsRecords?.filter(g=>g.routes?.length)||[];
  const attachment=visitOn(kind,rec,date);
  const source=attachment?.gpsUrls?.[0]||(rec.listDetail&&attachment?rec.gpsUrl:'')||linkedGpsData[kind]?.[keyOf(rec)]?.[date]?.source;
  if(!gps.length&&!source){notice.textContent='선택한 산행일에 연결된 GPX 기록이 없습니다.';return;}
  const popup=window.open(gps.length?'gpx-companion.html?v=20261124-independent1':source,'_blank','popup=yes,width=900,height=760,resizable=yes,scrollbars=yes');
  if(!popup){notice.textContent='브라우저에서 이 사이트의 팝업을 허용한 뒤 다시 눌러 주세요.';return;}
  notice.textContent='GPX를 독립 창으로 열었습니다. 창 맨 위의 제목줄로 이동하고 가장자리로 크기를 조절하세요.';
  if(!gps.length)return;
  const payload={title:(rec.name||rec.island)+' · '+date,records:gps.map(g=>({routes:g.routes,distanceKm:g.distanceKm,elapsed:g.elapsed,source:g.source||g.url||'',title:g.title||''}))};
  const receive=e=>{if(e.source!==popup||e.origin!==location.origin||e.data!=='jk-gpx-ready')return;popup.postMessage({type:'jk-gpx-records',payload},location.origin);window.removeEventListener('message',receive);};
  window.addEventListener('message',receive);setTimeout(()=>window.removeEventListener('message',receive),30000);
 };
 const tools=el('div',null,'ux-actions');tools.append(button,notice);return tools;
}

function openGpsAlongsideEditor(form,box){
 const parent=box.closest('dialog[open],[role="dialog"][aria-modal="true"]');if(!parent)return;
 const date=form.elements.hikeDate?.value;let finished=false,timer,observer;
 const clean=()=>{finished=true;clearTimeout(timer);observer?.disconnect();window.removeEventListener('jk-gps-map-ready',attempt);parent.removeEventListener('close',clean);form.elements.hikeDate?.removeEventListener('change',clean);};
 function attempt(){
  if(finished)return;if(!form.isConnected||form.elements.hikeDate?.value!==date){clean();return;}
   const existing=parent.querySelector('.jk-gps-large-dialog');if(existing?.dataset.hikeDate===date){clean();return;}
  const visit=[...parent.querySelectorAll('.visit')].find(v=>visitDate(v)===date&&!v.classList.contains('ux-deleted-visit'));
  const map=visit?.querySelector('.hike-map,.tranggle-gps-map');if(!map||!window.JKGpsMapActions?.open)return;
   const top=parent.scrollTop;
   clean();window.JKGpsMapActions.open(map,form.querySelector('button'));
   parent.scrollTo({top,behavior:'instant'});
 }
 observer=new MutationObserver(attempt);observer.observe(parent,{childList:true,subtree:true});window.addEventListener('jk-gps-map-ready',attempt);parent.addEventListener('close',clean);form.elements.hikeDate?.addEventListener('change',clean);
 timer=setTimeout(()=>{if(finished)return;clean();if(!form.isConnected)return;const note=el('p','선택한 산행일에 연결된 GPS 지도를 자동으로 열지 못했습니다. 수정은 계속할 수 있습니다.','ux-help ux-gps-auto-status');note.setAttribute('role','status');form.querySelector('.ux-form-grid')?.before(note);},8000);
 requestAnimationFrame(attempt);
}
function renderForm(box,kind,rec,{selectedDate='',placeOnly=false}={}){
 const parent=box.parentElement;
 sessionToken=window.JKOwnerSession?.getToken()||sessionToken;
 const values=infoOf(kind,rec,placeOnly?(datesOf(kind,rec,parent)[0]||''):selectedDate);
 const form=el('form',null,'ux-form');form.autocomplete='off';
 const task=placeOnly?'장소 공통 정보 수정':selectedDate?selectedDate+' 산행 기록 수정':'산행 기록 추가';
 const heading=el('h3',(rec.name||rec.island)+' · '+task);
 heading.tabIndex=-1;
 form.append(heading);
 if(!placeOnly)form.append(gpsCompanionButton(box,kind,rec,form));
 const formFields=fieldsFor(values).filter(([field])=>placeOnly!==(field==='hikeDate'||visitFields.includes(field)));
 const grid=el('div',null,'ux-form-grid');formFields.forEach(f=>grid.append(fieldNode(f,values[f[0]])));
 const dateInput=grid.querySelector('[name="hikeDate"]');
 if(dateInput)dateInput.readOnly=Boolean(selectedDate);
 const label=el('label','GitHub 개인 액세스 토큰 (관리자 전용)','ux-full');
 const tokenInput=el('input');tokenInput.type='password';tokenInput.name='token';tokenInput.autocomplete='new-password';tokenInput.placeholder=sessionToken?'현재 탭에서 연결된 토큰이 있습니다':'Fine-grained token — Contents 읽기/쓰기 권한';
 label.append(tokenInput);grid.append(label);
 form.append(grid,el('p','관리자 메뉴에서 연결한 토큰은 현재 탭에서 작업 종료까지 사용합니다. 다른 사람에게 공유하지 마세요. 사진은 ‘사진 갤러리’에서 따로 관리합니다.','ux-help'));
 const actions=el('div',null,'ux-actions'),save=el('button','GitHub에 저장','ux-save-btn'),cancel=el('button','취소','ux-cancel-btn');
 let hasSaved=false;
 const backToSummary=()=>{
  parent.querySelector('.jk-gps-large-dialog')?.dispatchEvent(new Event('jk-gps-close'));
  parent.querySelector('.jk-gpx-companion-window')?.remove();
  renderSummary(box,kind,rec);
 };
 const leaveEditor=()=>{
  if(save.disabled)return;
  const url=new URL(location.href);
  if(kind==='mountains'&&url.searchParams.get('edit')==='1'){
   const originalDetail=url.searchParams.get('alpsDetail');
   if(url.searchParams.get('returnTo')==='alps'&&originalDetail){
    const destination=new URL('yeongnam-alps.html',url);
    destination.searchParams.set('detail',originalDetail);
    destination.searchParams.set('summit',url.searchParams.get('alpsFilter')||'전체');
    if(selectedDate)destination.searchParams.set('date',selectedDate);
    location.replace(destination.href);
    return;
   }
   url.searchParams.delete('edit');
   history.replaceState(history.state,'',url);
  }
  backToSummary();
  if(hasSaved)box.append(savedNotice());
  const previous=[...box.querySelectorAll('.ux-date-record')].find(card=>card.dataset.hikeDate===selectedDate);
  if(previous)revealRecordPart(previous.querySelector('h4'));
  else parent.scrollTo({top:0,behavior:'instant'});
 };
 save.type='submit';cancel.type='button';cancel.onclick=leaveEditor;
 actions.append(save,cancel);
 const notice=el('div','','ux-status');notice.setAttribute('role','status');form.append(actions,notice);
 form.addEventListener('input',e=>{if(e.target!==tokenInput&&notice.classList.contains('ux-save-success')){notice.classList.remove('ux-save-success');notice.textContent='변경한 내용은 GitHub에 다시 저장해 주세요.';}});
 const removal=el('section',null,'ux-delete-tools'),removeTitle=el('h4'),remove=el('button','삭제','ux-delete-btn');
 const updateRemoval=()=>{
  removal.hidden=!selectedDate;
  removeTitle.textContent=selectedDate+' 산행 기록 삭제';
 };
 const setBusy=busy=>{save.disabled=cancel.disabled=remove.disabled=busy;};
 remove.type='button';
 remove.onclick=async()=>{
  const date=selectedDate;
  if(!date||save.disabled)return;
  const token=tokenInput.value.trim()||window.JKOwnerSession?.getToken()||sessionToken;
  if(!token){status(notice,'관리자 메뉴에서 연결 인증을 해주세요.',true);return;}
  if(!confirm(date+' 산행 기록을 삭제하시겠습니까?\n상세 정보의 삭제한 산행 기록에서 복원할 수 있습니다.'))return;
  setBusy(true);tokenInput.value='';status(notice,'선택한 산행 기록을 삭제하는 중입니다.');
  try{
   await saveToGitHub(kind,rec,{},token,{date,hide:true});
   backToSummary();
   box.append(el('p',date+' 기록을 삭제했습니다. 다른 기기에는 배포 후 반영됩니다.','ux-status'));
  }catch(e){status(notice,'삭제하지 못했습니다: '+e.message,true);setBusy(false);}
 };
 if(!placeOnly){removal.append(removeTitle,remove);updateRemoval();form.append(removal);}
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(save.disabled)return;
  const formdata=new FormData(form),changes={};
  const date=placeOnly?'':selectedDate||dateInput.value;
  if(!placeOnly&&!isDate(date)){status(notice,'산행일을 입력해 주세요.',true);dateInput.focus();return;}
  if(!selectedDate&&date&&(datesOf(kind,rec,parent).includes(date)||hiddenDates(kind,rec).includes(date))){status(notice,'이미 등록된 날짜입니다. 해당 날짜에서 수정하거나 복원해 주세요.',true);return;}
  for(const [field,,type] of formFields){
   if(field==='hikeDate')continue;
   let v=String(formdata.get(field)||'').trim();
   if(v===String(values[field]??''))continue;
   if(type==='number'&&v!==''){
    const n=Number(v);if(!validNumber(n)){status(notice,'숫자 항목은 0 이상, 15000 이하로 입력해 주세요.',true);return}v=n;
   }
   if(type==='url'&&v!==''&&!/^https:\/\/[^\s]+$/i.test(v)){status(notice,'산행기 주소는 https://로 시작해야 합니다.',true);return}
   changes[field]=v;
  }
  const isNew=!selectedDate&&Boolean(date);
  if(!isNew&&!Object.keys(changes).length){status(notice,'변경한 내용이 없습니다.');return;}
  const entered=String(formdata.get('token')||'').trim();if(entered)sessionToken=entered;
  if(!sessionToken){status(notice,'GitHub 저장용 토큰을 입력해야 합니다. 토큰 없이 공개 사이트에 저장할 수 없습니다.',true);return}
  setBusy(true);status(notice,'GitHub에 산행 정보를 저장하는 중입니다.');
  try{await saveToGitHub(kind,rec,changes,sessionToken,{date,isNew});
   hasSaved=true;tokenInput.value='';selectedDate=date;
   if(dateInput){dateInput.value=date;dateInput.readOnly=true;updateRemoval();}
   if(form.isConnected){parent.dataset.uxEditDate=date;applyVisibility(parent,kind,rec);}
   Object.assign(values,infoOf(kind,rec,placeOnly?(datesOf(kind,rec,parent)[0]||''):date));
   notice.classList.add('ux-save-success');notice.style.removeProperty('color');notice.textContent=savedMessage;
   setBusy(false);cancel.textContent='상세 정보 보기';notice.scrollIntoView({block:'nearest',behavior:'smooth'});
  }catch(error){status(notice,`저장하지 못했습니다: ${error.message}`,true);setBusy(false);}
 });
 releaseDatedVisits(box,true);
 parent.dataset.uxEditDate=selectedDate;
 editorExits.set(parent,leaveEditor);
 labelDetailReturn(parent,true);
 applyVisibility(parent,kind,rec);
 box.replaceChildren(form);
 heading.focus({preventScroll:true});
 parent.scrollTo({top:0,behavior:'instant'});
 if(!parent.matches('dialog'))heading.scrollIntoView({block:'nearest',behavior:'instant'});
 if(selectedDate&&(!rec.listDetail||kind==='other'&&visitOn(kind,rec,selectedDate)?.gpsRecords?.length))openGpsAlongsideEditor(form,box);
}
const activePanels=new Map();
function visitDate(section){const text=section.querySelector('h3')?.textContent||'';const m=text.match(/^(\d{4})[.-](\d{2})[.-](\d{2})/);return m?m.slice(1).join('-'):'';}
function applyVisibility(parent,kind,rec){
 const hidden=hiddenDates(kind,rec),editDate=parent.getAttribute('data-ux-edit-date');
 for(const section of parent.querySelectorAll('.visit')){
  const date=visitDate(section);
  section.classList.toggle('ux-deleted-visit',hidden.includes(date));
  section.classList.toggle('ux-edit-hidden-visit',editDate!==null&&(!editDate||editDate!==date));
 }
 const subtitle=parent.querySelector('#dialogSubtitle');
 if(subtitle){
  const count=datesOf(kind,rec,parent).length;
  const text=subtitle.textContent.replace(/산행기록 \d+회/,'산행기록 '+count+'회');
  if(text!==subtitle.textContent)subtitle.textContent=text;
 }
}
function refreshVisibility(){refreshCards();for(const [parent,{kind,rec}]of activePanels)applyVisibility(parent,kind,rec);}
function renderTrash(box,kind,rec){const dates=hiddenDates(kind,rec);if(!dates.length)return;const trash=el('details',null,'ux-delete-tools');trash.append(el('summary','삭제한 산행 기록 · '+dates.length+'건'));for(const date of dates){const row=el('div',null,'ux-restore-row'),restore=el('button','복원');restore.type='button';restore.onclick=async()=>{const token=window.JKOwnerSession?.getToken()||sessionToken;if(!token){alert('관리자 메뉴에서 먼저 연결 인증을 해주세요.');return;}restore.disabled=true;try{await saveToGitHub(kind,rec,{},token,{date,hide:false});renderSummary(box.closest('.ux-record-panel')||box,kind,rec);}catch(e){alert('복원하지 못했습니다: '+e.message);restore.disabled=false;}};row.append(el('span',date+' 산행'),restore);trash.append(row);}box.append(trash);}
function refreshCards(){const source=document.getElementById('mountain-data'),cards=document.getElementById('cards');if(!source||!cards)return;let data;try{data=JSON.parse(source.textContent);}catch{return;}for(const card of cards.querySelectorAll('.card')){const id=Number(card.querySelector('.id')?.textContent),rec=data.find(m=>m.no===id);if(!rec)continue;const count=datesOf('mountains',rec).length;for(const badge of card.querySelectorAll('.pill'))if(/^산행 \d+회$/.test(badge.textContent)&&badge.textContent!=='산행 '+count+'회')badge.textContent='산행 '+count+'회';card.setAttribute('aria-label',rec.name+' 산행 기록 '+count+'회 자세히 보기');}}
const cards=document.getElementById('cards');if(cards)new MutationObserver(refreshCards).observe(cards,{childList:true,subtree:true});ready.then(refreshCards);
const css=el('style');css.textContent='.ux-reference-info{margin:12px 0;padding:14px 16px;border:1px solid #bca57c;border-radius:10px;background:#f7f0e2;color:#303e2c}.ux-reference-info h4{margin:0 0 8px}.ux-reference-info p{margin:8px 0;line-height:1.7}.ux-reference-info a{color:#28556a;text-decoration:underline}.ux-reference-route{font-weight:700}.ux-deleted-visit{display:none!important}body:not(.jk-owner-mode) .ux-delete-tools{display:none!important}.ux-delete-tools{margin-top:18px;padding:15px;border:1px solid #be947b;border-radius:10px;background:#fff8ef}.ux-delete-tools h4{margin:0 0 8px}.ux-delete-tools p{font-size:13px}.ux-delete-tools label{display:block;font-weight:700}.ux-delete-tools select{display:block;width:100%;margin:8px 0;padding:10px;border:1px solid #b7a383;border-radius:7px;background:#fffdf8;color:#303a2c}.ux-delete-tools button{border:1px solid #aa7460;border-radius:20px;padding:9px 18px;background:#fff0e5;color:#823c28;font-weight:700;cursor:pointer}.ux-delete-tools .ux-delete-btn{display:block;margin-left:auto;background:#873e2b;color:#fff}.ux-restore-row{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:10px}';document.head.append(css);
function show(kind,rec,parent,selectedDate){
 if(!rec||!parent)return;
 editorExits.delete(parent);
 delete parent.dataset.uxEditDate;
 parent.dataset.galleryAlbum=albumOf(kind,rec);
 if(parent.matches('dialog')&&!activePanels.has(parent)){
  const leave=e=>{
   const exit=editorExits.get(parent);
   if(!exit)return;
   e.preventDefault();e.stopImmediatePropagation();exit();
  };
  parent.addEventListener('click',e=>{
   const button=e.target.closest?.('#close,.jk-list-hike-close,.jk-bottom-close > button');
   if(button?.closest('dialog')===parent)leave(e);
  },true);
  parent.addEventListener('cancel',leave);
 }
 activePanels.get(parent)?.observer.disconnect();
 for(const n of parent.querySelectorAll('.ux-record-panel')){releaseDatedVisits(n,false);n.remove();}
 const observer=new MutationObserver(()=>{
  applyVisibility(parent,kind,rec);
  if(!box.isConnected||box.querySelector('form')||!box.dataset.summaryFingerprint)return;
  const values=summaryValues(box,kind,rec);
  if(box.dataset.summaryFingerprint!==JSON.stringify(values))renderSummary(box,kind,rec,values);
  else{groupDatedVisits(box);updateMapButtons(box);}
 });
 observer.observe(parent,{childList:true,subtree:true});activePanels.set(parent,{kind,rec,observer});
 const box=el('section','산행 정보를 불러오는 중입니다.','ux-record-panel');
 box.setAttribute('aria-label','산행 정보 추가와 수정');
 const head=parent.querySelector('.dhead');
 if(head)head.insertAdjacentElement('afterend',box);else parent.append(box);
 if(parent.matches('dialog')){
  parent.classList.add('jk-hike-record-window');
  parent.querySelector('#close,.jk-list-hike-close')?.focus({preventScroll:true});
 }
 parent.scrollTo({top:0,behavior:'instant'});
 ready.then(()=>{
   if(!box.isConnected||parent.matches('dialog:not([open])'))return;
  const editRequested=kind==='mountains'&&isDate(selectedDate)&&new URLSearchParams(location.search).get('edit')==='1';
  if(editRequested&&datesOf(kind,rec,parent).includes(selectedDate)){
   const openEdit=()=>{
    if(!box.isConnected||!parent.open||!window.JKOwnerSession?.getToken()||box.querySelector('form'))return false;
    renderForm(box,kind,rec,{selectedDate});
    return true;
   };
   if(openEdit())return;
   window.addEventListener('jk-owner-connected',openEdit,{once:true});
   parent.addEventListener('close',()=>window.removeEventListener('jk-owner-connected',openEdit),{once:true});
  }
  renderSummary(box,kind,rec);applyVisibility(parent,kind,rec);
   const selectedHeading=isDate(selectedDate)&&box.querySelector('.ux-course-dates')&&
    box.querySelector('.ux-date-record[data-hike-date="'+selectedDate+'"]>h4');
   if(selectedHeading)revealRecordPart(selectedHeading);
   else parent.scrollTo({top:0,behavior:'instant'});
 });
}
const summaryStyle=el('style');summaryStyle.textContent=`
 .ux-edit-hidden-visit{display:none!important}
 .ux-date-record+.ux-date-record{margin-top:16px;padding-top:12px;border-top:1px solid #dfd2be}
 dialog .ux-date-record+.ux-date-record{border-top:2px solid #2e6eab}
 .ux-record-panel .ux-date-record>h4{margin:8px 0 0;color:inherit;font-size:16px;scroll-margin-top:76px}
 dialog .ux-record-panel .ux-date-record>h4{font-size:18px;line-height:1.5}
 .ux-date-record>.ux-actions{align-items:center}
 .ux-date-content>.visit>h3:first-child{display:none}
 .ux-date-content>.visit:first-child{border-top:0;padding-top:0!important}
 .ux-date-record .ux-date-map-button{align-self:center;border:1px solid #9bc0d0;border-radius:25px;background:#295570;color:#f8fcff;padding:7px 12px;min-height:34px;cursor:pointer;font:inherit;font-weight:700}
 .ux-date-record .ux-date-map-button:disabled{background:#f0e8db;color:#625a4c;border-color:#cdc1ab;cursor:default}
 dialog .visit :is(.hike-map,.tranggle-gps-map,.shealth-reference img,.tranggle-reference img){scroll-margin-top:76px}
 .ux-course-dates{display:flex;align-items:center;flex-wrap:wrap;gap:6px 8px;margin:12px 0;font-size:14px}
 .ux-course-dates>span{font-weight:700}
 .ux-course-dates>button{padding:4px 10px;border:1px solid #bba47d;border-radius:8px;background:#f6eedb;color:#344831;cursor:pointer;font:inherit}
 .ux-record-panel .ux-status.ux-save-success{color:#064fbc!important;background:#eaf2ff!important;border:1px solid #4878bd;border-radius:8px;padding:10px 12px;font-weight:700;line-height:1.6;white-space:normal;overflow-wrap:anywhere}
`;document.head.append(summaryStyle);
window.HikeRecords={
 show,
 read:(kind,record,date)=>ready.then(()=>infoOf(kind,record,date)),
 dates:(kind,record)=>ready.then(()=>datesOf(kind,record))
};
})();
