/* 섬별 접근 경로와 공식 여객선 시간표 안내 */
(() => {
'use strict';
const patis='https://mtis.komsa.or.kr/traffic/ferryInfo';
const reservation='https://island.theksa.co.kr/';
const ready=fetch('island-transport.json?v=20261130',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error();return r.json();}).catch(()=>null);
const make=(tag,text,cls)=>{const node=document.createElement(tag);if(text)node.textContent=text;if(cls)node.className=cls;return node;};
function link(text,url){
 const a=make('a',text);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;
}
function sourceLink(doc,key){
 const source=doc?.sources[key];return source?link(source.label+' ↗',source.url):null;
}
function addRow(dl,label,value){
 const row=make('div');const dd=make('dd');
 if(typeof value==='string')dd.textContent=value;else dd.append(value);
 row.append(make('dt',label),dd);dl.append(row);
}
function routeBlock(route,doc){
 const section=make('section',null,'jk-ferry-route'),dl=make('dl');
 if(route.via)section.append(make('h4',route.via));
 const schedule=doc?.sources[route.schedule];
 const lookup=label=>link(label,schedule?.url||patis);
 addRow(dl,'출항지',route.from||'공식 조회에서 출항지 확인');
 addRow(dl,'도착지',route.to);
 const sample=route.departures?null:route.sample;
 addRow(dl,'출항 시각',route.departures||sample?.departures||lookup('방문일 시간표 조회 ↗'));
 addRow(dl,'편도 소요 시간',route.duration||lookup('선박별 소요 시간 확인 ↗'));
 addRow(dl,'하루 운항 횟수',sample?.frequency||route.frequency||lookup('방문일 출항 횟수 확인 ↗'));
 section.append(dl);
 const basis=sample?doc.sampleDate+' 공단 출항표 예시':route.basis;
 if(route.note||basis)section.append(make('p',[basis,route.note].filter(Boolean).join(' · '),'jk-ferry-note'));
 const sources=[...new Set([route.source,route.schedule,sample?'status':null])].map(key=>sourceLink(doc,key)).filter(Boolean);
 if(sources.length){
  const links=make('div',null,'jk-ferry-links');links.append(...sources);section.append(links);
 }
 return section;
}
function render(section,island,doc){
 const entry=doc?.islands?.[island.no];
 section.replaceChildren(make('h3','교통·배편'));
 if(entry?.road){
  const info=make('dl');addRow(info,'육로 이동',entry.road);section.append(info);
  const source=sourceLink(doc,entry.source);if(source)section.append(source);
  return;
 }
 const routes=entry?.routes||[{to:island.island}];
 section.append(...routes.map(route=>routeBlock(route,doc)));
 if(!entry)section.append(make('p',doc?'공식 조회에서 섬 이름이나 주변 기항지로 검색하세요.':'배편 안내를 불러오지 못했습니다. 공식 조회를 이용하세요.','jk-ferry-note'));
 const links=make('div',null,'jk-ferry-links');
 links.append(link('실시간 운항·결항 조회 ↗',patis),link('여객선 예매 ↗',reservation));
 section.append(links);
}
function show(island,dialog){
 dialog.querySelector('.jk-island-transport')?.remove();
 const section=make('section','배편 정보를 불러오는 중입니다.','jk-island-transport');
 section.setAttribute('aria-label',island.island+' 교통·배편');
 dialog.querySelector('#detail-list')?.after(section);
 ready.then(doc=>{if(section.isConnected)render(section,island,doc);});
}
function annotate(cards){
 ready.then(doc=>{
  if(!doc)return;
  for(const card of cards.querySelectorAll('.ux-island-card[data-no]')){
   const entry=doc.islands[card.dataset.no],route=entry?.routes?.[0];
   const text=entry?.road?'육로 · '+entry.road:route?.from?'배편 · '+route.from:'';
   if(!text||card.querySelector('.jk-island-transport-line'))continue;
   const summary=make('small',text,'jk-island-transport-line');
   card.querySelector('.jk-list-region')?.after(summary);
  }
 });
}
window.JKIslandTransport={show,annotate};
})();
