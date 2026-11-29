/* 홈 검색: 메뉴와 실제 산·섬·산행 기록을 찾아 정확한 상세 화면으로 연결합니다. */
(() => {
 'use strict';const panel=document.getElementById('search-panel'),input=document.getElementById('search-input'),feedback=document.getElementById('search-feedback'),results=document.getElementById('search-results');if(!panel||!input||!results)return;
 const normalize=s=>String(s||'').replace(/\s/g,'').toLocaleLowerCase('ko');
 const menus=[['명산 지도','mountains-map.html','명산지도 산지도 100산지도 지도 gpx map'],['섬 지도','islands-map.html','섬지도 섬산지도 섬&산지도 바다지도'],['영남알프스 지도','yeongnam-alps-map.html','영알지도 영남알프스지도'],['명산 사진','gallery.html?group=mountain','산사진 명산사진'],['섬 사진','gallery.html?group=island','섬사진 섬산사진'],['영남알프스 사진','gallery.html?group=alps','영알사진 영남알프스사진'],['사진 갤러리','gallery.html','사진 갤러리 photo'],['산행 이야기·블로그','blog.html','블로그 이야기 blog 여행이야기'],['100대 명산','mountains.html','명산 산 mountain bac 100산 100대명산'],['섬&산100','islands.html','섬 바다 island 섬&산100 섬산100 100섬'],['영남알프스','yeongnam-alps.html','영남 알프스 영알'],['해외트래킹','overseas-trekking.html','해외 트래킹 해외트레킹'],['명산외 산행','other-hikes.html','여행 정보 기타 명산외 기타산행'],['기록 보충 목록','records-to-complete.html','기록보충 보충목록']].map(([name,url,aliases])=>({name,url,aliases:aliases.split(' ').map(normalize),type:'메뉴'}));
 let records=[],loading=null,opener=null,current=[],resetOnFocus=false;
 function load(){if(loading)return loading;loading=Promise.resolve(window.JKDestinationSearch?.ready).then(()=>Promise.allSettled(['destination-guides.json','gpx-hikes.json','hike-details.json','blog-posts.json'].map(file=>fetch(file+'?v='+Date.now(),{cache:'no-store'}).then(r=>{if(!r.ok)throw Error();return r.json();})))).then(([guides,gpx,details,blogs])=>{
 records=[];
 if(guides.status==='fulfilled')for(const[id,g]of Object.entries(guides.value.items)){const island=id.startsWith('i-'),edit=details.status==='fulfilled'?details.value[island?'islands':'mountains']?.[id.slice(2)]||{}:{};records.push({albumId:id,name:g.name,url:(island?'islands.html?island=':'mountains.html?mountain=')+id.slice(2),search:[g.name,g.region,edit.introduction||g.summary,edit.route,edit.notes,edit.hikeDate,...(g.photoThemes||[]),...(g.recommendedVisit?.seasons||[])].join(' '),type:island?'섬&산':'명산'});}
 if(gpx.status==='fulfilled')for(const r of gpx.value)records.push({name:(r.title||r.place)+' · '+r.date,url:r.filename,search:[r.title,r.place,r.date,r.course].join(' '),type:'GPS 산행 기록'});
 if(blogs.status==='fulfilled'&&Array.isArray(blogs.value))for(const p of blogs.value)records.push({name:p.title,url:'blog.html#post-'+encodeURIComponent(p.id),search:[p.title,p.place,p.summary,p.body,p.hikeDate,p.certDate].join(' '),type:'산행 블로그'});
 if(guides.status==='rejected')feedback.textContent='장소 자료를 불러오지 못했습니다. 메뉴 검색은 사용할 수 있습니다.';render();});return loading;}

 function render(){const q=normalize(input.value);results.replaceChildren();current=[];if(!q){feedback.textContent='산·섬 이름, 지역, 산행 날짜 또는 메뉴를 입력하세요.';return;}
  const exact=menus.filter(m=>m.aliases.includes(q)||normalize(m.name)===q),partialMenus=menus.filter(m=>!exact.includes(m)&&normalize(m.name).includes(q));
  const matches=records.filter(r=>window.JKDestinationSearch?window.JKDestinationSearch.matches(r,input.value):normalize(r.search).includes(q)).sort((a,b)=>Number(normalize(b.name).startsWith(q))-Number(normalize(a.name).startsWith(q)));
  current=[...exact,...matches,...partialMenus].slice(0,40);for(const r of current){const a=document.createElement('a');a.href=r.url;a.textContent=r.name;const small=document.createElement('small');small.textContent=r.type;a.append(small);results.append(a);}feedback.textContent=current.length?'검색 결과 '+current.length+'개 · 항목을 선택하거나 Enter를 누르세요.':loading&&records.length?'검색 결과가 없습니다. 다른 이름이나 메뉴를 입력하세요.':'장소 자료를 불러오는 중입니다. 잠시 후 다시 확인하세요.';
 }
 function open(e){loading=null;opener=e.currentTarget;input.value='';panel.classList.add('open');opener.setAttribute('aria-expanded','true');render();input.focus();load();}
 function close(){resetHomeSearch();opener?.focus({preventScroll:true});}
 // The visual home does not load the shared list scripts. Own its complete
 // search lifecycle, including browsers that restore form fields from history.
 function resetHomeSearch(){resetOnFocus=false;input.value='';current=[];results.replaceChildren();feedback.textContent='산·섬 이름, 지역, 산행 날짜 또는 메뉴를 입력하세요.';panel.classList.remove('open');document.querySelectorAll('#open-search,#mobile-search').forEach(b=>b.setAttribute('aria-expanded','false'));}
 input.autocomplete='off';document.getElementById('search-form').autocomplete='off';
 window.addEventListener('pagehide',resetHomeSearch);
 window.addEventListener('pageshow',resetHomeSearch);
 window.addEventListener('blur',()=>{resetOnFocus=!!input.value;});
 window.addEventListener('focus',()=>{if(resetOnFocus){resetOnFocus=false;input.value='';render();}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)resetHomeSearch();});
 resetHomeSearch();
 document.querySelectorAll('#open-search,#mobile-search').forEach(b=>b.addEventListener('click',open));document.getElementById('close-search').onclick=close;panel.addEventListener('click',e=>{if(e.target===panel)close();});input.addEventListener('input',render);
 document.getElementById('search-form').addEventListener('submit',async e=>{e.preventDefault();const query=input.value;await load();if(!panel.classList.contains('open')||input.value!==query)return;render();if(current.length)location.href=current[0].url;});
 panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close();}else if(e.key==='ArrowDown'||e.key==='ArrowUp'){const links=[...results.querySelectorAll('a')];if(!links.length)return;e.preventDefault();const i=links.indexOf(document.activeElement),next=e.key==='ArrowDown'?Math.min(i+1,links.length-1):Math.max(i-1,0);links[next].focus();}else if(e.key==='Tab'){const nodes=[...panel.querySelectorAll('button,input,a[href]')],first=nodes[0],last=nodes.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});
})();
