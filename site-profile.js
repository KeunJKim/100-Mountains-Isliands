/* 간단한 상단 메뉴를 공통 메뉴 구조로 연결 */
(() => {'use strict';if(document.getElementById('ux-navigation'))return;const brand=document.querySelector('body>nav>.wrap>a.brand');if(!brand)return;const bar=brand.parentElement,nav=bar.parentElement,wrapper=document.createElement('div');wrapper.id='ux-navigation';nav.before(wrapper);wrapper.append(nav);bar.classList.add('ux-bar');brand.classList.add('ux-brand');const menu=document.createElement('div');menu.className='ux-menu';for(const child of [...bar.children])if(child!==brand)menu.append(child);bar.append(menu);if(!document.querySelector('link[href*="site-upgrades.css"]')){const css=document.createElement('link');css.rel='stylesheet';css.href=new URL('site-upgrades.css?v=20261114-list-number2',document.currentScript.src).href;document.head.append(css);}})();
/* 공통 프로필. 공개 사진만 profile.json에 저장하며 관리 토큰은 저장하지 않습니다. */
(() => {'use strict';
const source=new URL(document.currentScript.src),base=new URL('./',source),profileURL=new URL('profile.json',base),endpoint='https://api.github.com/repos/KeunJKim/100-Mountains-Isliands/contents/profile.json';
const brand=document.querySelector('#ux-navigation .ux-brand')||document.querySelector('header .brand,.topbar .brand,.site-topbar .brand');if(!brand)return;
const make=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
const group=make('div',null,'jk-brand-group'),trigger=make('button',null,'jk-profile-trigger'),avatar=make('span','JK','jk-profile-avatar'),caption=make('span','사진 교체','jk-profile-caption');trigger.type='button';trigger.setAttribute('aria-label','김종근 JK KJK 프로필 사진 교체');trigger.title='프로필 사진 교체';trigger.append(avatar,caption);brand.before(group);group.append(trigger,brand);
const dialog=make('dialog',null,'jk-profile-dialog');dialog.setAttribute('aria-labelledby','jk-profile-title');dialog.setAttribute('data-nosnippet','');const heading=make('h2','프로필 사진 교체');heading.id='jk-profile-title';const intro=make('p','선택한 사진은 대표 홈과 모든 산행 페이지 왼쪽 위에 함께 표시됩니다.');const preview=make('img',null,'jk-profile-preview');preview.alt='선택한 프로필 사진 미리보기';preview.hidden=true;const fileLabel=make('label','프로필 사진 선택'),file=make('input');file.type='file';file.id='jk-profile-file';file.accept='image/jpeg,image/png,image/webp';fileLabel.htmlFor=file.id;const tokenLabel=make('label','GitHub 관리 토큰'),token=make('input');token.type='password';token.id='jk-profile-token';token.autocomplete='off';tokenLabel.htmlFor=token.id;const help=make('p','기존 사진 관리와 같은 저장소 Contents 읽기/쓰기 권한의 관리자 토큰을 사용하세요. 관리자 메뉴에서 연결한 토큰을 사용할 수 있습니다. 작업 종료 또는 탭을 닫으면 인증이 끝납니다.');const status=make('p','사진을 선택하면 저장 전 미리 볼 수 있습니다.','jk-profile-status');status.setAttribute('role','status');status.setAttribute('aria-live','polite');const actions=make('div',null,'jk-profile-actions'),cancel=make('button','닫기'),save=make('button','모든 페이지에 저장','jk-profile-save');cancel.type=save.type='button';save.disabled=true;actions.append(cancel,save);dialog.append(heading,intro,preview,fileLabel,file,tokenLabel,token,help,status,actions);document.body.append(dialog);
let current='',selected='',busy=false,session=0;
const safeImage=s=>typeof s==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(s)&&s.length<1000000;
function render(image){avatar.replaceChildren();if(safeImage(image)){const img=make('img');img.src=image;img.alt='김종근(JK·KJK) 프로필 사진';avatar.append(img);}else avatar.textContent='JK';}
fetch(profileURL,{cache:'no-store'}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(data=>{if(safeImage(data.image)){current=data.image;render(current);}}).catch(()=>{});
trigger.onclick=()=>{selected='';file.value='';token.value='';save.disabled=true;preview.hidden=!current;if(current)preview.src=current;status.textContent='사진을 선택하면 저장 전 미리 볼 수 있습니다.';dialog.showModal();};
cancel.onclick=()=>{if(!busy)dialog.close();};dialog.addEventListener('click',e=>{const r=dialog.getBoundingClientRect();if(e.target===dialog&&!busy&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close();});dialog.addEventListener('cancel',e=>{if(busy)e.preventDefault();});dialog.addEventListener('close',()=>{session++;selected='';token.value='';file.value='';preview.removeAttribute('src');preview.hidden=true;trigger.focus();});
file.onchange=async()=>{const item=file.files[0],attempt=++session;selected='';save.disabled=true;if(!item)return;if(!['image/jpeg','image/png','image/webp'].includes(item.type)||item.size>15*1024*1024){status.textContent='15MB 이하의 JPG·PNG·WebP 사진을 선택해 주세요.';return;}const url=URL.createObjectURL(item);try{const img=new Image();img.src=url;await img.decode();if(attempt!==session||!dialog.open)return;const canvas=document.createElement('canvas');canvas.width=canvas.height=384;const ctx=canvas.getContext('2d');ctx.fillStyle='#f5f0e7';ctx.fillRect(0,0,384,384);const size=Math.min(img.naturalWidth,img.naturalHeight);ctx.drawImage(img,(img.naturalWidth-size)/2,(img.naturalHeight-size)/2,size,size,0,0,384,384);selected=canvas.toDataURL('image/jpeg',.86);preview.src=selected;preview.hidden=false;save.disabled=false;status.textContent='가운데를 원형으로 표시합니다. 저장하면 모든 페이지에 공개됩니다.';}catch{status.textContent='사진을 읽지 못했습니다. 다른 사진을 선택해 주세요.';}finally{URL.revokeObjectURL(url);}};
const encode=s=>{let out='';for(const c of new TextEncoder().encode(s))out+=String.fromCharCode(c);return btoa(out);};
save.onclick=async()=>{if(busy||!safeImage(selected))return;let secret=token.value.trim()||window.JKOwnerSession?.getToken()||'';token.value='';if(!secret){status.textContent='관리자 토큰을 입력해 주세요.';token.focus();return;}busy=true;save.disabled=cancel.disabled=file.disabled=token.disabled=true;status.textContent='관리자 확인 및 저장 중…';try{const headers={Accept:'application/vnd.github+json',Authorization:'Bearer '+secret,'X-GitHub-Api-Version':'2022-11-28'};const who=await fetch('https://api.github.com/user',{headers,cache:'no-store'});if(!who.ok)throw Error('관리자 인증 실패 (HTTP '+who.status+')');const me=await who.json();if(String(me.login).toLowerCase()!=='keunjkim')throw Error('홈페이지 소유자 계정이 아닙니다.');const old=await fetch(endpoint+'?ref=main',{headers,cache:'no-store'});let sha;if(old.ok)sha=(await old.json()).sha;else if(old.status!==404)throw Error('기존 프로필 확인 실패 (HTTP '+old.status+')');const content=encode(JSON.stringify({schemaVersion:1,name:'김종근',alternateNames:['종근','KJK','JK'],image:selected,updatedAt:new Date().toISOString()},null,2)+'\n');const result=await fetch(endpoint,{method:'PUT',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({message:'Update shared profile photo',branch:'main',content,...(sha?{sha}:{})})});if(!result.ok)throw Error('저장 실패 (HTTP '+result.status+')'+(result.status===409?' · 다른 기기에서 변경됐습니다. 다시 시도해 주세요.':''));current=selected;render(current);selected='';status.textContent='저장했습니다. 이 화면에는 바로 반영되며 다른 페이지와 기기에는 배포 후 표시됩니다.';}catch(e){status.textContent=e.message;}finally{secret='';busy=false;cancel.disabled=file.disabled=token.disabled=false;save.disabled=!selected;}};
})();

/* 관리자 인증: 사용자 요청에 따라 현재 탭 세션에서만 토큰을 유지합니다. */
(() => {'use strict';
const key='jk-owner-session-token',base='https://keunjkim.github.io/100-Mountains-Isliands/';
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
let secret='',busy=false;
try{localStorage.removeItem('jk-owner-interface');}catch{}
function apply(value){document.body.classList.toggle('jk-owner-mode',value);const trigger=document.querySelector('.jk-profile-trigger');if(trigger){trigger.disabled=!value;trigger.title=value?'프로필 사진 교체':'프로필 사진';trigger.setAttribute('aria-label',value?'김종근 JK KJK 프로필 사진 교체':'김종근 JK KJK 프로필 사진');}for(const a of document.querySelectorAll('a.ux-edit-btn[href*="gallery.html"]')){const text=value?'사진 갤러리에서 사진 보기·관리 →':'사진 갤러리에서 사진 보기 →';if(a.textContent!==text)a.textContent=text;}}
function endSession(){secret='';try{sessionStorage.removeItem(key);localStorage.removeItem('jk-owner-interface');}catch{}apply(false);location.reload();}
window.JKOwnerSession=Object.freeze({getToken:()=>secret,end:endSession,open:()=>open()});
apply(!!secret);
let queued=false;new MutationObserver(()=>{if(!queued){queued=true;queueMicrotask(()=>{queued=false;apply(!!secret);});}}).observe(document.body,{childList:true,subtree:true});
window.addEventListener('pageshow',e=>{if(e.persisted){let stored='';try{stored=sessionStorage.getItem(key)||'';}catch{}if(stored!==secret)location.reload();}});
// Normal tab/site closure clears even a browser-restorable session. Internal navigation and reload retain it.
let continuing=false;if(window.navigation?.addEventListener){window.navigation.addEventListener('navigate',e=>{continuing=!e.destination.sameDocument&&new URL(e.destination.url).origin===location.origin;});window.navigation.addEventListener('navigateerror',()=>{continuing=false;});window.addEventListener('pagehide',()=>{if(!continuing){secret='';try{sessionStorage.removeItem(key);}catch{}}});}
const dialog=el('dialog',null,'jk-profile-dialog jk-owner-dialog');dialog.setAttribute('aria-labelledby','jk-owner-title');dialog.setAttribute('data-nosnippet','');
const title=el('h2','관리자 연결');title.id='jk-owner-title';
const login=el('div'),note=el('p','① 토큰 입력 → ② GitHub 연결 인증 → ③ 작업할 메뉴 선택');
const label=el('label','GitHub 관리 토큰'),input=el('input');input.type='password';input.id='jk-owner-token';input.autocomplete='off';input.placeholder='GitHub 관리 토큰을 입력하세요';label.htmlFor=input.id;
const help=el('p','토큰은 현재 탭에서만 유지합니다. 작업 종료 또는 탭 닫기로 끝납니다. 다른 메뉴에서도 다시 입력하지 않아도 됩니다.');
const connect=el('button','GitHub 연결 인증','jk-profile-save');connect.type='button';
const create=el('a','토큰 만들기','jk-token-create');create.href='https://github.com/settings/personal-access-tokens/new';create.target='_blank';create.rel='noopener noreferrer';
const hints=el('details');hints.append(el('summary','처음 토큰을 만들 때 확인'),el('p','소유자 KeunJKim · 저장소 100-Mountains-Isliands · Contents 읽기/쓰기 권한. 토큰을 채팅에 보내지 마세요.'));
const authActions=el('div',null,'jk-profile-actions');authActions.append(create,connect);login.append(note,label,input,authActions,hints,help);
const tasks=el('div',null,'jk-management-choices');tasks.hidden=true;
for(const [name,path]of [['사진 추가·삭제','gallery.html?manager=1'],['명산 산행 정보 수정','mountains.html'],['섬&산 산행 정보 수정','islands.html'],['영남알프스 수정','yeongnam-alps.html#manage-hiking-records'],['명산외산행 수정','other-hikes.html#manage-hiking-records'],['해외트래킹 글쓰기','blog.html?compose=overseas'],['새 산행 글 작성','blog.html?compose=1'],['산행 기록 통합 관리','blog.html?manage-records=1'],['블로그 글 작성·수정·삭제','blog.html'],['GPS 기록 보충','gpx-import.html']]){
 const a=el('a',name);
 a.href=base+path;
 if(a.hash==='#manage-hiking-records')a.onclick=e=>{
  if(a.pathname!==location.pathname||!window.JKListHikes?.focusManagement)return;
  e.preventDefault();
  dialog.close();
  window.JKListHikes.focusManagement();
 };
 tasks.append(a);
}
const profile=el('button','프로필 사진 교체');profile.type='button';profile.onclick=()=>{dialog.close();document.querySelector('.jk-profile-trigger')?.click();};tasks.prepend(profile);
const background=el('button','이 홈 배경 사진 교체');background.type='button';background.onclick=()=>{dialog.close();document.querySelector('.jk-home-background-trigger')?.click();};tasks.prepend(background);
const groups=[['홈·프로필 사진','대표 사진과 배경 사진을 교체합니다.',[background,profile]],['산행 정보','수정할 산이나 산행을 선택하세요.',[]],['사진 갤러리','사진과 앨범을 추가·삭제합니다.',[]],['블로그·GPS 기록','글을 작성·수정하거나 GPS 기록을 보충합니다.',[]]];
for(const a of [...tasks.querySelectorAll('a')]){const name=a.textContent;groups[name.startsWith('사진')?2:(name.startsWith('블로그')||name.startsWith('GPS')||name.startsWith('해외')||name==='새 산행 글 작성'||name==='산행 기록 통합 관리')?3:1][2].push(a);}
for(const [name,description,items]of groups){const group=el('fieldset',null,'jk-management-group');group.append(el('legend',name),el('p',description));const grid=el('div',null,'jk-management-grid');for(const item of items)grid.append(item);group.append(grid);tasks.append(group);}
const status=el('p','토큰을 입력하고 GitHub 연결 인증을 누르세요.');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
const footer=el('div',null,'jk-profile-actions'),again=el('button','토큰 다시 입력'),end=el('button','작업 종료'),close=el('button','닫기');for(const b of [again,end,close])b.type='button';again.hidden=end.hidden=true;again.onclick=()=>{login.hidden=false;tasks.hidden=true;title.textContent='관리자 연결';input.focus();};end.onclick=endSession;close.onclick=()=>dialog.close();footer.append(again,end,close);dialog.append(title,login,tasks,status,footer);document.body.append(dialog);
function showTasks(){title.textContent='관리 메뉴 · 연결됨';login.hidden=true;tasks.hidden=false;again.hidden=end.hidden=false;background.hidden=!document.querySelector('.jk-home-background-trigger');status.textContent='작업할 메뉴를 선택하세요. 인증은 현재 탭에서 작업 종료까지 유지됩니다.';}
function open(){if(secret)showTasks();else{title.textContent='관리자 연결';login.hidden=false;tasks.hidden=true;again.hidden=end.hidden=true;status.textContent='토큰을 입력하고 GitHub 연결 인증을 누르세요.';}if(!dialog.open)dialog.showModal();if(!secret)input.focus();}
dialog.addEventListener('cancel',e=>{if(busy)e.preventDefault();});dialog.addEventListener('close',()=>{input.value='';const u=new URL(location.href);if(u.searchParams.has('manage')){u.searchParams.delete('manage');history.replaceState(history.state,'',u.pathname+u.search+u.hash);}});
connect.onclick=async()=>{if(busy)return;let value=input.value.trim();input.value='';if(!value){status.textContent='관리 토큰을 입력해 주세요.';input.focus();return;}busy=true;connect.disabled=input.disabled=close.disabled=true;status.textContent='GitHub 소유자와 저장소 접근 권한을 확인하고 있습니다…';try{const headers={Accept:'application/vnd.github+json',Authorization:'Bearer '+value};const r=await fetch('https://api.github.com/user',{headers,cache:'no-store'});if(!r.ok)throw Error('인증 실패 (HTTP '+r.status+')');const me=await r.json();if(String(me.login).toLowerCase()!=='keunjkim')throw Error('홈페이지 소유자 계정이 아닙니다.');const repo=await fetch('https://api.github.com/repos/KeunJKim/100-Mountains-Isliands',{headers,cache:'no-store'});if(!repo.ok)throw Error('저장소 연결 실패 (HTTP '+repo.status+')');const data=await repo.json();if(data.permissions?.push===false)throw Error('저장소 쓰기 권한이 필요합니다. Contents 읽기/쓰기 권한을 확인하세요.');sessionStorage.setItem(key,value);secret=value;apply(true);showTasks();window.dispatchEvent(new Event('jk-owner-connected'));}catch(e){status.textContent=e.message;}finally{value='';busy=false;connect.disabled=input.disabled=close.disabled=false;}};
input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();connect.click();}});
const privateActions=el('div',null,'jk-owner-actions');privateActions.setAttribute('data-nosnippet','');const endButton=el('button','작업 종료');endButton.type='button';endButton.onclick=endSession;privateActions.append(endButton);document.body.append(privateActions);
const ready=async()=>{
 if(new URLSearchParams(location.search).get('manage')==='1')open();
 let stored='';
 try{stored=sessionStorage.getItem(key)||'';}catch{}
 if(stored&&!secret){
  try{
   const response=await fetch('https://api.github.com/user',{headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+stored},cache:'no-store'});
   if(response.status===401||(response.ok&&String((await response.json()).login).toLowerCase()!=='keunjkim')){
    if(sessionStorage.getItem(key)===stored)sessionStorage.removeItem(key);
   }else if(response.ok&&sessionStorage.getItem(key)===stored&&!secret&&!busy){
    secret=stored;apply(true);
    if(dialog.open)showTasks();
    window.dispatchEvent(new Event('jk-owner-connected'));
   }
  }catch{/* A temporary network failure leaves the saved session available for a retry. */}
 }
};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
})();

/* 마우스·키보드·터치에서 함께 사용할 수 있는 공통 메뉴 */
(() => {'use strict';
for(const h of document.querySelectorAll('h1')){const m=h.textContent.match(/^(BAC (?:100대명산|섬&산100))(,?\s*그 길의 기록)$/);if(m){const prefix=document.createElement('span');prefix.className='jk-section-prefix';prefix.textContent=m[1];h.replaceChildren(prefix,document.createTextNode(m[2]));}}
const brand=document.querySelector('#ux-navigation .ux-brand')||document.querySelector('header .brand,.topbar .brand,.site-topbar .brand');if(!brand)return;
const menu=document.querySelector('#ux-navigation .ux-menu')||document.querySelector('header nav,header .nav,.topbar .navlinks');if(!menu)return;
const bar=menu.closest('.ux-bar')||brand.closest('header .wrap,header .bar')||menu.parentElement;bar.classList.add('jk-header-grid');brand.classList.add('jk-header-title');menu.classList.add('jk-compact-menu');menu.setAttribute('aria-label','전체 산행 분류 메뉴');
let crumb=document.querySelector('#ux-navigation .ux-breadcrumb');if(!crumb){crumb=document.createElement('div');crumb.className='jk-header-breadcrumb';crumb.textContent=location.pathname==='/'?'대표 홈 · JK 의 산하정복':'대표 홈 › 산행 기록';}crumb.classList.add('jk-header-breadcrumb');bar.append(crumb);
const base='https://keunjkim.github.io/100-Mountains-Isliands/';
const sections=[
 ['BAC 100대명산',[['명산 목록','mountains.html'],['명산 지도','mountains-map.html'],['명산 사진','gallery.html?group=mountain']]],
 ['BAC 섬&산100',[['섬&산 목록','islands.html'],['섬&산 지도','islands-map.html'],['섬&산 사진','gallery.html?group=island']]],
 ['영남알프스',[['영남알프스 산행','yeongnam-alps.html'],['영남알프스 지도','yeongnam-alps-map.html'],['영남알프스 사진','gallery.html?group=alps']]],
 ['명산외산행',[['명산외산행 목록','other-hikes.html'],['명산외산행 지도','other-hikes-map.html'],['명산외산행 사진','gallery.html?group=other']]],
 ['해외트래킹',[['해외트래킹 기록','overseas-trekking.html'],['해외트래킹 사진','gallery.html?group=overseas'],['트래킹지 소개','overseas-trekking.html#trekking-destinations'],['해외트래킹 글쓰기','blog.html?compose=overseas']]],
 ['사진 갤러리',[['전체 사진','gallery.html'],['명산 사진','gallery.html?group=mountain'],['섬&산 사진','gallery.html?group=island'],['영남알프스 사진','gallery.html?group=alps'],['명산외산행 사진','gallery.html?group=other'],['해외트래킹 사진','gallery.html?group=overseas']]],
 ['산행 기록',[['산행 블로그','blog.html'],['영남알프스','blog.html?filter=alps'],['해외트래킹','overseas-trekking.html'],['기록 보충 목록','records-to-complete.html'],['GPS 산행기 작성','gpx-import.html']]]
];
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
const link=(label,path,showConnect=false)=>{
 const a=el('a',label);
 const admin=path==='?manage=1';
 a.href=admin||path.startsWith('https:')?path:base+path;
 if((admin&&!showConnect)||path.includes('?compose=')||path==='gpx-import.html'){
  a.classList.add('jk-private-nav');
  a.setAttribute('data-nosnippet','');
 }
 if(admin)a.onclick=e=>{
  e.preventDefault();
  window.JKOwnerSession?.open();
 };
 const target=new URL(a.href);
 if(target.pathname===location.pathname&&!target.search&&!target.hash)a.setAttribute('aria-current','page');
 return a;
};
const ownerStyle=el('style');ownerStyle.textContent='body:not(.jk-owner-mode) .jk-private-nav{display:none!important}';document.head.append(ownerStyle);
menu.replaceChildren(link('대표 홈','https://keunjkim.github.io/'),link('산행 홈',base));
for(const [title,items] of sections){const group=el('details',null,'jk-nav-group'),summary=el('summary',title+' ⌄'),drop=el('div',null,'jk-nav-drop');summary.setAttribute('aria-expanded','false');for(const [name,path] of items)drop.append(link(name,path,title==='산행 기록'));group.append(summary,drop);menu.append(group);}
const all=el('details',null,'jk-all-menu'),allSummary=el('summary','☰ 전체 메뉴'),panel=el('div',null,'jk-all-panel');allSummary.setAttribute('aria-expanded','false');const homes=el('section');homes.append(el('strong','홈으로'),link('대표 홈','https://keunjkim.github.io/'),link('산행 홈',base));panel.append(homes);for(const [title,items]of sections){const section=el('section');section.append(el('strong',title));for(const [name,path]of items)section.append(link(name,path));panel.append(section);}all.append(allSummary,panel);menu.append(all);
const groups=[...menu.querySelectorAll('details')];const close=except=>{for(const g of groups)if(g!==except)g.open=false;};
const alignDrop=g=>{if(!g.open)return;const drop=g.querySelector(':scope>.jk-nav-drop');if(!drop)return;drop.style.setProperty('--jk-nav-shift','0px');const r=drop.getBoundingClientRect(),anchor=g.querySelector('summary').getBoundingClientRect();const left=Math.max(12,Math.min(innerWidth-r.width-12,anchor.left+anchor.width/2-r.width/2));const shift=left-r.left;drop.style.setProperty('--jk-nav-shift',shift+'px');};
const dropSizes=new ResizeObserver(entries=>{for(const entry of entries)alignDrop(entry.target.parentElement);});for(const drop of menu.querySelectorAll('.jk-nav-drop'))dropSizes.observe(drop);window.addEventListener('resize',()=>{for(const g of groups)alignDrop(g);});
for(const g of groups){let timer;const summary=g.querySelector('summary');const show=()=>{clearTimeout(timer);close(g);g.open=true;summary.setAttribute('aria-expanded','true');alignDrop(g);};g.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')show();});g.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch'){clearTimeout(timer);timer=setTimeout(()=>{g.open=false;summary.setAttribute('aria-expanded','false');},150);}});g.addEventListener('focusin',e=>{if(e.target!==summary||summary.matches(':focus-visible'))show();});g.addEventListener('focusout',e=>{if(!g.contains(e.relatedTarget))g.open=false;});g.addEventListener('toggle',()=>{summary.setAttribute('aria-expanded',String(g.open));if(g.open){close(g);alignDrop(g);}});}
document.addEventListener('click',e=>{
 if(!menu.contains(e.target)){close();return;}
 const link=e.target.closest('a[href]');
 if(!link)return;
 const target=new URL(link.href);
 if(target.origin===location.origin&&target.pathname===location.pathname&&target.search===location.search&&target.hash)close();
});document.addEventListener('keydown',e=>{if(e.key==='Escape'){const active=groups.find(g=>g.open);close();if(active)active.querySelector('summary').focus();close();}});
})();
/* 모든 페이지에서 동일한 관리자 연결 창 사용 */
(() => {'use strict';const menu=document.querySelector('.jk-compact-menu');if(!menu)return;const entry=document.createElement('a');entry.className='jk-site-admin-entry';entry.textContent='관리자 메뉴';entry.href='?manage=1';entry.setAttribute('data-nosnippet','');const all=menu.querySelector('.jk-all-menu');if(all)all.before(entry);else menu.append(entry);entry.onclick=e=>{if(!window.JKOwnerSession)return;e.preventDefault();window.JKOwnerSession.open();};})();

/* 모든 산행 목록·GPX 산행기의 지도 연결 기능 */
(()=>{const s=document.createElement("script");s.src="https://keunjkim.github.io/100-Mountains-Isliands/gps-map-actions.js?v=20261210-map-location";document.head.append(s);})();

/* 모든 화면의 표시·버튼 크기 통일 */
(()=>{const s=document.createElement("script");s.src="https://keunjkim.github.io/100-Mountains-Isliands/compact-ui.js?v=20261211-record-action-sizing";document.head.append(s);})();

/* 선택한 산행에서 해당 사진 앨범으로 연결 */
(()=>{const s=document.createElement("script");s.src="https://keunjkim.github.io/100-Mountains-Isliands/gallery-context.js?v=20261208-search-pages";document.head.append(s);})();

/* 목록 정리·위치 유지·사진 저장 억제 */
(()=>{const s=document.createElement("script");s.src="https://keunjkim.github.io/100-Mountains-Isliands/list-refinements.js?v=20261204-overseas-nav";document.head.append(s);})();

/* 공통 메뉴와 목록의 방향키 이동 */
(()=>{const s=document.createElement('script');s.src='https://keunjkim.github.io/100-Mountains-Isliands/keyboard-navigation.js?v=20261120-keys2';document.head.append(s);})();

/* 산·섬의 대표 사진과 간략 소개 */
(()=>{const s=document.createElement('script');s.src='https://keunjkim.github.io/100-Mountains-Isliands/destination-cards.js?v=20261129-visit-count';document.head.append(s);})();

/* 모든 산행 상세 정보의 3열 배열 */
(()=>{const s=document.createElement('script');s.src='https://keunjkim.github.io/100-Mountains-Isliands/record-summary-layout.js?v=20261124-record-stats';document.head.append(s);})();

/* 지도 코스 연결·영남알프스 상세 닫기 */
(()=>{const s=document.createElement('script');s.src='https://keunjkim.github.io/100-Mountains-Isliands/map-record-controls.js?v=20261130-detail-return';document.head.append(s);})();

/* 목록 하단의 실제 산행 코스 바로가기 */
(()=>{const s=document.createElement('script');s.src='https://keunjkim.github.io/100-Mountains-Isliands/list-course-actions.js?v=20261130-list-details';document.head.append(s);})();

/* 공통 머리말·중복 이동 메뉴·통계 설명 */
(()=>{const s=document.createElement('script');s.src='https://keunjkim.github.io/100-Mountains-Isliands/navigation-cleanup.js?v=20261129-sticky-detail';document.head.append(s);})();

/* 새 페이지와 장시간 미사용 시 검색 조건 초기화 */
(()=>{const s=document.createElement('script');s.src='https://keunjkim.github.io/100-Mountains-Isliands/search-session.js?v=20261129-season-query-input';document.head.append(s);})();

/* 모든 관리자 수정창의 제목줄 위치 이동 */
(()=>{const s=document.createElement('script');s.src='https://keunjkim.github.io/100-Mountains-Isliands/editor-windows.js?v=20261210-other-dialog';document.head.append(s);})();
