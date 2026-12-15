(()=>{
'use strict';
const $=q=>document.querySelector(q);
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const money=n=>n.toLocaleString('ru-RU')+' ₽';
const safe=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const sizes=[[3,2],[3,3],[4,3],[5,3]];
const largeSizes=[[6,4],[8,4],[8,6],[10,6]];
const shapes=['Прямая','Углом','Ниша','Без стен'];
const trusses={
 portal:['Портал','Обозначим вход на стенд и разместим название бренда над проходом.'],
 perimeter:['Периметр','Соберём раму по контуру стенда для света и вывесок.'],
 ring:['Кольцо','Круговую вывеску видно из разных проходов. Подвес согласуем с площадкой.']
};
const dimensions=s=>(s.truss?largeSizes:sizes)[s.size];
function trussCost(type,w,d){
 // Sample event rates for layout comparison only.
 return type==='portal'?18000+w*2000:type==='perimeter'?32000+(w+d)*3900:28000+d*6300;
}

const materials=[
 ['Баннер','Сплошная печать на каркасе',1700],
 ['Octanorm','Панели в алюминиевом профиле',3200],
 ['ДСП','Жёсткие стены с отделкой',5500]
];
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
const savedKey='art-stendy-preview-v1';
let saved=[];
try{saved=JSON.parse(localStorage.getItem(savedKey)||'[]')}catch{}
function size(s){return dimensions(s).join(' × ')+' м'}
function quote(s){
 const [w,d]=dimensions(s),length=s.shape===3?0:w+d*s.shape;
 const rows=[
  ...(s.truss?[['Аренда ферм · '+trusses[s.truss][0],trussCost(s.truss,w,d)]]:[]),
  ...(length?[['Аренда стен · '+materials[s.wall][0]+' · '+length+' пог. м',length*materials[s.wall][2]],
   ['Печать графики · '+length*2.5+' м²',length*2.5*640]]:[]),
  ['Покрытие пола · '+w*d+' м²',w*d*650],
  ...Object.keys(options).filter(k=>s[k]).map(k=>options[k])
 ];
 return {rows,total:rows.reduce((sum,row)=>sum+row[1],0),length};
}
function summary(s){
 const q=quote(s);
 return '<h3>'+safe(s.brand||'Стенд')+' · '+size(s)+' · '+shapes[s.shape]+'</h3><p>'+colors[s.color][0]+' цвет</p>'+
 q.rows.map(([label,price])=>'<div class="line"><span>'+label+'</span><b>'+money(price)+'</b></div>').join('')+
 '<div class="line"><b>За мероприятие</b><b>'+money(q.total)+'</b></div>'+
 '<p class="saving">'+(s.set?'Стол и два стула входят без доплаты. ':'')+
 (!q.length?'Открытый стенд без стен':s.wall===0?'Баннер дешевле Octanorm на '+money(q.length*(materials[1][2]-materials[0][2])):'С баннером дешевле на '+money(q.length*(materials[s.wall][2]-materials[0][2])))+'.</p><small>Демо-расчёт. Доставка, монтаж, демонтаж и услуги площадки отдельно. Бесплатный набор мебели приведён для примера.</small>';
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
  b.onclick=()=>{state[key]=i;selected=-1;refresh()};el.append(b);
 });
}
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
let standardChoice={size:1,shape:1,selected:1},largeChoice={size:0,shape:3,truss:'portal'};
function changeMode(large){
 if(large===!!state.truss)return;
 if(large){
  standardChoice={size:state.size,shape:state.shape,selected};
  Object.assign(state,largeChoice);selected=-1;
 }else{
  largeChoice={size:state.size,shape:state.shape,truss:state.truss};
  state.size=standardChoice.size;state.shape=standardChoice.shape;
  selected=standardChoice.selected;
  if(Object.keys(options).some(k=>!!state[k]!==!!presets[selected]?.[1][k])||state.wall)selected=-1;
  delete state.truss;
 }
 setPlan(false);refresh();
}
for(const [type,[label]] of Object.entries(trusses)){
 const b=document.createElement('button');b.dataset.type=type;
 b.innerHTML='<img alt="" src="media/'+type+'.png"><span>'+label+'<small></small></span>';
 b.onclick=()=>{state.truss=type;refresh()};
 $('#trussTypes').append(b);
}
function displayMode(large){
 changeMode(large);
 const target=large?'#truss':'#builder';
 history.replaceState(null,'',target);
 window.dispatchEvent(new Event('hashchange'));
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
function draw(){
 if(model)model.build({...state,dims:dimensions(state),palette:colors[state.color].slice(1)});
 else {
  const [w,d]=dimensions(state),wall=state.shape===3?0:state.shape;
  $('#model').innerHTML='<div class="fallback" style="aspect-ratio:'+w+'/'+d+';color:'+colors[state.color][1]+';border-left-width:'+(wall?8:0)+'px;border-right-width:'+(wall===2?8:0)+'px"><strong>'+safe(state.brand||'Ваш бренд')+' · '+(state.truss?trusses[state.truss][0]:materials[state.wall][0])+'</strong>'+(state.tv?'<em>Экран</em>':'')+(state.lounge?'<span>■ ◯ ■</span>':state.set?'<span>● ◯ ●</span>':'')+(state.green?'<i>♣</i>':'')+(state.desk?'<b>Ресепшен</b>':'')+(state.rack?'<u>Стеллаж</u>':'')+'</div>';
 }
}
function refresh(){
 const q=quote(state),[w,d]=dimensions(state),large=!!state.truss;
 $('#largeOptions').hidden=!large;
 $('#presets').hidden=large;
 $('#switchLarge').hidden=large;
 $('#standardMode').setAttribute('aria-pressed',!large);
 $('#largeMode').setAttribute('aria-pressed',large);
 $('#shapes').lastElementChild.hidden=!large;
 $('#materialStep').hidden=state.shape===3;
 [...$('#sizes').children].forEach((b,i)=>b.textContent=(large?largeSizes:sizes)[i].join(' × '));
 if(large){
  $('#trussText').textContent=trusses[state.truss][1]+' Монтаж в цену не входит.';
  for(const b of $('#trussTypes').children){
   b.setAttribute('aria-pressed',state.truss===b.dataset.type);
   b.querySelector('small').textContent='+'+money(trussCost(b.dataset.type,w,d));
  }
 }

 $('#total').textContent=money(q.total);$('#area').textContent=size(state)+' · '+w*d+' м²';
 for(const [id,index] of Object.entries({presets:selected,sizes:state.size,shapes:state.shape,walls:state.wall,colors:state.color})){
  [...$('#'+id).children].forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
 }
 [...$('#walls').children].forEach((b,i)=>{
  const diff=(materials[i][2]-materials[0][2])*q.length;
  b.querySelector('b').textContent=i?'+'+money(diff):'Выгоднее';
 });
 $('#economy').textContent=state.wall?'С баннером дешевле на '+money((materials[state.wall][2]-materials[0][2])*q.length):'Экономия '+money((materials[1][2]-materials[0][2])*q.length)+' по сравнению с Octanorm';
 $('#brand').value=state.brand;
 document.querySelectorAll('[data-option]').forEach(b=>b.setAttribute('aria-pressed',!!state[b.dataset.option]));
 $('#getset').innerHTML=(state.set?'Посмотреть в стенде':'Добавить в стенд')+icon('arrow');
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
$('#details').onclick=()=>open('Расчёт аренды',summary(state));
$('#print').onclick=()=>{
 clearTimeout(typing);draw();
 $('#paper').innerHTML='<h2>Арт Актив · Аренда стенда</h2>'+(model?'<img src="'+host.querySelector('canvas').toDataURL()+'">':'')+summary(state)+'<p>+7 (495) 032-67-50</p>';
 const image=$('#paper img');if(image)image.decode().then(()=>window.print());else window.print();
};
function count(){ $('#saved span').textContent=saved.length }
function persist(){
 count();
 try{localStorage.setItem(savedKey,JSON.stringify(saved));return true}
 catch{toast('Браузер разрешает сохранить только до закрытия страницы.');return false}
}
$('#store').onclick=()=>{
 if(saved.some(s=>JSON.stringify(s)===JSON.stringify(state)))return toast('Этот вариант уже сохранён');
 saved.push({...state});if(persist())toast('Сохранено в «Мои варианты» на этом устройстве');
};
function compare(){
 const min=Math.min(...saved.map(s=>quote(s).total));
 open('Мои варианты',saved.length?'<p>Сравните комплекты. Варианты сохранены в этом браузере.</p>'+saved.map((s,i)=>'<div class="comparison"><small>№ '+(i+1)+(saved.length>1&&quote(s).total>min?' · на '+money(quote(s).total-min)+' дороже самого доступного':'')+'</small>'+summary(s)+'<div class="buttons"><button class="btn" data-load="'+i+'">Открыть в 3D</button><button class="link" data-delete="'+i+'">Удалить</button></div></div>').join(''):'<p>Выберите комплектацию и нажмите «Сохранить вариант». Здесь можно будет сравнить цены и вернуться к сборке.</p>');
}
$('#saved').onclick=compare;
inside.onclick=e=>{
 const d=e.target.dataset;
 if(d.load!==undefined){state={...saved[d.load]};selected=-1;setPlan(false);refresh();displayMode(!!state.truss);modal.close();$('#builder').scrollIntoView()}
 if(d.delete!==undefined){saved.splice(Number(d.delete),1);persist();compare()}
};
const stock=[
 [11,'Стулья','arenda-stulev'],[35,'Столы','arenda-stolov'],[18,'Кресла','arenda-kresel'],[25,'Диваны','arenda-divanov'],[31,'Барные стулья','stul-barnyj-mira-belyj'],[38,'Стойки','stojka-resepshen-visit']
];
$('#stock').innerHTML=stock.map(([id,name,url])=>'<a href="https://www.art-active24.ru/'+url+'/" target="_blank" rel="noopener"><img src="media/m'+id+'.jpg" loading="lazy" alt="">'+name+' ↗</a>').join('');
$('#getset').onclick=()=>{state.set=true;state.lounge=false;selected=-1;refresh();$('#builder').scrollIntoView()};
const ideas=[
 ['Остров','Открыт со всех сторон','Расположим демонстрацию в центре, а переговоры и хранение уберём из потока гостей.','mkn-1','Визуализация'],
 ['Два этажа','Переговоры над экспозицией','Оставим первый этаж для демонстрации продукта. Возможность второго этажа проверим по требованиям площадки.','cnc-1','Визуализация'],
 ['Арт-объект','Стенд в форме продукта','Сделаем масштабный макет и встроим в него свет, витрины и места для фотографий.','smk-1','Визуализация'],
 ['Павильон','Уличная бренд-зона','Предусмотрим навес, стойку и место для показа техники. На каркас натянем полотно с вашей графикой.','tecno','Фото из архива · TECNO'],
 ['Лаунж','Встречи в зоне бренда','Соберём зону общения со столиками, креслами и объёмным световым логотипом.','r-websoft-1','Пример оформления · Websoft']
];
let idea=0;
function showIdea(i){
 idea=(i+ideas.length)%ideas.length;
 const [,title,desc,file,caption]=ideas[idea];
 $('#ideaTitle').textContent=title;$('#ideaText').textContent=desc;
 $('#example').src='media/'+file+'.jpg';$('#example').alt=title;$('#caption').textContent=caption;
 [...$('#ideas').children].forEach((b,n)=>b.setAttribute('aria-pressed',n===idea));
}
ideas.forEach(([name],i)=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>showIdea(i);$('#ideas').append(b)});
$('#next').onclick=()=>showIdea(idea+1);$('#prev').onclick=()=>showIdea(idea-1);showIdea(0);
const points={
 frame:['Конструкции с нашего склада','Каркас можно арендовать на время выставки. Подберём размер, напечатаем вашу графику и заберём конструкцию после мероприятия.','Перейти в конструктор'],
 tv:['Техника Арт Актив','Экраны и оборудование принадлежат нам. Посмотрите, как будет выглядеть экран на вашем стенде и сколько он добавит к аренде.','Показать стенд с экраном'],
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
document.addEventListener('click',e=>{
 const video=e.target.closest('[data-video]')?.dataset.video;
 if(video)open(video==='print'?'Печатный цех':'Сборка стенда','<video controls playsinline muted autoplay poster="media/'+video+'.jpg" src="media/'+video+'.mp4"></video>');
 const btn=e.target.closest('[data-lead]');
 if(btn){
  let copy='Уточним дату, площадь и предложим подходящий комплект.';

  if(btn.closest('#project'))copy=ideas[idea][0]+'. После звонка подготовим проектное предложение с эскизом, планировкой и сметой аренды.';
  if(btn.closest('#builder'))copy=(state.truss?'Фермы · '+trusses[state.truss][0]+' · ':'')+size(state)+', '+(state.shape===3?'без стен':materials[state.wall][0])+' · '+money(quote(state).total)+' за мероприятие. Уточним сроки, монтаж и доставку.';
  if(btn.closest('#furniture'))copy='Проверим свободную мебель и уточним, какие позиции войдут в аренду без доплаты.';
  open(btn.dataset.lead,'<p>'+copy+'</p><form>'+formHTML+'</form>');inside.querySelector('input').focus();
 }
});
$('#top').addEventListener('submit',e=>{
 e.preventDefault();const input=e.target.querySelector('input'),digits=input.value.replace(/\D/g,'');
 const valid=/^(?:[78])?\d{10}$/.test(digits)&&/^\+?[\d\s()\-]+$/.test(input.value.trim());
 e.target.querySelector('small').textContent=valid?'Номер проверен. В макете заявка не отправлена.':'Проверьте номер. Введите 10 цифр или 11 с кодом 7 или 8.';
 input.setAttribute('aria-invalid',!valid);if(valid)input.value='';else input.focus();
});
count();refresh();followMode();
})();
