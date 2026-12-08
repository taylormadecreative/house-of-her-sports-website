(function () {
  document.documentElement.classList.add('js');

  // Menu (phones)
  var nav = document.querySelector('.nav'), menu = document.querySelector('.menu');
  if (menu) {
    menu.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      menu.setAttribute('aria-expanded', open);
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); menu.focus();
      }
    });
  }

  // Services: one open at a time, and the picture beside the list follows the open one
  var svcs = [].slice.call(document.querySelectorAll('.svc'));
  var stage = document.querySelector('.svc-stage');
  svcs.forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (!d.open) return;
      svcs.forEach(function (o) { if (o !== d) o.open = false; });
      if (stage) {
        [].forEach.call(stage.querySelectorAll('img'), function (im) {
          im.classList.toggle('on', im.getAttribute('data-i') === d.getAttribute('data-img'));
        });
      }
    });
  });

  // Ownership chain: the steps light in order, once, when they come into view
  var chain = document.querySelector('.chain');
  if (chain) {
    if (!('IntersectionObserver' in window)) chain.classList.add('go');
    else new IntersectionObserver(function (en, ob) {
      if (en[0].isIntersecting) { chain.classList.add('go'); ob.disconnect(); }
    }, { threshold: 0.4 }).observe(chain);
  }

  // Contact form: checks the fields; this review copy sends nothing
  var form = document.getElementById('inquiry'), msg = document.getElementById('form-msg');
  if (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var first = null;
      [].forEach.call(form.querySelectorAll('[required]'), function (f) {
        var bad = !f.value.trim() || (f.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.value.trim()));
        f.setAttribute('aria-invalid', bad ? 'true' : 'false');
        if (bad && !first) first = f;
      });
      if (first) {
        msg.className = 'form-msg err';
        msg.textContent = 'Fill in your name, a working email, your interest and a message.';
        first.focus();
        return;
      }
      msg.className = 'form-msg ok';
      msg.textContent = 'Nothing was sent: this is the review copy. On the live site, a confirmation shows here.';
    });
  }
})();
