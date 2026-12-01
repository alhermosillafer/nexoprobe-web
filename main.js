(function () {
  // Shot harness: ?shot=<section id> shows only that section (used by cook/tools/harness.py)
  var shot = new URLSearchParams(location.search).get('shot');
  if (shot) {
    var target = shot === 'hero' ? document.getElementById('inicio') : document.getElementById(shot);
    if (target) { document.body.classList.add('shot'); target.classList.add('shot-on'); }
  }

  // Platform pillars: one open at a time
  var pillars = Array.prototype.slice.call(document.querySelectorAll('.pillar'));
  if (document.querySelector('.pillar.is-open')) document.querySelector('.pillars').classList.add('has-open');
  pillars.forEach(function (p) {
    p.querySelector('.pillar-hit').addEventListener('click', function () {
      pillars.forEach(function (q) {
        var on = q === p;
        q.classList.toggle('is-open', on);
        q.querySelector('.pillar-hit').setAttribute('aria-expanded', on ? 'true' : 'false');
      });
      p.parentNode.classList.add('has-open');
    });
  });

  // Team carousel
  var track = document.querySelector('.team-track');
  var members = track ? track.children.length : 0;
  var dots = document.querySelectorAll('.dots i');
  var idx = 0;
  function renderTeam() {
    var card = track.children[0].getBoundingClientRect().width + 22;
    track.style.transform = 'translateX(' + (-idx * card) + 'px)';
    dots.forEach(function (d, i) { d.classList.toggle('on', i === idx); });
  }
  document.querySelectorAll('[data-team]').forEach(function (b) {
    b.addEventListener('click', function () {
      idx = Math.max(0, Math.min(members - 1, idx + Number(b.getAttribute('data-team'))));
      renderTeam();
    });
  });

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Transiciones entre bloques: cada marco y su contenido entran al hacer scroll
  var frames = Array.prototype.slice.call(document.querySelectorAll('.page > .frame:not(.hero-frame)'));
  var REVEAL = '.h2, .lead, .pillar, .award-card, .award-text > p, .facts, .news, .video-frame, .team-text > p, .team-text > .outline, .team-nav, .member, .founders-text > *, .form, .sheet > .pill';
  var items = [];
  frames.forEach(function (fr) {
    fr.classList.add('rv');
    Array.prototype.forEach.call(fr.querySelectorAll(REVEAL), function (el) { el.setAttribute('data-r', ''); items.push(el); });
  });
  if (shot || reduce || !('IntersectionObserver' in window)) {
    frames.concat(items).forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      var k = 0;
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        if (el.hasAttribute('data-r')) {
          var d = 0.12 + k * 0.08; k++;
          el.style.setProperty('--d', d + 's');
          // al terminar, el elemento recupera sus transiciones propias (hover, despliegue)
          setTimeout(function () { el.removeAttribute('data-r'); el.style.removeProperty('--d'); }, (d + 1) * 1000);
        }
        el.classList.add('is-in');
        io.unobserve(el);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    frames.concat(items).forEach(function (el) { io.observe(el); });
  }

  // Diente del hero: gira con el puntero y se aleja al hacer scroll
  var heroTooth = document.querySelector('.hero-tooth');
  var hero = document.querySelector('.hero');
  var progress = document.querySelector('.progress');
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var max = document.documentElement.scrollHeight - innerHeight;
      if (progress) progress.style.setProperty('--p', max > 0 ? (scrollY / max).toFixed(4) : 0);
      if (heroTooth && !reduce) {
        var sp = Math.max(0, Math.min(1, scrollY / (hero.offsetHeight * 0.9)));
        heroTooth.style.setProperty('--sp', sp.toFixed(3));
      }
    });
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (heroTooth && hero && !reduce && matchMedia('(hover: hover)').matches) {
    hero.addEventListener('pointermove', function (e) {
      var r = heroTooth.getBoundingClientRect();
      var dx = (e.clientX - (r.left + r.width / 2)) / innerWidth;
      var dy = (e.clientY - (r.top + r.height / 2)) / innerHeight;
      heroTooth.style.setProperty('--ry', (dx * 30).toFixed(2) + 'deg');
      heroTooth.style.setProperty('--rx', (-dy * 22).toFixed(2) + 'deg');
    });
    hero.addEventListener('pointerleave', function () {
      heroTooth.style.setProperty('--ry', '0deg'); heroTooth.style.setProperty('--rx', '0deg');
    });
  }

  // Vídeo de presentación
  var vf = document.querySelector('.video-frame');
  if (vf) {
    var video = vf.querySelector('video');
    var play = vf.querySelector('.video-play');
    play.addEventListener('click', function () {
      video.controls = true;
      vf.classList.add('is-playing');
      var pr = video.play();
      if (pr && pr.catch) pr.catch(function () {});
    });
    video.addEventListener('ended', function () {
      vf.classList.remove('is-playing');
      video.controls = false;
      play.querySelector('span:last-child').textContent = 'Ver de nuevo';
    });
  }

  // Form: no real submission yet
  var form = document.querySelector('.form');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    form.querySelector('.form-msg').textContent = 'Formulario de demostración: el envío aún no está conectado.';
  });
})();
