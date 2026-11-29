/* 검색 상태는 현재 페이지 작업 중에만 유지합니다. 인증·편집 데이터와 앨범 선택은 보존합니다. */
(() => {
 'use strict';if(window.JKSearchSession)return;
 const idleMs=5*60*1000,fields='input[type="search"],input[id*="search"],input[placeholder*="검색"],input[aria-label*="검색"],input[placeholder*="찾기"],.jk-season-tools input,#album-search',filters='#region,.jk-season-tools select';
 let lastActivity=Date.now(),timer=null,resetting=false,leftPage=false;
 const registered=new WeakSet();
 const guardedSelector=['blog.html','overseas-trekking.html'].includes(location.pathname.split('/').pop())?'.jk-season-tools input':'[data-search-autofill-guard]';
 let guardedSearch=null,guardedQuery='';
 let edited=new WeakSet(),restoreTimers=[];
 const inputs=()=>[...document.querySelectorAll(fields)].filter(n=>!n.matches('[type=password],[type=hidden]'));
 const selects=()=>[...document.querySelectorAll(filters)];
 const active=()=>inputs().some(n=>n.value.trim())||selects().some(n=>n.value!==''&&n.value!==n.options[0]?.value);
 const style=document.createElement('style');
 style.textContent='@keyframes jk-search-autofill{from{outline-offset:0}to{outline-offset:0}}:is('+fields+'):autofill{animation:jk-search-autofill 1ms}';
 document.head.append(style);
 function blankInput(input){
  if(input.matches(guardedSelector)){
   guardedSearch=input;guardedQuery='';input.readOnly=document.activeElement!==input;
  }
  input.value='';
  input.dispatchEvent(new Event('input',{bubbles:true}));
 }
 // Browser restoration can change the value silently, after the list was already rendered.
 function reconcileGuardedSearch(){
  if(!guardedSearch?.isConnected||guardedSearch.value===guardedQuery)return;
  guardedSearch.value=guardedQuery;
  guardedSearch.dispatchEvent(new Event('input',{bubbles:true}));
 }
 if(document.querySelector(guardedSelector)||guardedSelector==='.jk-season-tools input'){
  document.addEventListener('beforeinput',e=>{
   if(e.target===guardedSearch&&e.isTrusted&&!guardedSearch.matches(':autofill'))reconcileGuardedSearch();
  },true);
  document.addEventListener('input',e=>{
   if(e.target!==guardedSearch||!e.isTrusted||document.activeElement!==guardedSearch||guardedSearch.matches(':autofill'))return;
   if(e.inputType||!guardedSearch.value)guardedQuery=guardedSearch.value;
  },true);
  // Leave the unfocused box read-only so Chrome cannot show an autofill preview.
  function enableGuardedSearch(e){
   if(e.target!==guardedSearch)return;
   guardedSearch.readOnly=false;reconcileGuardedSearch();
  }
  document.addEventListener('pointerdown',enableGuardedSearch,true);
  document.addEventListener('focusin',enableGuardedSearch);
  document.addEventListener('focusout',e=>{if(e.target===guardedSearch)guardedSearch.readOnly=true;});
  setInterval(()=>{if(!document.hidden)reconcileGuardedSearch();},160);
 }
 document.addEventListener('animationstart',e=>{
  if(e.animationName!=='jk-search-autofill'||!e.target.value)return;
  if(e.target===guardedSearch)reconcileGuardedSearch();
  else blankInput(e.target);
 });
 function reset(){
  if(resetting)return;resetting=true;clearTimeout(timer);
  // Browsers can restore the form separately from the rendered list. Redraw even
  // when the field is already empty, so stale results cannot survive a reset.
  for(const n of inputs()){registered.add(n);n.autocomplete='off';blankInput(n);}
  for(const n of selects()){registered.add(n);const value=[...n.options].some(o=>o.value==='')?'':n.options[0]?.value;if(value!==undefined){n.value=value;n.dispatchEvent(new Event('change',{bubbles:true}));}}
  resetting=false;lastActivity=Date.now();
 }
 const dialogOpen=()=>document.querySelector('dialog[open],#detail[open]');
 function checkIdle(){
  clearTimeout(timer);if(!active())return;
  const left=idleMs-(Date.now()-lastActivity);
  if(left>0){timer=setTimeout(checkIdle,left);return;}
  // Keep the filtered list intact while a detail, photo or editor dialog is open.
  if(dialogOpen()){timer=setTimeout(checkIdle,10000);return;}
  reset();
 }
 function activity(){if(resetting)return;lastActivity=Date.now();clearTimeout(timer);if(active())timer=setTimeout(checkIdle,idleMs);}
 // Chrome may restore/autofill values after pageshow and after our first reset.
 // Retry only untouched controls; a fresh query typed by the visitor must survive.
 for(const type of ['input','change'])document.addEventListener(type,e=>{if(e.isTrusted&&document.activeElement===e.target&&e.target.matches?.(fields+','+filters)&&!e.target.matches(':autofill'))edited.add(e.target);},true);
 function clearRestored(){
  reconcileGuardedSearch();
  for(const n of inputs())if(n!==guardedSearch&&n.value&&(n.matches(':autofill')||!edited.has(n)))blankInput(n);
  for(const n of selects())if(!edited.has(n)&&n.selectedIndex>0){n.selectedIndex=0;n.dispatchEvent(new Event('change',{bubbles:true}));}
 }
 function startPage(){
  restoreTimers.forEach(clearTimeout);leftPage=false;edited=new WeakSet();reset();
  restoreTimers=[0,250,1000,2000].map(delay=>setTimeout(clearRestored,delay));
 }
 for(const type of ['pointerdown','keydown','wheel','touchstart','input','change'])document.addEventListener(type,activity,{passive:true});
 function resume(){
  if(leftPage&&!dialogOpen())startPage();
  else checkIdle();
 }
 window.addEventListener('blur',()=>{leftPage=leftPage||active();});
 window.addEventListener('focus',resume);
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){leftPage=leftPage||active();return;}
  resume();
 });
 document.addEventListener('close',e=>{
  if(!e.target.matches?.('dialog')||dialogOpen())return;
  if(leftPage)startPage();
  else if(active())reset();
 },true);
 window.addEventListener('pageshow',event=>{
  if(event.persisted)startPage();
  else clearRestored();
 });
 window.addEventListener('popstate',startPage);
 window.addEventListener('hashchange',startPage);
 window.addEventListener('pagehide',reset);
 window.JKSearchSession={reset,idleMs};
 // Some menus create their search controls after the initial page reset.
 // Initialize each new control once without clearing an ongoing search when
 // cards, photos or editor content are subsequently redrawn.
 new MutationObserver(()=>{
  for(const n of inputs())if(!registered.has(n)){registered.add(n);n.autocomplete='off';blankInput(n);}
  for(const n of selects())if(!registered.has(n)){registered.add(n);const first=[...n.options].some(o=>o.value==='')?'':n.options[0]?.value;if(first!==undefined){n.value=first;n.dispatchEvent(new Event('change',{bubbles:true}));}}
 }).observe(document.body,{childList:true,subtree:true});
 startPage();
})();
