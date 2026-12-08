/* House of HER Sports V2. Each block below upgrades ordinary page content; without this file the page still reads. */
(function () {
  var root = document.documentElement;
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
                set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

  // 1. Lights up: once per visit
  if ($('.lights') && !calm) {
    var seen = false;
    try { seen = sessionStorage.getItem('hohs-lights'); sessionStorage.setItem('hohs-lights', '1'); } catch (e) {}
    if (!seen) root.classList.add('intro');
  }

  // Pinned sections share one scroll reader
  var readers = [];
  function progress(el) {
    var r = el.getBoundingClientRect(), span = r.height - window.innerHeight;
    return span > 0 ? clamp(-r.top / span, 0, 1) : 0;
  }
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { ticking = false; readers.forEach(function (f) { f(); }); });
  }

  // 2. Jersey to blazer
  var wipe = $('.wipe');
  if (wipe) {
    var frame = $('.wipe-frame', wipe), range = $('.wipe-range', wipe), lines = $$('.wipe-lines li', wipe), manual = false;
    var setP = function (p) {
      frame.style.setProperty('--p', p.toFixed(1));
      lines.forEach(function (li, i) { li.classList.toggle('on', p >= [4, 42, 80][i]); });
    };
    range.addEventListener('input', function () { manual = true; setP(+range.value); });
    readers.push(function () {
      var r = wipe.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) { manual = false; return; }
      if (manual) return;
      var p = clamp((progress(wipe) - 0.08) / 0.78, 0, 1) * 100;
      range.value = p; setP(p);
    });
  }

  // 3. Who are you
  var picks = $$('.pick-btn'), tiles = $$('.tile'), tileBox = $('.tiles');
  function linkInterest(name) {
    $$('[data-interest-link]').forEach(function (a) {
      a.href = a.getAttribute('href').split('?')[0] + (name ? '?interest=' + encodeURIComponent(name) : '');
    });
  }
  function choose(name, animate) {
    var btn = picks.filter(function (b) { return b.getAttribute('data-pick') === name; })[0] || picks[0];
    var order = btn.getAttribute('data-services').split(',');
    picks.forEach(function (b) { b.setAttribute('aria-pressed', b === btn); });
    tiles.forEach(function (t) { t.hidden = order.indexOf(t.getAttribute('data-svc')) < 0; t.classList.remove('in'); });
    order.forEach(function (n) {
      var t = tiles.filter(function (x) { return x.getAttribute('data-svc') === n; })[0];
      if (t) { tileBox.appendChild(t); if (animate) { void t.offsetWidth; t.classList.add('in'); } }
    });
    store.set('hohs-pick', btn.getAttribute('data-pick'));
    linkInterest(btn.getAttribute('data-pick'));
  }
  if (picks.length) {
    picks.forEach(function (b) { b.addEventListener('click', function () { choose(b.getAttribute('data-pick'), true); }); });
    choose(store.get('hohs-pick') || picks[0].getAttribute('data-pick'), false);
  } else if (store.get('hohs-pick')) linkInterest(store.get('hohs-pick'));

  // Contact form: pre-fill the interest from the link or the earlier choice
  var interest = document.getElementById('f-interest');
  if (interest) {
    var want = (new URLSearchParams(location.search).get('interest')) || store.get('hohs-pick');
    $$('option', interest).forEach(function (o) { if (o.textContent === want) interest.value = o.value || o.textContent; });
  }

  // 4. The locker room: build one locker per service from the open-and-close blocks
  var lockers = $('.lockers');
  if (lockers) {
    var svcs = $$('.svc', lockers), row = document.createElement('div');
    row.className = 'locker-row'; row.setAttribute('role', 'tablist'); row.setAttribute('aria-label', 'Services');
    var doors = svcs.map(function (d, i) {
      var b = document.createElement('button'), img = $('.svc-img', d), n = ('0' + (i + 1)).slice(-2);
      b.type = 'button'; b.className = 'locker'; b.setAttribute('role', 'tab');
      b.setAttribute('aria-label', n + ', ' + $('.svc-t', d).textContent);
      b.innerHTML = '<span class="locker-in"></span><span class="locker-door"><span class="lk-num">' + n +
        '</span><span class="lk-name"></span></span>';
      if (img) $('.locker-in', b).style.backgroundImage = 'url("' + img.getAttribute('src') + '")';
      $('.lk-name', b).textContent = $('.svc-t', d).textContent;
      b.addEventListener('click', function () { d.open = true; });
      d.addEventListener('toggle', sync);
      row.appendChild(b); return b;
    });
    function sync() {
      svcs.forEach(function (d, i) { doors[i].classList.toggle('open', d.open); doors[i].setAttribute('aria-selected', d.open); });
    }
    $('.services-grid', lockers).before(row);
    lockers.classList.add('has-row');
    var hash = location.hash.match(/^#svc-(\d)$/), pick = store.get('hohs-pick'), first = null;
    if (hash) first = svcs[hash[1] - 1];
    else if (pick === 'Creator') first = svcs[1]; else if (pick === 'Potential partner') first = svcs[3];
    if (first) { svcs.forEach(function (d) { d.open = d === first; }); }
    sync();
  }

  // 5. The path
  var path = $('.path');
  if (path) {
    var steps = $$('.path-steps li', path), word = $('.path-word', path), line = $('.path-line', path), pics = $('.path-pics', path), cur = -1;
    var imgs = steps.map(function (li) {
      var src = li.getAttribute('data-img'); if (!src) return null;
      var im = new Image(); im.src = src; im.alt = ''; pics.appendChild(im); return im;
    });
    var show = function (i) {
      if (i === cur) return; cur = i;
      steps.forEach(function (li, k) { li.classList.toggle('lit', k <= i); li.classList.toggle('now', k === i); li.classList.toggle('done', k < i); });
      word.textContent = $('span', steps[i]).textContent;
      var sm = $('small', steps[i]); line.textContent = sm ? sm.textContent : '';
      var k = i; while (k > 0 && !imgs[k]) k--;
      imgs.forEach(function (im, n) { if (im) im.classList.toggle('on', n === k); });
    };
    readers.push(function () { show(clamp(Math.floor(progress(path) * steps.length * 0.999), 0, steps.length - 1)); });
    show(0);
  }

  // 6. Old question, new question
  var table = $('table.compare');
  if (table) {
    var heads = $$('th', table).map(function (th) { return th.textContent; }), box = document.createElement('div');
    box.className = 'flips';
    $$('tbody tr', table).forEach(function (tr) {
      var c = $$('td', tr), b = document.createElement('button');
      b.type = 'button'; b.className = 'flip'; b.setAttribute('aria-pressed', 'false');
      b.innerHTML = '<span class="flip-in"><span class="f-a"><small></small><b></b></span><span class="f-b"><small></small><b></b></span></span>';
      var s = $$('small', b), t = $$('b', b);
      s[0].textContent = heads[0]; t[0].textContent = c[0].textContent; s[1].textContent = heads[1]; t[1].textContent = c[1].textContent;
      b.addEventListener('click', function () { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); });
      box.appendChild(b);
    });
    var hint = document.createElement('p'); hint.className = 'flip-hint'; hint.textContent = 'Tap a question to turn it over.';
    table.after(box); box.after(hint); table.parentNode.classList.add('has-flips');
  }

  if (readers.length) {
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();
  }
})();
