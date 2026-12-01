(() => {'use strict';
const names=['전체','가지산','운문산','천황산','재약산','간월산','신불산','영축산','고헌산','문복산','연계 산행'];
const list=document.getElementById('alps-records'),search=document.getElementById('alps-search'),sort=document.getElementById('alps-sort'),count=document.getElementById('alps-count'),filters=document.getElementById('summit-filters');let selected='전체',records=[],summitCovers={};
const returnUrl=new URL(location.href);
const returnFilter=returnUrl.searchParams.get('summit');
let returnDetail=returnUrl.searchParams.get('detail');
if(returnDetail&&names.includes(returnFilter))selected=returnFilter;
const nationalDates = new Map();
const coverStyle=document.createElement('style');coverStyle.textContent='.jk-alps-cover-row{display:flex;align-items:center;gap:9px;margin:5px 0;min-width:0}.jk-alps-cover-row .jk-alps-intro{flex:1;min-width:0;margin:0!important}.jk-alps-summit-cover{display:block;flex:0 0 76px;width:76px!important;height:64px!important;max-width:76px!important;object-fit:contain;background:#f5efdf;border:1px solid #dac9ae;border-radius:6px;box-sizing:border-box}';document.head.append(coverStyle);
const el=(tag,text)=>{const e=document.createElement(tag);if(text)e.textContent=text;return e;};
// 산 소개는 실제 방문일의 날씨·완등 여부를 뜻하지 않습니다.
// 참고: 울산관광 영남알프스 소개·하늘억새길, 한국민족문화대백과사전 천황산.
// https://www.ulsan.go.kr/tour/korean/contents.ulsan?mId=001002001002008000
// https://encykorea.aks.ac.kr/Article/E0056095
const introductions={
 '가지산':'영남알프스의 큰 산줄기를 이루는 가지산, 정상과 능선의 풍경을 담은 산행입니다.',
 '운문산':'영남알프스의 한 봉우리 운문산에서 남긴 산길과 정상 풍경의 기록입니다.',
 '천황산':'사자평과 주변 산줄기를 품은 천황산, 고원 풍경을 만나는 산행입니다.',
 '재약산':'사자평 억새로 이름난 재약산에서 넓게 펼쳐지는 고원의 매력을 만납니다.',
 '간월산':'간월재의 억새와 이어지는 산줄기가 매력적인 영남알프스의 봉우리입니다.',
 '신불산':'너른 억새밭과 영축산으로 이어지는 능선이 인상적인 산입니다.',
 '영축산':'신불산으로 이어지는 억새 능선에서 영남알프스의 탁 트인 풍경을 만납니다.',
 '고헌산':'정상 부근의 억새와 주변 산줄기를 조망하는 즐거움이 있는 산입니다.',
 '문복산':'청도와 경주 사이의 산줄기에서 주변 봉우리를 바라보는 산입니다.',
 '간월산·신불산':'간월재의 억새와 두 산의 능선 풍경을 함께 담은 간월산·신불산 연계 산행입니다.',
 '가지산·운문산':'가지산과 운문산의 산줄기를 함께 담은 영남알프스 연계 산행 기록입니다.',
 '천황산·재약산':'천황산과 재약산 사이의 산줄기와 사자평 억새가 매력적인 연계 산행입니다.',
 '간월산·신불산·영축산':'간월재에서 신불산·영축산으로 이어지는 억새 능선의 매력을 담은 연계 산행입니다.',
 '신불산·영축산':'신불산과 영축산 사이에 펼쳐지는 넓은 억새 능선이 인상적인 연계 산행입니다.'
};
function introFor(r){const key=(r.summits||[]).join('·');if(introductions[key])return introductions[key];if(r.title.includes('입석대'))return '능동산과 입석대 일대에서 남긴 산길과 풍경의 기록을 모았습니다.';if(r.title.includes('능동산'))return '능동산에서 남긴 산행 사진과 걸음의 기억을 모았습니다.';if(r.title.includes('배내봉'))return '배내봉에서 남긴 능선 풍경과 산행의 기억을 모았습니다.';return '영남알프스의 산길에서 직접 남긴 풍경과 산행 기록을 모았습니다.';}
// 정상 고도: alps-summit-elevations.json의 출처 기준이며 GPS 최고 고도와 구분합니다.
const summitElevations={"가지산":1241,"운문산":1188,"천황산":1189,"재약산":1108,"간월산":1069,"신불산":1159,"영축산":1081,"고헌산":1034,"문복산":1015,"능동산":983,"배내봉":966};
function elevationFor(r){const names=[...new Set([...(r.summits||[]),...Object.keys(summitElevations).filter(name=>r.title.includes(name))])].filter(name=>summitElevations[name]);return names.map(name=>(names.length>1?name+' ':'')+summitElevations[name].toLocaleString('ko-KR')+'m').join(' · ');}
const linkedMountains = new Map([['가지산',5],['신불산',58],['재약산',73]]);
const routeName = record => {
  if (record.summits.length) return record.summits.join('·');
  return record.title.includes('능동산') ? '능동산' : record.title.includes('배내봉') ? '배내봉' : record.title;
};
function groupedRecords() {
  const groups = new Map();
  function add(name, record) {
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push(record);
  }
  for (const record of records) {
    if (selected === '연계 산행') {
      if (record.summits.length !== 1) add(routeName(record),record);
    } else if (record.summits.length) {
      for (const name of record.summits) if (selected === '전체' || selected === name) add(name,record);
    } else if (selected === '전체') add(routeName(record),record);
  }
  if (selected !== '연계 산행') {
    for (const [name, dates] of nationalDates) {
      const group = groups.get(name);
      if (!group) continue;
      const mountain = linkedMountains.get(name);
      const days = new Set(group.map(record => record.date));
      for (const date of dates) if (!days.has(date)) {
        add(name,{id:mountain+'-'+date,title:name,date,mountain,
          summits:[name],region:group[0].region,url:'mountains.html?mountain='+mountain});
      }
    }
  }
  return groups;
}
const dateText = date => date.replaceAll('-','.');
function groupCard(name, group, matches) {
  const latest = matches[0];
  const dates = [...new Set(group.map(record=>record.date))];
  const regions = [...new Set(group.map(record=>record.region.replace('대한민국 ','')))];
  const summary = introductions[name] || introFor(latest);
  const card = el('article');
  card.className = 'record';
  const title = el('h3'), open = el('button',name);
  open.type = 'button';
  open.className = 'jk-alps-title';
  open.onclick = () => window.JKListHikes.open(card);
  title.append(open);
  const height = summitElevations[name] ? summitElevations[name].toLocaleString('ko-KR')+'m' :
    elevationFor({summits:name.split('·'),title:name});
  if (height) {
    const elevation = el('span','정상 '+height);
    elevation.className = 'jk-alps-elevation';
    title.append(elevation);
  }
  card.append(title,el('small','산행기록 '+dates.length+'회 · 최근 '+dateText(group[0].date)),el('p',regions.join(' · ')));
  const body = el('div'), intro = el('p',summary);
  body.className = 'jk-alps-cover-row';
  intro.className = 'jk-alps-intro';
  body.append(intro);
  const cover = summitCovers.named?.[name] || summitCovers.alps?.[latest.id];
  if (cover) {
    const image = el('img');
    image.className = 'jk-alps-summit-cover jk-photo-protected';
    image.src = cover.src;
    image.alt = cover.alt;
    image.loading = 'lazy';
    image.width = 76;
    image.height = 64;
    image.draggable = false;
    image.onerror = () => image.remove();
    body.append(image);
  }
  card.append(body);
  const searchable = el('span',group.map(record=>searchText(record,name)).join(' '));
  searchable.hidden = true;
  card.append(searchable);
  const mountain = selected === '연계 산행' ? undefined : linkedMountains.get(name);
  window.JKListHikes.bind(card,'alps',latest,{
    name,records:group,summary,mountain,storageNo:'summit-'+name,filter:selected,
    selectedDate:search.value.trim() && matches.length===1 ? latest.date : ''
  });
  card.addEventListener('click',event=>{
    if (!event.target.closest('a,button,[role="link"]') && window.getSelection()?.isCollapsed) open.click();
  });
  return card;
}
function searchText(record,name) {
  const data = {...record,name};
  return window.JKDestinationSearch?.info(data,'alps').text ||
    [name,record.title,record.date,record.region].join(' ');
}
function render() {
  for (const button of filters.children) button.setAttribute('aria-pressed',String(button.textContent===selected));
  const query = search.value.trim(), recentFirst = (a,b) => b.date.localeCompare(a.date);
  const groups = [];
  for (const [name,group] of groupedRecords()) {
    group.sort(recentFirst);
    const matches = query ? group.filter(record=>window.JKDestinationSearch ?
      window.JKDestinationSearch.matches({...record,name},query,'alps') : searchText(record,name).includes(query)) : group;
    if (matches.length) groups.push({name,group,matches});
  }
  const matchingDate = ({matches})=>sort.value==='old' ? matches.at(-1).date : matches[0].date;
  const direction = sort.value==='old' ? 1 : -1;
  groups.sort((a,b)=>direction*matchingDate(a).localeCompare(matchingDate(b)) || a.name.localeCompare(b.name,'ko'));
  const cards=groups.map(({name,group,matches})=>groupCard(name,group,matches));
  list.replaceChildren(...cards);
  count.textContent = groups.length+'곳 · 전체 산행 기록 '+records.length+'건';
  document.getElementById('alps-empty').hidden = groups.length>0;
  if(returnDetail){
    const index=groups.findIndex(group=>group.name===returnDetail);
    if(index>=0){
      const date=returnUrl.searchParams.get('date');
      returnDetail=null;
      for(const key of ['detail','summit','date'])returnUrl.searchParams.delete(key);
      history.replaceState(history.state,'',returnUrl);
      window.JKListHikes.open(cards[index],date);
    }
  }
}
for (const name of names) {
  const button = el('button',name);
  button.type = 'button';
  button.addEventListener('click',()=>{selected=name;render();});
  filters.append(button);
}
search.addEventListener('input',render);
sort.addEventListener('change',render);
Promise.all([
  fetch('yeongnam-alps.json?v=20261112').then(response=>{if(!response.ok)throw Error();return response.json();}),
  fetch('summit-covers.json?v=20261124').then(response=>response.ok?response.json():{}).catch(()=>({}))
]).then(([data,covers])=>{
  records=data;
  summitCovers=covers;
  render();
  return window.JKListHikes.mountainCatalog().then(async catalog=>{
    await Promise.all([...linkedMountains].map(async ([name,no])=>{
      const mountain=catalog.find(item=>item.no===no);
      if (mountain) nationalDates.set(name,await window.HikeRecords.dates('mountains',mountain));
    }));
    render();
  }).catch(()=>{});
}).catch(()=>{count.textContent='기록을 불러오지 못했습니다. 잠시 후 새로고침해 주세요.';});
})();
