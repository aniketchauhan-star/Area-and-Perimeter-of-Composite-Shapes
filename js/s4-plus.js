/* ==========================================================================
 * s4-plus.js -- practice: the perimeter of a plus shape (storyboard 26-31)
 * The plus on the left with its four lengths; the sum on the right.
 *   26  the plus appears, its lengths draw in; tap each side
 *   27-30  every three sides "4 cm, 5 cm, 5 cm."; after the twelfth the
 *          total, 56 cm
 *   31  the whole boundary glows: the answer card
 * ========================================================================== */
(function (global) {
  'use strict';

  var K = global.Pages.kit, G = global.Geo, B = global.Beats, Flow = global.Flow, C = global.Comp;
  function T(k, r) { return global.T(k, r); }
  function anim(a) { return Flow.anim(a); }

  var g = null;
  /* corners in cm, clockwise from the top arm's top-left */
  var PLUS = [[5, 0], [9, 0], [9, 5], [14, 5], [14, 9], [9, 9], [9, 14], [5, 14], [5, 9], [0, 9], [0, 5], [5, 5]];
  var LENS = [4, 5, 5, 4, 5, 5, 4, 5, 5, 4, 5, 5];
  var FRAME = [112, 62, 19];
  var SUM_X = 548, SUM_Y = 70;

  function build(s) {
    var f = C.frame(FRAME[0], FRAME[1], FRAME[2]), k = f.k;
    s.f = f;
    s.pts = PLUS.map(function (c) { return f(c[0], c[1]); });
    s.shape = G.poly(g, s.pts, { tone: 'is-ice' });
    var cm = function (n) { return T('unitCm', { n: n }); };
    s.m = [
      G.measure(g, f(5, 0), f(9, 0), { off: -24, text: cm(4), gap: 20 }),
      G.measure(g, f(0, 5), f(5, 5), { off: -24, text: cm(5), gap: 20 }),
      G.measure(g, f(9, 0), f(9, 14), { off: -(5 * k + 30), text: cm(14), gap: 12, anchor: 'start' }),
      G.measure(g, f(0, 9), f(14, 9), { off: 5 * k + 30, text: cm(14), gap: 22 })
    ];
    return s;
  }

  function play() {
    var s = {};
    return K.seq([
      K.wipeBoard,

      /* ---- 26: the plus and its lengths -------------------------------------------- */
      function () {
        build(s);
        K.quiet(K.tag('tagPractice'));
        s.sum = C.sumCard(SUM_X, SUM_Y);
        var drawn = K.onPhrase('q26Plus', 'plus-shaped', function () {
          return anim(B.drawPoly(s.shape, { time: 1.5 }));
        });
        var lengths = K.onPhrase('q26Plus', 'Each arm', function () {
          return K.seq(s.m.map(function (m) { return function () { return anim(B.measureIn(m)); }; }));
        });
        var asked = K.onPhrase('q26Plus', 'Tap each side', function () {
          return Promise.all([anim(B.cardIn(s.sum.el)), anim(B.partPulse([s.shape.edge], 2))]);
        });
        return K.say('q26Plus').then(function () { return Promise.all([drawn, lengths, asked]); });
      },

      /* ---- 27-30: every side, three at a time, then the total ------------------------ */
      function () {
        return K.turn(function () {
          return C.tapSides({
            group: g, pts: s.pts, lens: LENS, sum: s.sum,
            from: function (i) { return G.mid(s.pts[i], s.pts[(i + 1) % s.pts.length]); },
            onSide: function (i, count) {
              if (count === LENS.length) {
                var total = K.onPhrase('q30All', '= 56 cm', function () { return s.sum.total(56); });
                return K.say('q30All').then(function () { return total; });
              }
              if (count % 3 === 0) return K.say('q27Three');
              return null;
            },
            onOrder: function () { return K.say('pOrder', 'no').then(function () { K.remind('q26Title'); }); },
            onInside: function () { return K.say('q26Inside', 'no').then(function () { K.remind('q26Title'); }); }
          });
        }).then(function (r) { s.lines = r.lines; });
      },
      function () { return s.sum.total(56); },
      function () { return K.handOver(); },

      /* ---- 31: the perimeter is 56 cm ------------------------------------------------ */
      function () {
        var card = K.onPhrase('q31So', 'The perimeter', function () {
          s.card = C.idea(C.centreOf(s.sum.el).x, C.bottomOf(s.sum.el) + 18, 'cardP56', { w: 380, anchor: 'top' });
          return anim(B.cardIn(s.card));
        });
        return K.say('q31So', null, function () {
          return anim(B.partPulse(s.lines.filter(Boolean), 1));
        }).then(function () { return card; });
      },
      function () { K.celebrate(); return K.handOver(); }
    ]);
  }

  global.Pages.addSection({
    name: 'plus',
    scenes: [{ name: 'practice: plus shape', play: play }],
    build: function () { g = document.getElementById('figPlus'); },
    parts: function () { return g ? [g] : []; },
    reset: function () { if (g) g.textContent = ''; }
  });
})(window);
