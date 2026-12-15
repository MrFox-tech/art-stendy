// dev 667b2e1 · js/2024/header.js и фрагмент js/ng-decor26.js
(()=>{
/* ——— строка ссылок под шапкой: лента разделов, как на arenda-attrakcionov ———
   Разметку собирает includes/_menu.php ($TopMenuLine), стили — .hbl в css/style2024.css.
   Блок стоит первым, чтобы ошибка в коде ниже его не остановила. */
(function () {
  var lane = document.querySelector('.header-bot__links .hbl__lane');
  if (!lane) return;
  var laneNx = document.querySelector('.header-bot__links .hbl__nx');
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var fade = function () {
    var max = lane.scrollWidth - lane.clientWidth;
    lane.style.setProperty('--hbl-fl', lane.scrollLeft > 4 ? '36px' : '0px');
    lane.style.setProperty('--hbl-fr', lane.scrollLeft < max - 4 ? '56px' : '0px');
    if (laneNx) laneNx.classList.toggle('is-off', lane.scrollLeft >= max - 4);
  };

  // Мягкая прокрутка: скорость не прыгает, а подтягивается к нужной (want),
  // а отпущенная лента катится по инерции и тормозит сама (fr — сила торможения)
  var vel = 0, want = 0, fr = 0.85, pos = 0, raf = null;
  var stop = function () {
    if (raf !== null) cancelAnimationFrame(raf);
    raf = null; vel = 0; want = 0;
  };
  var step = function () {
    if (want) vel += (want - vel) * 0.1; else vel *= fr;
    if (!want && Math.abs(vel) < 0.1) { vel = 0; raf = null; return; }
    var max = lane.scrollWidth - lane.clientWidth;
    pos += vel;
    // Упёрлись в край — гасим, следующее движение мыши запустит заново
    if (pos <= 0 || pos >= max) {
      lane.scrollLeft = Math.min(Math.max(pos, 0), max);
      vel = 0; raf = null; return;
    }
    // Позицию держим дробной сами: scrollLeft округляется, и медленный разгон в нём тонет
    lane.scrollLeft = pos;
    raf = requestAnimationFrame(step);
  };
  var run = function () {
    if (raf === null) { pos = lane.scrollLeft; raf = requestAnimationFrame(step); }
  };

  // Правую часть ленты не видят — стрелка подсказывает, что дальше есть ещё
  if (laneNx) laneNx.addEventListener('click', function () {
    stop();
    lane.scrollBy({ left: lane.clientWidth * 0.6, behavior: reduced ? 'auto' : 'smooth' });
  });
  // Браузер начинает тащить саму ссылку (dragstart → pointercancel), и лента не едет
  lane.addEventListener('dragstart', function (e) { e.preventDefault(); });
  lane.addEventListener('scroll', fade, { passive: true });
  window.addEventListener('resize', fade);
  // Строку прячут и показывают (поиск, меню), шрифт догружается позже — ширина меняется без resize
  if (window.ResizeObserver) new ResizeObserver(fade).observe(lane);
  fade();

  var down = false, sx = 0, sl = 0, moved = 0, dragging = false, pid = 0, lx = 0, lt = 0, dv = 0;
  lane.addEventListener('pointerdown', function (e) {
    if (e.button !== 0) return;
    // Палец — нативная прокрутка (touch-action в style2024.css): своя протяжка по scrollLeft на телефоне шла рывками
    if (e.pointerType === 'touch') return;
    stop();
    down = true; dragging = false; moved = 0; sx = e.clientX; sl = lane.scrollLeft; pid = e.pointerId;
    lx = e.clientX; lt = e.timeStamp; dv = 0;
    // capture берём не здесь, а когда реально потянули: захват уводит на ленту
    // и mouseup, click тогда приходит не на ссылку и раздел не открывается
  });
  var endDrag = function (e) {
    if (!down) return;
    down = false;
    lane.classList.remove('is-drag');
    if (dragging) {
      try { lane.releasePointerCapture(pid); } catch (err) { /* уже отпущен */ }
      // Бросок: отпустили на ходу — лента докатывается; замерли перед отпусканием — стоит
      if (e.type === 'pointerup' && !reduced && e.timeStamp - lt < 80 && Math.abs(dv) > 1) {
        vel = Math.max(-30, Math.min(30, dv)); want = 0; fr = 0.95;
        run();
      }
    }
    dragging = false;
  };
  lane.addEventListener('pointerup', endDrag);
  lane.addEventListener('pointercancel', endDrag);
  lane.addEventListener('click', function (e) { if (moved > 4) { e.preventDefault(); e.stopPropagation(); } }, true);
  lane.addEventListener('pointermove', function (e) {
    if (down) {
      var dx = e.clientX - sx;
      moved = Math.max(moved, Math.abs(dx));
      if (!dragging) {
        if (moved <= 4) return;
        dragging = true;
        lane.classList.add('is-drag');
        try { lane.setPointerCapture(pid); } catch (err) { /* уже захвачен */ }
      }
      lane.scrollLeft = sl - dx;
      // Скорость пальца/мыши в px за кадр, сглаженная — из неё берётся бросок
      var dt = e.timeStamp - lt;
      if (dt > 0) { dv = dv * 0.6 + (lx - e.clientX) / dt * 16.7 * 0.4; lx = e.clientX; lt = e.timeStamp; }
      return;
    }
    if (e.pointerType !== 'mouse') return;
    // Наведение у края подкручивает ленту: у границы зоны еле ползёт, у самого края быстрее
    var r = lane.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
    want = x > 0.86 ? 0.6 + 4.4 * (x - 0.86) / 0.14 : x < 0.14 ? -(0.6 + 4.4 * (0.14 - x) / 0.14) : 0;
    fr = 0.85;
    if (want) run();
  });
  lane.addEventListener('pointerleave', function () { if (!down) want = 0; });
})();
//Отрытие dropdown в header
const drop = document.querySelector('.header__drop');

drop.addEventListener('click', (event) => {
  if (event.target.closest('.header__drop-head')) {
    const parent = event.target.closest('.header__drop');
    parent.classList.toggle('header__drop--show');
  }
});


window.addEventListener('click', (event) => {
  if (event.target.closest('.header__drop-head')) {
    return true
  } else {
    if (document.querySelector('.header__drop--show')) {
      document.querySelector('.header__drop--show').classList.remove('header__drop--show');
    }

  }
});
  let lastScrollSolid = 0;
  const headerLinks = document.querySelector('.header-bot__links');
  if (headerLinks) {
    window.addEventListener('scroll', () => {
      const top = window.pageYOffset;
      // у самого верха — всегда видна: на iPhone «пружина» у верха (ниже нуля и обратно) выглядела как прокрутка вниз
      // и прятала строку, когда страница уже наверху
      if (top <= 40) {
        headerLinks.classList.remove('header--hide1');
        lastScrollSolid = Math.max(top, 0);
        return;
      }
      if (top > lastScrollSolid && !headerLinks.classList.contains('header--hide1')) {
        headerLinks.classList.add('header--hide1');
      } else if (top < lastScrollSolid && headerLinks.classList.contains('header--hide1')) {
        headerLinks.classList.remove('header--hide1');
      }
      lastScrollSolid = top;
    });
  }
const aboutPopup = document.querySelector('.mobile-about-menu');
const aboutToShowBtn = document.querySelector('.bot-bar__link--btn');

aboutToShowBtn.addEventListener('click', event => {
  aboutPopup.classList.add('show');
});

aboutPopup.addEventListener('click', event => {
  if (event.target.classList.contains('mobile-about-menu') || event.target.closest('.mobile-about-menu__btn-close')) {
    aboutPopup.classList.remove('show');
  }
});

  function hatLive() {
    document.querySelectorAll('.header__logo').forEach(function (a) {
      if (getComputedStyle(a).position === 'static') a.style.position = 'relative';
      var h = document.createElement('img');
      h.className = 'ngu-hat';
      h.src = 'dev-frame/images/kolpak.png';
      h.alt = '';
      a.appendChild(h);
      function place() {
        var img = [].filter.call(a.querySelectorAll('img:not(.ngu-hat)'), function (i) { return i.offsetWidth; })[0];
        if (!img) return;
        var r = img.getBoundingClientRect(), ar = a.getBoundingClientRect();
        // колпак (обрезанный по краям) на логотипе 1341×424: x 635…782, y 11…149 — как в прошлогоднем
        h.style.left = (r.left - ar.left + r.width * 0.4738) + 'px';
        h.style.top = (r.top - ar.top + r.height * 0.0255) + 'px';
        h.style.width = (r.width * 0.1097) + 'px';
      }
      place();
      addEventListener('resize', place);
      addEventListener('scroll', place, { passive: true });
      if (document.fonts) document.fonts.ready.then(place);
      setTimeout(place, 800);
      addEventListener('load', place);
    });
  }
hatLive();
})();
