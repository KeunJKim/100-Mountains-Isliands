/* 관리자 수정창 위치 이동. 입력값·저장·스크롤·기존 닫기 동작은 변경하지 않습니다. */
(()=>{
 'use strict';if(window.JKEditorWindows)return;
 const windows=new Map(),handles=new WeakSet();let moving=null,resizeClickUntil=0;
 const style=document.createElement('style');style.textContent=`
 html:has(dialog:modal,.jk-gps-large-dialog:popover-open,#lightbox.open),
 html:has(#article-view):has(#lightbox:not(.hidden)){overflow:hidden;scrollbar-gutter:stable}
 dialog:modal,.jk-editor-window{overscroll-behavior:contain}
 .jk-editor-window{--jk-editor-x:0px;--jk-editor-y:0px;translate:var(--jk-editor-x,0px) var(--jk-editor-y,0px)!important;resize:none!important;overflow:auto;min-width:min(320px,calc(100vw - 32px));min-height:180px}
 .jk-editor-drag-handle{cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none}
 .jk-editor-window.jk-editor-dragging .jk-editor-drag-handle{cursor:grabbing}
 .jk-gpx-companion-window{position:fixed;z-index:10000;top:60px;right:16px;width:min(570px,calc(100vw - 48px));height:min(650px,75dvh);display:flex;flex-direction:column;padding:12px;box-sizing:border-box;border:1px solid #a48a61;border-radius:12px;background:#fffdf8;box-shadow:0 8px 32px #0005;color:#344c40;overflow:hidden}
 .jk-gpx-companion-window h2{display:flex;align-items:center;justify-content:space-between;gap:10px;font:700 17px/1.5 'Malgun Gothic',sans-serif;margin:0 0 10px;padding:4px;flex-shrink:0}
 .jk-gpx-companion-window button{font:700 14px/1.5 'Malgun Gothic',sans-serif;padding:5px 12px;border:1px solid #a48a61;border-radius:8px;background:#f4e8cd;color:#344c40;cursor:pointer}
 .jk-gpx-companion-window iframe{width:100%;flex:1;min-height:0;border:0}
 @media(max-width:600px){.jk-gpx-companion-window{top:45px;right:6px;width:calc(100vw - 40px);height:65dvh}}

 .jk-editor-window-bar{position:sticky;top:0;z-index:60;display:flex;align-items:center;gap:10px;min-height:36px!important;padding:6px 12px!important;margin:0 0 12px!important;border:1px solid #ad9878;border-radius:8px;background:#e9efdf;color:#344c40;font:700 14px/1.5 'Malgun Gothic',sans-serif!important;box-sizing:border-box}
 .jk-editor-window-bar span{flex:1}.jk-editor-window-bar button{font:700 13px/1.5 'Malgun Gothic',sans-serif!important;padding:4px 10px!important;border:1px solid #a48a61;border-radius:7px;background:#fffaf0;color:#344c40;cursor:pointer}
 .jk-editor-window-bar .jk-record-scroll-top{display:none;white-space:nowrap}
 .jk-hike-record-window>.jk-editor-window-bar .jk-record-scroll-top{display:inline-block}
 @media(max-width:520px){
  .jk-hike-record-window>.jk-editor-window-bar{gap:5px;padding-inline:6px!important}
  .jk-hike-record-window>.jk-editor-window-bar>span{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 }
 .jk-editor-window-bar::before{content:'';position:absolute;z-index:-1;pointer-events:none;left:calc(-1 * var(--jk-editor-pad-left,0px));right:calc(-1 * (var(--jk-editor-pad-right,0px) + var(--jk-editor-close-width,0px)));top:calc(-1 * var(--jk-editor-pad-top,0px));bottom:-8px;background:#fffdf8}
 .jk-editor-window-bar::after{content:'';position:absolute;inset:-1px;z-index:0;pointer-events:none;border:1px solid #ad9878;border-radius:8px;background:#e9efdf}
 .jk-editor-window-bar>span,.jk-editor-window-bar>button{position:relative;z-index:1}
 .jk-editor-window>#close{z-index:80!important}
 .jk-editor-size-handle{position:absolute;z-index:10001;right:18px;width:34px!important;height:34px!important;min-width:34px!important;min-height:34px!important;margin:0!important;padding:0!important;border:1px solid #8c7958!important;border-radius:6px!important;background:#f4e8cd!important;color:#344c40!important;cursor:nwse-resize!important;touch-action:none;user-select:none;font:700 24px/1 'Malgun Gothic',sans-serif!important;display:flex;align-items:center;justify-content:center}
 .jk-owner-dialog.jk-editor-window>.jk-profile-actions{padding-inline-end:48px}
 .jk-editor-window>:is(.jk-bottom-close,.jk-gps-large-footer){padding-inline-end:48px!important}
 .jk-owner-dialog.jk-editor-window>.jk-editor-size-handle{box-sizing:border-box}
 .jk-editor-window.jk-editor-resizing iframe{pointer-events:none}
 `;document.head.append(style);
 const interactive='button,a,input,select,textarea,[contenteditable=true]';
 // A cross-pane release can synthesize a click on the ancestor dialog (its backdrop handler).
 // Keep drag gestures distinct from explicit clicks; never rebuild or clear the form here.
 let editGesture=null,dragRelease=null,draggedEditor=null;
 document.addEventListener('pointerdown',e=>{dragRelease=null;resizeClickUntil=0;const panel=e.target.closest?.('.jk-editor-window');if(!panel){editGesture=null;return;}const r=panel.getBoundingClientRect();editGesture=e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom?{panel,id:e.pointerId,x:e.clientX,y:e.clientY}:null;},true);
 document.addEventListener('pointerup',e=>{const start=editGesture;editGesture=null;if(!start||start.id!==e.pointerId)return;const end=e.target.closest?.('.jk-editor-window');if(end!==start.panel||Math.hypot(e.clientX-start.x,e.clientY-start.y)>6)dragRelease={x:e.clientX,y:e.clientY,until:Date.now()+700};},true);
 document.addEventListener('pointercancel',()=>{editGesture=null;},true);
 document.addEventListener('click',e=>{if(!dragRelease)return;const release=dragRelease;dragRelease=null;if(release.until>=Date.now()&&Math.hypot(e.clientX-release.x,e.clientY-release.y)<=6){e.preventDefault();e.stopImmediatePropagation();resizeClickUntil=0;}},true);
 document.addEventListener('dragstart',e=>{draggedEditor=e.target.closest?.('form')?.closest('.jk-editor-window')||null;},true);
 const formDropOnMap=e=>draggedEditor&&e.target.closest?.('.jk-gps-large-dialog,.hike-map,.tranggle-gps-map,.leaflet-container');
 document.addEventListener('dragover',e=>{if(!formDropOnMap(e))return;e.preventDefault();if(e.dataTransfer)e.dataTransfer.dropEffect='none';},true);
 document.addEventListener('drop',e=>{if(!formDropOnMap(e))return;e.preventDefault();e.stopImmediatePropagation();draggedEditor=null;},true);
 document.addEventListener('dragend',()=>{draggedEditor=null;},true);

 document.addEventListener('pointerdown',e=>{const panel=e.target.closest?.('.jk-editor-window');if(!panel)return;const r=panel.getBoundingClientRect();if(e.clientX>=r.right-24&&e.clientY>=r.bottom-24&&e.clientX<=r.right&&e.clientY<=r.bottom)resizeClickUntil=Date.now()+60000;},true);
 document.addEventListener('pointerup',()=>{if(resizeClickUntil>Date.now())resizeClickUntil=Date.now()+500;},true);
 document.addEventListener('click',e=>{if(resizeClickUntil>Date.now()){e.preventDefault();e.stopImmediatePropagation();resizeClickUntil=0;}},true);

 function reset(panel){const state=windows.get(panel);if(!state)return;state.x=state.y=0;panel.style.removeProperty('--jk-editor-x');panel.style.removeProperty('--jk-editor-y');}
 function place(panel,x,y){const state=windows.get(panel);state.x=x;state.y=y;panel.style.setProperty('--jk-editor-x',x+'px');panel.style.setProperty('--jk-editor-y',y+'px');}
 function finish(){if(!moving)return;moving.panel.classList.remove('jk-editor-dragging','jk-editor-resizing');try{moving.handle.releasePointerCapture(moving.pointer);}catch{}moving=null;}
 function bind(handle,panel){
  if(handles.has(handle))return;handles.add(handle);handle.classList.add('jk-editor-drag-handle');handle.title='제목줄을 끌어 이동 · 오른쪽 아래 모서리로 크기 조절 · 제목 두 번 클릭하면 위치 복원';
  handle.addEventListener('pointerdown',e=>{
   if(e.button!==0||e.isPrimary===false||e.target.closest(interactive))return;
   const rect=handle.getBoundingClientRect(),state=windows.get(panel);if(!rect.width)return;
   moving={panel,handle,pointer:e.pointerId,startX:e.clientX,startY:e.clientY,x:state.x,y:state.y,rect,panelRect:panel.getBoundingClientRect()};panel.classList.add('jk-editor-dragging');
   handle.setPointerCapture(e.pointerId);e.preventDefault();
  });
  handle.addEventListener('dblclick',e=>{if(e.target.closest(interactive))return;finish();reset(panel);});
 }
 document.addEventListener('pointermove',e=>{
  if(!moving||e.pointerId!==moving.pointer)return;
  const m=moving;
  if(m.kind==='resize'){
   const width=Math.max(Math.min(300,innerWidth-24),Math.min(innerWidth-24,m.rect.width+e.clientX-m.startX)),height=Math.max(180,Math.min(innerHeight-24,m.rect.height+e.clientY-m.startY));
   m.panel.style.setProperty('box-sizing','border-box','important');m.panel.style.setProperty('max-width','calc(100vw - 24px)','important');m.panel.style.setProperty('max-height','calc(100dvh - 24px)','important');m.panel.style.setProperty('width',width+'px','important');m.panel.style.setProperty('height',height+'px','important');
   const now=m.panel.getBoundingClientRect(),state=windows.get(m.panel);place(m.panel,state.x+m.rect.left-now.left,state.y+m.rect.top-now.top);state.pin();e.preventDefault();return;
  }
  const visible=Math.min(160,m.rect.width),dx=m.panelRect.width<=innerWidth-16&&!m.panel.classList.contains('jk-gps-large-dialog')?Math.max(8-m.panelRect.left,Math.min(innerWidth-8-m.panelRect.right,e.clientX-m.startX)):Math.max(visible-m.rect.right,Math.min(innerWidth-visible-m.rect.left,e.clientX-m.startX)),dy=Math.max(8-m.rect.top,Math.min(innerHeight-Math.min(40,m.rect.height)-m.rect.top,e.clientY-m.startY));
  place(m.panel,m.x+dx,m.y+dy);e.preventDefault();
 },{passive:false});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(type,finish);
 let viewportSize=innerWidth+'x'+innerHeight;window.addEventListener('resize',()=>{const next=innerWidth+'x'+innerHeight;if(next===viewportSize)return;viewportSize=next;finish();for(const panel of windows.keys())reset(panel);});
 function controls(panel){
  const state=windows.get(panel),bar=document.createElement('div');bar.className='jk-editor-window-bar';
  const stickyClose=panel.querySelector(':scope > [data-jk-editor-close]');
  const label=document.createElement('span');label.textContent='⠿ 창 이동 · 이 막대를 잡고 끌어주세요';bar.append(label);
  const scrollTop=document.createElement('button');scrollTop.type='button';scrollTop.className='jk-record-scroll-top';scrollTop.textContent='목록 맨 위로 ↑';scrollTop.onclick=()=>panel.scrollTo({top:0,behavior:'instant'});bar.append(scrollTop);
  const restore=document.createElement('button');restore.type='button';restore.textContent='위치·크기 복원';restore.onclick=()=>{finish();for(const key of ['width','height','box-sizing','max-width','max-height']){const saved=state.original[key];if(saved[0])panel.style.setProperty(key,saved[0],saved[1]);else panel.style.removeProperty(key);}reset(panel);state.pin();};bar.append(restore);
  if(stickyClose)stickyClose.after(bar);else panel.prepend(bar);
  bind(bar,panel);
  const handle=document.createElement('button');handle.type='button';handle.className='jk-editor-size-handle';handle.textContent='⤡';handle.setAttribute('aria-label','창 크기 조절');handle.title='이 손잡이를 끌어 창 크기 조절';panel.append(handle);
  state.pin=()=>{handle.style.top=(panel.scrollTop+panel.clientHeight-40)+'px';const style=getComputedStyle(panel);for(const side of ['left','right','top'])panel.style.setProperty('--jk-editor-pad-'+side,style.getPropertyValue('padding-'+side));const close=stickyClose||panel.querySelector(':scope>#close'),cs=close&&getComputedStyle(close);panel.style.setProperty('--jk-editor-close-width',close&&cs.cssFloat==='right'?(close.getBoundingClientRect().width+parseFloat(cs.marginLeft||0)+parseFloat(cs.marginRight||0))+'px':'0px');};panel.addEventListener('scroll',state.pin,{passive:true});new ResizeObserver(state.pin).observe(panel);state.pin();
  handle.addEventListener('pointerdown',e=>{if(e.button!==0||e.isPrimary===false)return;finish();moving={kind:'resize',panel,handle,pointer:e.pointerId,startX:e.clientX,startY:e.clientY,rect:panel.getBoundingClientRect()};panel.classList.add('jk-editor-resizing');handle.setPointerCapture(e.pointerId);resizeClickUntil=Date.now()+60000;e.preventDefault();e.stopPropagation();});
  handle.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;const r=panel.getBoundingClientRect();panel.style.setProperty('width',Math.max(300,r.width+(e.key==='ArrowRight'?20:e.key==='ArrowLeft'?-20:0))+'px','important');panel.style.setProperty('height',Math.max(180,r.height+(e.key==='ArrowDown'?20:e.key==='ArrowUp'?-20:0))+'px','important');e.preventDefault();});
 }
 function scan(){
  for(const [panel,state]of windows){if(!panel.isConnected){windows.delete(panel);continue;}const visible=!!panel.getClientRects().length;if(state.visible&&!visible)reset(panel);state.visible=visible;}
  for(const panel of document.querySelectorAll('dialog,[role=dialog],#detail.detail')){
   if(panel.matches('.lightbox,.jk-protected-viewer')||!panel.querySelector('form,input:not([type=hidden]),textarea,select,.ux-record-panel')&&!panel.hasAttribute('data-jk-editor-window'))continue;
   if(!windows.has(panel)){const original={};for(const key of ['width','height','box-sizing','max-width','max-height'])original[key]=[panel.style.getPropertyValue(key),panel.style.getPropertyPriority(key)];windows.set(panel,{x:0,y:0,visible:!!panel.getClientRects().length,original});panel.classList.add('jk-editor-window');controls(panel);panel.addEventListener('close',()=>{finish();reset(panel);});}
   const headers=[...panel.querySelectorAll(':scope>h2,:scope>h3,#dialogTitle,#detail-title,#dialog-title,#title,.ux-form>h3,.jk-editor-window-title')];if(!headers.length){const first=panel.querySelector('h2,h3');if(first)headers.push(first);}for(const header of headers)if(header.closest('dialog,[role=dialog],#detail.detail')===panel)bind(header,panel);
  }
 }
 let queued=false;const schedule=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;scan();});};
 new MutationObserver(schedule).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open','hidden','class']});scan();
 window.JKEditorWindows={reset,refresh:scan,getOffset:panel=>({x:windows.get(panel)?.x||0,y:windows.get(panel)?.y||0}),setOffset:(panel,x,y)=>{if(windows.has(panel))place(panel,x,y);}};
})();
