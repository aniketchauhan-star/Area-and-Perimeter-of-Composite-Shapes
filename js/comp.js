/* ==========================================================================
 * comp.js -- composite shapes on the board, and what the learner does to them
 * --------------------------------------------------------------------------
 * Every figure in this lesson is made of rectangles, laid out in CENTIMETRES
 * and set on the board through a frame { x, y, k }: its top-left corner in
 * figure units and k units to a centimetre. So a page names its corners the
 * way the storyboard does ("the square is 5 cm") and nothing drifts.
 *
 *   C.frame(x, y, k)            -> f; f(cx, cy) is a point in figure units
 *   C.L(f)                      the 5 x 9 rectangle with the 5 x 5 square
 *   C.hollow(host, out, in, o)  a shape with a hole in it (evenodd)
 *   C.dim(host, a, b, o)        an inside dimension: arrows both ends, a word
 *   C.areaText(host, at, a, b, n, o)   "5 x 9" over "= 45 cm2" in a part
 *   C.idea(x, y, key, o)        a key-idea card, its *word* in holly red
 *   C.sumCard(x, y, o)          "Perimeter =", the sides added as they come
 *   C.fly(text, from, to)       a number flown from the figure into a card
 *
 * The learner's turns, each resolving { tries, auto } (auto: a dev-bar skip
 * answered it; the learner's Skip never does -- pages.js turn()):
 *   C.dragSnap(o)    drag a piece onto its dashed place
 *   C.tapSides(o)    tap the sides of a boundary, going round
 *   C.joinPoints(g, a, b, o)   join two glowing points with a line
 *   C.tapPart(o)     tap the named part of a cut shape
 *
 * Load order: pages.js -> comp.js -> sections
 * ========================================================================== */
(function (global) {
  'use strict';

  var G = global.Geo, B = global.Beats, M = global.Motion, Flow = global.Flow, W = global.W;
  var K = global.Pages.kit;
  var P = G.P;
  function T(k, r) { return global.T(k, r); }
  function anim(a) { return Flow.anim(a); }
  function quiet(p) { if (p && p.catch) p.catch(function () {}); return p; }

  /* ---- frames ----------------------------------------------------------- */
  function frame(x, y, k) {
    var f = function (cx, cy) { return P(x + cx * k, y + cy * k); };
    f.x = x; f.y = y; f.k = k;
    return f;
  }

  /* The lesson's shape: a 5 x 9 rectangle with a 5 x 5 square joined on at
     its bottom right. Corners clockwise from the top-left, as the boundary
     is walked: A B C D E F. J is the foot of the vertical cut, H the start
     of the horizontal one. */
  function L(f) {
    var s = {
      A: f(0, 0), B: f(5, 0), C: f(5, 4), D: f(10, 4), E: f(10, 9), F: f(0, 9),
      J: f(5, 9), H: f(0, 4), f: f
    };
    s.pts = [s.A, s.B, s.C, s.D, s.E, s.F];
    s.lens = [5, 4, 5, 5, 10, 9];
    s.rect = [s.A, s.B, s.J, s.F];
    s.sq = [s.C, s.D, s.E, s.J];
    s.top = [s.A, s.B, s.C, s.H];
    s.bottom = [s.H, s.D, s.E, s.F];
    return s;
  }

  /* The five lengths every perimeter and area page shows on it: 5 cm along
     the top, 4 cm down the step, 5 cm up the square's side, 10 cm along the
     bottom, 9 cm up the left. Hands back { top, step, side, bottom, left,
     all() }; measureIn() reveals each. */
  function measuresL(host, s, o) {
    o = o || {};
    var m = {};
    m.top = G.measure(host, s.A, s.B, { off: -26, text: o.topText || T('unitCm', { n: 5 }), gap: 20, cls: 'is-top' });
    m.step = G.measure(host, s.B, s.C, { off: -30, text: o.stepText || T('unitCm', { n: 4 }), gap: 12, anchor: 'start' });
    m.side = G.measure(host, s.D, s.E, { off: -30, text: T('unitCm', { n: 5 }), gap: 12, anchor: 'start' });
    m.bottom = G.measure(host, s.F, s.E, { off: 30, text: T('unitCm', { n: 10 }), gap: 22 });
    m.left = G.measure(host, s.A, s.F, { off: 30, text: T('unitCm', { n: 9 }), gap: 12, anchor: 'end' });
    m.list = [m.top, m.step, m.side, m.bottom, m.left];
    m.all = function () { return m.list.map(function (x) { return x.g; }); };
    m.show = function (each) {
      return Promise.all(m.list.map(function (x, i) {
        return Flow.wait(i * (each == null ? 120 : each)).then(function () { return anim(B.measureIn(x)); });
      }));
    };
    m.put = function () {
      m.list.forEach(function (x) { M.set([x.g, x.ticks, x.line, x.heads, x.label], { opacity: 1 }); });
    };
    return m;
  }

  /* ---- a shape with a hole ------------------------------------------------ */
  function hollow(host, outer, inner, o) {
    o = o || {};
    var g = G.el('g', { 'class': 'tg' + (o.cls ? ' ' + o.cls : '') }, host);
    var s = {
      g: g, pts: outer, inner: inner,
      fill: G.el('path', { 'class': 'tg__fill is-hollow ' + (o.tone || 'is-ice'),
                           d: G.pathOf(outer) + ' ' + G.pathOf(inner) }, g),
      edge: G.el('path', { 'class': 'tg__edge', d: G.pathOf(outer) }, g),
      hole: G.el('path', { 'class': 'tg__edge', d: G.pathOf(inner) }, g)
    };
    s.centre = function () { return G.centroid(outer); };
    return s;
  }

  /* ---- an inside dimension ---------------------------------------------------
     A line with an arrowhead at each end (no extension ticks: it runs
     between two edges of the shape) and its words at o.at, o.anchor. The
     same parts as Geo.measure, so Beats.measureIn draws it. */
  function dim(host, a, b, o) {
    o = o || {};
    var g = G.el('g', { 'class': 'tg__measure' + (o.cls ? ' ' + o.cls : '') }, host);
    var ticks = G.el('path', { 'class': 'tg__measure-tick', d: 'M0 0' }, g);
    var ln = G.el('path', { 'class': 'tg__measure-line', d: G.seg(a, b) }, g);
    var heads = G.el('path', { 'class': 'tg__measure-head', d: G.headPath(a, b, 10) + ' ' + G.headPath(b, a, 10) }, g);
    var m = { g: g, ticks: ticks, line: ln, heads: heads, label: null, a: a, b: b };
    if (o.text) m.label = G.label(g, o.text, o.at || G.mid(a, b), { cls: 'is-measure' + (o.ask ? ' is-ask' : ''), anchor: o.anchor });
    m.parts = function () { return [ticks, ln, heads, m.label].filter(Boolean); };
    return m;
  }

  /* "5 x 9" over "= 45 cm2", centred at `at` in a part of a cut shape.
     o.one: on one line. Hands back the two words (or one). */
  function areaText(host, at, a, b, n, o) {
    o = o || {};
    var cls = 'is-area' + (o.small ? ' is-tiny' : '');
    if (o.one) {
      return [G.label(host, T('exprTimesEq', { a: a, b: b, n: n }), at, { cls: cls })];
    }
    var gap = o.small ? 11 : 14;
    return [
      G.label(host, T('exprTimes', { a: a, b: b }), P(at.x, at.y - gap), { cls: cls }),
      G.label(host, T('exprEqCm2', { n: n }), P(at.x, at.y + gap), { cls: cls + ' is-orange' })
    ];
  }

  /* ---- cards ------------------------------------------------------------------ */
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  /* A key's words with its *starred* word in holly red. */
  function emph(text) {
    /* a number is never parted from its unit at a line break */
    return esc(text).replace(/\*([^*]+)\*/g, '<em>$1</em>').replace(/(\d) (?=cm)/g, '$1\u00a0');
  }
  function idea(x, y, key, o) {
    o = o || {};
    var el = K.piece('idea' + (o.wide ? ' idea--wide' : ''), x, y, { anchor: o.anchor, w: o.w });
    el.innerHTML = emph(T(key));
    return el;
  }

  /* The sum a perimeter is built in: "Perimeter = ?", then a term for each
     side as it is tapped, `perRow` to a row (a row that runs on ends in
     "+"), then "= 38 cm". add(n) lays the next term out unseen and hands it
     back, for a number to be flown into; show(term) reveals it. */
  function sumCard(x, y, o) {
    o = o || {};
    var perRow = o.perRow || 6;
    var el = K.piece('sum', x, y, { anchor: 'topleft' });
    var head = K.h('div', 'sum__head', el);
    K.h('span', null, head).textContent = T('sumHead');
    var ask = K.h('span', 'sum__ask', head);
    ask.textContent = T('qMark');
    var rows = [], terms = [], total = null;
    function row() {
      var r = K.h('div', 'sum__row', el);
      rows.push(r);
      return r;
    }
    var api = { el: el, terms: terms };
    api.add = function (n) {
      if (ask.parentNode) ask.parentNode.removeChild(ask);
      var i = terms.length;
      if (i % perRow === 0) {
        if (i > 0) {
          var op0 = K.h('span', 'sum__op', rows[rows.length - 1]);
          op0.textContent = T('opPlus');
        }
        row();
      } else {
        var op = K.h('span', 'sum__op', rows[rows.length - 1]);
        op.textContent = T('opPlus');
      }
      var t = K.h('span', 'sum__term', rows[rows.length - 1]);
      t.textContent = String(n);
      M.set(t, { opacity: 0 });
      terms.push(t);
      return t;
    };
    api.show = function (t) {
      return anim(M.fromTo(t, { opacity: 0, scale: 1.5 }, { opacity: 1, scale: 1, duration: M.dur(0.3), ease: 'back.out(2)' }));
    };
    api.total = function (n) {
      if (total) return Promise.resolve();
      var r = row();
      var eq = K.h('span', 'sum__op', r);
      eq.textContent = T('opEquals');
      total = K.h('span', 'sum__total', r);
      total.textContent = T('unitCm', { n: n });
      return anim(B.rowIn(r)).then(function () { return anim(B.glowText([total], 2)); });
    };
    api.totalEl = function () { return total; };
    return api;
  }

  /* ---- where things are ----------------------------------------------------- */
  function svg() { return K.dom().figure; }
  function clientOf(p) {
    var s = svg(), m = s.getScreenCTM();
    var pt = s.createSVGPoint();
    pt.x = p.x; pt.y = p.y;
    var q = m ? pt.matrixTransform(m) : pt;
    return { x: q.x, y: q.y };
  }
  function figOf(ev) {
    var s = svg(), m = s.getScreenCTM();
    if (!m) return null;
    var pt = s.createSVGPoint();
    pt.x = ev.clientX; pt.y = ev.clientY;
    var q = pt.matrixTransform(m.inverse());
    return { x: q.x, y: q.y };
  }
  /* figure units to pixels on screen, at the board's current size */
  function pxPerUnit() {
    var r = svg().getBoundingClientRect();
    return r.width / K.VB_W;
  }

  /* A number flown from a point on the figure (figure units) into `to` (an
     element laid out unseen), which is shown as it lands. */
  function fly(text, from, to, onLand) {
    var layer = K.dom().layer;
    var lr = layer.getBoundingClientRect();
    var a = clientOf(from);
    var e = K.h('div', 'flyer', layer);
    e.textContent = text;
    e.style.left = (a.x - lr.left) + 'px';
    e.style.top = (a.y - lr.top) + 'px';
    M.set(e, { xPercent: -50, yPercent: -50 });
    var tr = to.getBoundingClientRect();
    var dx = tr.left + tr.width / 2 - a.x, dy = tr.top + tr.height / 2 - a.y;
    var tl = M.timeline({ revert: function () { if (e.parentNode) e.parentNode.removeChild(e); } });
    tl.fromTo(e, { scale: 0.6, opacity: 0 }, { scale: 1.15, opacity: 1, duration: M.dur(0.18), ease: 'power2.out' });
    tl.to(e, { x: dx, y: dy, scale: 1, duration: M.dur(0.55), ease: 'power2.inOut' });
    tl.call(function () {
      if (e.parentNode) e.parentNode.removeChild(e);
      if (onLand) onLand();
    });
    return tl;
  }

  /* ---- geometry for taps ----------------------------------------------------- */
  function segDist(p, a, b) {
    var ab = G.sub(b, a), ap = G.sub(p, a);
    var L2 = ab.x * ab.x + ab.y * ab.y || 1;
    var t = Math.max(0, Math.min(1, (ap.x * ab.x + ap.y * ab.y) / L2));
    return G.dist(p, G.add(a, G.mul(ab, t)));
  }
  function inside(p, pts) {
    var c = false;
    for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      var a = pts[i], b = pts[j];
      if ((a.y > p.y) !== (b.y > p.y) && p.x < (b.x - a.x) * (p.y - a.y) / (b.y - a.y) + a.x) c = !c;
    }
    return c;
  }

  /* ======================================================================
   * Drag a piece onto its place
   * ======================================================================
     o.piece: the shape to drag (Geo.poly), inside o.mover, an outer group
     that is slid (never the shape itself); o.to: { x, y } the slide that
     sets it in place; o.ghost: the dashed place (Geo.poly). Let go within
     o.tol of the place, the piece snaps in; anywhere else it slides home
     and o.onWrong(tries) is said. A tap on the piece then a tap on the
     place does the same. The hand carries it there until it is touched. */
  function dragSnap(o) {
    var d = K.dom();
    var tol = o.tol || 48;
    var press = null, picked = false, live = true, busy = false, placed = false;
    var tries = 0, touched = false, stopHand = null;
    var hit = o.piece.fill;
    hit.classList.add('is-live');
    o.piece.g.classList.add('is-grab');
    hit.setAttribute('role', 'button');
    hit.setAttribute('aria-label', T('a11ySquare'));
    hit.style.touchAction = 'none';
    var ghostHit = o.ghost.fill;

    function moved() {
      touched = true;
      if (stopHand) { stopHand(); stopHand = null; }
    }
    function pos() { return { x: global.gsap.getProperty(o.mover, 'x') || 0, y: global.gsap.getProperty(o.mover, 'y') || 0 }; }
    function snap() {
      placed = true; live = false;
      o.piece.g.classList.remove('is-lifted', 'is-picked');
      quiet(anim(M.to(o.mover, { x: o.to.x, y: o.to.y, duration: M.dur(0.28), ease: 'back.out(1.6)', overwrite: 'auto' }))
        .then(function () { d.gate.dispatchEvent(new MouseEvent('click')); }));
    }
    function home() {
      busy = true;
      tries++;
      o.piece.g.classList.remove('is-lifted', 'is-picked');
      picked = false;
      B.sfx('wrong');
      var back = anim(M.to(o.mover, { x: 0, y: 0, duration: M.dur(0.45), ease: 'power3.out', overwrite: 'auto' }));
      var said = o.onWrong ? o.onWrong(tries) : null;
      quiet(Promise.all([back, said]).then(function () { busy = false; }, function () { busy = false; }));
    }
    function onDown(ev) {
      if (!live || busy || press) return;
      if (ev.cancelable) ev.preventDefault();
      moved();
      var q = figOf(ev);
      if (!q) return;
      var p0 = pos();
      press = { id: ev.pointerId, q0: q, p0: p0, far: false };
      try { hit.setPointerCapture(ev.pointerId); } catch (e) {}
      o.piece.g.classList.add('is-lifted');
    }
    function onMove(ev) {
      if (!press || ev.pointerId !== press.id) return;
      var q = figOf(ev);
      if (!q) return;
      var dx = q.x - press.q0.x, dy = q.y - press.q0.y;
      if (Math.abs(dx) + Math.abs(dy) > 5) press.far = true;
      M.set(o.mover, { x: press.p0.x + dx, y: press.p0.y + dy });
    }
    function onUp(ev) {
      if (!press || ev.pointerId !== press.id) return;
      var p = press; press = null;
      o.piece.g.classList.remove('is-lifted');
      if (!p.far) {                       /* a tap: picked, to be put down with a tap on the place */
        picked = !picked;
        o.piece.g.classList.toggle('is-picked', picked);
        return;
      }
      var at = pos();
      if (G.dist(at, o.to) <= tol) snap();
      else home();
    }
    function onCancel(ev) {
      if (press && ev.pointerId === press.id) {
        press = null;
        o.piece.g.classList.remove('is-lifted');
        quiet(anim(M.to(o.mover, { x: 0, y: 0, duration: M.dur(0.3), ease: 'power2.out' })));
      }
    }
    function onGhost() {
      if (!live || busy || !picked) return;
      moved();
      snap();
    }
    hit.addEventListener('pointerdown', onDown);
    document.addEventListener('pointermove', onMove);
    document.addEventListener('pointerup', onUp);
    document.addEventListener('pointercancel', onCancel);
    ghostHit.classList.add('is-live');
    ghostHit.addEventListener('click', onGhost);

    /* the hand carries the piece to its place, again and again, until it is touched */
    quiet(Flow.wait(o.nudgeAfter == null ? 700 : o.nudgeAfter).then(function () {
      if (!live || touched) return;
      var c = o.piece.centre();
      stopHand = W.handDrag(function () { return clientOf(c); },
                            function () { return clientOf(G.add(c, o.to)); },
                            56 * Math.max(0.8, pxPerUnit()));
    }));

    function off() {
      live = false;
      if (stopHand) { stopHand(); stopHand = null; }
      hit.removeEventListener('pointerdown', onDown);
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointercancel', onCancel);
      ghostHit.removeEventListener('click', onGhost);
      hit.classList.remove('is-live');
      ghostHit.classList.remove('is-live');
      o.piece.g.classList.remove('is-grab', 'is-lifted', 'is-picked');
    }
    return Flow.once(d.gate, { auto: true }).then(function () {
      var auto = !placed;
      off();
      if (auto) M.set(o.mover, { x: o.to.x, y: o.to.y });
      return { tries: tries, auto: auto };
    }, function (err) { off(); throw err; });
  }

  /* ======================================================================
   * Tap the sides of a boundary, going round
   * ======================================================================
     o.group: where the marks go; o.pts: the outline, corner by corner, so
     side i runs from pts[i] to pts[i + 1]; o.lens: each side's length;
     o.sum: the card the lengths are added up in (sumCard); o.from(i): the
     point on the figure a side's length flies from.
       The sides are taken in order, round from side 0. A side tapped turns
     orange and its length flies into the sum; then o.onSide(i, count) is
     said. A side tapped out of turn flashes amber and o.onOrder() is said;
     a tap inside the shape, o.onInside(). The hand taps the side that is
     next whenever nothing has happened for a while. */
  var SIDE_TOL = 24;
  function tapSides(o) {
    var d = K.dom();
    var pts = o.pts, n = pts.length;
    var done = [], next = 0, count = 0, live = true, busy = false;
    var tries = 0, stopHand = null, idle = 0;
    var lines = [];
    var hit = G.el('path', { 'class': 'tg__hit is-live', d: G.pathOf(pts) }, o.group);
    hit.setAttribute('role', 'button');
    hit.setAttribute('aria-label', T('a11ySides'));

    function a(i) { return pts[i]; }
    function b(i) { return pts[(i + 1) % n]; }
    function mid(i) { return G.mid(a(i), b(i)); }
    function handOff() { if (stopHand) { stopHand(); stopHand = null; } }
    /* the hand on the next side, after `ms` with nothing done */
    function arm(ms) {
      var mine = ++idle;
      quiet(Flow.wait(ms).then(function () {
        if (mine !== idle || !live || next >= n) return;
        handOff();
        var i = next;
        stopHand = W.handNudge(hit, function () { var c = clientOf(mid(i)); return { x: c.x, y: c.y, h: 64 * Math.max(0.8, pxPerUnit()) }; });
      }));
    }
    function nearest(q) {
      var best = -1, bestD = Infinity;
      for (var i = 0; i < n; i++) {
        var dd = segDist(q, a(i), b(i));
        if (dd < bestD) { bestD = dd; best = i; }
      }
      return bestD <= SIDE_TOL ? best : -1;
    }
    function accept(i) {
      done[i] = true;
      next++;
      count++;
      var line = G.line(o.group, a(i), b(i), { cls: 'is-bound' });
      lines[i] = line;
      B.sfx('click');
      /* the next side can be tapped while this one's length is still flying:
         the sum lays its terms out in order as they are tapped */
      var term = o.sum.add(o.lens[i]);
      var drawn = anim(B.growLine(line, 0.32));
      var flown = anim(fly(String(o.lens[i]), o.from(i), term)).then(function () { return o.sum.show(term); });
      var last = next >= n;
      var n0 = count;
      quiet(Promise.all([drawn, flown]).then(function () {
        var said = o.onSide ? o.onSide(i, n0) : null;
        if (!last) arm(K.NUDGE_AFTER);
        return said;
      }).then(function () {
        if (last) d.gate.dispatchEvent(new MouseEvent('click'));
      }));
    }
    function outOfTurn(i) {
      tries++;
      busy = true;
      var flash = G.line(o.group, a(i), b(i), { cls: 'is-bound-wrong' });
      M.set(flash, { opacity: 1 });
      B.sfx('wrong');
      var gone = anim(B.fadeTo([flash], 0, 0.9)).then(function () { if (flash.parentNode) flash.parentNode.removeChild(flash); });
      var said = o.onOrder ? o.onOrder() : null;
      quiet(Promise.all([gone, said]).then(function () { busy = false; arm(600); }, function () { busy = false; }));
    }
    function inTheMiddle() {
      tries++;
      busy = true;
      B.sfx('wrong');
      var said = o.onInside ? o.onInside() : null;
      quiet(Promise.resolve(said).then(function () { busy = false; arm(600); }, function () { busy = false; }));
    }
    function onDown(ev) {
      if (!live || busy) return;
      if (ev.cancelable) ev.preventDefault();
      var q = figOf(ev);
      if (!q) return;
      handOff();
      idle++;
      K.ripple(ev, hit);
      var i = nearest(q);
      if (i >= 0) {
        if (done[i]) return;
        if (i === next) accept(i);
        else outOfTurn(i);
        return;
      }
      if (inside(q, pts)) inTheMiddle();
    }
    hit.addEventListener('pointerdown', onDown);
    arm(o.nudgeAfter == null ? 600 : o.nudgeAfter);

    function off() {
      live = false;
      idle++;
      handOff();
      hit.removeEventListener('pointerdown', onDown);
      if (hit.parentNode) hit.parentNode.removeChild(hit);
    }
    return Flow.once(d.gate, { auto: true }).then(function () {
      var auto = next < n;
      off();
      /* a dev-bar skip: every side left is put in for the learner */
      while (next < n) {
        var i = next++;
        var line = G.line(o.group, a(i), b(i), { cls: 'is-bound' });
        M.set(line, { opacity: 1 });
        lines[i] = line;
        M.set(o.sum.add(o.lens[i]), { opacity: 1 });
      }
      return { tries: tries, auto: auto, lines: lines };
    }, function (err) { off(); throw err; });
  }

  /* ======================================================================
   * Join two glowing points
   * ======================================================================
     Resolves once a line runs from one point to the other: dragged from
     one to the other, or one tapped then the other. A line let go anywhere
     else is taken back and o.onWrong(tries) is said. */
  var SNAP = 40;
  function joinPoints(g, a, b, o) {
    var d = K.dom();
    var draft = null, press = null, picked = null, live = true, busy = false, joined = false;
    var tries = 0, touched = false, stopHand = null;

    function dotAt(p) {
      if (!p) return null;
      if (G.dist(p, a.p) <= SNAP) return a;
      if (G.dist(p, b.p) <= SNAP) return b;
      return null;
    }
    function other(dt) { return dt === a ? b : a; }
    function drawDraft(from, to) {
      if (!draft) draft = G.line(g, from, to, { cls: 'is-draft' });
      draft.setAttribute('d', G.seg(from, to));
    }
    function dropDraft() {
      if (draft && draft.parentNode) draft.parentNode.removeChild(draft);
      draft = null;
    }
    function pick(dt) {
      picked = dt;
      a.g.classList.toggle('is-picked', dt === a);
      b.g.classList.toggle('is-picked', dt === b);
    }
    function moved() {
      touched = true;
      if (stopHand) { stopHand(); stopHand = null; }
    }
    function join(from) {
      joined = true;
      live = false;
      drawDraft(from.p, other(from).p);
      d.gate.dispatchEvent(new MouseEvent('click'));
    }
    function miss() {
      busy = true;
      tries++;
      pick(null);
      dropDraft();
      B.sfx('wrong');
      var said = o && o.onWrong ? o.onWrong(tries) : null;
      quiet(Promise.resolve(said).then(function () { busy = false; }, function () { busy = false; }));
    }
    function onDown(ev) {
      if (!live || busy || press) return;
      var dt = ev.currentTarget === a.hit ? a : b;
      if (ev.cancelable) ev.preventDefault();
      moved();
      if (picked && picked !== dt) { join(picked); return; }
      press = { from: dt, id: ev.pointerId, x0: ev.clientX, y0: ev.clientY, far: false };
      try { ev.currentTarget.setPointerCapture(ev.pointerId); } catch (e) {}
    }
    function onMove(ev) {
      if (!press || ev.pointerId !== press.id) return;
      if (Math.abs(ev.clientX - press.x0) + Math.abs(ev.clientY - press.y0) > 6) press.far = true;
      if (!press.far) return;
      var q = figOf(ev);
      if (!q) return;
      var near = dotAt(q);
      drawDraft(press.from.p, near && near !== press.from ? near.p : q);
    }
    function onUp(ev) {
      if (!press || ev.pointerId !== press.id) return;
      var p = press; press = null;
      if (!p.far) { pick(picked === p.from ? null : p.from); return; }
      var end = dotAt(figOf(ev));
      if (end && end !== p.from) { join(p.from); return; }
      if (end === p.from) { dropDraft(); return; }
      miss();
    }
    function onCancel(ev) {
      if (press && ev.pointerId === press.id) { press = null; dropDraft(); }
    }

    [a, b].forEach(function (dt) {
      dt.hit.addEventListener('pointerdown', onDown);
      dt.hit.style.touchAction = 'none';
    });
    document.addEventListener('pointermove', onMove);
    document.addEventListener('pointerup', onUp);
    document.addEventListener('pointercancel', onCancel);

    quiet(Flow.wait(o && o.nudgeAfter != null ? o.nudgeAfter : 900).then(function () {
      if (live && !touched) {
        stopHand = W.handDrag(function () { return clientOf(a.p); }, function () { return clientOf(b.p); },
                              56 * Math.max(0.8, pxPerUnit()));
      }
    }));

    function off() {
      live = false;
      if (stopHand) { stopHand(); stopHand = null; }
      [a, b].forEach(function (dt) { dt.hit.removeEventListener('pointerdown', onDown); });
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointercancel', onCancel);
      pick(null);
      dropDraft();
    }
    return Flow.once(d.gate, { auto: true }).then(function () {
      var auto = !joined;
      off();
      return { tries: tries, auto: auto };
    }, function (err) { off(); throw err; });
  }

  /* ======================================================================
   * Tap the named part
   * ======================================================================
     o.right, o.wrong: the two parts (Geo.poly). A tap on the right one
     resolves; on the other, o.onWrong(tries) is said. The hand taps the
     right one from the start until it is touched. */
  function tapPart(o) {
    var d = K.dom();
    var live = true, busy = false, tapped = false, tries = 0, stopHand = null;
    var parts = [o.right, o.wrong];
    function handOff() { if (stopHand) { stopHand(); stopHand = null; } }
    function onTap(ev) {
      if (!live || busy) return;
      handOff();
      K.ripple(ev, ev.currentTarget);
      if (ev.currentTarget === o.right.fill) {
        tapped = true;
        live = false;
        B.sfx('click');
        d.gate.dispatchEvent(new MouseEvent('click'));
        return;
      }
      tries++;
      busy = true;
      var shook = anim(B.markWrong(o.wrong.g, 0.2));
      var said = o.onWrong ? o.onWrong(tries) : null;
      quiet(Promise.all([shook, said]).then(function () { o.wrong.g.classList.remove('is-wrong'); busy = false; },
                                             function () { busy = false; }));
    }
    parts.forEach(function (s) {
      s.fill.classList.add('is-live');
      s.fill.style.cursor = 'pointer';
      s.fill.setAttribute('role', 'button');
      s.fill.setAttribute('aria-label', T('a11yPart'));
      s.fill.addEventListener('click', onTap);
    });
    quiet(Flow.wait(o.nudgeAfter == null ? 700 : o.nudgeAfter).then(function () {
      if (!live) return;
      var c = o.right.centre();
      stopHand = W.handNudge(o.right.fill, function () { var q = clientOf(c); return { x: q.x, y: q.y, h: 64 * Math.max(0.8, pxPerUnit()) }; });
    }));
    function off() {
      live = false;
      handOff();
      parts.forEach(function (s) {
        s.fill.classList.remove('is-live');
        s.fill.style.cursor = '';
        s.fill.removeEventListener('click', onTap);
      });
    }
    return Flow.once(d.gate, { auto: true }).then(function () {
      var auto = !tapped;
      off();
      return { tries: tries, auto: auto };
    }, function (err) { off(); throw err; });
  }

  /* ======================================================================
   * The area pages' pieces
   * ====================================================================== */
  /* `text` written into el with each pick ({ s, cls }) found in turn and set
     in a span of its own (a number to fly into, a total to glow). Hands
     back the spans. */
  function markUp(el, text, picks) {
    var at = 0, out = [];
    el.textContent = '';
    picks.forEach(function (p) {
      var i = text.indexOf(p.s, at);
      if (i < 0) return;
      if (i > at) el.appendChild(document.createTextNode(text.slice(at, i)));
      var sp = K.h('span', p.cls || null, el);
      sp.textContent = p.s;
      out.push(sp);
      at = i + p.s.length;
    });
    if (at < text.length) el.appendChild(document.createTextNode(text.slice(at)));
    return out;
  }

  /* The L cut in two: 'v' (down from C to J) gives the rectangle and the
     square, 'h' (across from H to C) the top and bottom rectangles. The
     first part is blue, the second green with a green outline. */
  function cutParts(host, s, way) {
    var a = way === 'v' ? s.rect : s.top, b = way === 'v' ? s.sq : s.bottom;
    return [
      G.poly(host, a, { tone: 'is-blue' }),
      G.poly(host, b, { tone: 'is-green', cls: 'is-green-edge' })
    ];
  }

  /* "What is the area of this shape?" and its answers on the right, asked
     until right. o: title (key), values (numbers, in cm2), right (index),
     wrongs { index: key }, remind (key), x, y, w. */
  function question(o) {
    var x = o.x == null ? 575 : o.x, y = o.y == null ? 96 : o.y;
    var api = { buttons: [] };
    api.title = K.piece('opts-title', x, y, { anchor: 'topleft' });
    api.title.textContent = T(o.title);
    api.show = function () {
      var labels = o.values.map(function (n) { return T('unitCm2', { n: n }); });
      var t = anim(B.cardIn(api.title));
      return Promise.all([t, K.offerChoices(labels, { x: x, y: y + 52, w: o.w == null ? 290 : o.w })])
        .then(function (r) { api.buttons = r[1]; });
    };
    api.ask = function () {
      return K.askUntilRight(api.buttons, o.right, {
        onWrong: function (i) {
          return K.say(o.wrongs[i], 'no').then(function () { K.remind(o.remind); });
        }
      });
    };
    api.away = function () {
      var host = api.buttons.length ? api.buttons[0].parentNode : null;
      return anim(B.cardOut([api.title, host])).then(function () {
        [api.title, host].forEach(function (e) { if (e && e.parentNode) e.parentNode.removeChild(e); });
      });
    };
    return api;
  }

  /* The L for the area pages, in layers so a part never covers a length:
     base (the whole shape) < parts < cutG (the cut line) < words (the areas
     written in) < marks (the lengths) < dots (the points to join). */
  function areaL(host, f) {
    var s = { L: L(f) };
    ['base', 'parts', 'cutG', 'words', 'marks', 'dots'].forEach(function (k) { s[k] = G.el('g', null, host); });
    s.shape = G.poly(s.base, s.L.pts, { tone: 'is-ice' });
    s.m = measuresL(s.marks, s.L);
    s.show = function (quick) {
      if (quick) return Promise.all([anim(B.showPoly(s.shape, 0.45)), s.m.show(50)]);
      return K.seq([
        function () { return anim(B.drawPoly(s.shape, { time: 1.1 })); },
        function () { return s.m.show(); }
      ]);
    };
    /* the two glowing points of a cut */
    s.points = function (p, q) {
      var a = G.corner(s.dots, p, { hit: true }), b = G.corner(s.dots, q, { hit: true });
      return K.seq([
        function () { return anim(B.dotIn(a)); },
        function () { return anim(B.dotIn(b)); }
      ]).then(function () { B.dotCall(a); B.dotCall(b); return [a, b]; });
    };
    /* the cut: the line snaps in, the points go, each part takes its own
       colour and outline as the whole shape steps back */
    s.cut = function (dots, way) {
      var p = way === 'v' ? [s.L.C, s.L.J] : [s.L.H, s.L.C];
      s.cutLine = G.line(s.cutG, p[0], p[1], { cls: 'is-cut' });
      dots.forEach(function (d) { B.dotStill(d); });
      B.sfx('correct');
      return Promise.all([anim(B.growLine(s.cutLine, 0.24, 'power3.out'))].concat(
        dots.map(function (d) { return anim(B.dotOut(d)); })));
    };
    s.split = function (way) {
      s.pp = cutParts(s.parts, s.L, way);
      return Promise.all([
        anim(B.fadePoly(s.pp[0], 0.5)),
        anim(B.fadePoly(s.pp[1], 0.5)),
        anim(B.fadeTo([s.base], 0, 0.5))
      ]);
    };
    return s;
  }

  /* One part asked about: a thick orange outline on it, the other blurred
     and stepped back. Hands back a function that puts both back. */
  function focusPart(on, off) {
    on.g.parentNode.appendChild(on.g);
    on.g.classList.add('is-hot');
    off.g.classList.add('is-away');
    quiet(anim(B.fadeTo([off.g], 0.4, 0.45)));
    return function () {
      on.g.classList.remove('is-hot');
      off.g.classList.remove('is-away');
      return anim(B.fadeTo([off.g], 1, 0.4));
    };
  }

  /* A point on the figure (figure units) as a point in the layer's units:
     where a DOM card's centre sits. */
  function bottomOf(el) {
    var r = el.getBoundingClientRect(), lr = K.dom().layer.getBoundingClientRect();
    return (r.bottom - lr.top) / lr.height * K.VB_H;
  }
  function centreOf(el) {
    var r = el.getBoundingClientRect(), lr = K.dom().layer.getBoundingClientRect();
    return { x: (r.left + r.width / 2 - lr.left) / lr.width * K.VB_W, y: (r.top + r.height / 2 - lr.top) / lr.height * K.VB_H };
  }

  global.Comp = {
    frame: frame, L: L, measuresL: measuresL, hollow: hollow, dim: dim, areaText: areaText,
    emph: emph, idea: idea, sumCard: sumCard, fly: fly, clientOf: clientOf, figOf: figOf,
    dragSnap: dragSnap, tapSides: tapSides, joinPoints: joinPoints, tapPart: tapPart,
    markUp: markUp, cutParts: cutParts, question: question, focusPart: focusPart, centreOf: centreOf, bottomOf: bottomOf, areaL: areaL
  };
})(window);
