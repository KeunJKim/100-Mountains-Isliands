/* 명산외산행 지도와 날짜별 상세창에서 같은 GPS 경로를 표시합니다. */
(() => {
 'use strict';
 const leafletCdn='https://unpkg.com/leaflet@1.9.4/dist/leaflet';
 let loading;
 function leaflet(){
  if(window.L)return Promise.resolve(window.L);
  if(!loading){
   if(!document.querySelector('link[href*="leaflet.css"]')){
    const css=document.createElement('link');css.rel='stylesheet';css.href=leafletCdn+'.css';document.head.append(css);
   }
   loading=new Promise((resolve,reject)=>{
    const script=document.createElement('script');script.src=leafletCdn+'.js';
    script.onload=()=>window.L?resolve(window.L):reject(Error('지도 라이브러리를 불러오지 못했습니다.'));
    script.onerror=()=>{script.remove();reject(Error('지도 라이브러리를 불러오지 못했습니다.'));};
    document.head.append(script);
   }).catch(error=>{loading=null;throw error;});
  }
  return loading;
 }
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
 const valid=p=>Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1])&&Math.abs(p[0])<=90&&Math.abs(p[1])<=180;
 const paths=payload=>(payload?.routes||[]).map(line=>typeof line==='string'?decode(line):line)
  .filter(Array.isArray).map(line=>line.filter(valid)).filter(line=>line.length);
 function view(host){
  let map,layer,observer,bounds,version=0,closed=false;
  function fit(){if(bounds)map.fitBounds(bounds,{padding:[22,22],maxZoom:16,animate:false});}
  return {
   async show(routes){
    const current=++version,L=await leaflet();
    if(closed||version!==current)return;
    if(!map){
     host.replaceChildren();
     map=L.map(host,{scrollWheelZoom:true,zoomAnimation:false});
     layer=L.layerGroup().addTo(map);
     L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
      attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
     }).addTo(map);
     observer=new ResizeObserver(()=>{map.invalidateSize({pan:false});fit();});
     observer.observe(host);
    }
    layer.clearLayers();
    const points=routes.flat();
    if(!points.length){bounds=null;map.setView([36.3,127.8],7,{animate:false});return;}
    for(const line of routes)if(line.length>1)L.polyline(line,{color:'#086ab5',weight:4}).addTo(layer);
    L.circleMarker(points[0],{radius:6,color:'#147348',fillOpacity:.9}).bindTooltip(points.length===1?'기록 지점':'출발').addTo(layer);
    if(points.length>1)L.circleMarker(points.at(-1),{radius:6,color:'#ad591c',fillOpacity:.9}).bindTooltip('도착').addTo(layer);
    bounds=L.latLngBounds(points);
    fit();
   },
   destroy(){
    if(closed)return;
    closed=true;
    observer?.disconnect();
    map?.remove();
   }
  };
 }
 window.JKOtherRouteMap={paths,view};
})();
