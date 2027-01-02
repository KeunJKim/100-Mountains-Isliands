/* Optional photo-led journal layout. Existing plain-text posts keep their renderer. */
(()=>{
 'use strict';
 const style=document.createElement('style');
 style.textContent=`
 .reader .body:not(.jk-hiking-journal){line-height:1.8!important}
 html body #article-title{font-size:25.2px!important;line-height:1.45!important;color:#344c40!important;margin:14px 0 12px!important;overflow-wrap:anywhere}
 html body #article-title::before{content:'★';display:inline-block;margin-right:8px;color:#6b704b;font-size:.85em}
 html body #article-body,html body #article-body :is(p,li){color:#454b44!important}
 html body #article-body h3{color:#344c40!important}
 html body #article-body a{color:#3e645d!important}
 html body #article-body figcaption{color:#686e63!important}
 #article-body.jk-hiking-journal{white-space:normal!important;font-size:17px!important;line-height:1.8!important}
 #article-body.jk-hiking-journal p{font-size:17px!important;line-height:1.8!important;margin:0 0 16px!important;padding-inline-start:1em!important;text-indent:0!important;white-space:pre-line;overflow-wrap:anywhere}
 #article-body.jk-hiking-journal p:not(.jk-journal-description){line-height:1.7!important}
 #article-body.jk-hiking-journal p.jk-journal-description{text-indent:1em!important}
 /* Left-aligned journal template. Keep media, captions and number cells independent. */
 #article-body.jk-hiking-journal.jk-journal-left > :is(p,h3){text-align:left!important;text-indent:0!important;padding-inline-start:0!important}
 html body #article-body.jk-journal-left a{color:#1e6494!important;text-decoration:none!important}
 #article-body.jk-journal-left a:is(:hover,:focus-visible){background-color:#e3eef5}
 #article-body.jk-hiking-journal h3{font-size:21px!important;line-height:1.45!important;margin:28px 0 12px!important;padding-top:14px;padding-bottom:0;border-top:1px solid #cdbd9f;border-bottom:0}
 #article-body.jk-hiking-journal h3::before{content:'◆';display:inline-block;margin-right:8px;color:#426348;font-size:.75em;vertical-align:2px}
 .jk-journal-overview{width:100%;margin:0;border:1px solid #ccd8cf;border-top:3px solid #557760;border-radius:9px;border-collapse:separate;border-spacing:0;overflow:hidden;table-layout:fixed;background:#fdfefa;color:#263a2e;font-size:16px;line-height:1.5}
 .jk-journal-overview tr+tr>*{border-top:1px solid #d8e0d8}
 #article-body.jk-hiking-journal h3:has(+ :is(.jk-journal-overview,.jk-journal-guide-wrap)){margin-bottom:8px!important}
 .jk-journal-overview :is(th,td){padding:6px 9px;vertical-align:middle;text-align:start;overflow-wrap:anywhere;word-break:keep-all}
 .jk-journal-overview col:nth-child(3n+1){width:5%}
 .jk-journal-overview col:nth-child(3n+2){width:14%}
 .jk-journal-overview th{background:#eef3ec!important;color:#2d4838!important;font-weight:700;border-inline-end:1px solid #ccd8cf}
 .jk-journal-overview td{font-variant-numeric:tabular-nums;border-color:#d8e0d8!important}
 .jk-journal-overview tr:hover td{background:#fdfefa!important}
 .jk-journal-overview .jk-overview-number{background:#e5eee6!important;color:#3c5d48;font-size:.86em;font-weight:700;border-inline-end:1px solid #d2ddd3;text-align:center;white-space:nowrap}
 .jk-journal-overview td:nth-child(4){border-inline-start:1px solid #ccd8cf}
 .jk-journal-overview .jk-overview-course td:last-child{background:#f0f5ee!important;color:#274333;font-weight:600}
 .jk-journal-guide th[scope=col]{border-bottom:1px solid #ccd8cf}
 .jk-journal-guide :is(th,td)+:is(th,td){border-inline-start:1px solid #d8e0d8}
 .jk-journal-guide-wrap{margin-bottom:8px;overflow-x:auto}
 .jk-journal-guide-routes{min-width:720px}
 .jk-journal-guide-routes th:nth-child(1){width:14%}
 .jk-journal-guide-routes th:nth-child(2){width:52%}
 .jk-journal-guide-routes th:nth-child(3){width:16%}
 .jk-journal-guide-routes th:nth-child(4){width:18%}
 .jk-journal-guide-routes td:nth-child(2){text-wrap:balance;word-break:keep-all}
 .jk-journal-guide-routes .jk-journal-route-step{display:inline-block;max-width:100%;vertical-align:baseline}
 .jk-journal-guide-status th:first-child{width:18%}
 #article-transport h3{margin:18px 0 8px;color:#344c40}
 #article-transport .jk-journal-guide-status th:first-child{width:26%}
 .jk-journal-guide-line{display:block}
 @media(max-width:650px){.jk-journal-guide{display:table!important}.jk-journal-guide-status th:first-child{width:25%}.jk-journal-guide tbody{display:table-row-group!important}.jk-journal-guide tr{display:table-row!important}}
 .jk-journal-overview-divider{margin:6px 0 8px;border:0;border-top:1px solid #d3ded3}
 @media(max-width:650px){
  .jk-journal-overview,.jk-journal-overview tbody{display:block}
  .jk-journal-overview colgroup{display:none}
  .jk-journal-overview tr{display:grid;grid-template-columns:2.15rem minmax(4.9rem,24%) minmax(0,1fr)}
  .jk-journal-overview :is(th,td){padding:6px 8px}
  .jk-journal-overview tr>:nth-child(n+4){border-top:1px solid #d8e0d8}
  .jk-journal-overview td:nth-child(4){border-inline-start:0}
 }
 .jk-journal-figure{display:block;width:100%;margin:18px 0 24px!important;break-inside:avoid}
 .jk-journal-figure button{display:block;width:60%;margin-inline:auto!important;padding:0!important;background:transparent!important;border:0;cursor:zoom-in}
 .jk-journal-figure img,.reader #article-photos img{border-radius:9px}
 .jk-journal-figure img{display:block;width:auto;max-width:100%;height:auto;max-height:372px;margin-inline:auto;object-fit:contain}
 .reader #article-photos{display:flex;flex-direction:column;align-items:stretch;gap:24px}
 .reader #article-photos>button{display:block;flex:none;width:60%;margin-inline:auto!important}
 .reader #article-photos img{display:block;width:auto;max-width:100%;height:auto;max-height:318px!important;aspect-ratio:auto;margin-inline:auto;object-fit:contain}
 .jk-journal-figure figcaption{font-size:14px!important;line-height:1.5!important;margin-top:7px!important;text-align:center;color:#635c50;display:block;width:60%;max-width:100%;min-width:0;box-sizing:border-box;padding-inline:4px;margin-inline:auto!important;white-space:normal;word-break:keep-all;overflow-wrap:anywhere;text-wrap:balance}
 .jk-journal-photo-row{display:grid;grid-template-columns:repeat(var(--photo-count),minmax(0,1fr));gap:14px;width:100%;margin:18px auto 24px;align-items:start}
 .jk-journal-photo-row:has(> figure:nth-child(2):last-child){width:calc(100% - 2cm);margin-inline:auto}
 .jk-journal-photo-row .jk-journal-figure{min-width:0;margin:0!important}
 .jk-journal-photo-row .jk-journal-figure button{width:100%;background:transparent!important}
 .jk-journal-photo-row .jk-journal-figure img{width:100%;height:auto;max-height:none;object-fit:contain}
 .jk-journal-photo-row .jk-journal-figure figcaption{width:100%}
 #article-photos.jk-journal-hero{display:block;margin:18px 0 26px!important}
 #article-photos.jk-journal-hero.jk-compact-cover > figure > button{width:48%}
 .reader #article-photos.jk-journal-hero.jk-compact-cover > figure > button > img{max-height:254.4px!important}
 #article-photos.jk-journal-hero.jk-cover-88 > figure > button{width:52.8%}
 #article-photos.jk-journal-hero.jk-compact-cover > figure > figcaption{width:48%}
 #article-photos.jk-journal-hero.jk-cover-88 > figure > figcaption{width:52.8%}
 .reader #article-photos.jk-journal-hero.jk-cover-88 > figure > button > img{max-height:279.84px!important}
 #article-photos.jk-journal-hero:empty{display:none;margin:0!important}
 #article-body.jk-hiking-journal a{font-size:inherit!important;line-height:inherit!important;text-decoration:underline;text-underline-offset:3px}
 #article-body.jk-hiking-journal.jk-journal-with-lead > p:first-child{font-size:19px!important}
 @media(max-width:600px){#article-body.jk-hiking-journal p{font-size:16px!important}.jk-journal-figure{margin:16px 0 22px!important}}
 `;
 document.head.append(style);
 // New publications use plain numbers. Edits retain the publication's original creation date.
 const leftAlignedSince=Date.parse('2026-12-18T00:00:00Z');
 const plainOverviewNumbersSince=Date.parse('2026-12-06T04:25:43Z');
 let detailsRequest;
 function appendOverviewRow(rows,label,value,numberSuffix){
  const short=label!=='산행강도'&&label!=='산행코스'&&label.length+value.length<=42;
  const last=rows.lastElementChild;
  const pair=short&&last?.classList.contains('jk-overview-pair-open');
  const row=pair?last:rows.insertRow();
  if(label==='산행코스')row.classList.add('jk-overview-course');
  const number=row.insertCell(),heading=document.createElement('th');
  if(pair){
   row.cells[2].colSpan=1;
   row.classList.remove('jk-overview-pair-open');
  }else if(short)row.classList.add('jk-overview-pair-open');
  number.className='jk-overview-number';
  number.textContent=rows.querySelectorAll('.jk-overview-number').length+numberSuffix;
  heading.scope='row';
  heading.textContent=label;
  row.append(heading);
  const cell=row.insertCell();
  cell.colSpan=pair?1:4;
  cell.textContent=value;
 }
 function addRecordedCourse(post,overview,numberSuffix){

  const keys={mountain:'mountains',island:'islands'};
  const key=keys[post.category];
  const refs=post.listIds;
  if(!key||!post.hikeDate||!Array.isArray(refs)||refs.length!==1)return;
  const id=refs[0].match(post.category==='mountain'?/^m-(\d+)$/:/^i-(\d+)$/)?.[1];
  if(!id)return;
  detailsRequest??=fetch('hike-details.json',{cache:'no-cache'}).then(response=>{
   if(!response.ok)throw Error('Hike details unavailable');
   return response.json();
  }).catch(()=>{detailsRequest=null;});
  detailsRequest.then(details=>{
   const hike=details?.[key]?.[id];
   const visit=hike?.hikeDate===post.hikeDate?hike:hike?.visitsByDate?.[post.hikeDate];
   const route=typeof visit?.route==='string'?visit.route.trim():'';
   if(!overview.isConnected||!route)return;
   const cell=overview.querySelector('.jk-overview-course td:last-child');
   if(cell)cell.textContent=route;
   else appendOverviewRow(overview,'산행코스',route,numberSuffix);
  });
 }
 function appendText(node,text,labels){
  const re=/(?:https:\/\/|http:\/\/(?:namhaegosok\.co\.kr|www\.shinhanhewoon\.com|www\.daebuhw\.com)\/)[^\s]+/g;let end=0;
  for(const match of text.matchAll(re)){
   node.append(document.createTextNode(text.slice(end,match.index)));
   const a=document.createElement('a');a.href=match[0];a.textContent=labels[match[0]]||match[0];a.target='_blank';a.rel='noopener noreferrer';node.append(a);end=match.index+match[0].length;
  }
  node.append(document.createTextNode(text.slice(end)));
 }
 function balancedGuideLines(value,split,join){
  const parts=value.split(split);
  if(parts.length<2)return [value];
  const midpoint=value.length/2;
  let i=1,length=parts[0].length;
  for(let boundary=2;boundary<parts.length;boundary++){
   const nextLength=length+join.length+parts[boundary-1].length;
   if(Math.abs(nextLength-midpoint)>=Math.abs(length-midpoint))break;
   i=boundary;length=nextLength;
  }
  return [parts.slice(0,i).join(join).trim(),parts.slice(i).join(join).trim()];
 }
 function courseGuideLines(value,column){
  if(column===0)return value.includes('→')?balancedGuideLines(value,/(?=→)/,''):balancedGuideLines(value,/\s+/,' ');
  if(column===2){
   const [distance,time]=value.split(' · ');
   if(time?.startsWith('거리 미확인')&&/시간|분/.test(distance))return [time,distance];
   if(time)return [distance,value.slice(distance.length+3)];
  }
  return [value];
 }
 function appendGuideTable(body,block,section,labels){
  const isCourse=section==='다른 등산 코스';
  const headers=isCourse?['코스','주요 경로','거리·시간','공식 안내']:
   section==='교통·배편'?['항목','안내']:['구분','확인 내용'];
  const rows=block.split('\n').map(line=>line.split(' | '));
  if(rows.some(row=>row.length!==headers.length||row.some(value=>!value.trim())))return false;
  const wrap=document.createElement('div');wrap.className='jk-journal-guide-wrap';
  const table=document.createElement('table');
  table.className='jk-journal-overview jk-journal-guide '+(isCourse?'jk-journal-guide-routes':'jk-journal-guide-status');
  table.setAttribute('aria-label',section);
  const head=table.createTHead().insertRow();
  for(const label of headers){const th=document.createElement('th');th.scope='col';th.textContent=label;head.append(th);}
  const tbody=table.createTBody();
  for(const data of rows){
   const row=tbody.insertRow();
   data.forEach((value,column)=>{
    const cell=row.insertCell();
    if(isCourse&&column===1&&value.includes('→')){
     value.split(/\s*→\s*/).forEach((step,index)=>{
      const span=document.createElement('span');span.className='jk-journal-route-step';
      if(index)cell.append(' ');
      appendText(span,index?'→ '+step:step,labels);
      cell.append(span);
     });
     return;
    }
    const lines=isCourse?courseGuideLines(value,column):[value];
    if(lines.length===1){appendText(cell,value,labels);return;}
    lines.forEach(line=>{
     const span=document.createElement('span');span.className='jk-journal-guide-line';appendText(span,line,labels);cell.append(span,' ');
    });
   });
  }
  wrap.append(table);body.append(wrap);return true;
 }
 function renderTransport(post,target){
  const text=post.body||'';
  if(!target)return text;
  target.replaceChildren();
  target.hidden=true;
  if(post.category!=='island')return text;
  const [heading,rows,...rest]=text.trim().split(/\r?\n\s*\r?\n/);
  if(!/^(?:◆\s*)?교통·배편(?:\s*\([배차]\)){0,2}$/.test(heading)||!rows||!rest.length)return text;
  if(!appendGuideTable(target,rows.replace(/\r\n/g,'\n'),'교통·배편',post.journal?.linkLabels||{}))return text;
  const title=document.createElement('h3');title.textContent='◆ '+heading.replace(/^◆\s*/,'');
  target.prepend(title);
  target.hidden=false;
  return rest.join('\n\n');
 }
 window.JKHikingJournal={renderTransport,render(post,{body,photos,showLight,bodyText=post.body}){
  body.classList.remove('jk-hiking-journal','jk-journal-with-lead','jk-journal-left');photos.classList.remove('jk-journal-hero','jk-compact-cover','jk-cover-88');
  if(post.journal?.version!==1)return false;
  body.replaceChildren();photos.replaceChildren();body.classList.add('jk-hiking-journal','jk-journal-with-lead');photos.classList.add('jk-journal-hero');
  const used=new Set(),items=post.photos||[],journal=post.journal;
  if(post.journal?.alignLeft||Date.parse(post.createdAt)>=leftAlignedSince)body.classList.add("jk-journal-left");
  const numberSuffix=Date.parse(post.createdAt)>=plainOverviewNumbersSince?'':'.';
  const media=journal.media||[];
  const headings=journal.headings||[];
  const heroMedia=Array.isArray(journal.heroMedia)?journal.heroMedia.filter(item=>items.includes(item.src)):[];
  const orderedMedia=['',...headings].flatMap(section=>media.filter(m=>m.section===section).map(m=>m.src));
  const lightItems=[...new Set([
   ...(heroMedia.length?heroMedia.map(item=>item.src):media.some(m=>m.src===items[0])?[]:items.slice(0,1)),
   ...orderedMedia.filter(src=>items.includes(src)),
   ...items
  ])];
  function figure(src,caption,target){
   const i=lightItems.indexOf(src);if(i<0||used.has(src))return;used.add(src);
   const f=document.createElement('figure'),b=document.createElement('button'),img=document.createElement('img'),c=document.createElement('figcaption');
   f.className='jk-journal-figure';b.type='button';b.setAttribute('aria-label',(caption||post.title)+' 크게 보기');img.src=src;img.alt=caption||post.title;img.loading='lazy';b.append(img);b.onclick=()=>showLight(lightItems,i);c.textContent=caption||post.title;f.append(b,c);target.append(f);
  }
  if(!heroMedia.length && journal.heroScale===0.8)photos.classList.add('jk-compact-cover');
  if(!heroMedia.length && journal.heroScale===0.88)photos.classList.add('jk-cover-88');
  if(heroMedia.length)mediaGroup(heroMedia,photos);
  else if(!journal.media?.some(m=>m.src===items[0]))figure(items[0],journal.heroCaption,photos);
  function mediaGroup(media,container=body){
   const available=media.filter(m=>items.includes(m.src)&&!used.has(m.src));
   let target=container;
   if(available.length>1){target=document.createElement('div');target.className='jk-journal-photo-row';target.style.setProperty('--photo-count',available.length);container.append(target)}
   for(const m of available)figure(m.src,m.caption,target);
   if(available.length>1){
    const images=[...target.querySelectorAll('img')];
    const sizeRow=()=>{
     if(images.some(img=>!img.naturalWidth||!img.naturalHeight))return;
     const ratios=images.map(img=>img.naturalWidth/img.naturalHeight);
     target.style.gridTemplateColumns=ratios.map(r=>`minmax(0,${r}fr)`).join(' ');
     if(images.length!==2)target.style.maxWidth=(ratios.reduce((a,b)=>a+b,0)*340+(images.length-1)*14)+'px';
    };
    for(const img of images)img.addEventListener('load',sizeRow,{once:true});sizeRow();
   }
  }
  let section='',overviewDone=false;const flush=()=>mediaGroup((journal.media||[]).filter(m=>m.section===section));
  for(const block of (bodyText||'').split(/\n\s*\n/)){
   if(!block.trim())continue;
   if((journal.headings||[]).includes(block.trim())){
    flush();section=block.trim();
    if(section==='GPS 산행 지도'){window.JKBlogRoute?.insert(post,body,showLight);continue;}
    if(section==='다음 방문 참고'&&!headings.includes('GPS 산행 지도'))window.JKBlogRoute?.insert(post,body,showLight);
    const h=document.createElement('h3');h.textContent=section;body.append(h);
   }
   else if(/^(?:이날의 )?산행 한눈에$/.test(section)&&!overviewDone){
    overviewDone=true;
    const table=document.createElement('table'),divider=document.createElement('hr');
    table.className='jk-journal-overview';
    table.setAttribute('aria-label','산행 요약');
    const columns=document.createElement('colgroup');
    for(let i=0;i<6;i++)columns.append(document.createElement('col'));
    table.append(columns);
    const rows=table.createTBody();
    for(const line of block.trim().split('\n').map(text=>text.trim()).filter(Boolean)){
     const separator=line.indexOf(' | ');
     if(separator<0)appendOverviewRow(rows,'산행 정보',line,numberSuffix);
     else appendOverviewRow(rows,line.slice(0,separator),line.slice(separator+3),numberSuffix);
    }
    divider.className='jk-journal-overview-divider';
    body.append(table,divider);
    addRecordedCourse(post,rows,numberSuffix);
   }
   else if(['다른 등산 코스','탐방로 개방·통제','탐방로 개방·통제와 준비물'].includes(section)&&appendGuideTable(body,block,section,journal.linkLabels||{}))continue;
   else{const p=document.createElement('p'),first=block.trim().split('\n')[0];if(/[.!?。]$/.test(first)&&!/^https:\/\//.test(first)&&!/^[^·\n]{1,24}\s·/.test(first))p.className='jk-journal-description';appendText(p,block,journal.linkLabels||{});body.append(p)}
  }
  flush();mediaGroup(items.filter(src=>!used.has(src)).map(src=>({src,caption:(journal.media||[]).find(m=>m.src===src)?.caption})));
  window.JKBlogRoute?.insert(post,body,showLight);
  return true;
 }};
})();
