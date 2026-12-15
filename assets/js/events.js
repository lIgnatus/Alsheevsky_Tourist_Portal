/* Событие с известным месяцем (month = YYYY-MM) не занимает произвольный день. */
(function(){
"use strict";
const {$,esc,ic}=A, main=$('#main');
const MON=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
const WD=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
const today=new Date();
const pad=n=>String(n).padStart(2,'0');
const key=d=>d.getFullYear()+'-'+pad(d.getMonth()+1);
const now=key(today)+'-'+pad(today.getDate());
const period=e=>e.date?.slice(0,7)||e.month;
const dateOf=m=>new Date(Number(m.slice(0,4)),Number(m.slice(5,7))-1,1);
const monthLabel=m=>MON[dateOf(m).getMonth()]+' '+m.slice(0,4);
const dateLabel=e=>e.date?(e.approx?'Ориентировочно ':'')+new Date(e.date+'T12:00:00').toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'}):
  e.month?monthLabel(e.month)+' · день и время уточняются':'Дата уточняется';
const order=e=>e.date||(e.month?e.month+'-99':'9999');
const events=D.events.slice().sort((a,b)=>order(a).localeCompare(order(b)));
const upcoming=events.filter(e=>e.date?e.date>=now:!e.month||e.month>=key(today));
const months=[...new Set(upcoming.map(period).filter(Boolean))];
let view=months[0]||key(today);
function evBtn(e){
  const m=period(e);
  const badge=e.date?'<b>'+(e.approx?'≈':'')+Number(e.date.slice(8))+'</b>':'';
  return `<button type="button" class="evi${e.approx?' approx':''}" data-ev="${e.id}"><span class="dt" aria-hidden="true">${badge}<small>${m?MON[dateOf(m).getMonth()].slice(0,3):'?'}</small></span><span><strong>${esc(e.n)}</strong><span>${dateLabel(e)} · ${esc(e.place)}</span></span></button>`;
}
main.innerHTML=`<div class="page-h"><h1>События</h1><p class="found">Выберите месяц и откройте программу праздника. Знак ≈ означает, что дата предварительная.</p></div>
  <nav class="cal-months" aria-label="Месяцы с событиями">${months.map(m=>`<button type="button" data-month="${m}">${monthLabel(m)}</button>`).join('')}</nav>
  <div class="cal-wrap">
    <section class="cal" aria-label="Календарь">
      <div class="cal-h"><button class="round lg" type="button" id="prev" aria-label="Предыдущий месяц">${ic('left',20)}</button><h2 id="mon" aria-live="polite"></h2><button class="round lg" type="button" id="next" aria-label="Следующий месяц">${ic('right',20)}</button></div>
      <div class="cal-g" id="grid"></div>
    </section>
    <aside class="evlist" id="list" aria-label="События месяца"></aside>
  </div>
  <section class="sec2 ev-upcoming"><h2>Все предстоящие события</h2><div class="grid" id="all">${upcoming.map(evBtn).join('')||'Пока нет новых дат.'}</div></section>`;
function draw(m){
  view=m;
  const firstDay=dateOf(m),y=firstDay.getFullYear(),month=firstDay.getMonth();
  $('#mon').textContent=monthLabel(m);
  main.querySelectorAll('[data-month]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.month===m)));
  const offset=(firstDay.getDay()+6)%7,days=new Date(y,month+1,0).getDate();
  let grid=WD.map(w=>`<span class="wd">${w}</span>`).join('');
  for(let i=1-offset;i<=Math.ceil((days+offset)/7)*7-offset;i++){
    if(i<1||i>days){grid+='<div class="c out"></div>';continue;}
    const day=m+'-'+pad(i);
    const buttons=events.filter(e=>e.date===day).map(e=>`<button type="button" data-ev="${e.id}" class="${e.approx?'approx':''}" title="${esc(e.n)}" aria-label="${dateLabel(e)}. ${esc(e.n)}">${e.approx?'≈ ':''}${esc(e.n)}</button>`);
    grid+=`<div class="c${day===now?' today':''}" data-day="${day}"><span class="n">${i}</span>${buttons.join('')}</div>`;
  }
  $('#grid').innerHTML=grid;
  const list=events.filter(e=>period(e)===m);
  const next=months.find(k=>k>m);
  $('#list').innerHTML=list.length?'<h3>События месяца</h3>'+list.map(evBtn).join(''):
    '<p class="muted">В этом месяце событий пока нет.</p>'+(next?`<button type="button" class="tlink" data-month="${next}">Дальше · ${monthLabel(next)}</button>`:'');
}
function shift(n){const date=dateOf(view);date.setMonth(date.getMonth()+n);draw(key(date));}
$('#prev').addEventListener('click',()=>shift(-1));
$('#next').addEventListener('click',()=>shift(1));
let trigger=null;
main.addEventListener('click',ev=>{
  const b=ev.target.closest('button');
  if(b?.dataset.month)draw(b.dataset.month);
  if(b?.dataset.ev){trigger=b;location.hash=b.dataset.ev;}
});
draw(view);

function media(e){
  if(!e.imgs?.length)return '';
  const slides=e.imgs.map((src,i)=>`<img src="${esc(src)}" alt="${esc(e.credits?.[i]?.caption||e.n)}">`);
  const credits=(e.credits||[]).map((c,i)=>`<span>${slides.length>1?(i+1)+'. ':''}${esc(c.caption)} · <a href="${esc(c.link)}" target="_blank" rel="noopener">${esc(c.author)}</a> · ${c.licenseUrl?`<a href="${esc(c.licenseUrl)}" target="_blank" rel="noopener">${esc(c.license)}</a>`:'Общественное достояние'}</span>`);
  return A.gallery(slides)+(credits.length?`<div class="ev-credits">${credits.join('')}</div>`:'');
}
const ext=(url,title)=>`<a class="btn" href="${esc(url)}" target="_blank" rel="noopener">${ic('ext',15)}${esc(title)}</a>`;
const rail=place=>'https://rasp.yandex.ru/search/suburban/?fromName='+encodeURIComponent('Уфа')+'&toName='+encodeURIComponent(place);
function directions(e,ll){
  const area=e.area;
  const destination=ll||area?.ll;
  const title=ll?'Маршрут на машине':'До ориентира на машине';
  const car=destination?ext('https://yandex.ru/maps/?rtext='+D.ufa.join(',')+'~'+destination.join(',')+'&rtt=auto',title):'';
  const station=e.train||'Раевка';
  return `<p>${esc(e.how||'Из Уфы можно доехать до станции Раевка или на автобусе до Раевского. Уточните путь до площадки перед выездом.')}</p>
   <div class="btns">${car}${ext(rail(station),'Электрички · '+station)}${ext('https://rasp.yandex.ru/search/bus/?fromName=Уфа&toName=Раевский','Автобусы · Раевский')}</div>`;
}
let openId=null;
function plate(e,nav){
  if(period(e)&&period(e)!==view && !trigger?.closest('#all'))draw(period(e));
  const place=D.places.find(p=>p.id===e.mapId),ll=e.ll||place?.ll,area=e.area;
  const center=ll||area?.ll;
  const related=D.places.find(p=>p.id===e.nearby);
  let map,timer;
  const films=(e.films||[]).map(id=>D.films.find(f=>f.id===id)).filter(Boolean);
  const addr=e.addr||(area?e.council+'. Точная площадка пока не объявлена.':e.place);
  A.overlay({title:'Событие',cls:'evp',hash:e.id,onClose:()=>{
    clearTimeout(timer);map?.remove();openId=null;
    if(trigger?.isConnected)trigger.focus({preventScroll:true});
    trigger=null;
  },html:`
    ${media(e)}
    <div class="in"><h2>${esc(e.n)}</h2>
      <p class="when">${dateLabel(e)}${e.time?' · '+esc(e.time):e.month?'':' · время уточняется'}</p>
      <div class="where">${ic('pin',18)}<span>${esc(e.place)}</span>${place?`<a class="btn" href="index.html#mesto/${place.id}">Показать на карте</a>`:''}</div>
      ${e.txt.map(t=>`<p>${esc(t)}</p>`).join('')}
      ${films.length?`<div class="films">${films.map(f=>A.filmLink(f)).join('')}</div>`:''}
      ${e.allFilms?'<div class="films"><a class="film-link" href="filmy.html">Фильмы о людях района</a></div>':''}
      ${related?`<a class="tlink" href="index.html#mesto/${related.id}">На карте района · ${esc(related.n)}</a>`:''}
      <div class="ev-info">
        <section><h3>${ic('pin',18)}Где пройдёт</h3><p>${esc(addr)}</p></section>
        <section><h3>${ic('route',18)}Как попасть</h3>${directions(e,ll)}
          ${area?'<p class="fine">Маршрут из Уфы ведёт до ориентира «'+esc(area.n)+'». Место сбора и условия входа уточните у организаторов.</p>':''}</section>
        <section><h3>${ic('house',18)}Где остановиться</h3><p>Если едете с ночёвкой, проверьте наличие мест заранее. Варианты с пометкой «Скоро» ещё не принимают гостей.</p><a class="tlink" href="razmeshchenie.html">Размещение в районе</a></section>
        ${center?`<section class="ev-map-s"><h3>${ic('pin',18)}${ll?'Карта мероприятия':'Ориентир на карте · '+esc(area.n)}</h3>
         ${ll?'':'<p>Точное место встречи пока не отмечено.</p>'}
         ${window.L?'<div class="ev-map" id="evmap"></div>':''}
         <a class="tlink" href="https://yandex.ru/maps/?ll=${center[1]},${center[0]}&z=${ll?16:12}" target="_blank" rel="noopener">Открыть в Яндекс Картах</a></section>`:''}
      </div>
      ${e.soc?.length?`<h3>${area?'Местные новости и материалы':'Подробнее'}</h3><div class="acts">${e.soc.map(s=>ext(s.url,s.n)).join('')}</div>`:''}
    </div>`,init:box=>{
      A.bindGallery(box);
      const el=$('#evmap',box);
      if(el)timer=setTimeout(()=>{
        map=L.map(el,{scrollWheelZoom:false,dragging:!L.Browser.mobile}).setView(center,ll?15:12);
        A.baseLayer(map);map.attributionControl.setPrefix(false);
        if(ll)L.marker(ll,{icon:L.divIcon({className:'ev-pin',html:'<span>'+ic('calendar',16)+'</span>',iconSize:[34,34],iconAnchor:[17,34]})}).addTo(map).bindTooltip(esc(e.n));
      },250);
    }});
  openId=e.id;
  if(nav)A.markNav();
}
function route(){
  const e=D.events.find(item=>item.id===location.hash.slice(1));
  if(e&&e.id!==openId)plate(e,Boolean(trigger));
  else if(!e&&openId&&A.ovlHash()===openId)A.closeOverlay(true);
}
window.addEventListener('hashchange',route);
route();
})();
