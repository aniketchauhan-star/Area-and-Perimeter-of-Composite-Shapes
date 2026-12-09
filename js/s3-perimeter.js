/* ==========================================================================
 * s3-perimeter.js -- the boundary and the perimeter (storyboard slides 14-25)
 * The shape stands on the left with all its lengths; the cards and the sum
 * come in on the right.
 *   boundary      14  look at the boundary: the outside edge pulses
 *                 15-16  an orange line runs once round it: the perimeter;
 *                        the card
 *                 17  the join inside is not part of it; the card changes
 *   perimeter     18  tap each side of the boundary, one by one
 *                 19-24  each side turns orange and its length flies into
 *                        the sum; then the total, 38 cm
 *                 25  the perimeter is 38 cm: the answer card
 * ========================================================================== */
(function (global) {
  'use strict';

  var K = global.Pages.kit, G = global.Geo, B = global.Beats, M = global.Motion, Flow = global.Flow, C = global.Comp;
  var P = G.P;
  function T(k, r) { return global.T(k, r); }
  function anim(a) { return Flow.anim(a); }

  var g = null;
  var FRAME = [170, 82, 30];
  var CARD_X = 775, CARD_W = 330;

  /* The shape, its lengths and its boundary path, made unseen. */
  function build(s) {
    s.L = C.L(C.frame(FRAME[0], FRAME[1], FRAME[2]));
    s.shape = G.poly(g, s.L.pts, { tone: 'is-ice' });
    s.m = C.measuresL(g, s.L);
    return s;
  }
  function showFigure(s, quick) {
    if (quick) {
      return Promise.all([anim(B.showPoly(s.shape, 0.5)), s.m.show(60)]);
    }
    return K.seq([
      function () { return anim(B.drawPoly(s.shape, { time: 1.1 })); },
      function () { return s.m.show(); }
    ]);
  }
  /* The whole boundary as one orange path, starting at the top-left. */
  function boundary(s) {
    var p = G.line(g, s.L.A, s.L.A, { cls: 'is-bound' });
    p.setAttribute('d', G.pathOf(s.L.pts));
    return p;
  }

  /* ======================================================================
   * Slides 14-17 -- the boundary
   * ====================================================================== */
  function playBoundary() {
    var s = {};
    return K.seq([
      K.wipeBoard,

      /* ---- 14: look at the boundary ------------------------------------------- */
      function () {
        build(s);
        K.quiet(K.tag('tagPerimeter'));
        return K.say('p14Look', null, function () {
          return K.seq([
            function () { return showFigure(s); },
            function () { return anim(B.partPulse([s.shape.edge], 2)); }
          ]);
        });
      },

      /* ---- 15-16: the perimeter ------------------------------------------------ */
      function () {
        s.bound = boundary(s);
        var card = K.onPhrase('p15Perimeter', 'is called', function () {
          s.card = C.idea(CARD_X, 210, 'cardPerimeter', { w: CARD_W });
          return anim(B.cardIn(s.card));
        });
        return K.say('p15Perimeter', null, function () {
          return anim(B.growLine(s.bound, 2.2, 'sine.inOut'));
        }).then(function () { return card; });
      },
      function () { return K.handOver(); },

      /* ---- 17: focus only on the boundary --------------------------------------- */
      function () {
        s.join = G.line(g, s.L.C, s.L.J, { cls: 'is-join' });
        var join = K.onPhrase('p17Focus', 'The line where', function () {
          return K.seq([
            function () { return anim(B.fadeIn([s.join], 0.35)); },
            function () { return anim(B.partPulse([s.join], 2)); },
            function () { return anim(B.fadeTo([s.join], 0, 0.6)); }
          ]);
        });
        return K.say('p17Focus', null, function () {
          return K.seq([
            function () { return anim(B.cardOut([s.card])); },
            function () {
              s.card.innerHTML = C.emph(T('cardFocus'));
              return Promise.all([anim(B.cardIn(s.card)), anim(B.partPulse([s.bound], 2))]);
            }
          ]);
        }).then(function () { return join; });
      },
      function () { return K.handOver(); }
    ]);
  }

  /* ======================================================================
   * Slides 18-25 -- tap each side, add them up
   * ====================================================================== */
  var SAID = ['p19Five', 'p20Four', 'p19Five', 'p19Five', 'p23Ten', 'p24All'];
  function playPerimeter() {
    var s = {};
    return K.seq([
      K.wipeBoard,
      function () {
        build(s);
        K.quiet(K.tag('tagPerimeter'));
        return showFigure(s, true);
      },

      /* ---- 18: tap each side ---------------------------------------------------- */
      function () {
        s.sum = C.sumCard(605, 92);
        var sum = K.onPhrase('p18Tap', 'find the perimeter', function () { return anim(B.cardIn(s.sum.el)); });
        return K.say('p18Tap', null, function () {
          return anim(B.partPulse([s.shape.edge], 2));
        }).then(function () { return sum; });
      },

      /* ---- 19-24: every side, then the total ------------------------------------ */
      function () {
        return K.turn(function () {
          return C.tapSides({
            group: g, pts: s.L.pts, lens: s.L.lens, sum: s.sum,
            from: function (i) { return G.mid(s.L.pts[i], s.L.pts[(i + 1) % 6]); },
            onSide: function (i, count) {
              var key = SAID[count - 1];
              if (count === 6) {
                var total = K.onPhrase(key, '= 38 cm', function () { return s.sum.total(38); });
                return K.say(key).then(function () { return total; });
              }
              return K.say(key);
            },
            onOrder: function () { return K.say('pOrder', 'no').then(function () { K.remind('p18Title'); }); },
            onInside: function () { return K.say('p18Inside', 'no').then(function () { K.remind('p18Title'); }); }
          });
        }).then(function (r) { s.lines = r.lines; });
      },
      function () { return s.sum.total(38); },
      function () { return K.handOver(); },

      /* ---- 25: the perimeter is 38 cm ----------------------------------------- */
      function () {
        var card = K.onPhrase('p25So', 'the perimeter of this', function () {
          s.card = C.idea(C.centreOf(s.sum.el).x + 16, C.bottomOf(s.sum.el) + 18, 'cardP38', { w: 380, anchor: 'top' });
          return anim(B.cardIn(s.card));
        });
        return K.say('p25So', null, function () {
          return anim(B.partPulse(s.lines.filter(Boolean), 1));
        }).then(function () { return card; });
      },
      function () { K.celebrate(); return K.handOver(); }
    ]);
  }

  global.Pages.addSection({
    name: 'perimeter',
    scenes: [
      { name: 'the boundary', play: playBoundary },
      { name: 'perimeter', play: playPerimeter }
    ],
    build: function () { g = document.getElementById('figPer'); },
    parts: function () { return g ? [g] : []; },
    reset: function () { if (g) g.textContent = ''; }
  });
})(window);
