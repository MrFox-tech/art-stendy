(()=>{
'use strict';
const $=q=>document.querySelector(q);
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const money=n=>n.toLocaleString('ru-RU')+' ₽';
const safe=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const sizes=[[3,2],[3,3],[4,3],[5,3]];
const largeSizes=[[6,4],[8,4],[8,6],[10,6]];
const shapes=['Прямая','Углом','Ниша','Без стен'];
const layouts={
 island:['Остров','Открыт с четырёх сторон',3,'M9 6h12v12H9zM3 18h4v3H3zM23 3h4v3h-4z'],
 corner:['Угловой','Две смежные стены',1,'M3 21V3h24M8 16h6v4H8zM21 7a3 3 0 1 0 .1 0'],
 linear:['Линейный','Вдоль прохода',0,'M3 3h24M6 15h7v4H6zM20 8h5v9h-5z'],
 lounge:['Лаунж','Диван и зона встреч',0,'M3 3h24M5 7h12v5H5zM21 9h4v4h-4zM10 15h4v4h-4zM17 15h4v4h-4z']
};
const trusses={
 none:['Без ферм','Можно добавить входной портал, раму по периметру или подвесное кольцо.'],
 portal:['Портал','Обозначим вход на стенд и разместим название бренда над проходом.'],
 perimeter:['Периметр','Соберём раму по контуру стенда для света и вывесок.'],
 ring:['Кольцо','Круговую вывеску видно из разных проходов. Подвес согласуем с площадкой.']
};
const isLarge=s=>!!(s.layout||s.truss||s.large);
const dimensions=s=>(isLarge(s)?largeSizes:sizes)[s.size];
const layoutName=s=>layouts[s.layout]?.[0]||shapes[s.shape];
function trussCost(type,w,d){
 // Sample event rates for layout comparison only.
 if(type==='none')return 0;
 return type==='portal'?18000+w*2000:type==='perimeter'?32000+(w+d)*3900:28000+d*6300;
}

const materials=[
 ['Баннер','Сплошная печать на каркасе',1700],
 ['Octanorm','Панели в алюминиевом профиле',3200],
 ['ДСП','Жёсткие стены с отделкой',5500]
];
const signs=['Печать','Объёмный','С подсветкой'];
const finishes=[['Баннер'],['Графика','Белые панели','Плёнка'],['Графика','Покраска','ЛДСП']];
function requests(s){
 const items=[];
 if(s.finish&&s.shape!==3)items.push(finishes[s.wall][s.finish]);
 if(s.sign)items.push(s.sign===1?'Объёмный логотип':'Логотип с подсветкой');
 return items;
}
const colors=[['Фиолетовый','#5233b5','#9970f7'],['Синий','#12408c','#3894f2'],['Зелёный','#064c4c','#0da78d'],['Красный','#a40c3e','#fb5348'],['Графит','#202433','#676b83']];
const options={set:['Стол и два стула',0],lounge:['Стол и два кресла',3900],desk:['Стойка ресепшен',3400],tv:['Экран 43″ на опоре',7900],rack:['Стеллаж для образцов',2400],green:['Растение в кашпо',1300]};
const presets=[
 ['Промостойка',{size:0,shape:0,desk:true}],
 ['Для встреч',{size:1,shape:1,desk:true,set:true,green:true}],
 ['Презентация',{size:2,shape:1,desk:true,set:true,tv:true,rack:true}],
 ['Переговорная',{size:3,shape:2,desk:true,set:true,tv:true,green:true}]
];
function preset(i){return {brand:'',color:0,wall:0,...presets[i][1]}}
let state=preset(1),selected=1,plan=false,model;
function size(s){return dimensions(s).join(' × ')+' м'}
function quote(s){
 const [w,d]=dimensions(s),length=s.shape===3?0:w+d*s.shape;
 const rows=[
  ...(s.layout==='island'?[['Брендированная колонна в центре',12000]]:[]),
  ...(s.layout==='lounge'?[['Двухместный диван',3600]]:[]),
  ...(s.truss?[['Аренда ферм · '+trusses[s.truss][0],trussCost(s.truss,w,d)]]:[]),
  ...(length?[['Аренда стен · '+materials[s.wall][0]+' · '+length+' пог. м',length*materials[s.wall][2]],
   ...(s.finish?[]:[['Печать графики · '+length*2.5+' м²',length*2.5*640]])]:[]),
  ['Покрытие пола · '+w*d+' м²',w*d*650],
  ...Object.keys(options).filter(k=>s[k]).map(k=>options[k])
 ];
 return {rows,total:rows.reduce((sum,row)=>sum+row[1],0),length};
}
function summary(s){
 const q=quote(s);
 return '<h3>'+safe(s.brand||'Стенд')+' · '+size(s)+' · '+layoutName(s)+'</h3><p>'+colors[s.color][0]+' цвет</p>'+
 q.rows.map(([label,price])=>'<div class="line"><span>'+label+'</span><b>'+money(price)+'</b></div>').join('')+
 requests(s).map(label=>'<div class="line"><span>'+label+'</span><b>По запросу</b></div>').join('')+
 '<div class="line"><b>'+(requests(s).length?'Без опций по запросу':'За мероприятие')+'</b><b>'+money(q.total)+'</b></div>'+
 '<p class="saving">'+(s.set?'Стол и два стула входят без доплаты. ':'')+
 (s.finish?'Отделку уточним после согласования макета':!q.length?'Открытая планировка':s.wall===0?'Баннер дешевле Octanorm на '+money(q.length*(materials[1][2]-materials[0][2])):'С баннером дешевле на '+money(q.length*(materials[s.wall][2]-materials[0][2])))+'.</p><small>Демо-расчёт. Доставка, монтаж, демонтаж и услуги площадки отдельно. Бесплатный набор мебели приведён для примера.</small>';
}
const modal=$('#modal'),inside=$('#inside');
function open(title,html){
 $('#modalName').textContent=title;inside.innerHTML=html;
 if(!modal.open)modal.showModal();modal.scrollTop=0;
}
modal.querySelector('.x').onclick=()=>modal.close();
modal.addEventListener('click',e=>{
 if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}
});
modal.onclose=()=>{if(!modal.open)inside.replaceChildren()};
let timer;
function toast(text){$('#toast').textContent=text;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',3200)}
function choice(id,list,key,html){
 const el=$(id);
 list.forEach((v,i)=>{
  const b=document.createElement('button');b.innerHTML=html(v,i);
  b.onclick=()=>{if(key==='wall'&&state.wall!==i)state.finish=0;state[key]=i;selected=-1;refresh()};el.append(b);
 });
}
choice('#signs',signs,'sign',v=>v);
choice('#sizes',sizes,'size',d=>d.join(' × '));
choice('#shapes',shapes,'shape',(v,i)=>'<svg viewBox="0 0 30 24"><path stroke-dasharray="2 3" stroke-width="1" d="M3 21V3H27V21H3Z"/><path stroke-width="3.5" d="'+['M3 3H27','M3 21V3H27','M3 21V3H27V21','M12 12h6'][i]+'"/></svg>'+v);
choice('#colors',colors,'color',([name,c])=>'<span style="background:'+c+'"><span class="sr">'+name+'</span></span>');
choice('#walls',materials,'wall',([title,caption],i)=>'<i class="swatch w'+i+'"></i><span>'+title+'<small>'+caption+'</small></span><b></b>');
for(const [key,[name,price]] of Object.entries(options)){
 const b=document.createElement('button');b.dataset.option=key;
 b.innerHTML='<i></i>'+name+'<b>'+(price?'+'+money(price):'0 ₽ со стендом')+'</b>';
 b.onclick=()=>{state[key]=!state[key];
  if(state[key]&&key==='lounge')state.set=false;
  if(state[key]&&key==='set')state.lounge=false;
  selected=-1;refresh()};$('#extras').append(b);
}
presets.forEach(([title],i)=>{
 const s=preset(i),b=document.createElement('button');
 b.innerHTML='<span>'+title+'</span><small>'+size(s)+' · '+money(quote(s).total)+'</small>';
 b.onclick=()=>{state={...preset(i),brand:state.brand,color:state.color};selected=i;setPlan(false);refresh()};
 $('#presets').append(b);
});
let standardChoice={state:preset(1),selected:1},largeChoice=null;
function largePreset(layout,source){
 return {size:0,wall:0,brand:source.brand,color:source.color,layout,shape:layouts[layout][2],
  desk:layout!=='lounge',set:layout!=='lounge',lounge:layout==='lounge',green:true,
  tv:layout==='linear',rack:layout==='corner'};
}
function chooseLayout(layout,fromExample=false){
 const next=largePreset(layout,state);
 if(!fromExample)Object.assign(next,{size:state.size,wall:state.wall,truss:state.truss,sign:state.sign,finish:layout==='island'?0:state.finish});
 state=next;selected=-1;setPlan(false);refresh();
}
for(const [key,[label,info,,drawing]] of Object.entries(layouts)){
 const b=document.createElement('button');b.dataset.layout=key;
 b.innerHTML='<svg viewBox="0 0 30 24" aria-hidden="true"><path stroke-dasharray="2 3" stroke-width="1" d="M3 21V3H27V21H3Z"/><path d="'+drawing+'"/></svg><span>'+label+'<small>'+info+'</small></span>';
 b.onclick=()=>{if(state.layout!==key)chooseLayout(key)};
 $('#layouts').append(b);
}
function changeMode(large){
 if(large===isLarge(state))return;
 const {brand,color}=state;
 if(large){
  standardChoice={state,selected};
  state={...(largeChoice||largePreset('island',state)),brand,color};selected=-1;
 }else{
  largeChoice=state;
  state={...standardChoice.state,brand,color};
  selected=standardChoice.selected;
 }
 setPlan(false);refresh();
}
for(const [type,[label]] of Object.entries(trusses)){
 const b=document.createElement('button');b.dataset.type=type;
 const preview=type==='none'?'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M6 6l12 12"/></svg>':'<img alt="" src="media/'+type+'.png">';
 b.innerHTML=preview+'<span>'+label+'<small></small></span>';
 b.onclick=()=>{if(type==='none')delete state.truss;else state.truss=type;refresh()};
 $('#trussTypes').append(b);
}
function displayMode(large){
 changeMode(large);
 const target=large?'#truss':'#builder';
 history.replaceState(null,'',target);
 window.dispatchEvent(new Event('hashchange'));
}
let anchorFrame;
function cancelJump(){cancelAnimationFrame(anchorFrame)}
for(const event of ['wheel','touchstart','pointerdown','keydown','popstate'])window.addEventListener(event,cancelJump,{passive:true});
function jumpTo(section){
 cancelJump();
 const hash='#'+section.id;
 if(location.hash!==hash)history.pushState(null,'',hash);
 window.dispatchEvent(new Event('hashchange'));
 section.setAttribute('tabindex','-1');
 section.focus({preventScroll:true});
 const start=scrollY,begin=performance.now();
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const duration=Math.min(620,300+Math.abs(section.getBoundingClientRect().top)*.085);
 function step(now){
  const progress=reduce?1:Math.min(1,Math.max(0,(now-begin)/duration));
  const destination=scrollY+section.getBoundingClientRect().top-parseFloat(getComputedStyle(section).scrollMarginTop);
  window.scrollTo({top:start+(destination-start)*(1-(1-progress)**3),behavior:'instant'});
  if(progress<1)anchorFrame=requestAnimationFrame(step);
 }
 step(begin);
}
for(const link of document.querySelectorAll('.hero .buttons a[href^="#"],#projectMode')){
 link.onclick=event=>{
  if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  event.preventDefault();
  jumpTo($(link.hash));
 };
}
$('#largeMode').onclick=()=>displayMode(true);
$('#standardMode').onclick=()=>displayMode(false);
function followMode(){
 if(location.hash==='#truss')changeMode(true);
 if(location.hash==='#builder')changeMode(false);
}
window.addEventListener('hashchange',followMode);
document.addEventListener('click',event=>{
 const a=event.target.closest('a[href="#truss"],a[href="#builder"]');
 if(a)changeMode(a.hash==='#truss');
});
// The logo is local to this tab. Only a reduced raster reaches the scene.
let logo=null,logoRevision=0;
const picker=$('#logoFile'),logoStatus=$('#logoStatus'),logoHelp=logoStatus.textContent;
function imageSize(view,png){
 if(png){
  if(view.getUint32(0)!==0x89504e47||view.getUint32(4)!==0x0d0a1a0a||
     view.getUint32(8)!==13||view.getUint32(12)!==0x49484452)return;
  for(let i=33;i+12<=view.byteLength;i+=view.getUint32(i)+12){
   const type=view.getUint32(i+4);
   if(type===0x6163544c)return; // animated PNG
   if(type===0x49444154)return [view.getUint32(16),view.getUint32(20)];
  }
 }else{
  if(view.getUint16(0)!==0xffd8)return;
  let i=2;
  while(i+9<view.byteLength&&view.getUint8(i++)===255){
   while(view.getUint8(i)===255)i++;
   const tag=view.getUint8(i++),len=view.getUint16(i);
   if(len<2||i+len>view.byteLength||tag===0xda||tag===0xd9)return;
   if([0xc0,0xc1,0xc2].includes(tag)&&len>=8)return [view.getUint16(i+5),view.getUint16(i+3)];
   i+=len;
  }
 }
}
async function readLogo(file){
 const png=/\.png$/i.test(file.name);
 if(!file.size||file.size>5*1024*1024)throw Error('Выберите непустой файл до 5 МБ.');
 if(!(png||/\.jpe?g$/i.test(file.name))||file.type!==(png?'image/png':'image/jpeg'))throw Error('Выберите PNG или JPEG.');
 const [w,h]=imageSize(new DataView(await file.arrayBuffer()),png)||[];
 if(!w||!h)throw Error('Нужен обычный PNG или JPEG без анимации.');
 if(w>4096||h>4096||w*h>12000000)throw Error('До 4096 пикселей по стороне и до 12 мегапикселей.');
 const bitmap=await createImageBitmap(file);
 try{
  if(bitmap.width*bitmap.height!==w*h)throw Error('Размер изображения не совпадает с заголовком.');
  const scale=Math.min(1,1024/Math.max(w,h)),canvas=document.createElement('canvas');
  canvas.width=Math.max(1,Math.round(bitmap.width*scale));
  canvas.height=Math.max(1,Math.round(bitmap.height*scale));
  canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);
  return canvas;
 }finally{bitmap.close()}
}
function useLogo(image){
 logo=image;
 $('#paper').replaceChildren();
 const canvas=$('#logoPreview'),ctx=canvas.getContext('2d');
 ctx?.clearRect(0,0,canvas.width,canvas.height);
 if(image){
  const k=Math.min(110/image.width,62/image.height);
  ctx.drawImage(image,(120-image.width*k)/2,(72-image.height*k)/2,image.width*k,image.height*k);
 }
 canvas.hidden=$('#removeLogo').hidden=!image;
 $('#pickLogo span').textContent=image?'Заменить логотип':'Загрузить логотип';
 logoStatus.classList.remove('error');
 logoStatus.textContent=image?'Логотип виден в макете и на печати. В ссылку он не попадёт.':logoHelp;
 draw();
}
$('#pickLogo').onclick=()=>picker.click();
$('#removeLogo').onclick=()=>{logoRevision++;useLogo(null);$('#pickLogo').focus()};
picker.onchange=async()=>{
 const file=picker.files[0];picker.value='';
 if(!file)return;
 const revision=++logoRevision;
 logoStatus.textContent='Проверяем изображение…';
 try{
  const image=await readLogo(file);
  if(revision===logoRevision)useLogo(image);
 }catch(error){
  if(revision!==logoRevision)return;
  logoStatus.classList.add('error');
  logoStatus.textContent=(error.constructor===Error?error.message:'Не удалось прочитать изображение. Выберите другой PNG или JPEG.')+(logo?' Сохранён предыдущий логотип.':'');
 }
};
function draw(){
 if(model)model.build({...state,logo,large:isLarge(state),dims:dimensions(state),palette:colors[state.color].slice(1)});
 else {
  const [w,d]=dimensions(state),wall=state.shape===3?0:state.shape;
  $('#model').innerHTML='<div class="fallback" style="aspect-ratio:'+w+'/'+d+';color:'+colors[state.color][1]+';border-left-width:'+(wall?8:0)+'px;border-right-width:'+(wall===2?8:0)+'px"><strong>'+safe(state.brand||'Ваш бренд')+(requests(state).length?'<br>'+requests(state).join(' · '):'')+' · '+(isLarge(state)?layoutName(state)+' · '+trusses[state.truss||'none'][0]:materials[state.wall][0])+'</strong>'+(state.tv?'<em>Экран</em>':'')+(state.lounge?'<span>■ ◯ ■</span>':state.set?'<span>● ◯ ●</span>':'')+(state.green?'<i>♣</i>':'')+(state.desk?'<b>Ресепшен</b>':'')+(state.rack?'<u>Стеллаж</u>':'')+'</div>';
  if(logo){
   const copy=document.createElement('canvas');
   copy.width=logo.width;copy.height=logo.height;
   copy.getContext('2d').drawImage(logo,0,0);
   $('#model .fallback strong').hidden=true;
   $('#model .fallback').append(copy);
  }
 }
}
function refresh(){
 const q=quote(state),[w,d]=dimensions(state),large=isLarge(state);
 $('#largeOptions').hidden=!large;
 $('#layouts').hidden=!large;
 $('#shapeStep').hidden=large&&!!state.layout;
 for(const b of $('#layouts').children)b.setAttribute('aria-pressed',state.layout===b.dataset.layout);
 $('#presets').hidden=large;
 $('#switchLarge').hidden=large;
 $('#standardMode').setAttribute('aria-pressed',!large);
 $('#largeMode').setAttribute('aria-pressed',large);
 $('#shapes').lastElementChild.hidden=!large;
 $('#materialStep').hidden=state.shape===3;
 if(state.shape===3){state.finish=0;if(!state.layout)state.sign=0}
 $('#signStep').hidden=state.shape===3&&!state.layout;
 $('#signNote').textContent=state.sign?'Изготовление и крепление рассчитаем отдельно.':state.finish?'Стоимость печати логотипа уточним вместе с отделкой.':'Название входит в макет печати.';
 $('#finishStep').hidden=!state.wall;
 const panel=$('#finishes');
 if(panel.dataset.material!==String(state.wall)){
  panel.dataset.material=state.wall;panel.replaceChildren();
  choice('#finishes',finishes[state.wall],'finish',v=>v);
 }
 const extra=requests(state);
 $('#quoteNote').hidden=!extra.length;
 $('#quoteNote').textContent=extra.length?'По запросу сверх суммы — '+extra.map(x=>x==='ЛДСП'?x:x.toLowerCase()).join(' и ')+'.':'';

 [...$('#sizes').children].forEach((b,i)=>b.textContent=(large?largeSizes:sizes)[i].join(' × '));
 if(large){
  const type=state.truss||'none';
  $('#trussText').textContent=trusses[type][1];
  for(const b of $('#trussTypes').children){
   b.setAttribute('aria-pressed',type===b.dataset.type);
   b.querySelector('small').textContent=(b.dataset.type==='none'?'':'+')+money(trussCost(b.dataset.type,w,d));
  }
 }

 $('#total').textContent=money(q.total);$('#area').textContent=size(state)+' · '+w*d+' м²';
 for(const [id,index] of Object.entries({presets:selected,sizes:state.size,shapes:state.shape,walls:state.wall,colors:state.color,signs:state.sign||0,finishes:state.finish||0})){
  [...$('#'+id).children].forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
 }
 [...$('#walls').children].forEach((b,i)=>{
  const diff=(materials[i][2]-materials[0][2])*q.length;
  b.querySelector('b').textContent=state.finish?(i===state.wall?'Выбрано':''):(i?'+'+money(diff):'Базовый');
 });
 $('#economy').textContent=state.finish?'Печать графики исключена из суммы. Отделка рассчитывается отдельно.':state.wall?'С баннером дешевле на '+money((materials[state.wall][2]-materials[0][2])*q.length):'Экономия '+money((materials[1][2]-materials[0][2])*q.length)+' по сравнению с Octanorm';
 $('#brand').value=state.brand;
 document.querySelectorAll('[data-option]').forEach(b=>b.setAttribute('aria-pressed',!!state[b.dataset.option]));
 const offer=state.lounge?'Заменить кресла на стулья за 0 ₽':'Добавить стол и два стула за 0 ₽';
 $('#getset').innerHTML=(state.set?'Посмотреть в стенде':state.lounge?'Заменить кресла на стулья':'Добавить в стенд')+icon('arrow');
 $('#setHint').innerHTML=icon('gift')+(state.set?'Стол и два стула включены · 0 ₽':offer);
 $('#setHint').disabled=!!state.set;
 $('#setHint').parentElement.classList.toggle('chosen',!!state.set);
 $('[data-option="lounge"] b').textContent=state.set?'Вместо стульев · +3 900 ₽':'+3 900 ₽';
 $('[data-option="set"] b').textContent=state.lounge?'Вместо кресел · 0 ₽':'0 ₽ со стендом';
 draw();
}
let typing;
$('#brand').oninput=e=>{state.brand=e.target.value;clearTimeout(typing);typing=setTimeout(draw,120)};
function setPlan(value){
 plan=value||!model;
 $('#plan').setAttribute('aria-pressed',plan);$('#persp').setAttribute('aria-pressed',!plan);
 $('.turn').hidden=plan;model?.view(plan);
}
const host=$('#model');
try{model=createStand(host)}catch{ $('#persp').disabled=true;host.setAttribute('aria-label','Схема размещения'); }
setPlan(false);
$('#plan').onclick=()=>setPlan(true);$('#persp').onclick=()=>setPlan(false);
$('#left').onclick=()=>model.rotate(-.27);$('#right').onclick=()=>model.rotate(.27);
let last=null;
host.onpointerdown=e=>{if(!plan){last=e.clientX;host.setPointerCapture(e.pointerId)}};
host.onpointermove=e=>{if(last===null||plan)return;model.rotate((last-e.clientX)*.009);last=e.clientX};
host.onlostpointercapture=host.onpointercancel=host.onpointerup=()=>last=null;
host.onkeydown=e=>{if(!plan&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();model.rotate(e.key==='ArrowRight'?.2:-.2)}};
// The fragment travels with the link, but is never sent as part of the HTTP request.
const sharedOptions=['set','lounge','desk','tv','rack','green'];
function shareUrl(s){
 const bits=sharedOptions.map(key=>s[key]?'1':'0').join('');
 const mode=s.layout||(isLarge(s)?'large':'basic');
 const config=[1,mode,s.size,s.shape,s.wall,s.color,s.truss||'none',bits].join('.');
 const url=new URL(location.href);
 url.search='';url.hash='stand='+config+(s.sign?'&sign='+s.sign:'')+(s.finish?'&finish='+s.finish:'')+'&brand='+encodeURIComponent(s.brand||'');
 return url.href;
}
function readShare(){
 const params=new URLSearchParams(location.hash.slice(1));
 const data=params.get('stand')||'',brand=params.get('brand')||'';
 const match=/^1\.(basic|large|island|corner|linear|lounge)\.([0-3])\.([0-3])\.([0-2])\.([0-4])\.(none|portal|perimeter|ring)\.([01]{6})$/.exec(data);
 if(!match||brand.length>24||/[\u0000-\u001f]/.test(brand))return;
 const [,mode,size,shape,wall,color,rig,bits]=match;
 if(bits.startsWith('11')||(mode==='basic'&&(shape==='3'||rig!=='none')))return;
 const choice={brand,size:+size,shape:+shape,wall:+wall,color:+color};
 const sign=params.get('sign')||'0',finish=params.get('finish')||'0';
 if(!/^[012]$/.test(sign)||!/^[012]$/.test(finish)||(+finish&&(!+wall||shape==='3'))||(+sign&&shape==='3'&&mode!=='island'))return;
 choice.sign=+sign;choice.finish=+finish;
 if(mode==='large')choice.large=true;
 if(layouts[mode]){
  if(choice.shape!==layouts[mode][2])return;
  choice.layout=mode;
 }
 if(rig!=='none')choice.truss=rig;
 sharedOptions.forEach((key,i)=>{if(bits[i]==='1')choice[key]=true});
 return choice;
}
function restoreShare(){
 if(!location.hash.startsWith('#stand='))return;
 const next=readShare();
 if(!next){toast('Ссылка на стенд неполная. Выберите вариант в конструкторе.');return}
 logoRevision++;
 if(logo||logoStatus.textContent!==logoHelp)useLogo(null);
 changeMode(isLarge(next));state=next;
 selected=isLarge(state)?-1:presets.findIndex((_,i)=>shareUrl({...preset(i),brand:state.brand,color:state.color})===shareUrl(state));
 setPlan(false);refresh();
 const source=location.hash;
 document.fonts.ready.then(()=>requestAnimationFrame(()=>{
  if(location.hash===source)$('#builder').scrollIntoView({behavior:'instant'});
 }));
}
function shareStand(){
 open('Поделиться сборкой','<p>По ссылке откроется ваш стенд в 3D с выбранным оформлением, мебелью и сметой. Название на стенде будет видно получателю.</p><input id="shareUrl" aria-label="Ссылка на стенд" readonly><div class="buttons share-actions"><button class="btn" id="copyLink">Скопировать ссылку</button><button class="link" id="toEstimate">Моя смета</button></div><p role="status" id="copyStatus"></p>');
 const field=$('#shareUrl'),message=$('#copyStatus');
 if(logo)inside.querySelector('p').append(' Загруженный логотип останется только у вас.');
 field.value=shareUrl(state);field.onclick=()=>field.select();
 $('#toEstimate').onclick=()=>$('#details').click();
 $('#copyLink').onclick=async()=>{
  try{
   await navigator.clipboard.writeText(field.value);
   message.textContent='Ссылка скопирована';
  }catch{
   field.focus();field.select();
   message.textContent='Скопируйте выделенную ссылку.';
  }
 };
}
$('#share').onclick=shareStand;
$('#details').onclick=()=>{
 open('Моя смета',summary(state)+'<div class="buttons estimate-actions"><button class="btn" id="askQuote">Уточнить цену</button><button class="link" id="shareEstimate">'+icon('shareIcon')+'Поделиться</button><button class="link" id="printEstimate">Печать</button></div>');
 $('#shareEstimate').onclick=shareStand;
 $('#printEstimate').onclick=()=>{modal.close();$('#print').click()};
 $('#askQuote').onclick=()=>$('.visual [data-lead]').click();
};
$('#print').onclick=()=>{
 clearTimeout(typing);draw();
 $('#paper').innerHTML='<h2>Арт Актив · Аренда стенда</h2>'+(model?'<img src="'+host.querySelector('canvas').toDataURL()+'">':'')+summary(state)+'<p>+7 (495) 032-67-50</p>';
 if(!model&&logo)$('#paper').prepend(logo);
 const image=$('#paper img');if(image)image.decode().then(()=>window.print());else window.print();
};
const stock=[
 [11,'Стулья','arenda-stulev'],[35,'Столы','arenda-stolov'],[18,'Кресла','arenda-kresel'],[25,'Диваны','arenda-divanov'],[31,'Барные стулья','stul-barnyj-mira-belyj'],[38,'Стойки','stojka-resepshen-visit']
];
$('#stock').innerHTML=stock.map(([id,name,url])=>'<a href="https://www.art-active24.ru/'+url+'/" target="_blank" rel="noopener"><img src="media/m'+id+'.jpg" loading="lazy" alt="">'+name+' ↗</a>').join('');
$('#setHint').onclick=()=>{state.set=true;state.lounge=false;selected=-1;refresh()};
window.addEventListener('afterprint',()=>$('#paper').replaceChildren());
$('#getset').onclick=()=>{if(!state.set)$('#setHint').click();$('#builder').scrollIntoView()};
$('#warehouseTabs').onclick=event=>{
 const tab=event.target.closest('button');
 if(!tab)return;
 const key=tab.dataset.photo;
 $('#warehousePhoto').src='media/showcase/'+key+'.jpg';
 $('#warehousePhoto').alt={hall:'Стеллажи и конструкции на нашем складе',chairs:'Стулья на нашем складе',trusses:'Круговые фермы на складе'}[key];
 for(const choice of $('#warehouseTabs').children)choice.setAttribute('aria-pressed',choice===tab);
};
// The slider reveals two independent views without stretching either one.
for(const card of document.querySelectorAll('[data-case]')){
 const stage=card.querySelector('.case-image'),range=stage.querySelector('input');
 const name=card.querySelector('h3').textContent;
 const sketch=card.querySelector('.case-sketch'),base=sketch.src.split('#')[0];
 range.setAttribute('aria-label','Сравнение схемы и фото. '+name);
 function reveal(value){
  const drawing=base+(value===100?'':'#compare');
  if(sketch.src!==drawing)sketch.src=drawing;
  range.value=value;
  stage.style.setProperty('--split',value+'%');
  stage.classList.toggle('whole',value===0||value===100);
  range.setAttribute('aria-valuetext',value===0?'Фото':value===100?'Схема':'Схема '+value+'%, фото '+(100-value)+'%');
  for(const b of card.querySelectorAll('[data-split]')){
   b.setAttribute('aria-pressed',+b.dataset.split===(value===0||value===100?value:50));
  }
 }
 range.oninput=()=>reveal(+range.value);
 for(const b of card.querySelectorAll('[data-split]'))b.onclick=()=>reveal(+b.dataset.split);
 reveal(+range.value);
 const more=card.querySelector('.case-gallery');
 more.onclick=()=>{
  const slides=Array.from({length:Number(more.dataset.count)},(_,i)=>({
   src:'media/showcase/'+card.dataset.case+(i?'-'+(i+1):'')+'.jpg',label:name
  }));
  gallery(slides,0);
 };
}
function swipe(node,move){
 let first=null,block=false;
 node.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  first=[e.clientX,e.clientY];block=false;
  node.setPointerCapture(e.pointerId);
 });
 node.addEventListener('pointercancel',()=>first=null);
 node.addEventListener('pointerup',e=>{
  if(!first||!e.isPrimary)return;
  const dx=e.clientX-first[0],dy=e.clientY-first[1];first=null;
  if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy)*1.25){
   block=true;move(dx<0?1:-1);
  }
 });
 node.addEventListener('click',e=>{if(block&&e.detail){e.preventDefault();e.stopImmediatePropagation();block=false}},true);
}
document.addEventListener('keydown',e=>{
 if(!modal.open||!['ArrowLeft','ArrowRight'].includes(e.key))return;
 const control=inside.querySelector(e.key==='ArrowRight'?'.photo-viewer button:last-child':'.photo-viewer .back');
 if(control){e.preventDefault();control.click()}
});
function gallery(slides,initial,onChange){
 open(slides[initial].label,'<div class="photo-viewer"><img draggable="false"><div class="gallery-controls">'+
  '<button class="round back" aria-label="Назад">'+icon('arrow')+'</button><span aria-live="polite"></span>'+
  '<button class="round" aria-label="Вперёд">'+icon('arrow')+'</button></div></div>');
 const viewer=inside.querySelector('.photo-viewer'),image=viewer.querySelector('img');
 let current=initial;
 function move(delta){
  current=(current+delta+slides.length)%slides.length;
  const slide=slides[current];
  if(delta&&onChange)onChange(current);
  $('#modalName').textContent=slide.label;
  image.alt=slide.label+' · '+(current+1);image.src=slide.src;
  viewer.querySelector('span').textContent=(current+1)+' / '+slides.length;
 }
 move(0);
 viewer.querySelector('.back').onclick=()=>move(-1);
 viewer.querySelector('button:last-child').onclick=()=>move(1);
 swipe(image,move);
 viewer.querySelector('button:last-child').focus({preventScroll:true});
}
const ideas=[
 ['Остров','Островной стенд','Гости подходят с четырёх сторон. Покажем продукт в центре, а для переговоров выделим тихую зону сбоку.','concept-island','Визуализация','Фермы, экраны, стойки и мебель для встреч.','Центральную колонну с логотипом, витрины и световые панели.'],
 ['Два этажа','Двухэтажный стенд','Внизу покажем продукцию, наверху устроим переговорную. Заранее уточним у площадки условия застройки.','concept-deck','Визуализация','Экраны, свет и мебель для обоих этажей.','Фасад, вывеску и отделку переговорной.'],
 ['Арт-объект','Стенд в форме продукта','Превратим упаковку или символ бренда в объёмную декорацию, к которой гости смогут подойти и сделать фото.','concept-can','Визуализация','Экраны, подсветку и оборудование для интерактива.','Объёмный макет, фактурные панели и фирменный декор.'],
 ['Павильон','Павильон на улице','Объединим под одной крышей зону демонстрации и место для общения с посетителями.','tecno','Фото · TECNO','Каркас, стойки и уличную мебель.','Покрытие с вашей графикой, флаги и навигацию.'],
 ['Лаунж','Лаунж для встреч','Оформим место, где можно присесть, обсудить предложение и посмотреть презентацию за кофе.','concept-lounge','Визуализация','Диваны, кресла, столы и экраны.','Фирменную стену, объёмный логотип и оформление столов.']
];
let idea=0;
function showIdea(i){
 idea=(i+ideas.length)%ideas.length;
 const [,title,desc,file,caption,rent,custom]=ideas[idea];
 $('#similar').hidden=idea!==0&&idea!==4;
 $('#ideaTitle').textContent=title;$('#ideaText').textContent=desc;
 $('#ideaRent').textContent=rent;$('#ideaCustom').textContent=custom;
 $('#example').src='media/'+file+'.jpg';$('#example').alt=title;
 $('#caption').textContent=caption;
 $('#projectCount').textContent=String(idea+1).padStart(2,'0')+' / 05';
 const row=$('#ideas');
 [...row.children].forEach((b,n)=>b.setAttribute('aria-pressed',n===idea));

}
ideas.forEach(([name,,,file],i)=>{
 const b=document.createElement('button');
 b.innerHTML='<img loading="lazy" src="media/'+file+'.jpg" alt=""><span>'+name+'</span>';
 // Chrome can suppress the first synthetic click following a touch swipe.
 b.onpointerup=e=>{
  if(e.pointerType==='touch'&&e.isPrimary&&b.contains(document.elementFromPoint(e.clientX,e.clientY))&&idea!==i)showIdea(i);
 };
 b.onclick=()=>{if(idea!==i)showIdea(i)};$('#ideas').append(b);
});
$('#next').onclick=()=>showIdea(idea+1);$('#prev').onclick=()=>showIdea(idea-1);
swipe($('#zoomProject'),delta=>showIdea(idea+delta));
$('#project').addEventListener('keydown',e=>{
 if(e.target.closest('#limit'))return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();showIdea(idea+(e.key==='ArrowRight'?1:-1));
  if(e.target.closest('#ideas'))$('#ideas').children[idea].focus({preventScroll:true});
 }
});
$('#zoomProject').onclick=()=>gallery(ideas.map(([,label,,file])=>({label,src:'media/'+file+'.jpg'})),idea,showIdea);
showIdea(0);
$('#similar').onclick=()=>{
 displayMode(true);
 chooseLayout(idea===0?'island':'lounge',true);
 $('#truss').scrollIntoView({behavior:'instant'});
};
const points={
 frame:['Конструкции с нашего склада','Каркас можно арендовать на время выставки. Подберём размер, напечатаем вашу графику и заберём конструкцию после мероприятия.','Перейти в конструктор'],
 tv:['Экраны в аренду','Добавьте экран в конструкторе, чтобы увидеть его на стенде и узнать стоимость аренды.','Показать стенд с экраном'],
 set:['Собственный парк мебели','Столы, стулья, кресла, диваны и стойки сдаём вместе со стендом. Часть позиций включаем без доплаты. В демо это стол и два стула.','Посмотреть мебель']
};
document.querySelectorAll('[data-point]').forEach(button=>button.onclick=()=>{
 const id=button.dataset.point,[title,text,action]=points[id];
 open(title,'<p>'+text+'</p><button id="pointAction" class="btn">'+action+icon('arrow')+'</button>');
 $('#pointAction').onclick=()=>{
  modal.close();
  if(id==='tv'){state.tv=true;selected=-1;setPlan(false);refresh()}
  $(id==='set'?'#furniture':id==='tv'?'.studio':'#builder').scrollIntoView();
 };
});
const formHTML='<label>Телефон<input type="tel" required autocomplete="tel" maxlength="24" placeholder="+7 (___) ___-__-__"></label><button class="btn">Заказать звонок '+icon('arrow')+'</button><small role="status">Макет · отправка заявок отключена</small>';
$('#final form').innerHTML=formHTML;
function formatCallbackPhone(input,complete=false){
 const value=input.value.trim();
 if(!/^\+?[\d\s()\-]+$/.test(value))return;
 const digits=value.replace(/\D/g,'');
 if(!/^[78]\d{10}$/.test(digits)&&!(digits.length===10&&(complete||!/^([78]|\+)/.test(value))))return;
 if(!complete&&input.selectionStart!==null&&input.selectionStart<input.value.length)return;
 const number=digits.slice(-10);
 input.value='+7 ('+number.slice(0,3)+') '+number.slice(3,6)+'-'+number.slice(6,8)+'-'+number.slice(8);
}
for(const form of document.querySelectorAll('form.callback')){
 form.innerHTML='<div class="callback-row"><label><span class="phone-mark">'+icon('phone')+'</span><span class="phone-field"><span>Ваш телефон</span><input type="tel" required maxlength="24" autocomplete="tel" aria-label="Ваш телефон" placeholder="+7 (___) ___-__-__"></span></label><button class="btn" type="submit"></button></div><small role="status">Макет · отправка заявок отключена</small>';
 const phone=form.querySelector('input'),submit=form.querySelector('button');
 submit.textContent=form.dataset.action;
 submit.insertAdjacentHTML('beforeend',icon('arrow'));
 phone.addEventListener('input',()=>formatCallbackPhone(phone));
 phone.addEventListener('change',()=>formatCallbackPhone(phone,true));
 phone.addEventListener('blur',()=>formatCallbackPhone(phone,true));
}
// Preview only the hovered workshop. Touchscreens open the player on tap.
const hoverVideo=matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
let preview,hoverTimer;
function stopPreview(){
 clearTimeout(hoverTimer);
 if(!preview)return;
 preview.pause();preview.removeAttribute('src');preview.load();preview.remove();preview=null;
}
for(const card of document.querySelectorAll('#factory .movie, .field-films .movie')){
 card.addEventListener('pointerenter',e=>{
  if(e.pointerType!=='mouse'||!hoverVideo.matches||modal.open)return;
  stopPreview();
  hoverTimer=setTimeout(()=>{
   const clip=document.createElement('video');
   clip.muted=true;clip.playsInline=true;clip.loop=true;clip.setAttribute('aria-hidden','true');
   clip.src='media/workshop/'+card.dataset.video+'.mp4?v=1712';
   preview=clip;
   clip.addEventListener('playing',()=>{if(preview===clip)card.querySelector('img').after(clip)},{once:true});
   clip.play().catch(()=>{if(preview===clip)stopPreview()});
  },180);
 });
 card.addEventListener('pointerleave',stopPreview);
}
document.addEventListener('visibilitychange',stopPreview);
hoverVideo.addEventListener('change',stopPreview);
document.addEventListener('click',e=>{
 const card=e.target.closest('[data-video]');
 if(card){
  const video=card.dataset.video;
  const file='media/workshop/'+(video==='build'?'assembly-art':video);
  const title=card.querySelector('strong')?.firstChild.textContent||'Сборка стенда';
  clearTimeout(hoverTimer);
  if(preview&&preview.parentElement!==card)stopPreview();
  const player=preview||document.createElement('video');
  preview=null;
  player.removeAttribute('aria-hidden');player.controls=true;player.muted=true;
  player.playsInline=true;player.loop=false;player.poster=file+'.jpg';
  if(!player.src)player.src=file+'.mp4?v=1712';
  open(title,'');inside.append(player);
  player.currentTime=0;
  player.play().catch(()=>{});
  if(card.dataset.caption){
   const caption=document.createElement('p');caption.textContent=card.dataset.caption;inside.append(caption);
  }
  return;
 }
 const btn=e.target.closest('[data-lead]');
 if(btn){
  let copy='Уточним дату, площадь и предложим подходящий комплект.';

  if(btn.closest('#project'))copy=ideas[idea][0]+'. '+($('#limit input:checked').value?'Бюджет — '+$('#limit input:checked').value.toLowerCase():'Бюджет обсудим вместе')+'. После звонка подготовим проектное предложение с эскизом, планировкой и сметой аренды.';
  if(btn.closest('#builder'))copy=(isLarge(state)?layoutName(state)+' · ':'')+(state.truss?'Фермы · '+trusses[state.truss][0]+' · ':'')+size(state)+', '+(state.shape===3?'без стен':materials[state.wall][0])+' · ориентир '+money(quote(state).total)+' за мероприятие. '+(requests(state).length?'Отдельно рассчитаем — '+requests(state).join(', ')+'. ':'')+'Уточним сроки, монтаж и доставку.';
  if(btn.closest('.question'))copy='Расскажите о выставке и вашей задаче. Поможем выбрать размер, материалы и оборудование.';
  open(btn.dataset.lead,'<p>'+copy+'</p><form>'+formHTML+'</form>');inside.querySelector('input').focus();
 }
});
$('#top').addEventListener('input',e=>{
 if(!e.target.matches('form input[type="tel"][aria-invalid]'))return;
 e.target.removeAttribute('aria-invalid');
 e.target.form.querySelector('small').textContent='Макет · отправка заявок отключена';
});
$('#top').addEventListener('submit',e=>{
 e.preventDefault();const input=e.target.querySelector('input'),digits=input.value.replace(/\D/g,'');
 const valid=/^(?:[78])?\d{10}$/.test(digits)&&/^\+?[\d\s()\-]+$/.test(input.value.trim());
 e.target.querySelector('small').textContent=valid?'Номер проверен. В макете заявка не отправлена.':'Проверьте номер. Введите 10 цифр или 11 с кодом 7 или 8.';
 input.setAttribute('aria-invalid',!valid);if(valid)input.value='';else input.focus();
});
refresh();followMode();
window.addEventListener('hashchange',restoreShare);restoreShare();
})();
