// CoAuthor org site: the only script. It turns each embed slot's drawn poster
// into the live card when the reader scrolls near it. Everything on the page
// can be read without it. No storage, no tracking, no outside requests.
// The address of each embed comes from the page (data-src), which the build
// fills in from its one EMBED_URL constant.
(function () {
  'use strict';

  // One-click copy for fenced code blocks on blog & docs pages.
  [].slice.call(document.querySelectorAll('.code-block .code-copy')).forEach(function (btn) {
    btn.addEventListener('click', function () {
      var code = btn.closest('.code-block').querySelector('pre code');
      if (!code) return;
      var text = code.textContent || '';
      var done = function () {
        btn.textContent = 'Copied';
        btn.classList.add('is-copied');
        clearTimeout(btn._t);
        btn._t = setTimeout(function () { btn.textContent = 'Copy'; btn.classList.remove('is-copied'); }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () {});
      } else {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); done(); } catch (e) {}
        ta.remove();
      }
    });
  });

  // Inline asciinema terminal recordings embedded in blog posts.
  var casts = [].slice.call(document.querySelectorAll('.blog-cast-mount[data-cast]'));
  if (casts.length && window.AsciinemaPlayer) {
    casts.forEach(function (el) {
      window.AsciinemaPlayer.create(el.getAttribute('data-cast'), el, {
        fit: 'width',
        speed: 1.4,
        idleTimeLimit: 1.5,
        theme: 'asciinema',
        poster: 'npt:0:03'
      });
    });
  }

  var slots = [].slice.call(document.querySelectorAll('.slot[data-src]'));
  if (!slots.length || !('IntersectionObserver' in window)) return;

  var conn = navigator.connection || {};
  var saver = !!conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '');
  var queue = [];
  var busy = false;
  var appOk = null; // one check per page: is the app there at all?

  function label(slot, text) { var el = slot.querySelector('.slot-state'); if (el) el.textContent = text; }

  function checkApp(src) {
    if (appOk) return appOk;
    var base = src.split('#')[0].split('?')[0];
    appOk = fetch(base, { method: 'HEAD' }).then(function (r) { return r.ok; }, function () { return false; });
    return appOk;
  }

  function next() {
    if (busy || !queue.length) return;
    busy = true;
    start(queue.shift(), function () { busy = false; next(); });
  }

  function start(slot, done) {
    var src = slot.getAttribute('data-src');
    var stage = slot.querySelector('.slot-stage');
    var veil = document.createElement('div');
    var tpl = document.getElementById('quill-loader');
    veil.className = 'slot-veil';
    if (tpl) veil.appendChild(tpl.content.cloneNode(true));
    stage.appendChild(veil);
    slot.setAttribute('data-state', 'loading');
    label(slot, 'Loading');

    function back() { // keep the poster: it and the "Open in the app" link still work
      veil.remove();
      slot.setAttribute('data-state', 'poster');
      label(slot, 'Preview');
      done();
    }

    checkApp(src).then(function (ok) {
      if (!ok) return back();
      var frame = document.createElement('iframe');
      var timer = setTimeout(function () { frame.remove(); back(); }, 20000);
      frame.title = slot.getAttribute('data-title') || 'Live lesson card';
      frame.setAttribute('allow', 'autoplay; fullscreen');
      frame.addEventListener('load', function () {
        clearTimeout(timer);
        veil.remove();
        slot.setAttribute('data-state', 'live');
        label(slot, 'Live');
        done();
      });
      frame.src = src;
      stage.appendChild(frame);
    });
  }

  function arm(slot) {
    if (slot.getAttribute('data-armed')) return;
    slot.setAttribute('data-armed', '1');
    queue.push(slot);
    next();
  }

  if (saver) {
    // Data saver is on: load a live card only when asked.
    slots.forEach(function (slot) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn btn--small slot-load';
      b.textContent = 'Load the live card';
      b.addEventListener('click', function () { b.remove(); arm(slot); });
      slot.querySelector('.slot-stage').appendChild(b);
    });
    return;
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      arm(e.target);
    });
  }, { rootMargin: '300px 0px' });
  slots.forEach(function (s) { io.observe(s); });
})();
