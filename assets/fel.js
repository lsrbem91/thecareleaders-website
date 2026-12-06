/* The Care Leaders Fellowship page: date-aware buttons, timeline status, the "who can apply" check,
   the guided path, the month explorer, calendar dates and copying the application questions. */
(function () {
  var APPLY_URL = 'https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=sBVnwOO490y9TozP3R1yfc4mK6su80dOqQtRSqSTfRVUNEtET0dXRzQ4QjgwN0RUTDFXTzE2NzdHMyQlQCN0PWcu';
  var OPEN = '2026-12-07', CLOSE = '2027-01-31';
  var qs = {}; try { qs = Object.fromEntries(new URLSearchParams(location.search)); } catch (e) {}
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  var TODAY = /^\d{4}-\d{2}-\d{2}$/.test(qs.d || '') ? qs.d : iso(new Date());
  var SELECT_END = '2027-03-15'; // selection ends when places are accepted
  var STATE = TODAY < OPEN ? 'before' : TODAY <= CLOSE ? 'open' : TODAY <= SELECT_END ? 'selecting' : 'running';
  var FORM_READY = APPLY_URL.indexOf('http') === 0;
  if (STATE === 'open' && !FORM_READY && !qs.d) STATE = 'before';
  var LEFT = Math.round((new Date(CLOSE) - new Date(TODAY)) / 864e5);
  var PRICE = qs.price === 'contact' ? 'Contact us for the price' : '&#163;3,950 + VAT per place';
  document.documentElement.dataset.felState = STATE;

  var CTA = {
    before: { t: 'Register your interest', h: '#enquire', s: 'Applications open on Monday 7 December 2026. Register your interest and we&#8217;ll email you the link.' },
    open: { t: 'Apply now', h: APPLY_URL, s: 'Applications are open. ' + (LEFT === 0 ? 'Today is the last day to apply.' : LEFT === 1 ? 'They close tomorrow, Sunday 31 January 2027.' : 'They close on Sunday 31 January 2027, in ' + LEFT + ' days.') },
    selecting: { t: 'Register for the next round', h: '#enquire', s: 'Applications for 2027 have closed and we&#8217;re choosing this year&#8217;s fellows. Register your interest and we&#8217;ll tell you when the next round opens.' },
    running: { t: 'Register for the next round', h: '#enquire', s: 'The 2027 Fellowship is under way. Register your interest and we&#8217;ll tell you when the next round opens.' }
  }[STATE];

  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
  ready(function () {
    document.querySelectorAll('[data-cta]').forEach(function (a) { a.textContent = CTA.t; a.setAttribute('href', CTA.h); });
    var HDR = STATE === 'selecting' || STATE === 'running' ? { t: 'Register for next round', h: '#enquire' } : { t: 'Apply for Fellowship', h: STATE === 'open' && FORM_READY ? CTA.h : '#apply' };
    document.querySelectorAll('[data-cta-hdr]').forEach(function (a) { a.textContent = HDR.t; a.setAttribute('href', HDR.h); });
    document.querySelectorAll('[data-cta-status]').forEach(function (p) { p.innerHTML = CTA.s; });
    document.querySelectorAll('[data-price]').forEach(function (p) { p.innerHTML = PRICE; });
    document.querySelectorAll('[data-price-line]').forEach(function (p) { p.innerHTML = qs.price === 'contact' ? 'Contact us for the price.' : 'The cost is ' + PRICE + '.'; });
    document.querySelectorAll('[data-if-state]').forEach(function (el) { el.hidden = el.dataset.ifState.split(' ').indexOf(STATE) < 0; });

    // timeline status from dates: done, now, next
    var first = null;
    document.querySelectorAll('[data-start]').forEach(function (el) {
      var s = el.dataset.start, e = el.dataset.end || s, st = !s ? 'next' : TODAY > e ? 'done' : TODAY >= s ? 'now' : 'next';
      el.classList.add('is-' + st);
      if (st === 'now' && !first) first = el;
    });
    if (!first) first = document.querySelector('[data-start].is-next');
    document.querySelectorAll('[data-start]').forEach(function (el) { if (el === first) { el.classList.add('is-here'); var f = el.querySelector('[data-here]'); if (f) f.hidden = false; } });

    // countdown to the next date
    document.querySelectorAll('[data-next]').forEach(function (p) {
      var items = [['Applications open', OPEN], ['Applications close', CLOSE], ['Shortlisted applicants told', '2027-02-08'], ['Interviews start', '2027-02-15'], ['Places offered', '2027-03-01'], ['Accept your place by', '2027-03-15'], ['Retreat one starts', '2027-04-22'], ['Retreat two starts', '2027-09-30']];
      var n = items.filter(function (x) { return x[1] >= TODAY; })[0];
      if (!n) { p.hidden = true; return; }
      var days = Math.round((new Date(n[1]) - new Date(TODAY)) / 864e5);
      var d = new Date(n[1]).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      p.innerHTML = '<strong>Next date: ' + n[0] + '</strong><span>' + d + (days === 0 ? ', today' : days === 1 ? ', tomorrow' : ', in ' + days + ' days') + '</span>';
    });

    // review copies: forms are shown but not connected
    if (window.FEL_REVIEW) {
      window.addEventListener('submit', function (e) {
        e.preventDefault(); e.stopImmediatePropagation();
        var f = e.target, m = f.querySelector('.fx-review-msg');
        if (!m) { m = document.createElement('p'); m.className = 'fx-review-msg'; m.setAttribute('role', 'status'); f.appendChild(m); }
        m.textContent = 'This is a review copy, so nothing was sent. On the live page this goes through the site enquiry form.';
      }, true);
      document.addEventListener('click', function (e) {
        var a = e.target.closest('a[href="' + APPLY_URL + '"]');
        if (a) { e.preventDefault(); var n = document.getElementById('fx-apply-note'); if (n) { n.hidden = false; n.focus(); } }
      });
    }

    // who can apply: a quick check
    document.querySelectorAll('[data-check]').forEach(function (c) {
      var out = c.querySelector('[data-check-out]');
      function run() {
        var v = {}; c.querySelectorAll('input:checked').forEach(function (i) { v[i.name.split('-')[0]] = i.value; });
        var key;
        if (v.age === 'no') key = 'young';
        else if (v.idea === 'not-yet') key = 'idea';
        else if (v.age && v.idea && v.pay) key = 'pay-' + v.pay;
        out.querySelectorAll('[data-res]').forEach(function (r) { r.hidden = r.dataset.res !== key; });
        out.hidden = !key;
      }
      c.addEventListener('change', run); run();
    });

    // guided path: one question at a time
    document.querySelectorAll('[data-path]').forEach(function (p) {
      var steps = [].slice.call(p.querySelectorAll('[data-step]')), hist = [], back = p.querySelector('[data-path-back]'), live = p.querySelector('[data-path-live]');
      function go(id, push) {
        if (push !== false) hist.push(id);
        steps.forEach(function (s) { s.hidden = s.dataset.step !== id; });
        var cur = p.querySelector('[data-step="' + id + '"]');
        var h = cur && cur.querySelector('h2, h3, legend'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
        back.hidden = hist.length < 2;
        var dots = p.querySelectorAll('[data-path-dot]'), n = Math.min(hist.length, dots.length);
        dots.forEach(function (d, i) { d.classList.toggle('on', i < n); });
        if (live && h) live.textContent = h.textContent;
        if (cur && cur.dataset.ask) { var s = document.querySelector('[name=fel_ask]'); if (s) s.value = cur.dataset.ask; }
      }
      p.addEventListener('click', function (e) {
        var b = e.target.closest('[data-go]'); if (b) { go(b.dataset.go); return; }
        if (e.target.closest('[data-path-back]')) { hist.pop(); go(hist[hist.length - 1], false); }
        if (e.target.closest('[data-path-restart]')) { hist = []; go(steps[0].dataset.step); }
      });
      hist = []; steps.forEach(function (s, i) { s.hidden = i > 0; }); hist.push(steps[0].dataset.step); back.hidden = true;
    });

    // month explorer: arrow keys move between months
    document.querySelectorAll('[data-months]').forEach(function (m) {
      var btns = [].slice.call(m.querySelectorAll('[data-month]')), panel = m.querySelector('[data-month-panel]');
      function pick(b, focus) {
        btns.forEach(function (x) { var on = x === b; x.setAttribute('aria-pressed', on); x.tabIndex = on ? 0 : -1; });
        var src = document.getElementById(b.dataset.month);
        panel.innerHTML = src.innerHTML;
        if (!reduce) { panel.classList.remove('flash'); void panel.offsetWidth; panel.classList.add('flash'); }
        if (focus) b.focus();
      }
      btns.forEach(function (b, i) {
        b.addEventListener('click', function () { pick(b); if (window.matchMedia('(max-width:900px)').matches) panel.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' }); });
        b.addEventListener('keydown', function (e) {
          var k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
          if (e.key === 'Home') { e.preventDefault(); pick(btns[0], true); }
          else if (e.key === 'End') { e.preventDefault(); pick(btns[btns.length - 1], true); }
          else if (k) { e.preventDefault(); pick(btns[(i + k + btns.length) % btns.length], true); }
        });
      });
      var start = m.querySelector('[data-month].is-here') || m.querySelector('[data-month].is-now') || btns[0];
      pick(start);
    });

    // step-through timeline (previous and next)
    document.querySelectorAll('[data-stepper]').forEach(function (s) {
      var items = [].slice.call(s.querySelectorAll('[data-stepper-item]')), i = Math.max(0, items.indexOf(s.querySelector('.is-here'))), count = s.querySelector('[data-stepper-count]');
      var prev = s.querySelector('[data-stepper-prev]'), next = s.querySelector('[data-stepper-next]'), dots = s.querySelectorAll('[data-stepper-dot]');
      function show() {
        items.forEach(function (x, j) { x.hidden = j !== i; });
        dots.forEach(function (d, j) { d.setAttribute('aria-current', j === i ? 'step' : 'false'); });
        count.textContent = (i + 1) + ' of ' + items.length; prev.disabled = i === 0; next.disabled = i === items.length - 1;
      }
      prev.addEventListener('click', function () { if (i > 0) { i--; show(); } });
      next.addEventListener('click', function () { if (i < items.length - 1) { i++; show(); } });
      dots.forEach(function (d, j) { d.addEventListener('click', function () { i = j; show(); }); });
      show();
    });

    // the road draws itself as you scroll
    var segs = document.querySelectorAll('.o1-seg path.road-base');
    if (segs.length && 'IntersectionObserver' in window && !reduce) {
      segs.forEach(function (p) { p.closest('.o1-stop').classList.add('pending'); });
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.remove('pending'); e.target.classList.add('drawn'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -20% 0px' });
      document.querySelectorAll('.o1-stop').forEach(function (s) { io.observe(s); });
    }

    // story chapters: highlight the chapter in view
    var rail = document.querySelectorAll('[data-rail] a');
    if (rail.length && 'IntersectionObserver' in window) {
      var io2 = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) rail.forEach(function (a) { var on = a.getAttribute('href') === '#' + e.target.id; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); });
      }, { rootMargin: '-40% 0px -55% 0px' });
      rail.forEach(function (a) { var t = document.querySelector(a.getAttribute('href')); if (t) io2.observe(t); });
    }

    // copy the application questions
    document.querySelectorAll('[data-copy]').forEach(function (b) {
      b.addEventListener('click', function () {
        var src = document.getElementById(b.dataset.copy), txt = 'The Care Leaders Fellowship: application questions\n\n' + [].map.call(src.querySelectorAll('li'), function (li, i) { return (i + 1) + '. ' + li.querySelector('strong').textContent + '\n   ' + (li.querySelector('span') ? li.querySelector('span').textContent : ''); }).join('\n') + '\n\nPlus a video of up to 2 minutes about why your idea matters.';
        var done = function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy the questions'; }, 2500); };
        try { navigator.clipboard.writeText(txt).then(done, function () { b.textContent = 'Select and copy the list instead'; }); } catch (e) { b.textContent = 'Select and copy the list instead'; }
      });
    });

    // key dates for your calendar
    var EVENTS = [
      ['Fellowship applications open', '20261207', '20261208', 'The Care Leaders Fellowship 2027 application opens. https://www.thecareleaders.com/fellowship'],
      ['Fellowship applications close', '20270131', '20270201', 'Send your written application and your video by the end of today.'],
      ['Fellowship shortlist announced', '20270208', '20270209', 'Shortlisted applicants are told today and book an interview time.'],
      ['Fellowship interviews', '20270215', '20270227', 'Interviews run from 15 to 26 February. 45 minutes, online.'],
      ['Fellowship places offered', '20270301', '20270302', 'Places are offered today.'],
      ['Accept your Fellowship place', '20270315', '20270316', 'Accept your place by today.'],
      ['Fellowship retreat one, Braziers Park', '20270422', '20270426', 'Four days at Braziers Park, Oxfordshire.'],
      ['Fellowship retreat two, Broughton Sanctuary', '20270930', '20271004', 'Four days at Broughton Sanctuary, Yorkshire Dales.']
    ];
    function ics() {
      var stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
      var out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//The Care Leaders//Fellowship dates//EN', 'CALSCALE:GREGORIAN'];
      EVENTS.forEach(function (ev, i) { out.push('BEGIN:VEVENT', 'UID:fellowship-2027-' + i + '@thecareleaders.com', 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + ev[1], 'DTEND;VALUE=DATE:' + ev[2], 'SUMMARY:' + ev[0], 'DESCRIPTION:' + ev[3].replace(/,/g, '\\,'), 'END:VEVENT'); });
      out.push('END:VCALENDAR'); return out.join('\r\n');
    }
    document.querySelectorAll('[data-cal]').forEach(function (box) {
      var list = box.querySelector('[data-cal-list]');
      if (list && !list.children.length) list.innerHTML = EVENTS.map(function (ev) {
        var g = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(ev[0]) + '&dates=' + ev[1] + '/' + ev[2] + '&details=' + encodeURIComponent(ev[3]);
        var d = new Date(ev[1].slice(0, 4) + '-' + ev[1].slice(4, 6) + '-' + ev[1].slice(6)).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
        return '<li><span><strong>' + ev[0].replace('Fellowship ', '').replace(/^./, function (c) { return c.toUpperCase(); }) + '</strong> ' + d + '</span><a href="' + g + '" target="_blank" rel="noopener">Add to Google Calendar<span class="sr"> (opens in a new tab)</span></a></li>';
      }).join('');
      var dl = box.querySelector('[data-cal-ics]');
      if (dl) dl.addEventListener('click', function () {
        var url = URL.createObjectURL(new Blob([ics()], { type: 'text/calendar' }));
        var a = document.createElement('a'); a.href = url; a.download = 'care-leaders-fellowship-2027-dates.ics'; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      });
    });
  });
})();
