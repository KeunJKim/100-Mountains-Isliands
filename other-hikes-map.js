/* 명산외산행의 공개 GPS 기록을 날짜별로 펼칩니다. */
(() => {
 'use strict';
 const get=id=>document.getElementById(id);
 const list=get('other-map-entries'),search=get('other-map-search'),count=get('other-map-count');
 const heading=get('other-map-selected'),status=get('other-map-status'),tools=get('other-map-tools');
 const details=get('other-map-details'),source=get('other-map-source');
 const naver=get('other-map-naver'),google=get('other-map-google');
 const map=window.JKOtherRouteMap.view(get('other-route-map'));
 let records=[],selected=null,selectionVersion=0,searchVersion=0;
 const normalize=value=>String(value||'').normalize('NFKC').toLowerCase().replace(/[-.\s]/g,'');
 const label=record=>record.place||record.title||'산행 기록';
 function overview(){map.show([]).catch(()=>{});}
 overview();
 async function select(record){
  selected=record;
  const version=++selectionVersion;
  for(const button of list.children)button.setAttribute('aria-pressed',String(button.dataset.record===record?.id));
  overview();
  heading.textContent=record?label(record)+' · '+record.date:'GPS 이동 경로';
  tools.hidden=!record;
  naver.hidden=google.hidden=true;
  if(!record){status.textContent='목록에서 산행 날짜를 선택하세요.';return;}

  window.JKListHikes.bind(details,'other',record);
  source.href=record.filename;
  status.textContent='GPS 이동 경로를 불러오는 중입니다.';
  try{
   const payload=await window.JKListHikes.gpsPayload(record.filename);
   if(version!==selectionVersion)return;
   const routes=window.JKOtherRouteMap.paths(payload);
   if(!routes.length){status.textContent='표시할 GPS 이동 경로가 없습니다.';return;}
   const [lat,lon]=routes[0][0];
   window.JKGpsMapActions.setLocationLinks(naver,google,{lat,lon},label(record)+' 출발지');
   naver.hidden=google.hidden=false;
   await map.show(routes);
   if(version!==selectionVersion)return;
   const distance=payload.record?.distanceKm??record.distanceKm;
   status.textContent=Number.isFinite(distance)?'GPS 거리 '+distance+' km':'선택한 날짜의 GPS 이동 경로입니다.';
  }catch{
   if(version===selectionVersion)status.textContent='GPS 이동 경로를 불러오지 못했습니다. GPS 기록 크게 열기에서 확인하세요.';
  }
 }
 async function showDates(){
  const version=++searchVersion;
  const dates=await Promise.all(records.map(record=>window.HikeRecords.dates('other',{no:record.id,visits:[{date:record.date}]})));
  if(version!==searchVersion)return;
  const visible=records.filter((record,index)=>dates[index].includes(record.date));
  if(selected&&!visible.includes(selected))select(null);
  const terms=search.value.trim().split(/\s+/).map(normalize).filter(Boolean);
  const matching=visible.filter(record=>{
   const text=normalize([record.place,record.title,record.date].join(' '));
   return terms.every(term=>text.includes(term));
  });
  const buttons=matching.map(record=>{
   const button=document.createElement('button'),copy=document.createElement('span');
   const name=document.createElement('strong'),date=document.createElement('small'),view=document.createElement('em');
   button.type='button';
   button.className='entry';
   copy.className='map-row-copy';
   name.className='map-row-name';
   date.className='map-row-meta';
   button.dataset.record=record.id;
   button.setAttribute('aria-pressed',String(selected===record));
   name.textContent=label(record);
   date.textContent=record.date;
   view.textContent='지도 보기 →';
   view.setAttribute('aria-hidden','true');
   copy.append(name,date);
   button.append(copy,view);
   button.onclick=()=>select(record);
   return button;
  });
  list.replaceChildren(...buttons);
  count.textContent=matching.length?'GPS 기록 '+matching.length+'건':'검색 결과가 없습니다.';
 }
 details.onclick=()=>{if(selected)window.JKListHikes.open(details,selected.date);};
 search.value='';
 search.addEventListener('input',showDates);
 window.addEventListener('pageshow',event=>{if(event.persisted&&search.value){search.value='';showDates();}});
 window.addEventListener('jk-hike-details-updated',showDates);
 window.JKOtherHikes.mapTrips().then(data=>{
  records=data.sort((a,b)=>b.date.localeCompare(a.date));
  return showDates();
 }).catch(()=>{count.textContent='GPS 기록을 불러오지 못했습니다. 새로고침해 주세요.';});
})();
