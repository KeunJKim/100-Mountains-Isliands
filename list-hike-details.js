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
const gpsPath=u=>u&&/^(?:gpx-[\w-]+|yeongchuksan-\d{8}|tranggle-records)\.html$/.test(u.pathname.split('/').pop());
const datePattern=/^\d{4}-\d{2}-\d{2}$/;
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
async function relatedEntries(card,{kind,data}){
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
async function gpsRecord(url,data){
 if(!gpsPath(url))return data;
 const file=url.pathname.split('/').pop();
 if(file==='tranggle-records.html'){
  const date=url.searchParams.get('date'),album=url.searchParams.get('album');
  const supplements=await json('tranggle-supplements.json').catch(()=>null);
  const item=supplements?.records?.find(x=>(x.albumId||'m-'+x.mountainNo)===album&&x.date===date);
  if(!item)return data;
  return {...data,...item,distanceKm:item.gps?.distanceKm??item.distanceKm,duration:item.gps?.elapsed||item.totalDuration||item.duration,gain:item.cumulativeElevationM};
 }
 const doc=await page(file).catch(()=>null),payload=doc?.getElementById('gpx-payload')?.textContent;
 if(!payload)return data;
 try{return {...data,...JSON.parse(payload).record};}catch{return data;}
}
async function sourceVisit(kind,data){
 const post=isPost(kind,data),date=recordDate(kind,data),storageNo=(post?'post-':'')+data.id;
 const href=local(post?data.related:data.filename||data.url);
 if(gpsPath(href)&&kind==='alps')href.searchParams.set('returnTo','alps');
 const gpsUrls=gpsPath(href)?[href.href]:[];
 if(post)return {...publishedVisit(data),storageNo,gpsUrls,postId:data.id};
 const stats=await gpsRecord(href,data);
 const recordKey=String(data.id).replace(/^ramblr-/,''),albumId=data.albumId||href?.searchParams.get('album')||(/^\d+$/.test(recordKey)?'o-'+recordKey:'');
 return {...visit(stats,date),storageNo,gpsUrls,albumId};
}
async function assemble(card,entry){
 const {kind,data}=entry,records=await relatedEntries(card,entry);
 const dated=new Map();
 for(const item of await Promise.all(records.map(record=>sourceVisit(kind,record)))){
  const existing=dated.get(item.date);
  if(!existing){dated.set(item.date,item);continue;}
  existing.gpsUrls=[...new Set([...existing.gpsUrls,...item.gpsUrls])];
  existing.albumId||=item.albumId;
  existing.postId||=item.postId;
 }
 const visits=[...dated.values()];
 const details={no:visits[0].storageNo,name:data.place||data.title,visits,listDetail:true,introduction:data.summary||''};
 if(kind==='alps'&&data.summits?.length===1)details.height=alpsSummits[data.summits[0]];
 return details;
}
const dialog=make('dialog'),header=make('header'),heading=make('h2'),close=make('button','닫기 ×'),status=make('p');
dialog.className='jk-list-hike-dialog';heading.id='jk-list-hike-title';dialog.setAttribute('aria-labelledby',heading.id);
close.type='button';close.className='jk-list-hike-close';close.onclick=()=>dialog.close();
status.setAttribute('role','status');header.append(heading,close);dialog.append(header,status);document.body.append(dialog);
let openVersion=0;
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
async function open(card){
 const entry=entries.get(card);if(!entry)return;
 if(entry.kind==='alps'&&Number.isInteger(entry.data.mountain)){
  const destination=new URL('mountains.html',location.href);
  destination.searchParams.set('mountain',entry.data.mountain);
  destination.searchParams.set('returnTo','alps');
  if(datePattern.test(entry.data.date))destination.searchParams.set('date',entry.data.date);
  location.href=destination.href;
  return;
 }
 const version=++openVersion;
 dialog.querySelector('.ux-record-panel')?.remove();
 heading.textContent=entry.data.title||entry.data.place||'산행 상세';
 status.hidden=false;status.textContent='산행 정보를 불러오는 중입니다.';
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;close.focus();
 try{
  const details=await assemble(card,entry);
  if(version!==openVersion||!dialog.open)return;
  status.hidden=true;
  window.HikeRecords.show(entry.kind,details,dialog,recordDate(entry.kind,entry.data));
 }catch(e){if(version===openVersion&&dialog.open)status.textContent=e.message+' 창을 닫고 다시 열어 주세요.';}
}
window.JKListHikes={
 bind:(card,kind,data)=>entries.set(card,{kind,data}),
 has:card=>entries.has(card),
 hasCourse:(card,href)=>{
  const entry=entries.get(card);
  return Boolean(href||entry?.data.filename||publishedVisit(entry?.data||{}).route);
 },
 open
};
})();
