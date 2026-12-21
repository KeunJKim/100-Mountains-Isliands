/* 목록의 실제 번호만 사용합니다. 이름이 모호하면 게시자가 연결 항목을 고릅니다. */
(()=>{
 'use strict';
 let entries=[];
 const linkedCourseTitles={'m-5':['가지산·문복산','가지산·운문산'],'m-58':['신불산·간월산']};
 function regionalName(name,region){
  if(!region)return name;
  const parts=name.match(/^(.+)\(([^()]+)\)$/);
  if(!parts)return name+'('+region+')';
  const qualifier=parts[2];
  if(qualifier===region)return name;
  return parts[1]+'('+region+' '+qualifier+')';
 }
 const key=s=>String(s||'').normalize('NFKC').replace(/[\s·.,｜|★]/g,'').toLowerCase();
 const stem=s=>key(String(s||'').replace(/\([^)]*\)/g,''));
 const withoutDateSuffix=title=>String(title||'').replace(/\s*(?:[·|｜]\s*|\s+)\(?\d{4}[.\/-]\s*\d{1,2}[.\/-]\s*\d{1,2}\.?\)?\s*$/u,'').trim();
 const api={
  ready:null,
  entries:()=>entries,
  resolve(post){
   const kind=post.category==='island'?'island':post.category==='mountain'?'mountain':null;
   const candidates=entries.filter(e=>!kind||e.kind===kind);
   if(Array.isArray(post.listIds))return candidates.filter(e=>post.listIds.includes(e.id));
   const name=key(post.place),exact=candidates.filter(e=>key(e.name)===name);
   if(exact.length)return exact;
   return candidates.filter(e=>{
    const base=stem(e.name);if(!base||!name.includes(base))return false;
    const homonyms=candidates.filter(x=>stem(x.name)===base);
    if(homonyms.length===1)return true;
    const qualifier=e.name.match(/\(([^)]+)\)/)?.[1];
    return qualifier&&name.includes(key(qualifier));
   });
  },
  title(title,refs){
   if(!refs.length)return title;
   const prefix='['+refs.map(r=>String(r.no).padStart(3,'0')).join('·')+']';
   return prefix+' '+String(title||'').replace(/^\s*\[\d{1,3}(?:[·,\s]+\d{1,3})*\]\s*/,'');
  },
  formatPost(post,refs){
   if(post.category==='mountain'||post.category==='island')post={...post,title:withoutDateSuffix(post.title)};
   if(!refs.length)return post;
   const description=api.title(post.title,refs).replace(/^\[[^\]]+\]\s*/,'').replace(/^★\s*/,'');
   const isIsland=post.category==='island';
   if(!isIsland&&post.category!=='mountain')return post;
   if(isIsland&&refs.some(ref=>!ref.certificationPoint))return {...post,title:api.title(post.title||refs[0].name,refs)};
   const routes=linkedCourseTitles[refs[0].id]||[];
   const route=routes.find(name=>name===post.place||description===name||description.startsWith(name+'('));
   const suffix=!isIsland&&description.includes(' · ')?description.slice(description.indexOf(' · ')):'';
   function label(withRegion){
    return refs.map(ref=>{
     const name=route||ref.name;
     const place=withRegion?regionalName(name,ref.region):name;
     return isIsland?place+' · '+ref.certificationPoint:place;
    }).join(isIsland?' / ':'·')+suffix;
   }
   // 이미 확정한 산 이름과 지역은 제목에만 두고 한 줄 도입을 보존한다.
   if(!isIsland && post.journal?.keepRegionalTitle && refs.length===1 &&
      description.startsWith(refs[0].name+'(') && description.endsWith(')'))
    return {...post,title:api.title(description,refs)};
   const displayName=label(true);
   const knownTitles=[displayName,label(false),refs.map(ref=>ref.name).join('·'),post.body.split('\n')[0]];
   const body=description&&!knownTitles.includes(description)?description+'\n\n'+post.body:post.body;
   return {...post,title:api.title(displayName,refs),body};
  },
  compare(a,b){
   const [firstA]=api.resolve(a),[firstB]=api.resolve(b);
   const group=ref=>!ref?2:ref.kind==='mountain'?0:1;
   return group(firstA)-group(firstB)||(firstA?.no??0)-(firstB?.no??0)||
    (b.hikeDate||b.createdAt||'').localeCompare(a.hikeDate||a.createdAt||'');
  },
  links(post,target){
   target.replaceChildren();
   for(const ref of api.resolve(post)){
    const a=document.createElement('a');a.href=ref.url;
    a.textContent=(ref.kind==='island'?'섬&산':'명산')+' 목록 '+String(ref.no).padStart(3,'0')+' · '+ref.name+' →';
    a.style.marginInlineEnd='16px';target.append(a);
   }
   target.hidden=!target.childNodes.length;
  }
 };
 const load=async file=>{
  const response=await fetch(file,{cache:'no-cache'});
  if(!response.ok)throw Error('목록 자료를 불러오지 못했습니다. '+file);
  return response.json();
 };
 const islandPoints=load('island-elevation-sources.json').then(data=>new Map(data.records.map(row=>[row.no,row.certificationPoint]))).catch(()=>new Map());
 api.ready=Promise.all([load('destination-guides.json'),islandPoints]).then(([data,points])=>{
  entries=Object.entries(data.items||{}).flatMap(([id,item])=>{
   const m=id.match(/^([mi])-(\d+)$/);if(!m)return [];
   const no=Number(m[2]),isIsland=m[1]==='i';
   return [{id,no,name:item.name,region:item.region,kind:isIsland?'island':'mountain',certificationPoint:isIsland?points.get(no):undefined,url:(isIsland?'islands.html?island=':'mountains.html?mountain=')+no}];
  });return entries;
 });
 window.JKBlogListNumbers=api;
})();
