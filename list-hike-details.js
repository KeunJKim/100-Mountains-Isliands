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
async function assemble(card,{kind,data}){
 const href=local(kind==='alps'?card.querySelector('a.btn')?.href:data.filename||card.href||card.querySelector('a')?.href);
 const post=kind==='overseas'||(kind==='other'&&data.category==='other'&&!data.url);
 const date=post?data.hikeDate||'':data.date||'';
 const name=(post?data.place:data.place||data.title)||data.title;
 const details={no:(post?'post-':'')+data.id,name,visits:[],listDetail:true,introduction:data.summary||''};
 if(post){
  details.postId=data.id;
  details.visits=[publishedVisit(data)];
  const related=local(data.related);
  if(gpsPath(related))details.gpsUrl=related.href;
  return {kind,details};
 }
 if(kind==='alps'&&data.mountain){
  const doc=await page('mountains.html');
  const original=JSON.parse(doc.getElementById('mountain-data').textContent).find(m=>m.no===data.mountain);
  if(!original)throw Error('연결된 명산 기록을 찾지 못했습니다.');
  details.no=original.no;details.name=original.name;details.height=original.height;
  details.visits=original.visits.some(v=>v.date===date)?original.visits:[...original.visits,{date}];
  details.summaryDate=date;
  if(href?.searchParams.has('record'))details.gpsUrl=href.href;
  else if(data.id?.startsWith('photo-')===false&&href)details.gpsUrl=href.href;
  return {kind:'mountains',details};
 }
 const stats=await gpsRecord(href,data);
 const recordKey=String(data.id).replace(/^ramblr-/,'');
 details.albumId=data.albumId||href?.searchParams.get('album')||(/^\d+$/.test(recordKey)?'o-'+recordKey:'');
 details.visits=[visit(stats,date)];
 if(kind==='alps'&&data.summits?.length===1)details.height=alpsSummits[data.summits[0]];
 if(gpsPath(href))details.gpsUrl=href.href;
 return {kind,details};
}
const dialog=make('dialog'),header=make('header'),heading=make('h2'),close=make('button','닫기 ×'),status=make('p');
dialog.className='jk-list-hike-dialog';heading.id='jk-list-hike-title';dialog.setAttribute('aria-labelledby',heading.id);
close.type='button';close.className='jk-list-hike-close';close.onclick=()=>dialog.close();
status.setAttribute('role','status');header.append(heading,close);dialog.append(header,status);document.body.append(dialog);
let openVersion=0;
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
async function open(card){
 const entry=entries.get(card);if(!entry)return;
 const version=++openVersion;
 dialog.querySelector('.ux-record-panel')?.remove();
 heading.textContent=entry.data.title||entry.data.place||'산행 상세';
 status.hidden=false;status.textContent='산행 정보를 불러오는 중입니다.';
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;close.focus();
 try{
  const {kind,details}=await assemble(card,entry);
  if(version!==openVersion||!dialog.open)return;
  status.hidden=true;
  window.HikeRecords.show(kind,details,dialog);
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
