// Только для макета. На сайте работают штатные header, footer и корзина.
(()=>{
 const frame=document.getElementById('art-preview');
 const get=s=>frame.querySelector(s);
 const base='https://www.art-active24.ru';
 const top=get('.header'),lane=document.querySelector('#standMenu').content.firstElementChild.cloneNode(true),bottom=get('.bot-bar');

 const footer=document.getElementById('art-footer');
 function linkStands(scope){
  for(const a of scope.querySelectorAll('a[href*="/zakazat-vystavochnyy-stend/"]')) a.href='#top';
 }
 linkStands(frame);linkStands(footer);
 get('.header-bot__links').replaceWith(lane);
 const strip=get('.stand-tabs'),more=get('.stand-more'),list=get('#stand-list');
 for(const a of list.querySelectorAll('a')){
  a.href=base+a.getAttribute('href');a.target='_blank';a.rel='noopener';
 }
 const anchors=[...get('.stand-tabs').children,get('.stand-call')];
 const targets=anchors.map(a=>document.querySelector(a.hash));
 for(const a of anchors)list.firstElementChild.append(a.cloneNode(true));
 const compact=matchMedia('(max-width:650px)');
 function compactMenu(){
  strip.querySelector('[href="#builder"]').textContent=compact.matches?'Конструктор':'3D-конструктор';
  strip.querySelector('[href="#project"]').textContent=compact.matches?'Проекты':'По проекту';
 }
 compactMenu();
 compact.addEventListener('change',compactMenu);
 let active;
 function highlight(){
  const limit=lane.getBoundingClientRect().bottom+70;
  let index=0;
  targets.forEach((section,i)=>{if(section.getBoundingClientRect().top<=limit)index=i});
  const link=anchors[index];
  if(link===active)return;
  active?.removeAttribute('aria-current');
  link.setAttribute('aria-current','location');active=link;
  if(link.parentElement===strip)strip.scrollLeft=index===0?0:link.offsetLeft-strip.offsetLeft-(strip.clientWidth-link.offsetWidth)/2;
 }
 function toggleList(show){
  list.hidden=!show;more.setAttribute('aria-expanded',show);
 }
 more.onclick=()=>toggleList(list.hidden);
 document.addEventListener('click',event=>{if(!more.contains(event.target))toggleList(false)});
 document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!list.hidden){toggleList(false);more.focus()}});
 document.addEventListener('focusin',event=>{if(!lane.contains(event.target))toggleList(false)});
 window.addEventListener('scroll',highlight,{passive:true});
 window.addEventListener('resize',()=>{active?.removeAttribute('aria-current');active=null;highlight()});
 highlight();
 function measure(){
  const css=document.documentElement.style;
  if(lane.offsetHeight)css.setProperty('--art-frame-height',top.offsetHeight+'px');
  if(lane.offsetHeight)css.setProperty('--art-sticky',Math.ceil(lane.getBoundingClientRect().bottom)+'px');
  css.setProperty('--art-bottom',bottom.offsetHeight+'px');
 }
 const observer=new ResizeObserver(measure);
 [top,bottom].forEach(el=>observer.observe(el));
 measure();

 for(const a of frame.querySelectorAll('[data-meals-cart]')){a.querySelector('.cart-count')?.setAttribute('hidden','');a.href='#builder';a.title='Расчёт аренды';a.setAttribute('aria-label',a.title)}
 const menu=get('.drawer-menu'),menuButton=get('.header__btn'),mobile=get('.drawer-mobile__tabs-wrapper');
 const sectors=new Map([['Выставочные стенды','#top'],['Конструктор стенда','#builder'],['Застройка по проекту','#project'],['Собственное производство','#factory']]);
 function addLinks(el){
  for(const a of el.querySelectorAll('a[href],[data-route]')){
   const text=a.textContent.trim().replace(/\s+/g,' ');
   if(text&&text.length<100&&!sectors.has(text))sectors.set(text,a.href||base+a.dataset.route);
  }
 }
 addLinks(lane);
 const services=fetch('dev-frame/services.json').then(r=>r.json()).then(data=>{
  for(const [id,html] of Object.entries(data))get('#'+id).innerHTML=html;
  linkStands(menu);
  addLinks(menu);
 }).catch(()=>{
  for(const id of ['#TopMenuNewVersion','#TopMenuNewVersionMob'])get(id).append(strip.cloneNode(true));
 });
 function closeMenus(){
  menu.classList.remove('drawer-menu--open');
  menuButton.classList.remove('header__btn--active');
  menuButton.setAttribute('aria-expanded','false');
  top.classList.remove('header--active');
  mobile.classList.remove('drawer-mobile__tabs-wrapper--visible');
  get('.drawer-menu-content-open')?.classList.remove('drawer-menu-content-open');
  get('.drawer-menu-subcontent-open')?.classList.remove('drawer-menu-subcontent-open');
  get('.mobile-about-menu').classList.remove('show');
 }
 function selectTab(tab){
  const first=tab.classList.contains('drawer-menu__tab-item');
  if(first){
   get('.drawer-menu__tab-item--active')?.classList.remove('drawer-menu__tab-item--active');
   get('.drawer-menu__tabcontent--open')?.classList.remove('drawer-menu__tabcontent--open');
   tab.classList.add('drawer-menu__tab-item--active');
   get('[data-tabcontent="'+tab.id+'"]')?.classList.add('drawer-menu__tabcontent--open');
  }
  get('.drawer-menu__tabcontent-item--active')?.classList.remove('drawer-menu__tabcontent-item--active');
  get('.sub-tabcontent--open')?.classList.remove('sub-tabcontent--open');
  if(!first&&tab.id){
   tab.classList.add('drawer-menu__tabcontent-item--active');
   get('[data-subtabcontent="'+tab.id+'"]')?.classList.add('sub-tabcontent--open');
  }
 }
 menu.addEventListener('mouseover',e=>{
  const tab=e.target.closest('.drawer-menu__tab-item,.drawer-menu__tabcontent-item');
  if(tab&&!tab.contains(e.relatedTarget))selectTab(tab);
 });
 const phoneSearch=document.createElement('div');
 phoneSearch.className='preview-mobile-input';
 phoneSearch.hidden=true;
 phoneSearch.innerHTML='<input type="search" aria-label="Поиск по разделам" placeholder="Поиск по разделам">';
 frame.append(phoneSearch);
 const search=get('.header__input'),results=document.createElement('div');
 results.className='preview-results';
 results.hidden=true;
 function closeSearch(){
  phoneSearch.hidden=true;
  results.hidden=true;
  get('.header__input-clean').style.display='none';
 }
 matchMedia('(max-width: 1200px)').addEventListener('change',()=>{
  closeMenus();
  closeSearch();
 });
 function showSearch(input){
  input.parentElement.append(results);
  const query=input.value.trim().toLowerCase();
  results.replaceChildren();
  for(const [text,href] of sectors){
   if(!text.toLowerCase().includes(query))continue;
   const a=document.createElement('a');
   a.href=href;a.textContent=text;
   results.append(a);
   if(results.childElementCount===12)break;
  }
  if(!results.childElementCount)results.innerHTML='<p>Разделов не найдено</p>';
  results.hidden=false;
  get('.header__input-clean').style.display=search.value?'block':'none';
 }
 for(const input of [search,phoneSearch.firstElementChild]){
  input.addEventListener('focus',()=>showSearch(input));
  input.addEventListener('input',()=>showSearch(input));
  input.addEventListener('keydown',e=>{if(e.key==='Enter')results.querySelector('a')?.click()});
 }
 services.then(()=>{if(!results.hidden)showSearch(phoneSearch.hidden?search:phoneSearch.firstElementChild)});
 document.addEventListener('click',e=>{
  const el=e.target;
  if(!el.closest('.header__input-box,.preview-mobile-input,.header__search-btn--mob')||el.closest('.preview-results a'))closeSearch();
  if(el.closest('a[href^="#"]'))closeMenus();
  if(el.closest('.header__search-btn--mob')){
   if(phoneSearch.hidden){phoneSearch.hidden=false;phoneSearch.firstElementChild.focus()}
   else closeSearch();
  }
  if(el.closest('.header__input-clean')){search.value='';closeSearch()}
  if(el.closest('.header__btn')){
   const open=!menu.classList.contains('drawer-menu--open');
   closeMenus();
   if(open){
    menu.classList.add('drawer-menu--open');
    menuButton.classList.add('header__btn--active');
    menuButton.setAttribute('aria-expanded','true');
    top.classList.add('header--active');
   }
  }
  if(el===menu||el.closest('.drawer-mobile__close,.drawer-mobile__tabs-content-close,.tabs-subcontent-head__btn-close'))closeMenus();
  if(el.closest('.bot-bar__service-btn'))mobile.classList.add('drawer-mobile__tabs-wrapper--visible');
  const first=el.closest('[data-tabmobile]'),second=el.closest('[data-subtabmobile]');
  if(first)get('[data-tabmobilecontent="'+first.dataset.tabmobile+'"]')?.classList.add('drawer-menu-content-open');
  if(second)get('[data-drawerlinks="'+second.dataset.subtabmobile+'"]')?.classList.add('drawer-menu-subcontent-open');
  if(el.closest('.drawer-mobile__tabs-content-btn'))get('.drawer-menu-content-open')?.classList.remove('drawer-menu-content-open');
  if(el.closest('.tabs-subcontent-head__btn-back'))get('.drawer-menu-subcontent-open')?.classList.remove('drawer-menu-subcontent-open');
  const route=el.closest('[data-route]');
  if(route&&!el.closest('a')&&!first&&!second)location.href=route.dataset.route==='/zakazat-vystavochnyy-stend/'?'#top':base+route.dataset.route;
  const form=el.closest('[data-preview-form]');
  if(form){
   e.preventDefault();
   if(form.dataset.previewForm==='callback'){document.querySelector('[data-lead]').click();return}
   const notice=document.createElement('dialog');
   notice.className='dev-notice';
   const label=form.dataset.previewForm==='callback'?'Обратный звонок':'Подписка на рассылку';
   notice.innerHTML='<b>'+label+'</b><p>В макете отправка отключена.</p><button type="button">Закрыть</button><a href="'+base+'/kontakty/">Контакты Арт Актив</a>';
   document.body.append(notice);
   notice.querySelector('button').onclick=()=>notice.close();
   notice.onclose=()=>notice.remove();
   notice.showModal();
  }
 });
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){closeMenus();closeSearch();get('.header__drop').classList.remove('header__drop--show')}
  if(e.key==='Enter'&&e.target.matches('.header__drop-head,.link-head'))e.target.click();
 });
})();
