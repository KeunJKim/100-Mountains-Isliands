/* 명산외산행 목록과 GPS 지도가 같은 기록 분류를 사용합니다. */
(() => {
 'use strict';
 const alpsIds=new Set([
  "ramblr-11154473","ramblr-11112113","ramblr-10797672","ramblr-10622177","ramblr-10606104","ramblr-10423256","ramblr-10353862","ramblr-10302971",
  "ramblr-10173042","ramblr-10159140","ramblr-10142303","ramblr-10048669","ramblr-10019107","ramblr-9987923","ramblr-9959208","ramblr-9695853",
  "ramblr-8959407","ramblr-8913268","ramblr-8630117","ramblr-8540515","ramblr-8264678","ramblr-8194933","ramblr-8077703","ramblr-8080038",
  "ramblr-8065839","ramblr-8000003","ramblr-7977441","ramblr-7965991","ramblr-6892027","ramblr-6494060","ramblr-6490904","ramblr-6489671",
  "ramblr-6448383","ramblr-6445376","ramblr-6434425","ramblr-6432253","ramblr-6178041","ramblr-5834144","ramblr-5552394","ramblr-5391682",
  "ramblr-5042866","ramblr-5006991","ramblr-5002404","ramblr-4986077","ramblr-4984640","ramblr-4952169","ramblr-4838929","ramblr-4612844",
  "ramblr-3692198"
 ]);
 const tripPage=/^(?:gpx-[a-zA-Z0-9_-]+|yeongchuksan-[0-9]{8})\.html$/;
 async function trips(){
  const response=await fetch('gpx-hikes.json',{cache:'no-cache'});
  if(!response.ok)throw Error('GPS 기록 목록을 불러오지 못했습니다.');
  const records=await response.json();
  return Array.isArray(records)?records.filter(record=>record&&!alpsIds.has(record.id)&&tripPage.test(record.filename||'')):[];
 }
 const read=path=>fetch(path,{cache:'no-cache'}).then(response=>response.ok?response.json():null).catch(()=>null);
 async function mapTrips(){
  const [gps,hidden,photos,supplement]=await Promise.all([
   trips(),read('other-hikes-hidden.json'),read('local-photo-records.json'),read('tranggle-supplements.json')
  ]);
  const deleted=new Set((hidden?.hidden||[]).map(item=>item.key));
  const matches=gps.filter(record=>record.date&&!deleted.has(record.filename));
  const albumDate=(album,date)=>album+'|'+date;
  const recorded=new Set(matches.map(record=>albumDate(record.albumId||'o-'+record.id.replace(/^ramblr-/,''),record.date)));
  const photoIndex=new Map((photos||[]).filter(record=>record.category==='other'&&!deleted.has('photo:'+record.id))
   .map(record=>[albumDate(record.albumId,record.date),record]));
  for(const record of supplement?.records||[]){
   const key=albumDate(record.albumId,record.date),photo=photoIndex.get(key);
   if(!photo||recorded.has(key)||!record.gps?.routes?.some(route=>route.length>1))continue;
   const params=new URLSearchParams({album:record.albumId,date:record.date,returnTo:'other'});
   matches.push({...photo,filename:'tranggle-records.html?'+params});
   recorded.add(key);
  }
  return matches;
 }
 window.JKOtherHikes={trips,mapTrips};
})();
