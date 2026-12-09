/* ==========================================================================
 * s5-area.js -- the area, cut one way (storyboard slides 32-39)
 * The shape stands on the left with its lengths; the questions, their
 * answers and the area card come in on the right.
 *   32  the orange boundary fades; the inside fills left to right: the card
 *   33  join the glowing points: the cut
 *   34  a rectangle and a square: tap the rectangle
 *   35  its area? 45 / 28 / 14 cm2
 *   36  "5 x 9 = 45 cm2" in it: tap the square
 *   37  its area? 25 / 20 / 10 cm2
 *   38  "5 x 5 = 25 cm2" in it: the whole shape? 70 / 20 / 38 cm2
 *   39  the two areas fly into the card: 45 + 25 = 70 cm2
 * ========================================================================== */
(function (global) {
  'use strict';

  var K = global.Pages.kit, G = global.Geo, B = global.Beats, M = global.Motion, Flow = global.Flow, C = global.Comp;
  var P = G.P;
  function T(k, r) { return global.T(k, r); }
  function anim(a) { return Flow.anim(a); }

  var g = null;
  var FRAME = [150, 82, 30];

  /* The inside of the shape filling with colour from left to right: a
     stronger fill under the shape, shown through a clip whose rectangle
     widens from the left edge. */
  function sweep(s) {
    var L = s.L, f = L.f;
    var id = 'areaSweep' + Date.now();
    var clip = G.el('clipPath', { id: id }, s.base);
    var x0 = L.A.x - 8, y0 = L.A.y - 8;
    var r = G.el('rect', { x: x0, y: y0, width: 10 * f.k + 16, height: 9 * f.k + 16 }, clip);
    var fill = G.poly(null, L.pts, { tone: 'is-blue' });
    fill.g.setAttribute('clip-path', 'url(#' + id + ')');
    s.base.insertBefore(fill.g, s.shape.g);
    M.set([fill.g, fill.fill], { opacity: 1 });
    s.sweep = fill;
    var tl = M.timeline();
    tl.fromTo(r, { scaleX: 0, svgOrigin: x0 + ' ' + y0 }, { scaleX: 1, svgOrigin: x0 + ' ' + y0, duration: M.dur(1.5), ease: 'power1.inOut' });
    return tl;
  }

  /* The working of an area set in a part: "5 x 9" over "= 45 cm2". */
  function areaIn(s, part, a, b, n) {
    var words = C.areaText(s.words, part.centre(), a, b, n);
    return { words: words, shown: anim(B.labelsIn(words, 0.2)) };
  }

  function play() {
    var s, L;
    return K.seq([
      K.wipeBoard,
      function () {
        s = C.areaL(g, C.frame(FRAME[0], FRAME[1], FRAME[2]));
        L = s.L;
        K.quiet(K.tag('tagArea'));
        s.bound = G.line(s.cutG, L.A, L.A, { cls: 'is-bound' });
        s.bound.setAttribute('d', G.pathOf(L.pts));
        return Promise.all([s.show(true), anim(B.fadeIn([s.bound], 0.45))]);
      },

      /* ---- 32: the space inside ------------------------------------------------------ */
      function () {
        var card = K.onPhrase('a32Area', 'the space inside', function () {
          s.card = C.idea(720, 200, 'cardArea', { w: 330 });
          return anim(B.cardIn(s.card));
        });
        return K.say('a32Area', null, function () {
          return K.seq([
            function () { return anim(B.fadeTo([s.bound], 0, 0.7)); },
            function () { return anim(sweep(s)); }
          ]);
        }).then(function () { return card; });
      },
      function () { return K.handOver(); },

      /* ---- 33: cut it: join the glowing points --------------------------------------- */
      function () {
        if (s.bound.parentNode) s.bound.parentNode.removeChild(s.bound);
        var out = anim(B.cardOut([s.card]));
        var pts = K.onPhrase('a33Cut', 'Join the glowing', function () {
          return s.points(L.C, L.J).then(function (d) { s.pair = d; });
        });
        return K.say('a33Cut').then(function () { return Promise.all([out, pts]); });
      },
      function () {
        return K.turn(function () {
          return C.joinPoints(s.pair[0].g.parentNode, s.pair[0], s.pair[1], {
            onWrong: function () { return K.say('a33Wrong', 'no').then(function () { K.remind('a33Title'); }); }
          });
        });
      },
      function () { return s.cut(s.pair, 'v'); },

      /* ---- 34: tap the rectangle ------------------------------------------------------ */
      function () {
        var split = K.onPhrase('a34Tap', 'Now we have', function () { return s.split('v'); });
        return K.say('a34Tap').then(function () { return split; });
      },
      function () {
        return K.turn(function () {
          return C.tapPart({
            right: s.pp[0], wrong: s.pp[1],
            onWrong: function () { return K.say('a34Wrong', 'no').then(function () { K.remind('a34Title'); }); }
          });
        });
      },

      /* ---- 35: the rectangle's area ---------------------------------------------------- */
      function () {
        s.back = C.focusPart(s.pp[0], s.pp[1]);
        s.q = C.question({ title: 'qShape', values: [45, 28, 14], right: 0,
                           wrongs: { 1: 'wPerimLB', 2: 'a35Wrong14' }, remind: 'a35Title' });
        return K.say('a35Ask', null, function () { return s.q.show(); });
      },
      function () { return s.q.ask(); },
      function () {
        var c = s.pp[0].centre();
        K.burstAt(c.x, c.y);
        return K.say('a35Right', 'yes', function () { return s.back(); });
      },
      function () { return K.handOver(); },

      /* ---- 36: "5 x 9 = 45 cm2"; tap the square ---------------------------------------- */
      function () {
        var shown = null;
        var written = K.onPhrase('a36Tap', 'The rectangle', function () {
          var a = areaIn(s, s.pp[0], 5, 9, 45);
          s.rectWords = a.words;
          shown = a.shown;
          return shown;
        });
        return K.say('a36Tap', null, function () { return s.q.away(); }).then(function () { return written; });
      },
      function () {
        return K.turn(function () {
          return C.tapPart({
            right: s.pp[1], wrong: s.pp[0],
            onWrong: function () { return K.say('a36Wrong', 'no').then(function () { K.remind('a36Title'); }); }
          });
        });
      },

      /* ---- 37: the square's area -------------------------------------------------------- */
      function () {
        s.back = C.focusPart(s.pp[1], s.pp[0]);
        s.q = C.question({ title: 'qShape', values: [25, 20, 10], right: 0,
                           wrongs: { 1: 'a37Wrong20', 2: 'a37Wrong10' }, remind: 'a37Title' });
        return K.say('a37Ask', null, function () { return s.q.show(); });
      },
      function () { return s.q.ask(); },
      function () {
        var c = s.pp[1].centre();
        K.burstAt(c.x, c.y);
        return K.say('a37Right', 'yes', function () { return s.back(); });
      },
      function () { return K.handOver(); },

      /* ---- 38: the whole shape ---------------------------------------------------------- */
      function () {
        return K.say('a38Ask', null, function () {
          return K.seq([
            function () { return s.q.away(); },
            function () {
              var a = areaIn(s, s.pp[1], 5, 5, 25);
              s.sqWords = a.words;
              s.pp.forEach(function (p) { p.g.classList.add('is-soft'); });
              s.q = C.question({ title: 'qWhole', values: [70, 20, 38], right: 0,
                                 wrongs: { 1: 'wSubtracted', 2: 'wPerimAdd' }, remind: 'a38Title' });
              return Promise.all([a.shown, s.q.show()]);
            }
          ]);
        });
      },
      function () { return s.q.ask(); },
      function () {
        K.burstAt(L.C.x, L.C.y + 40);
        return K.say('a38Right', 'yes');
      },
      function () { return K.handOver(); },

      /* ---- 39: 45 + 25 = 70 cm2 ---------------------------------------------------------- */
      function () { return s.q.away(); },
      function () {
        s.pp.forEach(function (p) { p.g.classList.remove('is-soft'); });
        var plate = K.piece('plate plate--centre', 720, 205);
        K.h('div', 'plate__head', plate).textContent = T('plateArea');
        var r1 = K.h('div', 'plate__row', plate);
        var nums = C.markUp(r1, T('exprEqSum', { a: 45, b: 25 }), [{ s: '45', cls: 'num' }, { s: '25', cls: 'num' }]);
        var r2 = K.h('div', 'plate__row', plate);
        var total = C.markUp(r2, T('exprEqCm2', { n: 70 }), [{ s: T('unitCm2', { n: 70 }), cls: 'hot' }]);
        M.set(nums, { opacity: 0 });
        M.set(r2, { opacity: 0 });
        /* the card, then the two areas flown into it, then (once they are in
           and the line has reached "is 70") the total */
        var flown = K.seq([
          function () { return anim(B.cardIn(plate)); },
          function () {
            return anim(C.fly('45', s.rectWords[1].at, nums[0], function () { M.set(nums[0], { opacity: 1 }); }));
          },
          function () {
            return anim(C.fly('25', s.sqWords[1].at, nums[1], function () { M.set(nums[1], { opacity: 1 }); }));
          }
        ]);
        var ends = K.onPhrase('a39Total', 'is 70', function () {
          return flown.then(function () { return anim(B.rowIn(r2)); })
                      .then(function () { return anim(B.glowText(total, 2)); });
        });
        var pulse = K.onPhrase('a39Total', 'The area of the composite', function () {
          return anim(B.partPulse([s.pp[0].edge, s.pp[1].edge], 1));
        });
        return K.say('a39Total').then(function () { return Promise.all([flown, ends, pulse]); });
      },
      function () { K.celebrate(); return K.handOver(); }
    ]);
  }

  global.Pages.addSection({
    name: 'area',
    scenes: [{ name: 'area: cut vertically', play: play }],
    build: function () { g = document.getElementById('figArea'); },
    parts: function () { return g ? [g] : []; },
    reset: function () { if (g) g.textContent = ''; }
  });
})(window);
