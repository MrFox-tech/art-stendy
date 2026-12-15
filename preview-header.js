// Только для макета. На сайте работают штатные header, footer и корзина.
(()=>{
 const frame=document.getElementById('art-preview');
 const get=s=>frame.querySelector(s);
 const base='https://www.art-active24.ru';
 const top=get('.header'),lane=get('.header-bot__links'),bottom=get('.bot-bar');

 const footer=document.getElementById('art-footer');
 function linkStands(scope){
  for(const a of scope.querySelectorAll('a[href*="/zakazat-vystavochnyy-stend/"]')) a.href='#top';
 }
 linkStands(frame);linkStands(footer);
 // Та же лента .hbl и выпадающие колонки, что на странице «Корпоратив».
 const strip=get('.hbl__lane'),pin=get('.hbl-dd'),trigger=pin.querySelector('a');
 const entries=[
  ['Конструктор','#builder','M12 2 2 7.5v10L12 23l10-5.5v-10L12 2ZM2 7.5 12 13l10-5.5M12 13v10'],
  ['Крупные стенды','#truss','M2 21V4h20v17h-3V8H5v13ZM2 4l5 4 5-4 5 4 5-4M2 12l3 4-3 4m20-8-3 4 3 4'],
  ['По проекту','#project','M3 20V4h10M4 20h17v-9M9 15l4-1L22 5l-3-3-9 9-1 4Zm8-11 3 3'],
  ['Мебель','#furniture','M5 10V6q0-3 3-3h8q3 0 3 3v4M3 10q2 0 2 2v2h14v-2a2 2 0 0 1 4 0v5q0 2-2 2H3q-2 0-2-2v-5q0-2 2-2ZM5 19v2m14-2v2'],
  ['Производство','#factory','M3 21V3h4v10l7-5v5l7-5v13ZM7 17h1m4 0h1m4 0h1'],
  ['Мобильные стенды','/mobilnye-stendy/','M3 4h18v13H3zM6 17v4m12-4v4M8 8h8m-8 4h4'],
  ['Баннерные стенды','/bannernye-stendy/','M2 21V3m20 18V3M2 6h20M2 17h20M8 10h8'],
  ['Ролл-апы','/kupit-roll-apy/','M6 19V2h12v17M4 19h16v3H4ZM9 6h6m-6 4h4'],
  ['Поп-апы','/pop-ap-stendy-kupit/','M2 5q10 4 20 0v15q-10-4-20 0ZM8 7v11m8-11v11'],
  ['Пресс-воллы','/arenda-pressvolla/','M3 19V4h18v15M1 20h4m14 0h4M3 16h18M8 9h1m6 0h1m-5 3h2'],
  ['Промостойки','/promo-stoyki/','M4 3h16v4H4ZM6 7v6m12-6v6M4 13h16v8H4Z'],
  ['Витрины','/arenda-vitrin/','M5 2h14v19H5ZM5 8h14M5 15h14M9 11h1m3-6h2'],
  ['Тканевые стенды','/tkanevye-stendy/','M4 21V4q4-4 8 0t8 0v12q-4 4-8 0t-8 0'],
  ['Аренда ферм','/arenda-ferm/','M2 7h20v10H2zM2 7l5 10 5-10 5 10 5-10'],
  ['Мебель для выставок','/arenda-mebeli-dlya-vystavki/','M2 9h20v3H2zM5 12v9m14-9v9'],
  ['Вопросы','#faq','M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20ZM9 9a3 3 0 1 1 4 3q-1 0-1 2m0 3h.01'],
  ['Эскиз и смета','#final','M5 2h14v20H5ZM9 7h6M9 12h6M9 17h3']
 ];
 function item(label,path){
  return '<svg aria-hidden="true" fill="none" width="20" height="20" viewBox="0 0 24 24"><path stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" d="'+path+'"/></svg><span>'+label+'</span>';
 }
 trigger.href='#top';trigger.innerHTML=item('Стенды','M3 20V4h18v16M3 8h18M1 20h22M8 20v-6h8v6');
 trigger.setAttribute('aria-label','Выставочные стенды');
 const groups=[...pin.querySelectorAll('.hbl-dd__g')];
 groups.forEach(group=>group.replaceChildren());strip.replaceChildren();
 entries.forEach(([label,url,path],i)=>{
  const a=document.createElement('a');a.innerHTML=item(label,path);
  if(url.startsWith('/')){a.href=base+url;a.target='_blank';a.rel='noopener'}else a.href=url;
  strip.append(a);groups[Math.floor(i/Math.ceil(entries.length/groups.length))].append(a.cloneNode(true));
 });
 lane.setAttribute('aria-label','Выставочные стенды');
 function mark(){
  const target=location.hash||'#top';
  for(const a of strip.children)if(a.hash===target)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
 }
 mark();window.addEventListener('hashchange',mark);
 pin.addEventListener('click',e=>{
  if(e.target.closest('a')){pin.classList.add('dismiss');document.activeElement?.blur()}
 });
 pin.addEventListener('pointerleave',()=>pin.classList.remove('dismiss'));
 pin.addEventListener('focusin',()=>pin.classList.remove('dismiss'));
 pin.addEventListener('keydown',e=>{if(e.key==='Escape'){trigger.focus();pin.classList.add('dismiss')}});
 function measure(){
  const css=document.documentElement.style;
  if(lane.offsetHeight)css.setProperty('--art-frame-height',top.offsetHeight+'px');
  css.setProperty('--art-sticky',Math.ceil(get('.header__inner').getBoundingClientRect().bottom)+'px');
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
