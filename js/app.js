/* js/app.js - all page behaviour. No framework, no inline handlers (the CSP forbids them). */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var SITE = window.SITE || {}, T0 = Date.now();
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var fmt = function (n) { n = Number(n) || 0; return n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K' : String(n); };
  var ic = function (n, c) { return '<svg class="ic ' + (c || '') + '"><use href="#i-' + n + '"/></svg>'; };
  var track = function (name, data) { try { window.va && window.va('event', { name: name, data: data }); } catch (e) { /* analytics is optional */ } };

  /* theme */
  var root = document.documentElement, themeUse = $('#themeUse');
  function paintTheme() { themeUse.setAttribute('href', root.getAttribute('data-theme') === 'dark' ? '#i-sun' : '#i-moon'); }
  paintTheme();
  $('#themeBtn').addEventListener('click', function () {
    var n = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', n); try { localStorage.setItem('theme', n); } catch (e) { /* blocked */ } paintTheme(); drawGlobe(true);
  });

  /* clock + year */
  var clock = $('#clock');
  function tick() { clock.textContent = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }) + ' IST'; }
  tick(); setInterval(tick, 20000); $('#year').textContent = new Date().getFullYear();

  /* Ask Claude */
  var askUrl = 'https://claude.ai/new?q=' + encodeURIComponent(SITE.askPrompt || '');
  ['#askClaude', '#askClaude2'].forEach(function (s) { var a = $(s); if (a) { a.href = askUrl; a.addEventListener('click', function () { track('ask_claude', { from: s }); }); } });
  $('#copyPrompt').addEventListener('click', function () {
    var b = this;
    (navigator.clipboard ? navigator.clipboard.writeText(SITE.askPrompt) : Promise.reject()).then(function () { b.textContent = 'Copied ✓'; }, function () { b.textContent = 'Copy failed'; });
    setTimeout(function () { b.textContent = 'Copy prompt'; }, 1800);
  });

  /* reveal + count-up + dock */
  $$('.rv').forEach(function (el, i) { el.style.setProperty('--d', (i % 4) * 0.07 + 's'); });
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); if (e.target.classList.contains('stats')) countUp(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' }) : null;
  $$('.rv').forEach(function (el) { io ? io.observe(el) : el.classList.add('in'); });
  function countUp(box) {
    if (reduce) return;
    $$('[data-count]', box).forEach(function (el) {
      var to = +el.dataset.count, suf = el.dataset.suffix || '', t0 = performance.now();
      (function step(t) { var p = Math.min(1, (t - t0) / 1100); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))) + suf; if (p < 1) requestAnimationFrame(step); })(t0);
    });
  }
  var dockLinks = $$('.dock a');
  if (io) {
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) dockLinks.forEach(function (a) { a.classList.toggle('on', a.dataset.s === e.target.id); }); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(function (s) { so.observe(s); });
  }

  /* dithered project art (ordered dithering, drawn once on a tiny canvas) */
  var B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function art(cv, kind) {
    var W = 160, H = 80; cv.width = W; cv.height = H; var g = cv.getContext('2d');
    var pal = [[11, 18, 82], [33, 70, 255], [188, 212, 255]];
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var v = 0.12 + (y / H) * 0.5, inShape = false;
      if (kind === 'bars') { var bw = 16, i = Math.floor((x - 14) / (bw + 5)), bx = (x - 14) - i * (bw + 5); if (i >= 0 && i < 7 && bx < bw && y > H - (10 + i * 9)) { v = 0.86; inShape = true; } }
      else if (kind === 'pixels') { var cx = Math.floor(x / 8), cy = Math.floor(y / 8), on = ((cx * 7 + cy * 13) % 5 === 0) || (cy === 5 && cx > 5 && cx < 14) || (cy === 6 && cx > 6 && cx < 13) || (cy === 7 && cx > 7 && cx < 12); if (on && (x % 8) < 7 && (y % 8) < 7) { v = 0.55 + ((cx + cy) % 3) * 0.18; inShape = true; } }
      else { var d = Math.abs(x - 80); var h = d < 2 ? 76 : d < 8 ? 40 : d < 16 ? 26 : d < 26 ? 14 : d < 40 ? 6 : 0; if (y > H - h) { v = 0.8 + (d < 8 ? 0.1 : 0); inShape = true; } }
      var c = v + (B4[(y % 4) * 4 + (x % 4)] / 16 - 0.5) * (inShape ? 0.28 : 0.4), p = c < 0.34 ? pal[0] : c < 0.7 ? pal[1] : pal[2];
      g.fillStyle = 'rgb(' + p.join(',') + ')'; g.fillRect(x, y, 1, 1);
    }
  }
  $('#projects').innerHTML = (SITE.projects || []).map(function (p) {
    var tag = p.href ? 'a' : 'div', href = p.href ? ' href="' + esc(p.href) + '" target="_blank" rel="noopener"' : '';
    return '<' + tag + ' class="proj proj--' + esc(p.tone) + ' rv"' + href + '><div class="proj__t"><div><p class="proj__r mono">' + esc(p.role) + '</p><h3>' + esc(p.title) + '</h3><p>' + esc(p.text) + '</p></div>' +
      (p.href ? '<span class="proj__a">View source ' + ic('arrow') + '</span>' : '') + '</div><div class="proj__v"><span class="proj__i">' + ic(p.icon) + '</span><div class="win"><div class="win__b"><i></i><i></i><i></i><span>' + esc(p.host) + '</span></div><canvas data-art="' + esc(p.art) + '" aria-hidden="true"></canvas></div></div></' + tag + '>';
  }).join('');
  $$('#projects canvas').forEach(function (c) { art(c, c.dataset.art); });
  $$('#projects .rv').forEach(function (el) { io ? io.observe(el) : el.classList.add('in'); });

  /* communities */
  var kebab = function (n) { return n.toLowerCase().replace(/<[^>]+>/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); };
  var logos = window.LOGOS || [];
  function row(name, role, code, extra, ownList) {
    var k = kebab(name), icon = logos.indexOf(k) > -1 ? '<img src="/assets/logos/' + k + '.png" alt="" loading="lazy" data-rm>' : esc(k.charAt(0).toUpperCase());
    var nm = code ? '<a href="https://discord.gg/' + esc(code) + '" target="_blank" rel="noopener">' + name + '</a>' : name;
    return '<li data-code="' + esc(code || '') + '"><span class="srv__i">' + icon + '</span><span class="srv__n">' + nm + '<span class="srv__m"></span>' + (extra ? '<small class="mono" style="color:var(--mut);margin-left:8px">' + esc(extra) + '</small>' : '') + '</span><span class="srv__r">' + esc(role) + '</span></li>';
  }
  $('#lead').innerHTML = (window.R || []).map(function (r) { return row(r[0], r[1], (r[2] || [])[0]); }).join('');
  $('#own').innerHTML = (window.O || []).map(function (o) { return row(o[0], o[1], o[2], o[3]); }).join('');
  var total = 0;
  function invite(code) { return fetch('/api/invite?code=' + encodeURIComponent(code)).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }
  var codes = $$('#lead li[data-code], #own li[data-code]').filter(function (li) { return li.dataset.code; });
  (function next(i) {
    if (i >= codes.length) return; var li = codes[i];
    invite(li.dataset.code).then(function (d) {
      if (d) {
        var m = Number(d.approximate_member_count) || 0;
        if (m) { $('.srv__m', li).textContent = fmt(m); if (li.parentNode.id === 'lead') { total += m; $('#leadLive').textContent = fmt(total) + ' members across public servers, counted live.'; } }
        var g = d.guild || {}; if (g.icon && !$('.srv__i img', li)) $('.srv__i', li).innerHTML = '<img src="https://cdn.discordapp.com/icons/' + esc(g.id) + '/' + esc(g.icon) + '.png?size=64" alt="" loading="lazy" data-rm>';
      }
      setTimeout(function () { next(i + 1); }, 120);
    });
  })(0);
  setTimeout(function () { if (!total) $('#leadLive').textContent = 'Twenty-one teams, from studios to esports to Star Wars networks.'; }, 6000);

  /* Tower modules */
  var mods = window.T || [], tabs = $('#towerTabs'), view = $('#towerView');
  tabs.innerHTML = mods.map(function (m, i) { return '<button type="button" role="tab" aria-selected="' + (i === 0) + '" data-i="' + i + '">' + esc(m.k) + '</button>'; }).join('');
  function showMod(i) {
    var m = mods[i]; if (!m) return;
    $$('button', tabs).forEach(function (b) { b.setAttribute('aria-selected', String(+b.dataset.i === i)); });
    view.innerHTML = '<div class="cmd"><i>/</i>' + esc(String(m.cmd).replace(/^\//, '')) + '</div><div class="embed" style="--c:' + esc(m.c) + '"><div class="embed__b">' + esc(m.b[0]) + ' · ' + esc(m.b[1]) + '</div><h4>' + esc(m.t) + '</h4><p>' + esc(m.x) + '</p>' +
      ((m.f && m.f.length) ? '<div class="fields">' + m.f.map(function (f) { return '<div><b>' + esc(f[0]) + '</b><span>' + esc(f[1]) + '</span></div>'; }).join('') + '</div>' : '') +
      ((m.a && m.a.length) ? '<div class="embed__btns">' + m.a.map(function (a) { return '<span class="' + esc(a[1]) + '">' + esc(a[0]) + '</span>'; }).join('') + '</div>' : '') + '</div>';
  }
  tabs.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) showMod(+b.dataset.i); });
  showMod(0);

  /* GitHub */
  var LC = { JavaScript: '#f1e05a', TypeScript: '#3178c6', HTML: '#e34c26', CSS: '#7c5cff', Shell: '#89e051', Python: '#3572a5', SQL: '#e38c00' };
  function ghFail() { $('#cal').innerHTML = '<p class="sub" style="grid-row:1/-1">Live GitHub data is taking a break. <a href="https://github.com/ambersaint17" target="_blank" rel="noopener">See the profile</a>.</p>'; }
  fetch('/api/github').then(function (r) { return r.ok ? r.json() : Promise.reject(); }).then(function (d) {
    if (d.tower) { $('#towerStars').textContent = d.tower.stars; $('#ghStars').textContent = d.tower.stars; $('#vGh').textContent = d.tower.stars; }
    if (d.user) { $('#ghFollowers').textContent = d.user.followers; $('#ghRepos').textContent = d.user.repos; }
    if (d.contributions) {
      $('#ghTotal').textContent = d.contributions.total.toLocaleString('en-US');
      var days = d.contributions.days, pad = new Date(days[0][0] + 'T00:00:00Z').getUTCDay(), h = '';
      for (var i = 0; i < pad; i++) h += '<i style="visibility:hidden"></i>';
      days.forEach(function (x) { h += '<i data-l="' + x[2] + '" title="' + x[1] + ' on ' + x[0] + '"></i>'; });
      $('#cal').innerHTML = h; var c = $('#cal'); c.scrollLeft = c.scrollWidth;
    } else ghFail();
    var L = d.languages || {}, sum = Object.keys(L).reduce(function (a, k) { return a + L[k]; }, 0);
    if (sum) {
      var ks = Object.keys(L).sort(function (a, b) { return L[b] - L[a]; });
      $('#lang').innerHTML = ks.map(function (k) { return '<i style="width:' + (L[k] / sum * 100) + '%;background:' + (LC[k] || '#8fb4ff') + '" title="' + esc(k) + '"></i>'; }).join('');
      $('#lang').insertAdjacentHTML('afterend', '<div class="lang__k mono">' + ks.slice(0, 5).map(function (k) { return '<span style="--c:' + (LC[k] || '#8fb4ff') + '">Tower · ' + esc(k) + ' ' + Math.round(L[k] / sum * 100) + '%</span>'; }).join('') + '</div>');
    }
    $('#repos').innerHTML = (d.repos || []).map(function (r) {
      return '<a class="repo" href="' + esc(r.url) + '" target="_blank" rel="noopener"><b>' + esc(r.name.replace(/^-/, '')) + '</b><p>' + esc(r.description || 'Open source on GitHub.') + '</p><small>' + (r.language ? '<span>' + esc(r.language) + '</span>' : '') + '<span>' + ic('star') + r.stars + '</span><span>' + ic('fork') + r.forks + '</span></small></a>';
    }).join('');
  }).catch(ghFail);

  /* reviews, sponsors */
  $('#reviewGrid').innerHTML = (SITE.reviews || []).map(function (r) { return '<article class="rev rv"><p>' + esc(r[2]) + '</p><footer><i style="--c:' + esc(r[1]) + '"></i>' + esc(r[0]) + '</footer></article>'; }).join('');
  $('#tiers').innerHTML = (SITE.tiers || []).map(function (t) {
    return '<article class="tier rv' + (t.featured ? ' tier--f' : '') + '"><h3>' + esc(t.name) + '</h3><b>' + esc(t.price) + '<small> / ' + esc(t.per) + '</small></b><ul>' + t.perks.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul><a class="btn btn--dark" href="' + esc(SITE.sponsorUrl) + '" target="_blank" rel="noopener">' + ic('heart') + 'Sponsor</a></article>';
  }).join('');
  var seats = (SITE.sponsors || []).map(function (s) { return '<a class="seat seat--on" href="' + esc(s.url || SITE.sponsorUrl) + '" target="_blank" rel="noopener">' + esc(s.name) + '</a>'; });
  while (seats.length < 6) seats.push('<a class="seat" href="' + esc(SITE.sponsorUrl) + '" target="_blank" rel="noopener">' + (seats.length === 0 ? 'Your name here' : 'Open seat') + '</a>');
  $('#wall').innerHTML = seats.join('');
  $$('.rev,.tier,.wall').forEach(function (el) { io ? io.observe(el) : el.classList.add('in'); });

  /* 3D models: load the 1 MB viewer only when someone taps */
  var mvLoading = null;
  function loadMV() { return mvLoading || (mvLoading = new Promise(function (ok, no) { var s = document.createElement('script'); s.type = 'module'; s.src = '/vendor/model-viewer.min.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); })); }
  $$('.model').forEach(function (b) {
    b.addEventListener('click', function () {
      if (b.dataset.on) return; b.dataset.on = 1; b.querySelector('span').textContent = 'Loading…';
      loadMV().then(function () {
        var m = document.createElement('model-viewer'); m.setAttribute('src', b.dataset.src); m.setAttribute('poster', b.dataset.poster); m.setAttribute('alt', b.dataset.alt);
        m.setAttribute('camera-controls', ''); m.setAttribute('auto-rotate', ''); m.setAttribute('interaction-prompt', 'none'); m.setAttribute('shadow-intensity', '1');
        b.innerHTML = ''; b.appendChild(m);
      }, function () { b.querySelector('span').textContent = 'Could not load the viewer'; b.dataset.on = ''; });
    });
  });

  /* contact form -> /api/contact */
  var form = $('#form'), fs = $('#fStatus'), send = $('#send'), busy = false, v = function (s) { return $(s).value.trim(); };
  form.addEventListener('submit', function (e) {
    e.preventDefault(); if (busy) return;
    var msg = v('#fMsg'), dc = v('#fDiscord'), em = v('#fEmail');
    if (msg.length < 5) { fs.textContent = 'Tell me a little about the project first.'; $('#fMsg').focus(); return; }
    if (dc && !/^\d{17,20}$/.test(dc)) { fs.textContent = 'A Discord user ID is 17 to 20 digits.'; $('#fDiscord').focus(); return; }
    if (!dc && !em) { fs.textContent = 'Add your Discord user ID or an email so I can reply.'; $('#fDiscord').focus(); return; }
    if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { fs.textContent = 'That email address does not look right.'; $('#fEmail').focus(); return; }
    busy = true; send.disabled = true; $('span', send).textContent = 'Sending…'; fs.textContent = '';
    fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: v('#fName'), discord: dc, email: em, type: $('#fType').value, message: msg, website: $('#fTrap').value, elapsed: Date.now() - T0 }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || !j.ok) throw new Error(j.error || 'http ' + r.status); }); })
      .then(function () { fs.textContent = "Sent. Thank you, I'll get back to you."; form.reset(); $('span', send).textContent = 'Sent ✓'; track('contact_sent'); setTimeout(function () { $('span', send).textContent = 'Send the brief'; }, 3000); })
      .catch(function (err) {
        var m = (err && err.message) || '';
        fs.textContent = m === 'rate_limited' || m === 'http 429' ? "You've sent a few messages quickly. Wait a minute and try again." : m === 'not_configured' || m === 'http 500' ? 'The form is offline right now. Please message me on Discord.' : 'Something went wrong. Please message me on Discord.';
        $('span', send).textContent = 'Send the brief';
      }).then(function () { busy = false; send.disabled = false; });
  });

  /* visitor counter */
  (function () {
    var first = true; try { first = !sessionStorage.getItem('v1'); } catch (e) { /* blocked */ }
    fetch('/api/visits', { method: first ? 'POST' : 'GET' }).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.ok) return; try { sessionStorage.setItem('v1', '1'); } catch (e) { /* blocked */ }
      $('#vTotal').textContent = d.total.toLocaleString('en-US'); $('#vToday').textContent = d.today.toLocaleString('en-US'); $('#vpill').hidden = false;
    }).catch(function () { /* counter is optional */ });
    setTimeout(function () { if ($('#vGh').textContent !== '–') $('#vpill').hidden = false; }, 2500);
  })();

  /* dithered globe footer */
  var globe = $('#globe'), gctx = globe.getContext('2d'), CELL = 3, phase = 0.9, vis = false, last = 0;
  function drawGlobe(force) {
    var cw = globe.clientWidth, ch = globe.clientHeight; if (!cw) return;
    var w = Math.ceil(cw / CELL), h = Math.ceil(ch / CELL);
    if (globe.width !== w || globe.height !== h) { globe.width = w; globe.height = h; }
    gctx.clearRect(0, 0, w, h);
    var dark = root.getAttribute('data-theme') === 'dark', R = w * 0.52, cx = w / 2, cy = R + h * 0.2;
    var lx = Math.cos(phase) * 0.8, ly = -0.6, lz = 0.35, ln = Math.hypot(lx, ly, lz); lx /= ln; ly /= ln; lz /= ln;
    var cols = dark ? ['#0a1650', '#2146ff', '#cfe0ff'] : ['#0a1650', '#2146ff', '#bcd4ff'];
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var nx = (x - cx) / R, ny = (y - cy) / R, r2 = nx * nx + ny * ny, thr = B4[(y % 4) * 4 + (x % 4)] / 16;
      if (r2 <= 1) {
        var nz = Math.sqrt(1 - r2), l = Math.max(0, nx * lx + ny * ly + nz * lz), edge = 1 - nz, lum = 0.08 + Math.pow(l, 2.4) * 0.85 + edge * edge * 0.18;
        var s = lum + (thr - 0.5) * 0.34; gctx.fillStyle = s < 0.3 ? cols[0] : s < 0.62 ? cols[1] : cols[2]; gctx.fillRect(x, y, 1, 1);
      } else {
        var dd = Math.sqrt(r2) - 1;
        if (dd < 0.07 && thr < (1 - dd / 0.07) * 0.8 * (0.5 + 0.5 * Math.max(0, nx * lx + ny * ly + 0.4))) { gctx.fillStyle = cols[1]; gctx.fillRect(x, y, 1, 1); }
        else if (dd > 0.1 && y < h * 0.7 && ((x * 73856093) ^ (y * 19349663)) % 311 === 0) { gctx.fillStyle = dark ? '#cfe0ff' : '#2146ff'; gctx.fillRect(x, y, 1, 1); }
      }
    }
  }
  function loop(t) { if (!vis) return; if (t - last > 70) { phase += 0.012; last = t; drawGlobe(); } requestAnimationFrame(loop); }
  if (io) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; if (vis) { drawGlobe(); if (!reduce) requestAnimationFrame(loop); } }).observe($('.foot__stage'));
  else drawGlobe();
  window.addEventListener('resize', function () { drawGlobe(); });
})();
