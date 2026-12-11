/* 목록별 산행 상세를 공통 날짜별 기록 편집기에 연결합니다. */
(() => {
'use strict';
const entries=new WeakMap(),requests=new Map();
const alpsSummits={가지산:1241,운문산:1188,천황산:1189,재약산:1108,간월산:1069,신불산:1159,영축산:1081,고헌산:1034,문복산:1015,능동산:983,배내봉:966};
const make=(tag,text)=>{const node=document.createElement(tag);if(text)node.textContent=text;return node;};
const fetchOnce=(path,read)=>{
 if(!requests.has(path))requests.set(path,fetch(path,{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('기록을 불러오지 못했습니다.');return read(r);}).catch(error=>{requests.delete(path);throw error;}));
 return requests.get(path);
};
const json=path=>fetchOnce(path,r=>r.json());
const page=path=>fetchOnce(path,async r=>new DOMParser().parseFromString(await r.text(),'text/html'));
const mountainCatalog=()=>fetchOnce('mountains.html',async r=>{
 const doc=new DOMParser().parseFromString(await r.text(),'text/html');
 return JSON.parse(doc.getElementById('mountain-data').textContent);
});
const gpsPath=u=>u&&/^(?:gpx-[\w-]+|yeongchuksan-\d{8}|tranggle-records)\.html$/.test(u.pathname.split('/').pop());
const datePattern=/^\d{4}-\d{2}-\d{2}$/;
async function tranggleRecord(album,date){
 if(!album||!datePattern.test(date))return;
 const supplements=await json('tranggle-supplements.json').catch(()=>null);
 return supplements?.records?.find(item=>(item.albumId||'m-'+item.mountainNo)===album&&item.date===date);
}
function local(value){
 if(!value)return null;
 const url=new URL(value,location.href);
 return url.origin===location.origin?url:null;
}
function visit(record,date){
 const route=record.course||record.route||'';
 return {date,
  route:/미확인|확인 중|램블러 원본 제목/.test(route)?'':route,
  distanceKm:record.distanceKm,duration:record.duration||record.elapsed,
  elevationGainM:record.gain,start:record.start||record.startName,parking:record.parking};
}
function publishedVisit(post){
 const line=label=>(post.body||'').match(new RegExp('^(?:실제\\s*)?'+label+'\\s*[|｜:：]\\s*(.+)$','m'))?.[1]?.trim();
 const distance=line('GPS\\s*거리')?.match(/([\d,.]+)\s*km/i)?.[1];
 return {date:post.hikeDate||'',route:line('산행\\s*코스')||'',distanceKm:distance?Number(distance.replaceAll(',','')):undefined,duration:line('기록\\s*시간')};
}
const isPost=(kind,data)=>kind==='overseas'||(kind==='other'&&data.category==='other'&&!data.url);
const recordDate=(kind,data)=>(isPost(kind,data)?data.hikeDate:data.date)||'';
const placeKey=value=>String(value||'').normalize('NFKC').trim().replace(/\s+/g,' ');
async function relatedEntries(card,{kind,data,group}){
 if(group)return group.records;
 if(!datePattern.test(recordDate(kind,data)))return [data];
 if(kind==='alps'){
  if(data.summits?.length!==1)return [data];
  const [summit]=data.summits;
  const list=await json('yeongnam-alps.json').catch(()=>[]);
  return [data,...list.filter(item=>item.id!==data.id&&!item.mountain&&item.summits?.length===1&&item.summits[0]===summit&&datePattern.test(item.date))];
 }
 const place=placeKey(data.place);
 if(!place||place==='일상')return [data];
 const list=kind==='other'?card.closest('#list'):card.closest('#overseas-list');
 const peers=[...(list?.querySelectorAll(kind==='other'?'a.card':'.trek-card')||[])]
  .filter(node=>!node.hidden&&!node.closest('.other-record-item[hidden]')).map(node=>entries.get(node));
 return [data,...peers.filter(entry=>entry?.kind===kind&&entry.data.id!==data.id&&placeKey(entry.data.place)===place&&datePattern.test(recordDate(kind,entry.data))).map(entry=>entry.data)];
}
async function gpsPayload(value){
 const url=local(value);
 if(!gpsPath(url))return null;
 const file=url.pathname.split('/').pop();
 if(file==='tranggle-records.html'){
  const date=url.searchParams.get('date'),album=url.searchParams.get('album');
  const item=await tranggleRecord(album,date);
  if(!item)return null;
  return {routes:item.gps?.routes||[],record:{...item,distanceKm:item.gps?.distanceKm??item.distanceKm,duration:item.gps?.elapsed||item.totalDuration||item.duration,gain:item.cumulativeElevationM}};
 }
 const doc=await page(file).catch(()=>null),payload=doc?.getElementById('gpx-payload')?.textContent;
 if(!payload)return null;
 try{return JSON.parse(payload);}catch{return null;}
}
async function sourceVisit(kind,data){
 const post=isPost(kind,data),date=recordDate(kind,data),storageNo=(post?'post-':'')+data.id;
 const href=local(post?data.related:data.filename||data.url);
 const recordKey=String(data.id).replace(/^ramblr-/,'');
 const albumId=data.albumId||href?.searchParams.get('album')||(data.mountain?'m-'+data.mountain:/^\d+$/.test(recordKey)?'o-'+recordKey:'');
 let recoveredGps=null;
 if((kind==='alps'&&data.kind==='photo'||kind==='other'&&Array.isArray(data.photos))&&!gpsPath(href)){
  const recovered=await tranggleRecord(albumId,date);
  if(recovered?.gps?.routes?.some(route=>route.length>1)){
   recoveredGps=new URL('tranggle-records.html',location.href);
   recoveredGps.searchParams.set('album',albumId);
   recoveredGps.searchParams.set('date',date);
   recoveredGps.searchParams.set('returnTo',kind);
  }
 }
 const sourceUrls=typeof data.source==='string'&&data.source.startsWith('https://')?[data.source]:[];
 if(kind==='alps'&&Number.isInteger(data.mountain)&&href){
  href.searchParams.set('returnTo','alps');
  href.searchParams.set('date',date);
  const mountain=(await mountainCatalog().catch(()=>[])).find(item=>item.no===data.mountain);
  const values=mountain?await window.HikeRecords.read('mountains',mountain,date):{};
  const editUrl=new URL(href),gpsUrls=recoveredGps?[recoveredGps.href]:[];
  editUrl.searchParams.set('edit','1');
  if(href.searchParams.has('record')){
   href.searchParams.set('section','course');
   gpsUrls.push(href.href);
  }
  return {...values,date,storageNo,sourceUrls,editUrl:editUrl.href,albumId,gpsUrls};
 }
 if(gpsPath(href)&&(kind==='alps'||kind==='other'))href.searchParams.set('returnTo',kind);
 const gps=gpsPath(href)?href:recoveredGps;
 const payload=await gpsPayload(gps);
 const gpsDate=payload?.record?.date;
 const gpsUrls=gps&&(kind!=='other'||!gpsDate||gpsDate===date)?[gps.href]:[];
 const routes=kind==='other'&&gpsUrls.length?window.JKOtherRouteMap?.paths(payload):null;
 const gpsRecords=routes?.length?[{...payload.record,routes,url:gps.href,elapsed:payload.record?.elapsed||payload.record?.duration||data.duration}]:[];
 if(post)return {...publishedVisit(data),storageNo,gpsUrls,gpsRecords,postId:data.id};
 const stats={...data,...payload?.record};
 const photoAlbumId=data.kind==='photo'||Array.isArray(data.photos)?albumId:'';
 return {...visit(stats,date),storageNo,gpsUrls,gpsRecords,albumId,photoAlbumId,sourceUrls};
}
async function assemble(card,entry){
 const {kind,data,group}=entry,records=await relatedEntries(card,entry);
 const dated=new Map();
 for(const item of await Promise.all(records.map(record=>sourceVisit(kind,record)))){
  if(kind==='alps'&&group?.name&&item.editUrl){
   const edit=new URL(item.editUrl);
   edit.searchParams.set('alpsDetail',group.name);
   edit.searchParams.set('alpsFilter',group.filter);
   item.editUrl=edit.href;
  }
  const existing=dated.get(item.date);
  if(!existing){dated.set(item.date,item);continue;}
  existing.gpsUrls=[...new Set([...existing.gpsUrls,...item.gpsUrls])];
  const mapped=new Map([...(existing.gpsRecords||[]),...(item.gpsRecords||[])].map(record=>[record.url,record]));
  existing.gpsRecords=[...mapped.values()];
  existing.sourceUrls=[...new Set([...(existing.sourceUrls||[]),...(item.sourceUrls||[])])];
  existing.albumId||=item.albumId;
  existing.photoAlbumId||=item.photoAlbumId;
  existing.postId||=item.postId;
  existing.editUrl||=item.editUrl;
  for(const key of ['route','distanceKm','duration','start','parking','elevationGainM']){
   if(existing[key]==null||existing[key]==='')existing[key]=item[key];
  }
 }
 const visits=[...dated.values()];
 const details={no:group?.storageNo||visits[0].storageNo,name:group?.name||data.place||data.title,visits,listDetail:true,introduction:group?.summary||data.summary||'',albumId:group?.albumId};
 if(kind==='alps')details.height=alpsSummits[group?.name||(data.summits?.length===1?data.summits[0]:'')];
 return details;
}
const dialog=make('dialog'),header=make('header'),heading=make('h2'),close=make('button','닫기 ×'),status=make('p');
dialog.className='jk-list-hike-dialog';heading.id='jk-list-hike-title';dialog.setAttribute('aria-labelledby',heading.id);
close.type='button';close.className='jk-list-hike-close';close.onclick=()=>dialog.close();
status.setAttribute('role','status');header.append(heading);
if(document.body.matches('.jk-other-hikes, .jk-alps-records')){
 close.setAttribute('data-jk-editor-close','');
 dialog.append(close);
}else header.append(close);
dialog.append(header,status);document.body.append(dialog);
let removeMaps=()=>{};
dialog.addEventListener('close',()=>removeMaps());
function attachOtherMaps(visits,place){
 const cleanup=[];
 const previews=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(!entry.isIntersecting)continue;
   previews.unobserve(entry.target);
   prepare.get(entry.target)();
  }
 });
 const prepare=new WeakMap();
 for(const visit of visits){
  if(!datePattern.test(visit.date)||!visit.gpsRecords?.length)continue;
  const section=make('section');
  section.className='visit jk-other-map-visit';
  section.jkGpsRecords=visit.gpsRecords;
  section.append(make('h3',visit.date+' 산행'),make('h4','GPS 이동 경로'));
  for(const gps of visit.gpsRecords){
   const host=make('div','GPS 지도를 불러오는 중입니다.');
   host.className='hike-map jk-other-inline-map';
   host.setAttribute('aria-label',visit.date+' GPS 이동 경로');
   const start=gps.routes[0][0];
   host.dataset.gpsStartLat=start[0];
   host.dataset.gpsStartLon=start[1];
   host.dataset.gpsPlace=place;
   const link=make('a','GPS 원본 기록 열기 ↗');
   link.href=gps.url;
   section.append(host,link);
   const map=window.JKOtherRouteMap.view(host);
   prepare.set(host,()=>map.show(gps.routes).catch(()=>{host.textContent='지도를 불러오지 못했습니다. GPS 원본 기록에서 확인하세요.';}));
   cleanup.push(()=>map.destroy());
   previews.observe(host);
  }
  dialog.append(section);
  cleanup.push(()=>section.remove());
 }
 return ()=>{previews.disconnect();for(const end of cleanup)end();};
}
let openVersion=0;
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
async function open(card,returnDate){
 const entry=entries.get(card);if(!entry)return;
 const mountain=entry.group?entry.group.mountain:entry.data.mountain;
 if(entry.kind==='alps'&&Number.isInteger(mountain)){
  const destination=new URL('mountains.html',location.href);
  destination.searchParams.set('mountain',mountain);
  destination.searchParams.set('returnTo','alps');
  const date=returnDate||(!entry.group?entry.data.date:'');
  if(datePattern.test(date))destination.searchParams.set('date',date);
  location.href=destination.href;
  return;
 }
 const version=++openVersion;
 removeMaps();
 dialog.querySelector('.ux-record-panel')?.remove();
 heading.textContent=entry.group?.name||entry.data.title||entry.data.place||'산행 상세';
 status.hidden=false;status.textContent='산행 정보를 불러오는 중입니다.';
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;close.focus({preventScroll:true});
 try{
  const details=await assemble(card,entry);
  if(version!==openVersion||!dialog.open)return;
  status.hidden=true;
  if(entry.kind==='other')removeMaps=attachOtherMaps(details.visits,details.name);
  window.HikeRecords.show(entry.kind,details,dialog,returnDate);
 }catch(e){if(version===openVersion&&dialog.open)status.textContent=e.message+' 창을 닫고 다시 열어 주세요.';}
}
const managedList=document.querySelector('#alps-records, #list');
const manageSection=managedList&&make('form');
let focusManagement;
if(location.pathname.endsWith('/other-hikes.html'))managedList?.addEventListener('click',event=>{
 const card=event.target.closest('a.card');
 if(!entries.has(card)||event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.target.closest('.jk-list-course-action'))return;
 event.preventDefault();
 open(card);
});
if(manageSection){
 manageSection.id='manage-hiking-records';
 manageSection.className='jk-list-hike-manager';
 manageSection.hidden=true;
 manageSection.setAttribute('data-nosnippet','');
 const title=make('h2','산행 정보 추가·수정·삭제');
 const label=make('label','산행 장소'),select=make('select'),submit=make('button','날짜별 산행 정보 열기');
 select.id='jk-managed-hiking-place';
 label.htmlFor=select.id;
 submit.type='submit';
 manageSection.append(title,label,select,submit);
 managedList.before(manageSection);

 const cards=new Map();
 function updatePlaces(){
  const selected=select.value;
  const places=[];
  for(const card of managedList.querySelectorAll('.card, .record')){
   const entry=entries.get(card);
   if(!entry||!card.getClientRects().length)continue;
   const {kind,data,group}=entry;
   const key=group?'place:'+group.name:kind+':'+data.id;
   const name=group?.name||data.place||data.title||'산행 기록';
   const date=group?'':recordDate(kind,data);
   places.push({card,key,label:[name,date].filter(Boolean).join(' · ')});
  }
  places.sort((a,b)=>a.label.localeCompare(b.label,'ko'));
  cards.clear();
  const placeholder=make('option',places.length?'장소를 선택하세요':'선택할 산행이 없습니다');
  placeholder.value='';
  select.replaceChildren(placeholder,...places.map(({card,key,label})=>{
   cards.set(key,card);
   const option=make('option',label);
   option.value=key;
   return option;
  }));
  select.disabled=!places.length;
  select.value=cards.has(selected)?selected:'';
  submit.disabled=!select.value;
 }
 select.onchange=()=>{submit.disabled=!select.value;};
 manageSection.onsubmit=event=>{
  event.preventDefault();
  const card=cards.get(select.value);
  if(card?.isConnected&&window.JKOwnerSession?.getToken())open(card);
 };
 const observe=new MutationObserver(updatePlaces);
 function enableManagement(){
  if(!manageSection.hidden||!window.JKOwnerSession?.getToken())return;
  manageSection.hidden=false;
  observe.observe(managedList,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','style']});
  updatePlaces();
  if(location.hash==='#manage-hiking-records')focusManagement();
 }
 focusManagement=()=>{
  if(!window.JKOwnerSession?.getToken())return;
  manageSection.scrollIntoView({block:'nearest'});
  if(!select.disabled)select.focus({preventScroll:true});
 };
 window.addEventListener('jk-owner-connected',enableManagement);
 enableManagement();
}
window.JKListHikes={
 bind:(card,kind,data,group)=>entries.set(card,{kind,data,group}),
 dataFor:card=>entries.get(card)?.data,
 mountainCatalog,
 has:card=>entries.has(card),
 hasCourse:(card,href)=>{
  const entry=entries.get(card);
  return Boolean(href||entry?.group?.records.some(record=>record.filename||record.mountain||gpsPath(local(record.url))||publishedVisit(record).route)||entry?.data.filename||publishedVisit(entry?.data||{}).route);
 },
 open,focusManagement,gpsPayload
};
})();
