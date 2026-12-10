/* 명산외산행의 공개 GPS 기록을 날짜별로 펼칩니다. */
(() => {
 'use strict';
 const get=id=>document.getElementById(id);
 const list=get('other-map-entries'),search=get('other-map-search'),count=get('other-map-count');
 const heading=get('other-map-selected'),status=get('other-map-status'),tools=get('other-map-tools');
 const details=get('other-map-details'),source=get('other-map-source');
 const map=window.L?.map('other-route-map',{scrollWheelZoom:true}).setView([36.3,127.8],7);
 const routeLayer=map&&L.layerGroup().addTo(map);
 if(map){
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
   attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);
  new ResizeObserver(()=>map.invalidateSize()).observe(get('other-route-map'));
 }
 let records=[],selected=null,selectionVersion=0;
 const normalize=value=>String(value||'').normalize('NFKC').toLowerCase().replace(/[-.\s]/g,'');
 const label=record=>record.place||record.title||'산행 기록';
 const isPoint=point=>Array.isArray(point)&&Number.isFinite(point[0])&&Number.isFinite(point[1])&&Math.abs(point[0])<=90&&Math.abs(point[1])<=180;
 function decode(line){
  let index=0,lat=0,lng=0;
  const route=[];
  function delta(){
   let bits=0,shift=0,part;
   do{
    if(index>=line.length||shift>30)throw Error('GPS 경로 형식을 확인할 수 없습니다.');
    part=line.charCodeAt(index++)-63;
    if(part<0||part>63)throw Error('GPS 경로 형식을 확인할 수 없습니다.');
    bits|=(part&31)<<shift;
    shift+=5;
   }while(part>=32);
   return bits&1?~(bits>>1):bits>>1;
  }
  while(index<line.length){lat+=delta();lng+=delta();route.push([lat/1e5,lng/1e5]);}
  return route;
 }
 async function select(record){
  selected=record;
  const version=++selectionVersion;
  for(const button of list.children)button.setAttribute('aria-pressed',String(button.dataset.record===record?.id));
  routeLayer?.clearLayers();
  heading.textContent=record?label(record)+' · '+record.date:'GPS 이동 경로';
  tools.hidden=!record;
  if(!record){status.textContent='목록에서 산행 날짜를 선택하세요.';map?.setView([36.3,127.8],7);return;}

  window.JKListHikes.bind(details,'other',record);
  source.href=record.filename;
  status.textContent='GPS 이동 경로를 불러오는 중입니다.';
  try{
   const payload=await window.JKListHikes.gpsPayload(record.filename);
   if(version!==selectionVersion)return;
   const routes=(payload?.routes||[]).map(line=>typeof line==='string'?decode(line):line).map(line=>line.filter(isPoint)).filter(line=>line.length>1);
   if(!routes.length){status.textContent='표시할 GPS 이동 경로가 없습니다.';return;}
   if(!map){status.textContent='지도를 불러오지 못했습니다. GPS 기록 크게 열기에서 확인하세요.';return;}
   const start=routes[0][0],finish=routes.at(-1).at(-1);
   for(const line of routes)L.polyline(line,{color:'#086ab5',weight:4}).addTo(routeLayer);
   L.circleMarker(start,{radius:6,color:'#147348',fillOpacity:.9}).bindTooltip('출발').addTo(routeLayer);
   L.circleMarker(finish,{radius:6,color:'#ad591c',fillOpacity:.9}).bindTooltip('도착').addTo(routeLayer);
   map.fitBounds(L.latLngBounds(routes.flat()),{padding:[22,22],maxZoom:16});
   const distance=payload.record?.distanceKm??record.distanceKm;
   status.textContent=Number.isFinite(distance)?'GPS 거리 '+distance+' km':'선택한 날짜의 GPS 이동 경로입니다.';
  }catch{
   if(version===selectionVersion)status.textContent='GPS 이동 경로를 불러오지 못했습니다. GPS 기록 크게 열기에서 확인하세요.';
  }
 }
 async function showDates(){
  const dates=await Promise.all(records.map(record=>window.HikeRecords.dates('other',{no:record.id,visits:[{date:record.date}]})));
  const visible=records.filter((record,index)=>dates[index].includes(record.date));
  if(selected&&!visible.includes(selected))select(null);
  const terms=search.value.trim().split(/\s+/).map(normalize).filter(Boolean);
  const matching=visible.filter(record=>{
   const text=normalize([record.place,record.title,record.date].join(' '));
   return terms.every(term=>text.includes(term));
  });
  const buttons=matching.map(record=>{
   const button=document.createElement('button'),name=document.createElement('strong'),date=document.createElement('small');
   button.type='button';
   button.dataset.record=record.id;
   button.setAttribute('aria-pressed',String(selected===record));
   name.textContent=label(record);
   date.textContent=record.date;
   button.append(name,date);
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
