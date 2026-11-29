/* =========================================================
   Youssef Ibrahim — portfolio interactions
   Vanilla JS only. Every animation degrades gracefully.
   ========================================================= */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var NO_ANIM = /[?&]noanim/.test(window.location.search);
  if (NO_ANIM) root.style.scrollBehavior = 'auto';
  var prefersReduced = function () { return reduceMotion.matches || NO_ANIM; };
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------------- Theme ---------------- */
  var themeToggle = $('#themeToggle');
  var themeMeta = document.querySelector('meta[name="theme-color"]');

  function syncThemeUi() {
    var isDark = root.getAttribute('data-theme') === 'dark';
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(!isDark));
      themeToggle.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    }
    if (themeMeta) themeMeta.setAttribute('content', isDark ? '#0F1419' : '#F6F8FA');
  }
  syncThemeUi();

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('portfolio-theme', next); } catch (e) { /* storage blocked */ }
      syncThemeUi();
    });
  }

  /* ---------------- Mobile nav ---------------- */
  var navToggle = $('#navToggle');
  var navLinks = $('#navLinks');

  function closeNav() {
    if (!navLinks) return;
    navLinks.classList.remove('open');
    if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
  }

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      var open = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
    $$('a', navLinks).forEach(function (a) { a.addEventListener('click', closeNav); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeNav();
    });
    document.addEventListener('click', function (e) {
      if (!navLinks.classList.contains('open')) return;
      if (navLinks.contains(e.target) || navToggle.contains(e.target)) return;
      closeNav();
    });
  }

  /* ---------------- Scroll progress + back to top ---------------- */
  var progress = $('#scrollProgress');
  var backToTop = $('#backToTop');
  var ticking = false;
  var backVisible = false;
  var scrollMax = 1;

  function measureScrollMax() {
    scrollMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  }

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (progress) progress.style.transform = 'scaleX(' + Math.min(1, y / scrollMax) + ')';
    var shouldShow = y > 600;
    if (backToTop && shouldShow !== backVisible) {
      backVisible = shouldShow;
      backToTop.classList.toggle('visible', shouldShow);
    }
    updateTimeline(y);
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });

  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: prefersReduced() ? 'auto' : 'smooth' });
    });
  }

  /* ---------------- Timeline draw ---------------- */
  var timeline = $('#timeline');
  var timelineProgress = $('#timelineProgress');
  var timelineTop = 0;
  var timelineHeight = 1;

  function measureTimeline() {
    if (!timeline) return;
    var rect = timeline.getBoundingClientRect();
    timelineTop = rect.top + (window.scrollY || window.pageYOffset);
    timelineHeight = Math.max(1, rect.height);
    updateTimeline();
  }

  function updateTimeline(y) {
    if (!timeline || !timelineProgress) return;
    var scroll = typeof y === 'number' ? y : (window.scrollY || window.pageYOffset);
    var travelled = scroll + window.innerHeight * 0.55 - timelineTop;
    var ratio = Math.min(1, Math.max(0, travelled / timelineHeight));
    timelineProgress.style.transform = 'scaleY(' + ratio + ')';
  }

  if (timeline && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) measureTimeline();
    }, { threshold: 0 }).observe(timeline);
  }

  /* ---------------- Scroll spy ---------------- */
  var spyLinks = $$('#navLinks a[href^="#"]');
  var spyMap = {};
  spyLinks.forEach(function (link) {
    var id = link.getAttribute('href').slice(1);
    if (id) spyMap[id] = link;
  });

  if ('IntersectionObserver' in window) {
    var spyObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        spyLinks.forEach(function (l) { l.removeAttribute('aria-current'); });
        var link = spyMap[entry.target.id];
        if (link) link.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });
    Object.keys(spyMap).forEach(function (id) {
      var section = document.getElementById(id);
      if (section) spyObserver.observe(section);
    });
  }

  /* ---------------- Reveal on scroll ---------------- */
  var revealTargets = $$('.reveal');

  var revealObserver = null;
  if ('IntersectionObserver' in window && !prefersReduced()) {
    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealTargets.forEach(function (el) { revealObserver.observe(el); });

    // Safety net: if anything is still hidden after the page settles
    // (anchor jump, print, observer edge case) reveal it.
    window.setTimeout(function () {
      revealTargets.forEach(function (el) { el.classList.add('is-visible'); });
    }, 8000);
  } else {
    revealTargets.forEach(function (el) { el.classList.add('is-visible'); });
  }

  // Reveal the target section immediately on in-page navigation.
  $$('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function () {
      var id = link.getAttribute('href').slice(1);
      var target = id && document.getElementById(id);
      if (!target) return;
      $$('.reveal', target).forEach(function (el) { el.classList.add('is-visible'); });
    });
  });

  /* ---------------- Count-up metrics ---------------- */
  function formatValue(value, el) {
    var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
    var prefix = el.getAttribute('data-prefix') || '';
    var suffix = el.getAttribute('data-suffix') || '';
    return prefix + value.toFixed(decimals) + suffix;
  }

  function runCount(el) {
    if (/[?&]nocount/.test(window.location.search)) return;
    var target = parseFloat(el.getAttribute('data-count'));
    if (isNaN(target)) return;
    if (prefersReduced()) { el.textContent = formatValue(target, el); return; }
    var steps = 24;
    var step = 0;
    var timer = window.setInterval(function () {
      step++;
      var p = step / steps;
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = formatValue(target * eased, el);
      if (step >= steps) {
        window.clearInterval(timer);
        el.textContent = formatValue(target, el);
      }
    }, 40);
  }

  var countersEls = $$('[data-count]');
  if ('IntersectionObserver' in window) {
    var countObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        runCount(entry.target);
        countObserver.unobserve(entry.target);
      });
    }, { threshold: 0.5 });
    countersEls.forEach(function (el) { countObserver.observe(el); });
  } else {
    countersEls.forEach(runCount);
  }

  /* ---------------- Hero terminal ---------------- */
  var terminalBody = $('#terminalBody');
  var LINES = [
    [{ t: '>>> ', c: 'tok-prompt' }, { t: 'import ', c: 'tok-kw' }, { t: 'pandas ', c: '' }, { t: 'as ', c: 'tok-kw' }, { t: 'pd', c: '' }],
    [{ t: '>>> ', c: 'tok-prompt' }, { t: 'df = pd.', c: '' }, { t: 'read_csv', c: 'tok-fn' }, { t: '(', c: '' }, { t: '"raw_data.csv"', c: 'tok-str' }, { t: ')', c: '' }],
    [{ t: '>>> ', c: 'tok-prompt' }, { t: 'insight = df.', c: '' }, { t: 'clean', c: 'tok-fn' }, { t: '().', c: '' }, { t: 'model', c: 'tok-fn' }, { t: '().', c: '' }, { t: 'visualize', c: 'tok-fn' }, { t: '()', c: '' }],
    [{ t: '# decisions, not spreadsheets.', c: 'tok-com' }]
  ];

  function buildTerminal(animate) {
    if (!terminalBody) return;
    terminalBody.textContent = '';
    var queue = [];
    var caret = document.createElement('span');
    caret.className = 'caret';
    caret.setAttribute('aria-hidden', 'true');

    LINES.forEach(function (lineTokens) {
      var lineEl = document.createElement('span');
      lineEl.className = 'ln';
      lineTokens.forEach(function (tok) {
        var s = document.createElement('span');
        if (tok.c) s.className = tok.c;
        lineEl.appendChild(s);
        if (animate) queue.push({ el: s, text: tok.t, i: 0 });
        else s.textContent = tok.t;
      });
      terminalBody.appendChild(lineEl);
    });
    terminalBody.appendChild(caret);

    if (!animate) return;

    var frame = 0;
    function type() {
      if (document.hidden) {
        window.setTimeout(type, 400);
        return;
      }
      frame++;
      if (frame % 2 === 0) {
        var cursor = 0;
        while (queue.length && cursor < 4) {
          var q = queue[0];
          q.el.textContent += q.text.charAt(q.i);
          q.i++;
          cursor++;
          if (q.i >= q.text.length) queue.shift();
        }
      }
      if (queue.length) {
        window.requestAnimationFrame(type);
      } else {
        window.setTimeout(function () {
          if (!document.hidden && !prefersReduced()) buildTerminal(true);
        }, 9000);
      }
    }
    window.requestAnimationFrame(type);
  }

  function initTerminal() {
    buildTerminal(!prefersReduced());
    if (reduceMotion.addEventListener) {
      reduceMotion.addEventListener('change', function (e) { buildTerminal(!e.matches); });
    }
  }

  if (terminalBody && !/[?&]noterm/.test(window.location.search)) {
    var startTerminal = function () {
      window.setTimeout(initTerminal, 400);
    };
    if (document.readyState === 'complete') startTerminal();
    else window.addEventListener('load', startTerminal, { once: true });
  }

  /* ---------------- Hero canvas: drifting dot field + sparkline ---------------- */
  (function () {
    var canvas = \#heroCanvas;
    if (!canvas || /[?&]nocanvas/.test(window.location.search)) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = 0, h = 0, raf = null, t = 0;
    var dots = [];
    var accent = '#5EEAD4', blue = '#7AA2F7';

    function readColors() {
      var cs = getComputedStyle(root);
      accent = cs.getPropertyValue('--accent').trim() || accent;
      blue = cs.getPropertyValue('--accent-2').trim() || blue;
    }
    readColors();
    if (themeToggle) themeToggle.addEventListener('click', readColors);

    function resize() {
      var rect = canvas.parentElement.getBoundingClientRect();
      var nextW = Math.max(1, Math.floor(rect.width));
      var nextH = Math.max(1, Math.floor(rect.height));
      if (nextW === w && nextH === h && canvas.width) return;
      w = nextW;
      h = nextH;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = [];
      var gap = 48;
      for (var x = gap / 2; x < w; x += gap) {
        for (var y = gap / 2; y < h; y += gap) {
          dots.push({ x: x, y: y, phase: (x + y) * 0.008 });
        }
      }
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = blue;
      for (var i = 0; i < dots.length; i++) {
        var d = dots[i];
        var dy = Math.sin(t * 0.0006 + d.phase) * 3;
        ctx.globalAlpha = 0.18 + 0.22 * (0.5 + 0.5 * Math.sin(t * 0.0008 + d.phase));
        ctx.fillRect(d.x, d.y + dy, 1.4, 1.4);
      }
      // slow sparkline
      ctx.globalAlpha = 0.5;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      var baseY = h * 0.82;
      for (var px = 0; px <= w; px += 6) {
        var py = baseY - (
          Math.sin(px * 0.011 + t * 0.0007) * 16 +
          Math.sin(px * 0.031 - t * 0.0004) * 7 +
          Math.sin(px * 0.004 + t * 0.0002) * 22
        );
        if (px === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    var lastFrame = 0;
    function loop(ts) {
      t = ts;
      if (ts - lastFrame > 32) {
        lastFrame = ts;
        draw();
      }
      raf = window.requestAnimationFrame(loop);
    }

    function start() {
      if (raf || prefersReduced()) return;
      raf = window.requestAnimationFrame(loop);
    }
    function stop() {
      if (raf) window.cancelAnimationFrame(raf);
      raf = null;
    }

    resize();
    if (prefersReduced()) draw();
    else if (document.readyState === 'complete') window.setTimeout(start, 400);
    else window.addEventListener('load', function () { window.setTimeout(start, 400); }, { once: true });

    var resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () { resize(); if (prefersReduced()) draw(); }, 180);
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop(); else start();
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) start(); else stop();
      }, { threshold: 0 }).observe(canvas.parentElement);
    }
    if (reduceMotion.addEventListener) {
      reduceMotion.addEventListener('change', function (e) {
        if (e.matches) { stop(); draw(); } else { start(); }
      });
    }
  })();

  /* ---------------- Project filters ---------------- */
  var filterButtons = $$('.filter-bar .chip');
  var projectCards = $$('#projectsGrid .project-card');
  var filterStatus = $('#filterStatus');

  filterButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var filter = btn.getAttribute('data-filter');
      filterButtons.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      var shown = 0;
      projectCards.forEach(function (card) {
        var cats = (card.getAttribute('data-cat') || '').split(/\s+/);
        var match = filter === 'all' || cats.indexOf(filter) !== -1;
        card.hidden = !match;
        if (match) shown++;
      });
      if (filterStatus) {
        filterStatus.textContent = 'Showing ' + shown + ' project' + (shown === 1 ? '' : 's') +
          (filter === 'all' ? '.' : ' in ' + btn.textContent.trim() + '.');
      }
    });
  });

  /* ---------------- Command palette ---------------- */
  var cmdk = $('#cmdk');
  var cmdkOpen = $('#cmdkOpen');
  var cmdkInput = $('#cmdkInput');
  var cmdkList = $('#cmdkList');
  var commands = [];

  if (cmdk && cmdkList) {
    spyLinks.forEach(function (link) {
      var label = link.textContent.replace(/\s+/g, ' ').trim();
      commands.push({ label: label, href: link.getAttribute('href') });
    });
    commands.push({ label: 'Email Youssef', href: 'mailto:youssefibrahimelisely@gmail.com' });
    commands.push({ label: 'GitHub profile', href: 'https://github.com/Yosef-Ibrahim' });
    commands.push({ label: 'LinkedIn profile', href: 'https://www.linkedin.com/in/youssef-ibrahim-mohamed-48b068333/' });

    var filtered = commands.slice();
    var activeIndex = 0;

    function renderList() {
      cmdkList.textContent = '';
      filtered.forEach(function (cmd, i) {
        var li = document.createElement('li');
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('role', 'option');
        btn.setAttribute('aria-selected', String(i === activeIndex));
        if (i === activeIndex) btn.classList.add('is-active');
        var num = document.createElement('span');
        num.className = 'mono';
        num.textContent = ('0' + (i + 1)).slice(-2);
        btn.appendChild(num);
        btn.appendChild(document.createTextNode(cmd.label));
        btn.addEventListener('click', function () { go(cmd.href); });
        li.appendChild(btn);
        cmdkList.appendChild(li);
      });
    }

    function go(href) {
      cmdk.close();
      if (href.indexOf('#') === 0) {
        var target = document.querySelector(href);
        if (target) {
          target.scrollIntoView({ behavior: prefersReduced() ? 'auto' : 'smooth', block: 'start' });
          target.setAttribute('tabindex', '-1');
          target.focus({ preventScroll: true });
        }
      } else {
        window.open(href, href.indexOf('mailto:') === 0 ? '_self' : '_blank', 'noopener');
      }
    }

    function openPalette() {
      if (cmdk.open) return;
      filtered = commands.slice();
      activeIndex = 0;
      if (cmdkInput) cmdkInput.value = '';
      renderList();
      cmdk.showModal();
      if (cmdkInput) cmdkInput.focus();
    }

    if (cmdkOpen) cmdkOpen.addEventListener('click', openPalette);

    document.addEventListener('keydown', function (e) {
      var key = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && key === 'k') {
        e.preventDefault();
        if (cmdk.open) cmdk.close(); else openPalette();
      }
    });

    if (cmdkInput) {
      cmdkInput.addEventListener('input', function () {
        var q = cmdkInput.value.toLowerCase();
        filtered = commands.filter(function (c) { return c.label.toLowerCase().indexOf(q) !== -1; });
        activeIndex = 0;
        renderList();
      });
    }

    cmdk.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (!filtered.length) return;
        activeIndex = (activeIndex + (e.key === 'ArrowDown' ? 1 : -1) + filtered.length) % filtered.length;
        renderList();
      } else if (e.key === 'Enter' && filtered[activeIndex]) {
        e.preventDefault();
        go(filtered[activeIndex].href);
      }
    });

    cmdk.addEventListener('click', function (e) {
      if (e.target === cmdk) cmdk.close();
    });
  }

  /* ---------------- Certificate lightbox ---------------- */
  var lightbox = $('#lightbox');
  var lightboxImg = $('#lightboxImg');
  var lightboxCaption = $('#lightboxCaption');
  var lightboxClose = $('#lightboxClose');
  var lightboxPrev = $('#lightboxPrev');
  var lightboxNext = $('#lightboxNext');
  var certButtons = $$('.cert-thumb');
  var certIndex = 0;

  function showCert(index) {
    if (!lightbox || !certButtons.length) return;
    certIndex = (index + certButtons.length) % certButtons.length;
    var btn = certButtons[certIndex];
    var img = btn.querySelector('img');
    lightboxImg.src = btn.getAttribute('data-lightbox');
    lightboxImg.alt = img ? img.alt : 'Certificate';
    lightboxCaption.textContent = btn.getAttribute('data-caption') || '';
  }

  certButtons.forEach(function (btn, i) {
    btn.addEventListener('click', function () {
      showCert(i);
      if (lightbox && !lightbox.open) lightbox.showModal();
      if (lightboxClose) lightboxClose.focus();
    });
  });

  if (lightbox) {
    if (lightboxClose) lightboxClose.addEventListener('click', function () { lightbox.close(); });
    if (lightboxPrev) lightboxPrev.addEventListener('click', function () { showCert(certIndex - 1); });
    if (lightboxNext) lightboxNext.addEventListener('click', function () { showCert(certIndex + 1); });
    lightbox.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); showCert(certIndex - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); showCert(certIndex + 1); }
    });
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) lightbox.close();
    });
  }

  /* ---------------- Tool icon fallback ---------------- */
  $$('.tool-icon-img').forEach(function (img) {
    img.addEventListener('error', function () {
      var name = img.getAttribute('data-name') || '?';
      var span = document.createElement('span');
      span.className = 'mono';
      span.style.cssText = 'font-size:.72rem;color:var(--text-muted);letter-spacing:.06em';
      span.textContent = name.slice(0, 2).toUpperCase();
      img.replaceWith(span);
    }, { once: true });
  });

  /* ---------------- CV placeholder ---------------- */
  $$('[data-todo="cv"]').forEach(function (el) {
    el.addEventListener('click', function () {
      window.alert('The CV file is not online yet. Please email youssefibrahimelisely@gmail.com and I will send it right away.');
    });
  });

  /* initial paint */
  measureScrollMax();
  onScroll();
  measureTimeline();

  if ('ResizeObserver' in window && !/[?&]norob/.test(window.location.search)) {
    new ResizeObserver(measureScrollMax).observe(document.body);
  }

  var resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () { measureScrollMax(); onScroll(); measureTimeline(); }, 150);
  }, { passive: true });
})();
