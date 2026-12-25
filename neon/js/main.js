/* ==========================================================================
   Neon — Corporate Export & Import
   main.js — navigation, slideshow, scroll animation engine, form validation
   No dependencies.
   ========================================================================== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ----------------------------------------------------------------------
     1. Mobile navigation
     ---------------------------------------------------------------------- */
  var navToggle = document.getElementById('navToggle');
  var nav = document.getElementById('nav');

  function closeNav() {
    if (!nav || !navToggle) return;
    nav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open menu');
  }

  if (navToggle && nav) {
    navToggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') closeNav();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeNav();
    });
  }

  /* ----------------------------------------------------------------------
     2. Split headings into words so they can rise line by line
     ---------------------------------------------------------------------- */
  Array.prototype.forEach.call(document.querySelectorAll('[data-anim="words"]'), function (el) {
    var index = 0;

    // Walk only text nodes, so inline <em>, <br> and <span> survive intact
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var text = child.nodeValue;
          if (!text.trim()) return;

          var frag = document.createDocumentFragment();
          text.split(/(\s+)/).forEach(function (chunk) {
            if (!chunk) return;
            if (!chunk.trim()) {
              frag.appendChild(document.createTextNode(chunk));
              return;
            }
            var outer = document.createElement('span');
            outer.className = 'word';
            var inner = document.createElement('span');
            inner.textContent = chunk;
            inner.style.setProperty('--i', index++);
            outer.appendChild(inner);
            frag.appendChild(outer);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1 && child.tagName !== 'BR') {
          walk(child);
        }
      });
    })(el);
  });

  /* ----------------------------------------------------------------------
     3. Scroll animation engine
     ----------------------------------------------------------------------
     Elements animate IN when they enter the viewport and reset when they
     leave, so the animation replays every time you scroll past — going
     down or back up. The entrance direction follows your travel: an
     element entering from below rises, one entering from above falls.
     ---------------------------------------------------------------------- */
  var animEls = document.querySelectorAll('[data-anim], [data-stagger]');
  var lastY = window.scrollY;
  var scrollDir = 'down';

  Array.prototype.forEach.call(animEls, function (el) {
    var delay = el.getAttribute('data-delay');
    if (delay) el.style.setProperty('--delay', delay + 'ms');
  });

  function showAll() {
    Array.prototype.forEach.call(animEls, function (el) { el.classList.add('is-in'); });
  }

  if (reduceMotion || !('IntersectionObserver' in window)) {
    showAll();
  } else {
    var animObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var el = entry.target;

        if (entry.isIntersecting) {
          // Mark which edge it came from, then play it in
          var fromBelow = entry.boundingClientRect.top > 0;
          el.classList.toggle('from-below', fromBelow);
          el.classList.toggle('from-above', !fromBelow);
          el.classList.add('is-in');
        } else {
          // Reset so the next pass animates again
          var leftBelow = entry.boundingClientRect.top > 0;
          el.classList.remove('is-in');
          el.classList.toggle('from-below', leftBelow);
          el.classList.toggle('from-above', !leftBelow);
        }
      });
      // threshold 0 with a trimmed root means a block taller than the screen
      // still triggers: it fires as soon as its edge crosses the boundary.
    }, { threshold: 0, rootMargin: '-5% 0px -12% 0px' });

    Array.prototype.forEach.call(animEls, function (el) {
      el.classList.add('from-below');
      animObserver.observe(el);
    });
  }

  /* ----------------------------------------------------------------------
     4. Scroll-linked effects: progress, parallax, rotation, marquee nudge
     ---------------------------------------------------------------------- */
  var progressBar = document.getElementById('progress');
  var parallaxEls = document.querySelectorAll('[data-parallax]');
  var spinEls = document.querySelectorAll('[data-spin]');
  var marqueeTracks = document.querySelectorAll('.marquee__track');

  function travelOf(el) {
    var rect = el.getBoundingClientRect();
    var viewport = window.innerHeight;
    // -1 just below the fold, +1 just above it
    var t = (rect.top + rect.height / 2 - viewport / 2) / (viewport / 2 + rect.height / 2);
    return Math.max(-1, Math.min(1, t));
  }

  function updateProgress() {
    if (!progressBar) return;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.setProperty('--progress', max > 0 ? Math.min(window.scrollY / max, 1) : 0);
  }

  function updateParallax() {
    if (reduceMotion) return;
    Array.prototype.forEach.call(parallaxEls, function (el) {
      var strength = parseFloat(el.getAttribute('data-parallax')) || 34;
      el.style.setProperty('--shift', (travelOf(el) * strength).toFixed(1) + 'px');
    });
  }

  function updateSpin() {
    if (reduceMotion) return;
    Array.prototype.forEach.call(spinEls, function (el) {
      var degrees = parseFloat(el.getAttribute('data-spin')) || 90;
      el.style.setProperty('--spin', (travelOf(el) * degrees).toFixed(1) + 'deg');
    });
  }

  // Marquees drift a little further with the scroll, and flip with its direction
  function updateMarquees(delta) {
    if (reduceMotion) return;
    Array.prototype.forEach.call(marqueeTracks, function (track) {
      var current = parseFloat(track.style.getPropertyValue('--nudge')) || 0;
      var next = current - delta * 0.35;
      next = Math.max(-120, Math.min(120, next * 0.92)); // ease back to rest
      track.style.setProperty('--nudge', next.toFixed(1) + 'px');
    });
  }

  /* ----------------------------------------------------------------------
     5. Sticky header, active navigation link, back-to-top
     ---------------------------------------------------------------------- */
  var header = document.getElementById('header');
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav__link'));
  var sections = links
    .map(function (a) { return document.querySelector(a.getAttribute('href')); })
    .filter(Boolean);
  var toTop = document.getElementById('toTop');

  function onScroll() {
    var y = window.scrollY;
    var delta = y - lastY;
    scrollDir = delta >= 0 ? 'down' : 'up';
    lastY = y;
    document.documentElement.setAttribute('data-scroll-dir', scrollDir);

    if (header) header.classList.toggle('is-stuck', y > 10);
    if (toTop) toTop.classList.toggle('is-shown', y > 700);

    updateProgress();
    updateParallax();
    updateSpin();
    updateMarquees(delta);

    var current = null;
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].offsetTop - 140 <= y) current = sections[i];
    }
    links.forEach(function (a) {
      a.classList.toggle('is-active',
        current !== null && a.getAttribute('href') === '#' + current.id);
    });
  }

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () { onScroll(); ticking = false; });
  }, { passive: true });
  window.addEventListener('resize', onScroll);

  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ----------------------------------------------------------------------
     6. Hero slideshow
     ---------------------------------------------------------------------- */
  var slideEls = Array.prototype.slice.call(document.querySelectorAll('[data-slide]'));
  var dotsWrap = document.getElementById('slidesDots');
  var slideIndex = 0;
  var slideTimer = null;

  function showSlide(n) {
    slideIndex = (n + slideEls.length) % slideEls.length;
    slideEls.forEach(function (el, i) { el.classList.toggle('is-active', i === slideIndex); });
    if (!dotsWrap) return;
    Array.prototype.forEach.call(dotsWrap.children, function (d, i) {
      d.classList.toggle('is-active', i === slideIndex);
      d.setAttribute('aria-current', i === slideIndex ? 'true' : 'false');
    });
  }

  function startSlides() {
    stopSlides();
    slideTimer = setInterval(function () { showSlide(slideIndex + 1); }, 5000);
  }
  function stopSlides() { if (slideTimer) clearInterval(slideTimer); }

  if (slideEls.length > 1 && dotsWrap) {
    slideEls.forEach(function (_, i) {
      var dot = document.createElement('button');
      dot.className = 'slides__dot' + (i === 0 ? ' is-active' : '');
      dot.type = 'button';
      dot.setAttribute('aria-label', 'Show image ' + (i + 1));
      dot.addEventListener('click', function () { showSlide(i); startSlides(); });
      dotsWrap.appendChild(dot);
    });

    if (!reduceMotion) startSlides();

    var slidesBox = document.getElementById('slides');
    if (slidesBox) {
      slidesBox.addEventListener('mouseenter', stopSlides);
      slidesBox.addEventListener('mouseleave', function () { if (!reduceMotion) startSlides(); });
    }
  }

  /* ----------------------------------------------------------------------
     7. Enquiry form validation
     ---------------------------------------------------------------------- */
  var form = document.getElementById('enquiryForm');
  var status = document.getElementById('formStatus');

  var RULES = [
    { id: 'name',        test: function (v) { return v.trim().length >= 2; } },
    { id: 'email',       test: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); } },
    { id: 'mode',        test: function (v) { return v !== ''; } },
    { id: 'origin',      test: function (v) { return v.trim().length >= 2; } },
    { id: 'destination', test: function (v) { return v.trim().length >= 2; } }
  ];

  function validateField(rule) {
    var input = document.getElementById(rule.id);
    var error = document.getElementById(rule.id + 'Error');
    if (!input) return true;
    var ok = rule.test(input.value);
    input.setAttribute('aria-invalid', ok ? 'false' : 'true');
    if (error) error.classList.toggle('is-shown', !ok);
    return ok;
  }

  if (form) {
    RULES.forEach(function (rule) {
      var input = document.getElementById(rule.id);
      if (!input) return;
      input.addEventListener('input', function () {
        if (input.getAttribute('aria-invalid') === 'true') validateField(rule);
      });
      input.addEventListener('blur', function () { validateField(rule); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var firstBad = null;
      var valid = true;

      RULES.forEach(function (rule) {
        if (!validateField(rule)) {
          valid = false;
          if (!firstBad) firstBad = document.getElementById(rule.id);
        }
      });

      if (!valid) {
        if (status) status.classList.remove('is-shown');
        if (firstBad) firstBad.focus();
        return;
      }

      // ------------------------------------------------------------------
      // Valid. Send it to your backend here — the README has Formspree and
      // Supabase examples.
      //
      //   fetch('/api/enquiries', {
      //     method: 'POST',
      //     headers: { 'Content-Type': 'application/json' },
      //     body: JSON.stringify(Object.fromEntries(new FormData(form)))
      //   });
      // ------------------------------------------------------------------
      var data = {};
      new FormData(form).forEach(function (value, key) { data[key] = value; });
      console.log('Enquiry submitted:', data);

      if (status) {
        status.textContent =
          'Thank you, ' + data.name.trim().split(' ')[0] +
          '. Your enquiry for ' + data.origin.trim() + ' to ' + data.destination.trim() +
          ' has been received. Our trade desk will reply to ' + data.email.trim() + '.';
        status.classList.add('is-shown');
      }

      form.reset();
      RULES.forEach(function (rule) {
        var input = document.getElementById(rule.id);
        if (input) input.setAttribute('aria-invalid', 'false');
      });
    });
  }

  /* ----------------------------------------------------------------------
     8. Footer year, and the first measure
     ---------------------------------------------------------------------- */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  onScroll();
})();
