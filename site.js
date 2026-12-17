(function () {
  var d = document.documentElement, c = d.classList, KEY = 'tempo-intro';

  /* intro veil (first visit) or brand cover (repeat visits) */
  (function () {
    if (!c.contains('veil') && !c.contains('hold')) return;
    var first = c.contains('veil'), MIN = first ? 1200 : 0, CAP = first ? 2500 : 3000;
    var line = document.querySelector('.veil-line i'), done = false, jobs = [], got = 0;
    var heroImg = document.querySelector('.hero-ph img'), logo = document.querySelector('.veil-logo');
    function step() { got++; if (line) line.style.transform = 'scaleX(' + Math.min(1, got / jobs.length) + ')'; }
    function img(i) { if (!i) return Promise.resolve(); var p = i.complete && i.naturalWidth ? Promise.resolve() : new Promise(function (r) { i.addEventListener('load', r, { once: true }); i.addEventListener('error', r, { once: true }); }); return p.then(function () { return i.decode ? i.decode().catch(function () {}) : 0; }); }
    jobs.push(document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve());
    jobs.push(img(heroImg));
    if (first) jobs.push(img(logo));
    jobs.forEach(function (j) { j.then(step, step); });
    function lift() {
      if (done) return; done = true;
      try { localStorage.setItem(KEY, '1'); } catch (e) {}
      if (line) line.style.transform = 'scaleX(1)';
      if (c.contains('rm')) { c.remove('veil', 'hold'); return; }
      c.add('lift');
      setTimeout(function () { c.remove('veil', 'hold', 'lift'); }, 800);
    }
    Promise.all(jobs).then(function () { setTimeout(lift, Math.max(0, MIN - performance.now())); });
    setTimeout(lift, Math.max(0, CAP - performance.now()));
  })();

  /* the joining hairline: when only a stub is left at the end of a heading, run it under the heading instead */
  var hls = [].slice.call(document.querySelectorAll('.hl'));
  function fitHl() {
    hls.forEach(function (h) {
      h.classList.remove('short');
      var w = document.createTreeWalker(h, NodeFilter.SHOW_TEXT), t, last = null; while ((t = w.nextNode())) if (t.nodeValue.trim()) last = t;
      if (!last) return; var r = document.createRange(), n = last.nodeValue.replace(/\s+$/, '').length; r.setStart(last, Math.max(0, n - 1)); r.setEnd(last, n);
      var rs = r.getClientRects(), e = rs[rs.length - 1]; if (e && h.getBoundingClientRect().right - e.right < 72) h.classList.add('short');
    });
  }
  fitHl(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitHl);
  var rz; addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(fitHl, 120); });

  /* header: solid once the page moves */
  var hd = document.querySelector('.hd');
  function solid() { if (hd) hd.classList.toggle('solid', scrollY > 24 || !document.body.classList.contains('home')); }
  solid();

  /* phone bottom bar: away while scrolling down and over the footer */
  var bb = document.querySelector('.bb'), lastY = scrollY, overFoot = false, ft = document.querySelector('.ft');
  if (bb && ft && 'IntersectionObserver' in window) new IntersectionObserver(function (e) { overFoot = e[0].isIntersecting; bar(); }, { rootMargin: '0px 0px -40px 0px' }).observe(ft);
  function bar() { if (!bb) return; var y = scrollY, down = y > lastY + 4, up = y < lastY - 4; if (overFoot || (down && y > 160)) bb.classList.add('away'); else if (up || y < 160) bb.classList.remove('away'); if (down || up) lastY = y; }
  addEventListener('scroll', function () { solid(); bar(); }, { passive: true });

  /* drawer */
  var dr = document.getElementById('drawer'), tog = document.querySelector('.tog');
  function drawer(open) {
    if (!dr) return; dr.classList.toggle('open', open); dr.setAttribute('aria-hidden', open ? 'false' : 'true');
    if (open) dr.removeAttribute('inert'); else dr.setAttribute('inert', '');
    if (tog) tog.setAttribute('aria-expanded', open ? 'true' : 'false');
    d.style.overflow = open ? 'hidden' : '';
    if (open) { var f = dr.querySelector('.x-close'); f && f.focus(); } else if (tog) tog.focus({ preventScroll: true });
  }
  if (tog) tog.addEventListener('click', function () { drawer(true); });
  if (dr) {
    dr.addEventListener('click', function (e) { if (e.target.closest('.x-close')) drawer(false); else if (e.target.closest('a')) drawer(false); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && dr.classList.contains('open')) drawer(false); });
  }

  /* the one AR button */
  var dlg = document.getElementById('ar');
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-ar]') && dlg) { e.preventDefault(); dlg.showModal ? dlg.showModal() : dlg.setAttribute('open', ''); }
    if (e.target.closest('[data-close]') && dlg) dlg.close ? dlg.close() : dlg.removeAttribute('open');
  });
  if (dlg) dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });

  /* menu page: chips follow the reader */
  var chips = [].slice.call(document.querySelectorAll('.chips a')), bar2 = document.querySelector('.chips-in');
  if (chips.length && 'IntersectionObserver' in window) {
    var groups = chips.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
    var cur = null;
    function mark(i) {
      if (cur === i) return; cur = i;
      chips.forEach(function (a, k) { a.classList.toggle('on', k === i); if (k === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      var a = chips[i]; if (bar2 && a) bar2.scrollTo({ left: a.offsetLeft - bar2.clientWidth / 2 + a.offsetWidth / 2, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
    function pick() { var y = innerHeight * .32, best = 0; groups.forEach(function (g, i) { if (g && g.getBoundingClientRect().top < y) best = i; }); mark(best); }
    addEventListener('scroll', function () { requestAnimationFrame(pick); }, { passive: true }); pick();
  }

  /* menu page: cup or can */
  var seg = document.querySelectorAll('.seg button'), wrap = document.querySelector('.iced-wrap'), live = document.getElementById('cc-live');
  [].forEach.call(seg, function (b) {
    b.addEventListener('click', function () {
      var can = b.value === 'can';
      [].forEach.call(seg, function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
      if (wrap) {
        wrap.classList.toggle('can', can);
        [].forEach.call(wrap.querySelectorAll('.p[data-cup]'), function (p) { var v = can && p.dataset.can ? p.dataset.can : p.dataset.cup; p.lastChild.nodeValue = v; });
      }
      if (live) live.textContent = can ? 'Showing can prices' : 'Showing cup prices';
    });
  });

  /* menu page: take Tempo home pack list */
  var pk = document.querySelector('.picker');
  if (pk) {
    var rows = [].slice.call(pk.querySelectorAll('li[data-price]')), list = document.getElementById('bk-list'), tot = document.getElementById('bk-tot'), empty = document.getElementById('bk-empty'), totRow = document.getElementById('bk-totrow');
    var fmt = function (n) { return n.toLocaleString('en-US'); };
    function sum() {
      var t = 0, html = '';
      rows.forEach(function (r) {
        var q = +r.dataset.q || 0, out = r.querySelector('output'), minus = r.querySelector('[data-d="-1"]');
        out.textContent = q; minus.disabled = q === 0;
        if (q) { t += q * +r.dataset.price; html += '<li><span>' + q + ' \u00d7 ' + r.dataset.name + '</span><span>' + fmt(q * +r.dataset.price) + '</span></li>'; }
      });
      list.innerHTML = html; tot.textContent = fmt(t) + ' EGP';
      empty.hidden = !!t; totRow.hidden = !t;
    }
    rows.forEach(function (r) {
      r.addEventListener('click', function (e) {
        var b = e.target.closest('button[data-d]'); if (!b) return;
        r.dataset.q = Math.max(0, Math.min(20, (+r.dataset.q || 0) + +b.dataset.d)); sum();
      });
    });
    sum();
  }
})();
