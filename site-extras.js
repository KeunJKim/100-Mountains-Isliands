/* 100개의 산과 섬 — 기능 확장: 기록일, 대표사진, 블로그, 지도 위치 */
(() => {
'use strict';
const CONFIG_FILE = 'site-config.json';
const configUrl = () => CONFIG_FILE + '?v=' + Date.now();
const validBlog = value => {try { const u=new URL(value);return u.protocol==='https:' && ['blog.naver.com','m.blog.naver.com'].includes(u.hostname) ? u.href : ''; } catch (_) { return ''; }};
const validHero = value => typeof value==='string' && /^photos\/site-hero-[a-zA-Z0-9_-]+\.jpg$/.test(value);
async function publicConfig(){try {const r=await fetch(configUrl(),{cache:'no-store'});return r.ok?await r.json():{};}catch(e){return {}}}
function make(tag,props={},text=''){const el=document.createElement(tag);for(const [k,v] of Object.entries(props)){if(k==='className')el.className=v;else if(k==='type')el.type=v;else el.setAttribute(k,v);}if(text)el.textContent=text;return el;}
function decorateBlog(url){const u=validBlog(url);if(!u)return;const panel=document.getElementById('blog');if(panel){const p=panel.querySelector('p');if(p)p.textContent='직접 촬영한 산행 사진과 기록을 네이버 블로그에서도 확인해 보세요.';let btn=document.getElementById('blog-direct-link');if(!btn){btn=make('a',{id:'blog-direct-link',className:'button primary',target:'_blank',rel:'noopener noreferrer'},'네이버 산행 블로그 바로가기 ↗');panel.append(btn);}btn.href=u;btn.style.display='inline-block';btn.style.marginTop='10px';}
for(const link of document.querySelectorAll('a')){if(link.textContent.trim()==='블로그 연결'){link.href=u;link.target='_blank';link.rel='noopener noreferrer';}}
}
async function enhanceHome(){if(!document.getElementById('blog'))return;const conf=await publicConfig();
if(validHero(conf.homeHero)){
 const style=make('style');style.textContent='body.has-new-hero::before{background-image:linear-gradient(180deg,rgba(7,16,26,.03) 0%,rgba(7,16,26,.07) 35%,rgba(7,16,26,.33) 54%,rgba(7,16,26,.76) 74%,#07101a 100%),linear-gradient(90deg,rgba(7,16,26,.03) 0%,rgba(7,16,26,.08) 40%,rgba(7,16,26,.47) 70%,rgba(7,16,26,.66) 100%),var(--user-hero-photo)!important;}';document.head.append(style);
 const img=new Image();img.onload=()=>{document.body.style.setProperty('--user-hero-photo','url("'+conf.homeHero+'")');document.body.classList.add('has-new-hero');};img.onerror=()=>console.warn('기존 설산 대표 사진을 유지합니다');img.src=conf.homeHero;
}
decorateBlog(conf.blogUrl);
}
async function enhanceGallery(){const box=document.getElementById('manager'),list=document.getElementById('album-list');if(!box||!list)return;
// 날짜: 사용자가 BAC 인증일임을 확인한 기존 날짜를 표시합니다.
let dateData={};try{const r=await fetch('album-dates.json',{cache:'no-store'});if(r.ok)dateData=(await r.json()).albums||{};}catch(e){console.warn('날짜 목록은 아직 업로드되지 않았습니다')}
const css=make('style');css.textContent=`.alb-name{white-space:normal!important;display:inline-flex;align-items:baseline;flex-wrap:wrap;column-gap:10px;row-gap:2px;min-width:0;line-height:1.32}.alb-name .alb-title{min-width:0;overflow-wrap:anywhere}.alb-name .alb-date{display:inline-block;flex:none;white-space:nowrap;font-size:11px;color:#e9cf91;font-weight:650;letter-spacing:.01em}.custom-admin{border-top:1px solid #4b6070;margin-top:23px;padding-top:20px}.custom-admin h3{font-size:19px;margin:0 0 8px}.custom-admin p{font-size:13px;color:#c2d0db;margin:0 0 13px}.admin-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}.admin-grid .span-all{grid-column:1/-1}.admin-grid input,.admin-grid select{width:100%;min-height:43px;border:1px solid #597183;border-radius:8px;background:#091a2b;color:white;padding:9px 11px}.admin-grid label{display:block;font-size:13px;margin:6px 0}.admin-grid .btn{margin-top:9px}.custom-admin img{display:none;max-width:100%;max-height:150px;border-radius:8px;margin-top:10px;object-fit:contain}.album-note{color:#adbed0;font-size:11px;line-height:1.5;margin:9px 0 2px}@media(max-width:700px){.admin-grid{grid-template-columns:1fr}}`;document.head.append(css);
const note=make('p',{className:'album-note'},'산·섬 이름 오른쪽의 날짜는 BAC 인증일입니다. 목록이 좁으면 날짜가 다음 줄로 표시됩니다.');document.querySelector('.sidehead')?.append(note);
function fillDates(){for(const button of list.querySelectorAll('.alb-btn')){const n=button.querySelector('.alb-name'),num=button.querySelector('.alb-num');if(!n||!num||n.querySelector('.alb-date'))continue;const label=n.textContent.trim(),number=Number(num.textContent);const a=ALBUMS.find(x=>x.no===number&&x.name===label);if(!a)continue;const info=dateData[a.id];if(!info?.date)continue;const when=make('small',{className:'alb-date'},'인증일 '+info.date.replaceAll('-','.'));n.textContent='';n.append(make('span',{className:'alb-title'},a.name),when);}}
const observer=new MutationObserver(()=>fillDates());observer.observe(list,{childList:true});fillDates();
// 기존 사이트가 사용하는 GitHub 인증 및 파일 저장 함수는 재사용하되, 토큰 값은 저장하지 않음.
const area=make('section',{className:'custom-admin'});area.innerHTML=`<h3>메인 사진 · 블로그 · 지도 관리</h3><p>GitHub 관리자 인증 연결 후 변경할 수 있습니다. 기존에 등록한 산행 사진과 목록은 유지됩니다.</p><div class="admin-grid"><div><label for="hero-photo-file">메인 홈페이지 대표사진 바꾸기 (JPG/PNG/WEBP)</label><input id="hero-photo-file" type="file" accept="image/jpeg,image/png,image/webp"><img id="hero-preview" alt="선택한 대표사진 미리보기"><button type="button" id="hero-photo-save" class="btn primary">대표사진 저장</button></div><div><label for="blog-site-url">네이버 블로그 주소</label><input id="blog-site-url" type="url" placeholder="https://blog.naver.com/내블로그"><button type="button" id="blog-site-save" class="btn primary">블로그 연결 저장</button><p style="margin-top:12px">블로그 주소를 아직 모르면 나중에 입력해도 됩니다.</p></div><div class="span-all"><h3>BAC 인증지 GPS 좌표 (선택 사항)</h3><p>정확한 인증지 위도·경도를 BAC 앱 등에서 확인한 경우에만 입력하세요. 좌표가 없으면 지도에서 장소명으로 검색합니다.</p><label for="pin-album">위치를 등록할 산 또는 섬</label><select id="pin-album"></select><div class="admin-grid"><div><label for="pin-lat">위도 (예: 37.5000)</label><input id="pin-lat" type="number" min="33" max="39.9" step="any" placeholder="위도"></div><div><label for="pin-lon">경도 (예: 127.5000)</label><input id="pin-lon" type="number" min="124" max="132" step="any" placeholder="경도"></div></div><button type="button" id="pin-save" class="btn primary">이 산·섬의 지도 위치 저장</button></div></div><p class="status" id="extras-status" aria-live="polite"></p>`;
box.append(area);
const els=ALBUMS.filter(x=>x.group==='mountain'||x.group==='island');for(const a of els){const opt=make('option',{value:a.id},`${a.no.toString().padStart(3,'0')} · ${a.name} (${a.group==='mountain'?'명산':'섬'})`);area.querySelector('#pin-album').append(opt);}
const find=id=>area.querySelector('#'+id),stat=text=>{find('extras-status').textContent=text},requireAuth=()=>{if(!ownerToken)throw new Error('먼저 위쪽에서 GitHub 인증 연결을 눌러주세요.');};
async function latest(){try{const o=await apiFetch(CONFIG_FILE);return{sha:o.sha,data:JSON.parse(b64ToText(o.content))};}catch(e){if(String(e).includes('404'))return{sha:null,data:{}};throw e;}}
async function save(update,message){requireAuth();const old=await latest();const newValue=update(old.data||{});const body={message,branch:BRANCH,content:textToB64(JSON.stringify(newValue,null,2)+'\n')};if(old.sha)body.sha=old.sha;await apiFetch(CONFIG_FILE,'PUT',body);return newValue;}
const initial=await publicConfig();if(initial.blogUrl){find('blog-site-url').value=initial.blogUrl;decorateBlog(initial.blogUrl);}
if(initial.mapPins&&typeof initial.mapPins==='object'){
 find('pin-album').addEventListener('change',()=>{const p=initial.mapPins[find('pin-album').value];find('pin-lat').value=p?.lat??'';find('pin-lon').value=p?.lon??'';});
}
find('hero-photo-file').addEventListener('change',()=>{const file=find('hero-photo-file').files?.[0],prev=find('hero-preview');if(!file){prev.style.display='none';return;}if(prev.dataset.url)URL.revokeObjectURL(prev.dataset.url);const url=URL.createObjectURL(file);prev.dataset.url=url;prev.src=url;prev.style.display='block';});
find('hero-photo-save').onclick=async()=>{try{requireAuth();const file=find('hero-photo-file').files?.[0];if(!file)throw Error('대표사진을 선택하세요.');if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>30*1024*1024)throw Error('JPG/PNG/WEBP 중 30MB 이하 사진만 가능합니다.');stat('대표사진을 변환하고 GitHub에 올리는 중…');const blob=await compactImage(file),b64=await blobAsB64(blob),path='photos/site-hero-'+Date.now().toString(36)+'.jpg';await apiFetch(path,'PUT',{message:'Upload new hiking homepage cover',branch:BRANCH,content:b64});await save(v=>({...v,homeHero:path}),'Set hiking homepage cover photo');stat('대표사진 저장 완료! GitHub Pages 배포가 완료되면 메인 페이지에 표시됩니다.');}catch(e){stat('대표사진 저장 실패: '+e.message);}};
find('blog-site-save').onclick=async()=>{try{requireAuth();const raw=find('blog-site-url').value.trim(),url=raw?validBlog(raw):'';if(raw&&!url)throw Error('https://blog.naver.com/... 형식의 주소만 입력하세요.');await save(v=>({...v,blogUrl:url}),'Update Naver hiking blog link');stat(url?'네이버 블로그 연결 저장 완료! 배포 후 상단 메뉴에서 열립니다.':'블로그 연결을 해제했습니다.');}catch(e){stat('블로그 연결 실패: '+e.message);}};
find('pin-save').onclick=async()=>{try{requireAuth();const album=find('pin-album').value,lat=Number(find('pin-lat').value),lon=Number(find('pin-lon').value);if(!find('pin-lat').value||!find('pin-lon').value||lat<33||lat>39.9||lon<124||lon>132)throw Error('BAC 인증지에서 확인한 국내 위도·경도를 정확하게 입력해 주세요.');await save(v=>({...v,mapPins:{...(v.mapPins||{}),[album]:{lat,lon,source:'관리자가 입력한 BAC 인증지 좌표'}}}),'Set verified hiking map point');stat('GPS 좌표 저장 완료! 지도에서 해당 장소를 선택하면 핀이 표시됩니다.');}catch(e){stat('지도 좌표 저장 실패: '+e.message);}};
}
async function enhanceMap(){const iframe=document.querySelector('.mapbox iframe'),container=document.querySelector('.mapbox'),caption=document.getElementById('mapcaption');if(!iframe||!container||!caption||typeof data==='undefined'||typeof rows==='undefined')return;
const kind=document.body.dataset.hikeMapKind;
const bacDirectory=kind==='mountains'||kind==='islands';
const officialUrl=bacDirectory?'https://bac.blackyak.com/BAC/ChallengeProgram/'+(kind==='islands'?'158':'114'):'https://bac.blackyak.com/BAC/Home/';
const css=make('style');css.textContent='.bac-map-link{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:12px 15px;background:#122d40;border:1px solid #344e65;border-radius:10px;margin:12px 0;font-size:13px}.bac-map-link a{color:#eed89f;text-decoration:underline;text-underline-offset:3px}.map-location-warning{font-size:12px;color:#b9cbd9;padding:9px 14px;background:#102437}.bac-tag{font-weight:700;color:#e9d195}';document.head.append(css);
const bar=make('div',{className:'bac-map-link'});bar.append(make('span',{className:'bac-tag'},'BAC 명산·섬&산 인증지 확인'),make('a',{href:officialUrl,target:'_blank',rel:'noopener noreferrer'},'BAC 공식 인증지 지도·목록 열기 ↗'));container.parentElement.insertBefore(bar,container);
const notice=make('div',{className:'map-location-warning'},'목록에서 산·섬을 선택하세요. 지도 위에서 마우스 휠로 확대·축소할 수 있습니다.');container.after(notice);
let pins={};
function selectOnMap(i){const d=data[i];if(!d)return;const page=location.pathname.split('/').pop();
const mountain=d.recordUrl?new URL(d.recordUrl,location.href).searchParams.get('mountain'):d.no;
const key=page==='islands-map.html'?'i-'+d.no:mountain?'m-'+mountain:'';
const stored=pins[key];
if(bacDirectory){
 const [baseLat,baseLon]=d.point;
 const saved=stored&&stored.lat!=null&&stored.lon!=null&&Number(stored.lat)>=33&&Number(stored.lat)<=39.9&&Number(stored.lon)>=124&&Number(stored.lon)<=132;
 const lat=saved?Number(stored.lat):baseLat,lon=saved?Number(stored.lon):baseLon;
 const [naver,google]=['naver','google'].map(id=>document.getElementById(id));
 const name=d.certificationPoint==='정상'?d.name+' 정상':d.name+' · '+d.certificationPoint;
 window.JKGpsMapActions.setLocationLinks(naver,google,{lat,lon},name);
 for(const link of [naver,google])link.removeAttribute('aria-disabled');
 const area=[lon-.019,lat-.013,lon+.019,lat+.013].map(value=>value.toFixed(6));
 const params=new URLSearchParams({bbox:area.join(','),layer:'mapnik',marker:lat+','+lon});
 const url='https://www.openstreetmap.org/export/embed.html?'+params;
 if(iframe.src!==url)iframe.src=url;
 iframe.title=name+' 지도 (OpenStreetMap)';
 caption.textContent=name+' · '+(d.locationLabel||d.region);
 notice.textContent=saved?'관리자가 확인한 인증지 좌표입니다.':d.historicalPoint?'기록 당시 인증지인 천성산 제2봉 비로봉 위치입니다.':'BAC 공개 지도에 표시된 인증지 위치입니다.';
 return;
}
if(stored&&Number.isFinite(Number(stored.lat))&&Number.isFinite(Number(stored.lon))){const lat=Number(stored.lat),lon=Number(stored.lon);const spread=.045;const bbox=[lon-spread,lat-spread,lon+spread,lat+spread].map(v=>v.toFixed(6)).join('%2C');iframe.src='https://www.openstreetmap.org/export/embed.html?bbox='+bbox+'&layer=mapnik&marker='+lat+'%2C'+lon;caption.textContent='GPS 위치 표시: '+d.name+' · '+(d.locationLabel||d.region)+' · 입력된 인증지 좌표 ('+lat+', '+lon+')';notice.textContent='핀은 관리자가 BAC 자료를 참고하여 직접 입력한 좌표입니다. 공식 인증과 최종 대조해 주세요.';
}else{caption.textContent=d.name+' · '+(d.locationLabel||d.region)+' 지역 지도';notice.textContent='지도 위에서 마우스 휠로 확대·축소할 수 있습니다. 정확한 위치는 아래 네이버·구글 지도 또는 BAC 공식 인증지 지도에서 확인하세요.';}
}
rows.forEach((row,i)=>row.addEventListener('click',()=>selectOnMap(i)));
const conf=await publicConfig();pins=conf.mapPins||{};if(conf.blogUrl)decorateBlog(conf.blogUrl);
const initialSelection=rows.findIndex(row=>row.getAttribute('aria-pressed')==='true');if(initialSelection>=0)selectOnMap(initialSelection);
}
enhanceHome();enhanceGallery();enhanceMap();
})();
