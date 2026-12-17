/* 공통 표시 크기: 기존 기능·자료를 보존하고 버튼 여백과 높이를 약 20% 줄입니다. */
(() => {
 'use strict';
 if(document.getElementById('jk-compact-ui-style'))return;
 const style=document.createElement('style');style.id='jk-compact-ui-style';
 const hikeDialog=':is(dialog#details,dialog#detail.detail,dialog.jk-list-hike-dialog)';
 const summaryFields=':is(.ux-record-panel .ux-date-record > .ux-info,.jk-summary-section > .jk-detail-info-grid)';
 const recordLinks=':is(.ux-record-panel .ux-date-record > .ux-actions,.ux-date-record .jk-gps-map-actions,body:has(#gpx-payload) :is(#links,.jk-gps-map-actions)) > :is(a,button), .jk-other-record-return';
 const ownerRecordActions='.ux-record-panel > .ux-actions.jk-owner-actions';
 const listHikeEditor=':is(.jk-other-hikes,.jk-alps-records) .jk-list-hike-dialog .ux-form';
 const otherMapText=':is(.other-map-intro h1,.other-map-intro p,.other-map-panel h2,.other-map-entries button,.other-map-entries button *,.other-map-tools > :is(a,button),.other-map-panel [role="status"],#other-map-search)';
 const alpsDelete=':is(.jk-alps-records,.jk-alps-linked-record) .ux-delete-tools';
 const readableElements=[
  'main#details.tranggle-page, main#details.tranggle-page *',
  '.ux-record-panel .ux-date-record > :is(h4,.ux-help,.ux-empty)',
  summaryFields+' :is(dt,dd,dd a)',
  '.ux-record-panel .ux-course-dates > :is(span,button)',
  hikeDialog+' :is(.dhead #dialogTitle,#detail-title,#close,header h2,.jk-list-hike-close)',
  hikeDialog+' > .jk-editor-window-bar > :is(span,button)',
  listHikeEditor+', '+listHikeEditor+' *',
  otherMapText,alpsDelete+', '+alpsDelete+' *',
  '.jk-other-hikes .jk-list-hike-dialog :is(.jk-other-map-visit > :is(h3,h4,a),.jk-gps-map-actions > :is(a,button),.jk-gps-large-head > :is(h2,button),.jk-gps-large-footer > button)',
  '.jk-summary-section > h3',
  recordLinks,
  ownerRecordActions+' > button.ux-edit-btn',
  '#summit-filters > button',
  '#alps-records .jk-alps-title',
  '#article-view #back,#article-view > :is(#article-type,#article-list-links),#article-list-links a'
 ].join(',');
 style.textContent=`
 html body{font-size:14px;line-height:1.65}
 html body :is(#cards .jk-place-heading,#island-cards .jk-place-heading,#list .jk-other-heading){padding-right:38px!important}
 html body :is(#cards .id,#island-cards .ux-id,#list .jk-other-no,#cards .jk-blog-list-number,.alb-num){font-variant-numeric:tabular-nums;font-weight:700}
 html body .alb-num{width:2.2em!important}
 html body .jk-header-grid .jk-header-title{transform:none!important;font-size:16px!important;line-height:1.45!important}
 html body.jk-hiking-home .hero-copy h1,html body.jk-representative-home .hero-copy h1{zoom:1!important;transform:none!important;font-size:16px!important;line-height:1.3!important}
 html body.jk-hiking-home .hero-copy,html body.jk-representative-home .hero-copy{width:300px!important;padding:10px 12px!important}
 html body.jk-hiking-home .hero-copy .buttons{display:grid!important;grid-template-columns:repeat(6,minmax(0,1fr))!important;gap:3px!important;margin-top:7px!important}
 html body.jk-representative-home .hero-copy .buttons{display:flex!important;flex-wrap:wrap!important;gap:5px!important;margin-top:7px!important}
 html body .hero-copy .buttons .button{white-space:normal!important;min-width:0!important;line-height:1.35!important}
 html body .jk-compact-menu .jk-nav-drop{width:max-content!important;min-width:min(144px,calc(100vw - 24px))!important;max-width:calc(100vw - 24px)!important;padding:6px!important;gap:2px!important;max-height:70dvh;overflow:auto}
 html body .jk-compact-menu .jk-all-panel{gap:16px!important;padding:22px!important}
 html body .side .alb-btn{gap:13.2px;min-width:0;box-sizing:border-box}
 html body .side .alb-name{min-width:0;white-space:normal!important;overflow:visible!important;text-overflow:clip!important}
 html body .side .alb-title{white-space:normal!important;overflow-wrap:anywhere}
 html body .lightbox:has(#lb-close){padding-top:86.4px!important}
 html body .lightbox .lb-back{right:96.4px!important}
 html body .jk-home-card-stage>.grid{grid-template-columns:repeat(6,minmax(0,1fr))!important;gap:7px!important}
 html body .jk-home-card-stage .card{min-width:0!important;overflow-wrap:anywhere}
 html body .jk-home-card-stage .card .number{font-size:16px!important;line-height:1.1!important}
 html body .jk-home-card-stage .card h3{font-size:12px!important;line-height:1.35!important}
 html body .jk-home-card-stage .card :is(.coming,.more){font-size:11px!important;line-height:1.35!important}
 @media(max-width:1050px){html body .jk-home-card-stage>.grid{grid-template-columns:repeat(3,minmax(0,1fr))!important}}
 @media(max-width:600px){html body .hero-copy .buttons{grid-template-columns:repeat(3,minmax(0,1fr))!important}html body .jk-home-card-stage>.grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}html body .jk-header-grid .jk-header-title{font-size:15px!important}}
 `;
 style.textContent+=`html body :is(dialog#details,#detail.detail) :is(.ux-info,.island-detail-cell,.hike-stats>div){height:auto!important;min-height:0!important}html body :is(dialog#details,#detail.detail) :is(.ux-actions,.jk-gps-map-actions){flex-wrap:wrap!important;gap:8px!important}html body :is(dialog#details,#detail.detail) :is(.ux-info dd,.island-detail-cell dd){min-width:0;overflow-wrap:anywhere}html body :is(dialog#details,#detail.detail) .jk-guide-detail{padding:9px 0!important;margin:8px 0!important}html body :is(dialog#details,#detail.detail) :is(.ux-record-panel,.visit){padding-top:10px!important;padding-bottom:10px!important}`;
 document.head.append(style);
 style.textContent+='html body :is(input[type="search"],input[id*="search"]){min-height:36px!important;height:auto!important;padding:7px 10px!important;box-sizing:border-box;line-height:1.5!important}html body .jk-owner-dialog input{min-height:46px!important;padding:10px 12px!important}html body #photo-cards .cardinfo{padding:10px!important;gap:6px!important;align-items:flex-start}html body #photo-cards .cardinfo>span{min-width:0;overflow-wrap:anywhere}';
 style.textContent+='html body :is(input[type="search"],input[id*="search"],.filters select,.controls select,.toolbar select,.jk-season-tools select){min-height:36px!important;height:auto!important;padding:6px 8px!important;line-height:1.5!important;box-sizing:border-box}html body .jk-season-tools{padding:10px 12px!important;gap:10px!important}html body .jk-season-tools .jk-season-select-label{flex:0 1 220px!important}html body .jk-season-tools label{gap:8px!important}html body .jk-season-tools output{flex:1 1 200px!important}html body :is(.filters,.controls,.toolbar) select{min-width:135px}@media(max-width:600px){html body .jk-season-tools .jk-season-select-label{flex:1 1 100%!important}html body .jk-season-tools output{flex-basis:100%!important}}';
 style.textContent+='html body.jk-map-compact .filters{gap:7px!important}html body.jk-map-compact .filters input{min-width:0!important;flex:1 1 0!important}html body.jk-map-compact .filters select{min-width:0!important;width:125px;max-width:45%;flex:0 1 125px!important}';
 style.textContent+=`
 html body ${hikeDialog}[open]{inset-block-start:8px!important;inset-block-end:auto!important;margin-block:0!important}
 html ${alpsDelete}{font-size:15px;line-height:1.55;padding:14px 16px}
 html ${alpsDelete} :is(h4,summary){font-size:17px;line-height:1.45;font-weight:700}
 html ${alpsDelete} :is(p,label,span){font-size:15px}
 html ${alpsDelete} :is(button,select){box-sizing:border-box;font-size:15px;line-height:1.45;min-height:40px}
 html body ${hikeDialog} :is(#dialogTitle,#detail-title,header h2){font-size:22px!important;line-height:1.4!important}
 html body ${hikeDialog} :is(#close,.jk-list-hike-close){min-height:38px!important;padding:6px 12px!important;font-size:15px!important;line-height:1.45!important}
 html body ${hikeDialog} > .jk-editor-window-bar > :is(span,button){font-size:14px!important;line-height:1.45!important;color:#294337!important}
 html body :is(.ux-record-panel .ux-date-record,.jk-summary-section){--list-secondary:#31463b;--list-ink:#202b26;--list-link:#174660}
 html body :is(.ux-record-panel .ux-date-record > h4,.jk-summary-section > h3){font-size:20px!important;line-height:1.45!important;scroll-margin-top:68px}
 html body .ux-record-panel .ux-date-record > :is(.ux-help,.ux-empty){font-size:14px!important;line-height:1.6!important;color:#37463d!important}
 html body ${summaryFields} dt{font-size:15px!important;font-weight:700;color:var(--list-secondary)!important}
 html body ${summaryFields} dd{font-size:16px!important;color:var(--list-ink)!important}
 html body ${summaryFields} dd a{font-size:inherit!important;color:var(--list-link)!important;text-decoration:underline;text-underline-offset:2px}
 html body .ux-record-panel .ux-course-dates > :is(span,button){font-size:14px!important;line-height:1.45!important;color:#31463b!important}
 html body .ux-record-panel .ux-course-dates > button{min-height:32px!important;padding:5px 9px!important}
 html body .ux-record-panel .ux-date-record > .ux-actions{display:flex;flex-wrap:wrap;gap:8px}
 html body :is(${recordLinks}){
  display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;min-height:42px!important;
  max-width:100%;padding:8px 14px!important;border-color:#244e63!important;background:#244e63!important;
  color:#fffdf8!important;font-size:16px!important;font-weight:700!important;line-height:1.45!important;
  text-align:center;text-shadow:none!important;white-space:normal!important;overflow-wrap:anywhere
 }
 html body :is(${recordLinks}):hover:not([aria-disabled="true"],:disabled){background:#173c50!important}
 html body :is(${recordLinks}):is([aria-disabled="true"],:disabled){border-color:#b9ab92!important;background:#f3eee3!important;color:#4b453a!important;cursor:default}
 html body :is(${recordLinks})[hidden]{display:none!important}
 html body ${ownerRecordActions}{display:flex;align-items:center;flex-wrap:wrap;gap:8px;padding:10px 12px}
 html body .jk-editor-window ${ownerRecordActions}{padding-inline-end:48px}
 html body ${ownerRecordActions} > button.ux-edit-btn{
  box-sizing:border-box;max-width:100%;min-height:40px;height:auto;padding:8px 12px;
  font-size:16px;line-height:1.45;font-weight:700;white-space:normal;overflow-wrap:anywhere
 }
 @media(max-width:580px){html body .ux-record-panel .ux-date-record > h4{scroll-margin-top:76px}}
 `;
 const controls='button,input[type="button"],input[type="submit"],a.button,a.btn,a.action,a.ux-edit-btn,a.jk-gallery-action,.jk-compact-menu> a,.jk-compact-menu>details>summary,.jk-nav-drop>a,.jk-all-panel a,.jk-management-grid>a,.jk-gps-map-actions>a,.jk-management-choices>a,.jk-home-card-stage .card,a[role="button"],a.jk-token-create,.quick-nav>a,.ux-context-links>a,.toolbar>a,.links>a';
 const done=new WeakSet(),texts=new WeakSet();
 const px=s=>Number.parseFloat(s)||0;
 const blogEditor=node=>((document.body.dataset.standalonePost||location.pathname.endsWith('/blog.html'))&&node.closest('#admin-view'))||node.closest('body.jk-representative-home .jk-home-background-dialog');
 function compact(node){
  if(blogEditor(node)||node.matches(readableElements))return;
  if(node.matches('.jk-record-photo-close')){for(const [key,value]of Object.entries({'min-height':'34px',height:'auto',padding:'6px 12px','font-size':'14px','line-height':'21px','border-radius':'7px'}))node.style.setProperty(key,value,'important');return;}
  if(node.closest('.jk-owner-dialog')){node.style.setProperty('min-height','40px','important');node.style.setProperty('padding','8px 12px','important');return;}
  if(node.matches('.jk-alps-source-action')){for(const [key,value]of Object.entries({'font-size':'14px','line-height':'21px',padding:'4px 9px','min-height':'31px',height:'auto',margin:'0'}))node.style.setProperty(key,value,'important');return;}
  if(done.has(node)||node.matches('.jk-profile-trigger,.jk-alps-photo-action')||!node.getClientRects().length)return;
  const c=getComputedStyle(node);if(c.display==='none')return;
  // Photograph thumbnails retain their image size; only their separate action buttons shrink.
  if(node.querySelector('img')&&!node.matches('.jk-home-card-stage .card'))return;
  if(node.matches('.jk-hiking-home .hero-copy .buttons .button')){for(const [key,value]of Object.entries({'font-size':'10px','line-height':'12px','padding':'1px 0','min-height':'28px'}))node.style.setProperty(key,value,'important');done.add(node);return;}
  const font=px(c.fontSize),line=px(c.lineHeight),min=px(c.minHeight);
  const topMenu=node.matches('.jk-compact-menu>a,.jk-compact-menu>details>summary'),subMenu=node.matches('.jk-nav-drop>a,.jk-all-panel a'),album=node.matches('.side .alb-btn');
  const related=node.matches('.ux-context-links>a,.quick-nav>a,.record-return-links>.btn'),galleryChoice=node.matches('.actions>.btn,.go-home-bottom>.btn');
  const closeReturn=node.matches('.jk-bottom-close>button,.jk-gps-large-footer>.jk-gps-large-close,.lightbox .lb-back');
  const photoClose=node.matches('#lb-close,#close-lightbox,.jk-protected-viewer>button,.lightbox .close');
  const detailAction=node.matches('dialog#details #close,#detail.detail #close,dialog#details .ux-actions>a.ux-edit-btn,#detail.detail .ux-actions>a.ux-edit-btn,dialog#details a.jk-gallery-action,#detail.detail a.jk-gallery-action');
  const growth=detailAction?1.3:topMenu?1.69:subMenu?1.95:album?1.43:photoClose?1.3:closeReturn?1.2:related||galleryChoice?1.1:1;
  for(const side of ['Top','Right','Bottom','Left'])node.style.setProperty('padding-'+side.toLowerCase(),(px(c['padding'+side])*.8*growth).toFixed(2)+'px','important');
  node.style.setProperty('min-height',(Math.max(24,min*.8)*growth).toFixed(2)+'px','important');
  node.style.setProperty('font-size',Math.max(11,font*.9).toFixed(2)+'px','important');
  if(line)node.style.setProperty('line-height',Math.max(14,line*.9).toFixed(2)+'px','important');
  if(c.height!=='auto'&&node.matches('.leaflet-control a,button#close,button.close'))node.style.setProperty('height',(Math.max(24,px(c.height)*.8)*(detailAction?1.3:1))+'px','important');
  if(photoClose&&node.matches('#lb-close')){node.style.setProperty('width',(px(c.width)*1.3).toFixed(2)+'px','important');node.style.setProperty('height',(px(c.height)*1.3).toFixed(2)+'px','important');}
  else if(photoClose&&node.matches('button.close'))node.style.setProperty('height',(Math.max(24,px(c.height)*.8)*1.3).toFixed(2)+'px','important');
  if(node.matches('.jk-nav-drop>a')){node.style.setProperty('padding','6px 10px','important');node.style.setProperty('min-height','34px','important');}
  done.add(node);
 }

 // Restore the unscaled values before each DOM update. New children must not inherit
 // an already scaled size and receive another 70% reduction.
 const fontStates=new Map(),spacingDone=new WeakSet();
 function restoreFontScale(){
  for(const [node,state]of fontStates){
   if(!node.isConnected){fontStates.delete(node);continue;}
   for(const prop of ['font-size','line-height']){
    const [value,priority]=state.original[prop];
    if(value)node.style.setProperty(prop,value,priority);else node.style.removeProperty(prop);
   }
  }
 }
 function scaleTypography(){
  const measurements=[];
  const searching=[...document.querySelectorAll('input[type="search"],input[id*="search"]')].some(input=>input.value.trim());
  const page=location.pathname.split('/').pop();
  const listPage=['mountains.html','islands.html','yeongnam-alps.html','other-hikes.html','overseas-trekking.html','records-to-complete.html','blog.html'].includes(page);
  const listCards='#cards > .card,#island-cards > .ux-island-card,#alps-records > .record,#list > .card,#list > .other-record-item,#overseas-list > .trek-card';
  for(const node of document.querySelectorAll('body *:not(script):not(style):not(noscript)')){
   // Inline children also need their parent's line-box metrics reduced.
   if(node.matches('img,svg,canvas,iframe,br,hr,source,video,audio,path,polyline,polygon,circle,rect'))continue;
   if(node.matches(readableElements))continue;
   if(node.matches('#article-title,#article-detail,.jk-title-region')||node.closest('.jk-hiking-journal,.jk-journal-hero')||blogEditor(node))continue;
   const c=getComputedStyle(node),size=px(c.fontSize),line=px(c.lineHeight);
   if(!size)continue;
   measurements.push([node,size,line]);
  }
  // Measure the entire text tree before changing parents, so nested text scales once.
  for(const [node,size,line]of measurements){
   const original={};for(const prop of ['font-size','line-height'])original[prop]=[node.style.getPropertyValue(prop),node.style.getPropertyPriority(prop)];
   const topMenu=node.closest('.jk-compact-menu>a,.jk-compact-menu>details>summary'),subMenu=node.closest('.jk-nav-drop>a,.jk-all-panel a'),gallerySidebar=location.pathname.endsWith('/gallery.html')&&node.closest('.side');
   const enlargedList=node.closest('.entries .entry');
   const baseRatio=node.closest('.jk-season-tools,.jk-season-note')?1:node.closest('.jk-all-panel strong')?1.05:subMenu?1.365:topMenu?1.183:gallerySidebar||enlargedList||(listPage&&node.closest('#cards>.card,#island-cards>.ux-island-card,#alps-records>.record,#list>.card,#list>.other-record-item,#overseas-list>.trek-card,.filters button,.toolbar .btn,.ux-context-links a')?.closest('main,.ux-context-links')?.nodeType)? .91:.7;
   const tenPercent=gallerySidebar||node.closest('.ux-context-links>a,.quick-nav>a,.record-return-links>.btn,.actions>.btn,.go-home-bottom>.btn');
   const recordList=location.pathname.endsWith('/records-to-complete.html')&&node.closest('.table-wrap table');
   const closeReturn=node.closest('.jk-bottom-close>button,.jk-bottom-close>a,.jk-gps-large-footer>.jk-gps-large-close,.lightbox .lb-back');
   const photoClose=node.closest('#lb-close,#close-lightbox,.jk-protected-viewer>button,.lightbox .close');
   const detailAction=node.closest('dialog#details #close,#detail.detail #close,dialog#details .ux-actions>a.ux-edit-btn,#detail.detail .ux-actions>a.ux-edit-btn,dialog#details a.jk-gallery-action,#detail.detail a.jk-gallery-action');
   const ratio=(detailAction?baseRatio*1.3:baseRatio)*(tenPercent?1.1:1)*(recordList?1.2:1)*(closeReturn?1.2:1)*(photoClose?1.3:1);
   // Detailed records need a readable baseline independent of the compact navigation scale.
   const detailText=node.closest('dialog#details,#detail.detail,#map-hike-editor,.jk-summary-section,.jk-record-top-close')&&!node.closest('.leaflet-container,.hike-map,.tranggle-gps-map,svg');
   const detailSize=node.matches('#dialogTitle,#detail-title,h1,h2')?20:node.matches('h3')?17:node.matches('h4')?15:node.matches('small,.ux-help')?13:14;
   const mapReading=node.closest('body.jk-map-compact .panelhead,body.jk-map-compact .mapinfo,body.jk-map-compact .bac-map-link,body.jk-map-compact .map-location-warning,body.jk-map-compact .jk-map-bottom-row .jk-bottom-close');
   const mapSize=node.matches('h2,#selected')?18:node.matches('.panelhead strong')?15:node.closest('.map-location-warning')?12:node.closest('.bac-map-link,.panelhead p')?13:14;
   const listCourse=node.matches('.jk-list-course-action,.jk-alps-source-action');
   const alpsPhoto=node.matches('.jk-alps-photo-action');
   const ownerSize=node.closest('.jk-owner-dialog')?(node.matches('h2')?20:node.matches('legend')?16:node.matches('input')?15:14):0;
   const finderOption=node.matches('select,option')&&node.closest('.filters,.controls,.toolbar,.jk-season-tools');
   const searchSize=node.matches('.jk-owner-dialog input')?18:node.matches('input[type="search"],input[id*="search"]')?15.7:finderOption?13.5:node.matches('.jk-season-tools label')?16:node.matches('.jk-season-tools output,.jk-season-note')?14:node.matches('#count,#record-count')?14:searching&&node.matches('#cards .card h2,#island-cards .ux-island-card strong,#album-list .alb-name,#entries .entry strong,#alps-records .record h2,#alps-records .record h3')?16:searching&&node.matches('#cards .jk-place-meta,#cards .jk-list-region,#cards .jk-guide-intro,#island-cards .jk-place-meta,#island-cards .jk-list-region,#island-cards .jk-guide-intro,table td,table td a')?14:0;
   const adminSize=location.pathname.endsWith('/other-hikes.html')?(node.matches('.toolbar-actions>a.btn')?13.013:node.matches('.other-admin>summary')?11.76:0):0;
   const gpsStatSize=document.getElementById('gpx-payload')?(node.matches('#stats>div>small')?14:node.matches('#stats>div>strong')?16:0):0;
   const requestedLabelSize=searchSize||ownerSize||adminSize||gpsStatSize||(node.matches('.photo-card .cardinfo strong')?13:node.matches('.photo-card .cardinfo small')?11:node.matches('.photo-card .photo-caption,#lb-photo-description')?14:node.matches('.jk-photo-nav button,.jk-photo-caption,.jk-record-photo-close')?14:node.matches('#cards .jk-list-region,#island-cards .jk-list-region')?13:node.matches('.jk-site-name')?16:node.matches('.jk-site-page')?13:node.matches('.jk-site-description,.jk-site-signature,.jk-site-divider,.stats .stat>span')?12:0);
   const baseSize=requestedLabelSize||(listCourse?12:alpsPhoto?14:detailText?detailSize:mapReading?mapSize:size*ratio);
   const baseLine=adminSize?adminSize*1.65:requestedLabelSize?requestedLabelSize*1.5:listCourse?18:alpsPhoto?21:detailText?detailSize*1.6:mapReading?mapSize*1.5:line*ratio;
   let listSize=0;
   if(listPage&&node.closest(listCards)){
    if(node.matches('h2,h3,.jk-place-heading strong,.jk-alps-title-link'))listSize=18;
    else if(node.matches('.jk-guide-intro,.jk-alps-intro,.jk-other-intro,.trek-copy p,p'))listSize=15;
    else if(node.matches('.jk-list-course-action,.jk-alps-source-action,.jk-alps-photo-action,.jk-other-group-action,.jk-list-region'))listSize=14;
    else if(node.matches('.id,.ux-id,.jk-other-no'))listSize=16;
    else if(node.matches('.jk-blog-list-number'))listSize=20;
    else if(node.matches('small,.cert-inline,.jk-place-meta,.jk-other-facts,.jk-list-extra,.jk-other-meta,.meta'))listSize=13;
    else if(node.matches('.pill,.ux-marks span,.jk-season-tag,.jk-season-tags span'))listSize=12;
   }
   if(listPage&&node.matches(':is(.head,.hero,.intro) h1'))listSize=22;
   if(page==='gallery.html'&&node.matches('.alb-num'))listSize=15;
   const textSize=Math.max(baseSize,listSize);
   const textLine=listSize?Math.max(baseLine,textSize*1.45):baseLine;
   const applied={'font-size':textSize.toFixed(3)+'px','line-height':textLine?textLine.toFixed(3)+'px':node.style.getPropertyValue('line-height')};
   node.style.setProperty('font-size',applied['font-size'],'important');
   if(line||detailText)node.style.setProperty('line-height',applied['line-height'],'important');
   fontStates.set(node,{original,applied});
  }
  for(const node of document.querySelectorAll(controls+',h1,h2,h3,h4,p')){
   if(blogEditor(node)||node.closest('.jk-owner-dialog')||node.matches('.jk-record-photo-close')||node.matches(readableElements)||spacingDone.has(node)||!node.getClientRects().length)continue;
   const c=getComputedStyle(node);
   if(node.matches(controls)&&!node.querySelector('img')){
    const pads=['top','right','bottom','left'].map(side=>[side,px(c.getPropertyValue('padding-'+side))]);
    const min=px(c.minHeight);
    for(const [side,pad]of pads)node.style.setProperty('padding-'+side,(pad*.7).toFixed(3)+'px','important');
    if(min)node.style.setProperty('min-height',(min*.7).toFixed(3)+'px','important');
   }
   if(node.matches('h1,h2,h3,h4,p')){
    const top=px(c.marginTop),bottom=px(c.marginBottom);
    node.style.setProperty('margin-top',(top*.7).toFixed(3)+'px','important');
    node.style.setProperty('margin-bottom',(bottom*.7).toFixed(3)+'px','important');
   }
   spacingDone.add(node);
  }
 }


 const layoutDone=new WeakSet();
 const layouts='header:not(.hero),main,article,aside,section:not(.hero),.container,.wrap,.head,.intro,.banner,.section-head,.hero-copy,.panel,.panelhead,.card,.grid,.layout,.mapinfo,.filters,.actions,.toolbar,.stats,.stat,.hike-stats,.ux-record-panel,.ux-form,.ux-form-grid,.ux-info,dl,dd,.jk-header-grid,.jk-profile-byline,.jk-management-group,.jk-management-grid,.jk-profile-dialog,.jk-profile-actions,.jk-home-card-stage,.connect,.tags,.seo-topics,.visit,.guide,.notice,input,select,textarea,dialog,td,th,footer';
 function compactLayout(){
  const measurements=[];
  for(const node of document.querySelectorAll(layouts)){
   if(blogEditor(node)||node.closest('.jk-owner-dialog,'+listHikeEditor+','+alpsDelete)||node.matches('input[type=search],input[id*=search],.filters select,.controls select,.toolbar select,.jk-season-tools select'))continue;
   if(layoutDone.has(node)||!node.getClientRects().length||node.closest('.leaflet-container,.jk-gps-large-dialog,.lightbox'))continue;
   const c=getComputedStyle(node),values={};
   // Auto margins center the page; shrink only the vertical whitespace around it.
   for(const prop of ['margin-top','margin-bottom','row-gap','column-gap']){
    const value=c.getPropertyValue(prop);if(value.endsWith('px'))values[prop]=px(value)*.7;
   }
   const recordCell=location.pathname.endsWith('/records-to-complete.html')&&node.matches('td,th')&&node.closest('.table-wrap table');
   if(!node.matches(controls))for(const side of ['top','right','bottom','left'])values['padding-'+side]=px(c.getPropertyValue('padding-'+side))*(recordCell?.84:.7);
   let columns=null,avatar=null,copy=null;
   if(node.matches('.jk-header-grid')){const tracks=c.gridTemplateColumns.split(' ');if(tracks[0]?.endsWith('px'))columns=(px(tracks[0])*.7)+'px minmax(0,1fr)'+(tracks.length>2?' auto':'');}
   if(node.matches('.hero-copy'))copy=px(c.width)*.7;
   measurements.push({node,values,columns,copy});
  }
  for(const {node,values,columns,copy}of measurements){
   for(const [prop,value]of Object.entries(values))node.style.setProperty(prop,value.toFixed(3)+'px','important');
   if(node.matches('main,.section-head,.intro,.banner,.head,.panelhead,.mapinfo,input,select,textarea,#cards>.card,#island-cards>.ux-island-card'))node.style.setProperty('min-height','0','important');
   if(columns)node.style.setProperty('grid-template-columns',columns,'important');
   if(copy)node.style.setProperty('width',copy.toFixed(3)+'px','important');
   layoutDone.add(node);
  }
  for(const avatar of document.querySelectorAll('.jk-header-grid .jk-profile-avatar')){
   if(layoutDone.has(avatar))continue;const r=avatar.getBoundingClientRect();if(!r.width)continue;
   avatar.style.setProperty('width',(r.width*.7).toFixed(3)+'px','important');avatar.style.setProperty('height',(r.height*.7).toFixed(3)+'px','important');layoutDone.add(avatar);
  }
  for(const small of document.querySelectorAll('.section-head>small'))if(getComputedStyle(small).display!=='none')small.style.setProperty('display','block','important');
  if(innerWidth>1050){
   for(const node of document.querySelectorAll('.jk-hiking-home #mountains,.jk-hiking-home #blog,.jk-representative-home main>h2,.jk-representative-home main>.intro,.jk-representative-home main>.tags,.jk-representative-home main>.connect')){
    node.style.setProperty('width','60%','important');node.style.setProperty('margin-left','auto','important');node.style.setProperty('margin-right','auto','important');
   }
  }else{
   for(const node of document.querySelectorAll('.jk-hiking-home #mountains,.jk-hiking-home #blog,.jk-representative-home main>h2,.jk-representative-home main>.intro,.jk-representative-home main>.tags,.jk-representative-home main>.connect')){
    node.style.setProperty('width','100%','important');node.style.setProperty('margin-left','0','important');node.style.setProperty('margin-right','0','important');
   }
  }
 }

 function scan(){
  restoreFontScale();
  for(const link of document.querySelectorAll('.jk-hiking-home .hero-copy .buttons .button')){const text=link.textContent,short=text.startsWith('BAC ')?text.slice(4):text;if(short!==text){link.setAttribute('aria-label',text);link.textContent=short;}}
  for(const text of document.querySelectorAll('.jk-home-card-stage :is(.coming,.more)')){const label=text.closest('a')?.getAttribute('href')?.includes('gallery.html')?'사진 보기 →':'기록 보기 →';if(text.textContent!==label)text.textContent=label;}
  for(const menu of document.querySelectorAll('.ux-context-links')){if(!menu.querySelector('a[href*="overseas-trekking.html"]')){const a=document.createElement('a');a.href='https://keunjkim.github.io/100-Mountains-Isliands/overseas-trekking.html';a.textContent='해외트래킹';menu.append(a);}}

  document.querySelectorAll('h1,h2,h3,h4,p').forEach(node=>{
   if(node.id==='article-title'||node.matches('#article-body.jk-journal-with-lead > p:first-child')||blogEditor(node)||node.matches(readableElements))return;
   if(texts.has(node)||!node.getClientRects().length)return;
   const size=px(getComputedStyle(node).fontSize),cap={H1:30,H2:24,H3:19,H4:17,P:16}[node.tagName];
   if(size>cap)node.style.setProperty('font-size',cap+'px','important');texts.add(node);
  });
  document.querySelectorAll(controls).forEach(compact);
  scaleTypography();
  const article=document.getElementById('article-view');
  const articleCopy=document.querySelector('#article-body.jk-hiking-journal > p:not(:first-child)');
  if(article)article.style.setProperty('--article-detail-size',articleCopy?getComputedStyle(articleCopy).fontSize:'');
  compactLayout();
  // Keep enlarged flyouts inside the viewport when their parent wraps to a new row.
  for(const drop of document.querySelectorAll('.jk-nav-group[open]>.jk-nav-drop,.jk-all-menu[open]>.jk-all-panel')){
   drop.style.setProperty('translate','0px 0px');const r=drop.getBoundingClientRect();
   const shift=Math.max(12-r.left,Math.min(0,innerWidth-12-r.right));
   drop.style.setProperty('translate',shift.toFixed(2)+'px 0px');
  }
 }
 let queued=false;const schedule=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;scan();});};
 new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});
 document.addEventListener('toggle',schedule,true);window.addEventListener('jk-owner-connected',schedule);window.addEventListener('resize',schedule);scan();
})();
