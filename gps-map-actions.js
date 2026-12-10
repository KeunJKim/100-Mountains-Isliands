/* 공통 GPS 경로 지도: 원래 경로를 크게 보고 실제 출발 좌표를 외부 지도에 연결합니다. */
(() => {
 'use strict';
 if(document.getElementById('jk-gps-map-style'))return;
 const base='https://keunjkim.github.io/100-Mountains-Isliands/';
 const style=document.createElement('style');style.id='jk-gps-map-style';
 style.textContent='.jk-gps-map-actions{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 14px}.jk-gps-map-actions a,.jk-gps-map-actions button,.jk-gps-large-close{display:inline-flex;align-items:center;justify-content:center;min-height:38px;padding:8px 14px;border:1px solid #a48a61;border-radius:22px;background:#fff3d9;color:#29462a!important;font:700 13px/1.45 "Malgun Gothic",sans-serif;text-decoration:none;cursor:pointer}html body .jk-gps-map-actions button{background:#fff3d9!important;color:#173847!important}.jk-gps-map-actions :focus-visible,.jk-gps-large-close:focus-visible{outline:3px solid #b67425;outline-offset:3px}.jk-gps-large-dialog{position:fixed;inset:0;width:min(1400px,96vw);max-width:96vw;height:92dvh;max-height:94dvh;box-sizing:border-box;padding:14px;border:1px solid #a48a61;border-radius:14px;background:#fffdf8;color:#29462a;overflow:hidden}.jk-gps-large-dialog>.jk-editor-window-bar{flex-shrink:0;margin-bottom:0!important}.jk-gps-large-dialog.jk-editor-window{min-height:320px}.jk-gps-large-dialog[open]{display:flex;flex-direction:column;gap:10px}.jk-gps-large-dialog::backdrop{background:transparent;pointer-events:none}.jk-gps-large-dialog:not(.jk-gps-paired-map)::backdrop{pointer-events:auto}.jk-gps-paired-map.jk-editor-window{min-height:180px!important}.jk-gps-paired-editor.jk-editor-window{min-height:180px!important}.jk-gps-large-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;flex-shrink:0}.jk-gps-large-head h2{flex:1;min-width:120px;font:700 19px/1.4 "Malgun Gothic",sans-serif;margin:0}.jk-gps-large-dialog .jk-expanded-map{height:auto!important;min-height:0!important;flex:1;width:100%!important;display:block!important;margin:0!important}.jk-gps-large-footer{padding-right:46px;display:flex;justify-content:flex-end;flex-shrink:0}.jk-gps-large-dialog .jk-expanded-map>svg{height:100%;width:100%}@media(max-width:600px){.jk-gps-large-dialog{width:98vw;max-width:98vw;height:94dvh;padding:9px}.jk-gps-large-head h2{font-size:16px}.jk-gps-map-actions a,.jk-gps-map-actions button{font-size:12px;padding:8px 11px}}';document.head.append(style);
 style.textContent+='.jk-gps-large-footer{flex-wrap:wrap;align-items:center;gap:6px}.jk-gps-large-location{display:flex;flex-wrap:wrap;gap:6px;margin-right:auto}.jk-gps-large-location a{min-height:32px;padding:5px 9px;box-sizing:border-box}';
 const valid=p=>p&&Number.isFinite(p.lat)&&Number.isFinite(p.lon)&&Math.abs(p.lat)<=90&&Math.abs(p.lon)<=180&&(p.lat!==0||p.lon!==0);
 function setLocationLinks(naver,google,point,place){
  const query=valid(point)?[point.lat,point.lon].map(value=>Number(value.toFixed(7))).join(','):place;
  if(naver){
   naver.href='https://map.naver.com/p/search/'+encodeURIComponent(query);
   naver.title=place+' · 네이버 지도';
  }
  google.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(query);
  google.title=place+' · 구글 지도';
 }
 function isolateMapInput(dialog,editor,opener){
  const controller=new AbortController();
  const options={capture:true,signal:controller.signal};
  const paneOf=target=>dialog.contains(target)?dialog:editor?.contains(target)?editor:null;
  const containsPoint=(pane,event)=>{
   const rect=pane.getBoundingClientRect();
   return event.clientX>=rect.left&&event.clientX<rect.right&&event.clientY>=rect.top&&event.clientY<rect.bottom;
  };
  const block=event=>{event.preventDefault();event.stopImmediatePropagation();};
  let active=opener.closest('.ux-form')&&editor?editor:dialog;
  let activation,heldPointer,skipClick=false;
  dialog.tabIndex=-1;
  document.addEventListener('focusin',event=>{
   const pane=paneOf(event.target);
   if(pane)active=pane;
  },options);
  document.addEventListener('pointerdown',event=>{
   skipClick=false;
   const pane=paneOf(event.target);
   if(pane===active){heldPointer=event.pointerId;return;}
   if(editor&&pane&&event.button===0&&!containsPoint(active,event)){
    activation={pane,id:event.pointerId,x:event.clientX,y:event.clientY};
   }
   block(event);
  },options);
  document.addEventListener('pointerup',event=>{
   if(heldPointer===event.pointerId){heldPointer=null;return;}
   const start=activation;
   activation=null;
   if(start?.id===event.pointerId&&paneOf(event.target)===start.pane&&
      Math.hypot(event.clientX-start.x,event.clientY-start.y)<=6){
    active=start.pane;
    active.focus({preventScroll:true});
   }
   skipClick=true;
   block(event);
  },options);
  document.addEventListener('pointercancel',()=>{activation=null;heldPointer=null;},options);
  for(const type of ['click','dblclick','auxclick','contextmenu','wheel','pointerover','mouseover','pointermove']){
   document.addEventListener(type,event=>{
    if(paneOf(event.target)!==active||(type==='click'&&event.detail>0&&skipClick))block(event);
   },{...options,passive:false});
  }
  return ()=>controller.abort();
 }
 function decodeFirst(encoded){let i=0,lat=0,lon=0;for(let axis=0;axis<2;axis++){let shift=0,value=0,b;do{if(i>=encoded.length||shift>30)return null;b=encoded.charCodeAt(i++)-63;value|=(b&31)<<shift;shift+=5;}while(b>=32);const delta=(value&1)?~(value>>1):value>>1;if(axis===0)lat=delta;else lon=delta;}return{lat:lat/1e5,lon:lon/1e5};}
 let sources;
 function loadSources(){if(!sources)sources=fetch(base+'ramblr-supplements.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error();return r.json();}).catch(()=>({}));return sources;}
 function titleOf(map){if(map.id==='map'&&document.getElementById('gpx-payload'))return document.getElementById('title')?.textContent?.trim()||'산행 GPS 경로';const scope=map.closest('.tranggle-reference,.visit,.panel')||map.parentElement;return scope?.querySelector('h4,h3,h2')?.textContent?.trim()||document.querySelector('#title,#detail-title,#dialogTitle,h1')?.textContent?.trim()||'산행 GPS 경로';}
 function placeOf(map){
  return map.dataset.gpsPlace||map.closest('dialog')?.querySelector('#jk-list-hike-title,#dialogTitle,#detail-title')?.textContent?.trim()
   ||document.querySelector('#title')?.textContent?.trim()
   ||titleOf(map);
 }
 async function startOf(map){
  if(map.dataset.gpsStartLat&&map.dataset.gpsStartLon)return{lat:Number(map.dataset.gpsStartLat),lon:Number(map.dataset.gpsStartLon)};
  const payload=document.getElementById('gpx-payload');if(payload&&map.id==='map'){try{const d=JSON.parse(payload.textContent);for(const route of d.routes||[]){const first=typeof route==='string'&&route?decodeFirst(route):Array.isArray(route?.[0])?{lat:route[0][0],lon:route[0][1]}:null;if(valid(first))return first;}}catch{}}
  const scope=map.closest('.visit')||map.parentElement;const link=[...scope.querySelectorAll('a[href]')].find(a=>/ramblr\.com\/web\/mymap\/trip\/\d+\/\d+/.test(a.href));
  const id=link?.href.match(/\/trip\/\d+\/(\d+)/)?.[1];if(id){const start=(await loadSources())[id]?.start;if(start)return{lat:Number(start.lat),lon:Number(start.lon)};}
  return null;
 }
 function externalLinks(map){
  const naver=document.createElement('a'),google=document.createElement('a'),place=placeOf(map);
  for(const a of [naver,google]){a.target='_blank';a.rel='noopener noreferrer';}
  naver.textContent='네이버 장소 검색 ↗';google.textContent='구글 장소 검색 ↗';
  setLocationLinks(naver,google,null,place);
  startOf(map).then(point=>{
   if(!valid(point))return;
   naver.textContent='네이버 출발지 지도 ↗';google.textContent='구글 출발지 지도 ↗';
   setLocationLinks(naver,google,point,place+' 출발지');
  });
  return [naver,google];
 }
 function largeMap(map,opener){
  const existing=map.closest('.jk-gps-large-dialog');if(existing){existing.focus({preventScroll:true});return;}map.closest('dialog[open],[role=dialog][aria-modal=true]')?.querySelector('.jk-gps-large-dialog')?.dispatchEvent(new Event('jk-gps-close'));
  const records=map.closest('.visit')?.jkGpsRecords||[];let ownRecord;try{ownRecord=JSON.parse(document.getElementById('gpx-payload')?.textContent||'null');}catch{}
  const available=records.length?records:ownRecord?.routes?.length?[ownRecord]:[];
  const editor=map.closest('dialog[open]'),originalStyle=editor?.style.cssText,originalOffset=editor&&window.JKEditorWindows?.getOffset(editor);
  const marker=document.createComment('GPS 지도 원래 위치');map.before(marker);const dialog=document.createElement('div');dialog.className='jk-gps-large-dialog';dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','false');dialog.setAttribute('popover','manual');dialog.setAttribute('open','');dialog.setAttribute('data-jk-editor-window','');dialog.setAttribute('aria-label',titleOf(map)+' 큰 지도');dialog.dataset.hikeDate=(map.closest('.visit')?.querySelector('h3')?.textContent.match(/\d{4}[.-]\d{2}[.-]\d{2}/)?.[0]||'').replaceAll('.','-');
  const head=document.createElement('div');head.className='jk-gps-large-head';const title=document.createElement('h2');title.textContent=titleOf(map)+' · GPS 지도';const top=document.createElement('button');top.type='button';top.className='jk-gps-large-close';top.textContent='닫기 ×';top.setAttribute('aria-label','큰 GPS 지도 닫기');head.append(title,top);
  if(available.length){const independent=document.createElement('button');independent.type='button';independent.className='jk-gps-large-close';independent.textContent='독립 창으로 보기 ↗';independent.onclick=()=>{const popup=window.open(base+'gpx-companion.html?v=20261124-independent1','_blank','popup=yes,width=900,height=760,resizable=yes,scrollbars=yes');if(!popup){independent.textContent='팝업 허용 후 다시 열기 ↗';return;}const payload={title:title.textContent,records:available.map(g=>({routes:g.routes||[],distanceKm:g.distanceKm,elapsed:g.elapsed,title:g.title||''}))};const receive=e=>{if(e.source!==popup||e.origin!==location.origin||e.data!=='jk-gpx-ready')return;popup.postMessage({type:'jk-gpx-records',payload},location.origin);window.removeEventListener('message',receive);};window.addEventListener('message',receive);setTimeout(()=>window.removeEventListener('message',receive),30000);};head.insertBefore(independent,top);}
  const footer=document.createElement('div');footer.className='jk-gps-large-footer';
  const locations=document.createElement('div');locations.className='jk-gps-large-location';
  for(const link of externalLinks(map)){link.className='jk-gps-large-close';locations.append(link);}
  const bottom=top.cloneNode(true);bottom.textContent='닫기 · 산행 기록으로';footer.append(locations,bottom);dialog.append(head);(editor||document.body).append(dialog);map.classList.add('jk-expanded-map');dialog.append(map,footer);
  const resize=()=>requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));
  const sizeObserver=new ResizeObserver(resize);sizeObserver.observe(dialog);let closed=false,restoreButtons=[],releaseInput;
  const position=(panel,left,top,width,height)=>{window.JKEditorWindows?.reset(panel);for(const [key,value]of Object.entries({position:'fixed',inset:'auto',left:left+'px',top:top+'px',right:'auto',bottom:'auto',margin:'0',width:width+'px',height:height+'px','box-sizing':'border-box','max-width':'calc(100vw - 24px)','max-height':'calc(100dvh - 24px)'}))panel.style.setProperty(key,value,'important');};
  const arrange=()=>{if(!editor)return;const pad=12,gap=16;
   if(innerWidth>=1050){const width=Math.floor((innerWidth-pad*2-gap)/2);position(dialog,pad,pad,width,innerHeight-pad*2);position(editor,pad+width+gap,pad,innerWidth-pad*2-gap-width,innerHeight-pad*2);}
   else{const height=Math.floor((innerHeight-pad*2-gap)*.43);position(dialog,pad,pad,innerWidth-pad*2,height);position(editor,pad,pad+height+gap,innerWidth-pad*2,innerHeight-pad*2-gap-height);}
   resize();
  };
  const key=e=>{if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();}};
  const close=()=>{if(closed)return;closed=true;releaseInput?.();sizeObserver.disconnect();window.removeEventListener('resize',onViewport);document.removeEventListener('keydown',key,true);for(const button of restoreButtons)button.removeEventListener('click',pairedRestore,true);editor?.removeEventListener('close',close);if(dialog.matches(':popover-open'))dialog.hidePopover();dialog.removeAttribute('open');dialog.dispatchEvent(new Event('close'));map.classList.remove('jk-expanded-map');if(marker.isConnected)marker.replaceWith(map);dialog.remove();if(editor){editor.classList.remove('jk-gps-paired-editor');window.JKEditorWindows?.reset(editor);editor.style.cssText=originalStyle;window.JKEditorWindows?.setOffset(editor,originalOffset?.x||0,originalOffset?.y||0);}resize();opener.focus({preventScroll:true});};
  const pairedRestore=e=>{if(!editor)return;e.preventDefault();e.stopImmediatePropagation();arrange();};dialog.addEventListener('jk-gps-close',close);
  let viewport=innerWidth+'x'+innerHeight;const onViewport=()=>{const next=innerWidth+'x'+innerHeight;if(next===viewport)return;viewport=next;arrange();};
  top.onclick=bottom.onclick=close;editor?.addEventListener('close',close);document.addEventListener('keydown',key,true);window.addEventListener('resize',onViewport);if(editor){editor.classList.add('jk-gps-paired-editor');dialog.classList.add('jk-gps-paired-map');}dialog.showPopover();window.JKEditorWindows?.refresh();restoreButtons=[dialog,editor].filter(Boolean).flatMap(panel=>[...panel.querySelectorAll(':scope>.jk-editor-window-bar button:not(.jk-record-scroll-top)')]);for(const button of restoreButtons)button.addEventListener('click',pairedRestore,true);arrange();releaseInput=isolateMapInput(dialog,editor,opener);resize();
 }
 function enhance(map){
  if(map.dataset.gpsActionsReady)return;map.dataset.gpsActionsReady='1';
  const actions=document.createElement('div');actions.className='jk-gps-map-actions';actions.setAttribute('aria-label','GPS 경로 지도 연결');const open=document.createElement('button');open.type='button';open.textContent='GPS 지도 크게 열기 ↗';open.onclick=()=>largeMap(map,open);actions.append(open);
  actions.append(...externalLinks(map));map.after(actions);
 }
 let queued=false;function scan(){document.querySelectorAll('.hike-map,.tranggle-gps-map,#map.leaflet-container').forEach(enhance);}
 new MutationObserver(()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;scan();});}}).observe(document.body,{childList:true,subtree:true});scan();
 window.JKGpsMapActions={open:largeMap,setLocationLinks};window.dispatchEvent(new Event('jk-gps-map-ready'));
})();
