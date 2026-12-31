/* Match published hiking routes to the exact hike date shown in each article. */
(() => {
 'use strict';
 const leafletBase='https://unpkg.com/leaflet@1.9.4/dist/';
 const style=document.createElement('style');
 style.textContent=`
 .jk-blog-route{margin:22px 0;white-space:normal}
 .jk-blog-route .jk-blog-map{height:clamp(300px,49vh,470px);border:1px solid #d8c6a6;border-radius:9px;background:#f4f0e6}
 .jk-blog-route :is(.jk-blog-map,figure){margin-inline:1cm}
 .jk-blog-route figure{margin-block:0}
 .jk-blog-route figure img{display:block;max-width:100%;max-height:460px;margin-inline:auto;border-radius:9px;object-fit:contain}
 .jk-blog-route figcaption,.jk-blog-route .jk-blog-route-note{display:block;margin-top:8px;font-size:14px;line-height:1.5}
 .jk-blog-route .jk-blog-map-photo{display:block;width:140px;max-height:120px;object-fit:contain;margin-top:6px}
 .jk-blog-route .jk-blog-map-photo-links{display:flex;flex-wrap:wrap;gap:8px;margin:9px 0 5px}
 .jk-blog-route .jk-blog-photo-button{padding:5px 9px;cursor:pointer;font:inherit;color:#344c40;border:1px solid #ccd8cf;border-radius:5px;background:#fdfefa}
 .jk-blog-route .jk-blog-map-photo-button{display:block;padding:0;border:0;background:transparent;cursor:zoom-in}
 .jk-blog-route .jk-blog-pin{background:#ffbd63;border:2px solid #78470a;border-radius:50%;color:#472800;font-weight:700;text-align:center;line-height:20px}
 .jk-blog-route-choice{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 10px}
 .jk-blog-route-choice select{padding:6px 10px;font:inherit;border:1px solid #d8c6a6;border-radius:6px}
 `;
 document.head.append(style);
 let dataRequest,leafletRequest,observer,map;
 const node=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n;};
 function loadLeaflet(){
  if(window.L)return Promise.resolve(window.L);
  if(!leafletRequest)leafletRequest=new Promise((resolve,reject)=>{
   const css=node('link'),script=node('script');
   css.rel='stylesheet';css.href=leafletBase+'leaflet.css';document.head.append(css);
   script.src=leafletBase+'leaflet.js';script.onload=()=>resolve(window.L);
   script.onerror=()=>{leafletRequest=null;script.remove();css.remove();reject(new Error('Leaflet unavailable'));};
   document.head.append(script);
  });
  return leafletRequest;
 }
 function samePhoto(a,b){
  try{return new URL(a,document.baseURI).href===new URL(b,document.baseURI).href;}catch{return false;}
 }
 function referenceDate(route){
  return route.referenceTrail && /^\d{4}-\d{2}-\d{2}$/.test(route.referenceDate) ? route.referenceDate : '';
 }
 function galleryLink(post,route){
  // Some repeat visits have their own Yeongnam Alps photo album.
  if(route.gallery && route.gallery===post.recordGallery){
   const target=new URL(route.gallery,document.baseURI);
   if(target.origin===new URL(document.baseURI).origin && target.pathname===new URL('gallery.html',document.baseURI).pathname &&
      target.searchParams.get('date')===route.date && /^o-\d+$/.test(target.searchParams.get('album')))return target.href;
  }
  const album=(post.listIds||[]).find(id=>/^[mi]-\d+$/.test(id));
  if(!album)return;
  const url=new URL('gallery.html',document.baseURI);
  url.search=new URLSearchParams({group:album.startsWith('i-')?'island':'mountain',album,date:referenceDate(route)||route.date});
  return url.href;
 }
 async function draw(container,route,pins,openPhoto){
  const L=await loadLeaflet();
  if(!container.isConnected||container.closest('#article-view')?.classList.contains('hidden'))return;
  map=L.map(container,{scrollWheelZoom:true});
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
   maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);
  const line=L.polyline(route.segments,{color:'#1262a3',weight:4}).addTo(map);
  map.fitBounds(line.getBounds(),{padding:[22,22]});
  for(const pin of pins){
   const popup=node('div'),img=node('img');
   img.src=pin.src;img.alt=pin.caption;img.className='jk-blog-map-photo';
   const photoButton=node('button');photoButton.type='button';photoButton.className='jk-blog-map-photo-button';
   photoButton.setAttribute('aria-label',pin.caption+' 크게 보기');
   photoButton.append(img);photoButton.onclick=()=>openPhoto(pin);
   popup.append(node('strong',pin.caption),photoButton);
   const marker=pin.number
    ? L.marker(pin.point,{icon:L.divIcon({className:'jk-blog-pin',html:String(Number(pin.number)),iconSize:[24,24],iconAnchor:[12,12]})})
    : L.circleMarker(pin.point,{radius:7,color:'#78470a',weight:2,fillColor:'#ffbd63',fillOpacity:1});
   marker.addTo(map).bindTooltip(pin.caption).bindPopup(popup);
  }
 }
 function addRoute(section,route,post,showLight,showHeading=true){
  if(showHeading)section.append(node('h3',route.referenceTrail?'참고 등산로 지도':route.image?'산행 코스 개략도':'GPS 산행 지도'));
  if(route.image){
   const figure=node('figure'),img=node('img'),caption=node('figcaption',route.note);
   img.src=route.image;img.loading='lazy';img.alt='중계소 부근에서 가야봉 정상까지의 왕복 동선';
   figure.append(img,caption);section.append(figure);return;
  }
  const canvas=node('div');
  canvas.className='jk-blog-map';canvas.setAttribute('aria-label',route.referenceTrail?'참고 등산로와 사진 위치':'GPS 산행 경로와 사진 촬영 지점');
  section.append(canvas);
  const photos=post.photos||[];
  const pins=(Array.isArray(route.pins)?route.pins:[]).filter(pin=>pin?.src&&Array.isArray(pin.point)&&photos.some(src=>samePhoto(src,pin.src)));
  const openPhoto=pin=>{
   if(showLight)showLight(photos,photos.findIndex(src=>samePhoto(src,pin.src)));
   else window.open(pin.src,'_blank','noopener,noreferrer');
  };
  if(pins.length){
   const note=node('span',referenceDate(route)?referenceDate(route)+' 산행에서 가져온 참고 경로입니다. 숫자를 누르면 사진이 열립니다.':route.referenceTrail?'산행 메모와 공개 등산로로 그린 참고 지도입니다. 숫자를 누르면 사진이 열립니다.':'주황색 점은 사진 촬영 시각을 GPS 기록과 대조해 추정한 위치입니다. 점을 누르면 사진이 열립니다.');
   note.className='jk-blog-route-note';section.append(note);
   const links=node('div');links.className='jk-blog-map-photo-links';
   for(const pin of pins){
    const button=node('button',pin.caption+' 크게 보기');button.type='button';button.className='jk-blog-photo-button';
    button.onclick=()=>openPhoto(pin);links.append(button);
   }
   section.append(links);
  }
  const gallery=galleryLink(post,route);
  if(gallery){const link=node('a',referenceDate(route)?referenceDate(route)+' 참고 사진 모아 보기 →':'이 날짜의 사진 모아 보기 →');link.href=gallery;link.className='jk-blog-route-note';section.append(link);}
  const source=node('a',route.sourceLabel||'GPS 원본 기록 보기 ↗');
  source.className='jk-blog-route-note';source.href=route.source;source.target='_blank';source.rel='noopener noreferrer';
  section.append(source);
  const show=()=>draw(canvas,route,pins,openPhoto).catch(()=>{
   if(!canvas.isConnected)return;
   canvas.remove();
   const notice=node('span',route.referenceTrail?'지도를 불러오지 못했습니다. 아래 산행 코스를 확인하세요.':'지도를 불러오지 못했습니다. GPS 원본 기록에서 경로를 볼 수 있습니다.');
   notice.className='jk-blog-route-note';section.insertBefore(notice,source);
  });
  if(!('IntersectionObserver' in window)){void show();return;}
  const watcher=new IntersectionObserver(entries=>{
   if(entries.some(entry=>entry.isIntersecting)){watcher.disconnect();void show();}
  },{rootMargin:'240px'});
  observer=watcher;watcher.observe(canvas);
 }
 function clearMap(){
  observer?.disconnect();observer=null;map?.remove();map=null;
 }
 function addRouteChoices(section,tracks,post,showLight){
  const label=node('label','지도 날짜'),select=node('select'),panel=node('div');
  label.className='jk-blog-route-choice';
  for(const track of tracks){
   const option=node('option',track.label||track.date);
   option.value=track.date;select.append(option);
  }
  label.append(select);section.append(node('h3','GPS 산행 지도'),label,panel);
  select.value=post.hikeDate;
  function showSelected(){
   const track=tracks.find(item=>item.date===select.value);
   clearMap();panel.replaceChildren();addRoute(panel,track,post,showLight,false);
  }
  select.addEventListener('change',showSelected);
  showSelected();
 }
 window.JKBlogRoute={
  clear:clearMap,
  insert(post,body,showLight){
   if(!post.hikeDate||body.querySelector('.jk-blog-route'))return;
   const section=node('section');section.className='jk-blog-route';section.hidden=true;body.append(section);
   dataRequest??=fetch('blog-routes.json?v=20261216-island-journals',{cache:'no-cache'}).then(res=>{
    if(!res.ok)throw new Error('Route data unavailable');
    return res.json();
   });
   dataRequest.then(routes=>{
    const route=routes[post.id]||window.JKJournalRoutes?.[post.id];
    const tracks=route?.tracks;
    const matches=tracks?tracks.some(track=>track.date===post.hikeDate):route?.date===post.hikeDate;
    if(!section.isConnected||section.closest('#article-view')?.classList.contains('hidden')||!matches){section.remove();return;}
    section.hidden=false;
    if(tracks)addRouteChoices(section,tracks,post,showLight);
    else addRoute(section,route,post,showLight);
    if(new URLSearchParams(location.search).get('view')==='gps'){
     const header=document.getElementById('ux-navigation');
     const listButton=document.getElementById('back');
     section.style.scrollMarginTop=((header?.getBoundingClientRect().height||0)+(listButton?.getBoundingClientRect().height||0)+20)+'px';
     requestAnimationFrame(()=>{if(section.isConnected)section.scrollIntoView({block:'start',behavior:'instant'});});
    }
   }).catch(()=>section.remove());
  }
 };
})();
