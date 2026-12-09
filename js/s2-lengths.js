/* ==========================================================================
 * s2-lengths.js -- finding the missing lengths (storyboard slides 6-13)
 * The figure stands in the middle; each asked length is a question mark
 * on the figure that turns into a dropdown when its turn comes.
 *   lengths L       6  the rectangle-and-square shape: 9, 10 and 5 cm, two
 *                      question marks
 *                   7  the rectangle's width (10 - 5)
 *                   8  the part of the rectangle above the square (9 - 5)
 *                   9  well done: every length glows
 *   border          10 a square cut out of a 15 x 10 rectangle
 *                   11 the border on the right (15 - 3 - 6)
 *                   12 the border at the bottom (10 - 2 - 6)
 *                   13 well done: the border glows all the way round
 * ========================================================================== */
(function (global) {
  'use strict';

  var K = global.Pages.kit, G = global.Geo, B = global.Beats, M = global.Motion, Flow = global.Flow, W = global.W, C = global.Comp;
  var P = G.P;
  function T(k, r) { return global.T(k, r); }
  function anim(a) { return Flow.anim(a); }

  var g = null;

  function opts(list) {
    return list.map(function (n) { return { key: 'o' + n, text: T('unitCm', { n: n }) }; });
  }
  /* A question mark on the figure turned into a dropdown in its place:
     anchored at the mark's own point, the mark faded away under it. */
  function dropdownAt(label, anchor, o, put) {
    var at = label.at;
    put = put || {};
    var spot = K.piece('dd-spot' + (put.cls ? ' ' + put.cls : ''), at.x, at.y + (put.dy || 0), { anchor: anchor });
    var dd = W.dropdown(spot, o);
    M.set(spot, { opacity: 0 });
    return {
      dd: dd, spot: spot,
      show: function () {
        return Promise.all([anim(B.fadeTo([label], 0, 0.25)), anim(B.cardIn(spot))]);
      }
    };
  }
  function wrongSay(map, remindKey) {
    return function (key) {
      return K.say(map[key], 'no').then(function () { K.remind(remindKey); });
    };
  }
  /* A length "flashing": its line breathes and its words glow. */
  function flash(m) {
    return Promise.all([anim(B.partPulse([m.line], 1)), anim(B.glowText([m.label], 1))]);
  }
  function flashes(list) {
    return K.seq(list.map(function (m) { return function () { return flash(m); }; }));
  }

  /* ======================================================================
   * Slides 6-9 -- the rectangle and the square
   * ====================================================================== */
  function playL() {
    var s = {};
    var L = C.L(C.frame(350, 82, 30));
    return K.seq([
      K.wipeBoard,

      /* ---- 6: the shape, its lengths, two question marks ---------------------- */
      function () {
        K.quiet(K.tag('tagLengths'));
        s.shape = G.poly(g, L.pts, { tone: 'is-ice' });
        s.m = C.measuresL(g, L, { topText: T('qMark'), stepText: T('qMark') });
        s.m.top.label.classList.add('is-ask');
        s.m.step.label.classList.add('is-ask');
        var drawn = K.onPhrase('m6Find', 'This composite shape', function () {
          return anim(B.drawPoly(s.shape, { time: 1.2 }));
        });
        var lengths = K.onPhrase('m6Find', 'Find the missing', function () {
          return K.seq([
            function () { return anim(B.measureIn(s.m.left)); },
            function () { return anim(B.measureIn(s.m.bottom)); },
            function () { return anim(B.measureIn(s.m.side)); },
            function () { return Promise.all([anim(B.measureIn(s.m.top)), anim(B.measureIn(s.m.step))]); },
            function () { return anim(B.markPulse([s.m.top.label, s.m.step.label], 2)); }
          ]);
        });
        return K.say('m6Find').then(function () { return Promise.all([drawn, lengths]); });
      },

      /* ---- 7: the width of the rectangle -------------------------------------- */
      function () {
        s.d1 = dropdownAt(s.m.top.label, 'centre', {
          options: opts([10, 5, 15]), right: 'o5', placeholder: T('qMark'), openOnAsk: true, openDelay: 200,
          onWrong: wrongSay({ o10: 'm7Wrong10', o15: 'm7Wrong15' }, 'm7Ask')
        }, { dy: -12 });
        return K.say('m7Ask', null, function () {
          return K.seq([
            function () { return s.d1.show(); },
            function () { return flashes([s.m.bottom, s.m.side]); }
          ]);
        });
      },
      function () { return K.turn(function () { return s.d1.dd.ask(); }); },
      function () {
        K.burstAt(s.m.top.label.at.x, s.m.top.label.at.y);
        return K.say('m7Right', 'yes', function () { return anim(B.partPulse([s.m.top.line], 2)); });
      },
      function () { return K.handOver(); },

      /* ---- 8: the part of the rectangle above the square ---------------------- */
      function () {
        s.d2 = dropdownAt(s.m.step.label, 'left', {
          options: opts([9, 14, 4]), right: 'o4', placeholder: T('qMark'), openOnAsk: true, openDelay: 200,
          onWrong: wrongSay({ o9: 'm8Wrong9', o14: 'm8Wrong14' }, 'm8Ask')
        });
        return K.say('m8Ask', null, function () {
          return K.seq([
            function () { return s.d2.show(); },
            function () { return flashes([s.m.left, s.m.side]); }
          ]);
        });
      },
      function () { return K.turn(function () { return s.d2.dd.ask(); }); },
      function () {
        K.burstAt(s.m.step.label.at.x + 60, s.m.step.label.at.y);
        return K.say('m8Right', 'yes', function () { return anim(B.partPulse([s.m.step.line], 2)); });
      },
      function () { return K.handOver(); },

      /* ---- 9: well done -------------------------------------------------------- */
      function () {
        K.celebrate();
        return K.say('m9Done', 'yes', function () {
          var lines = s.m.list.map(function (x) { return x.line; });
          var words = [s.m.left.label, s.m.bottom.label, s.m.side.label];
          return Promise.all([
            anim(B.partPulse(lines, 2)),
            anim(B.glowText(words, 2)),
            anim(B.cardLit(s.d1.spot, 2.2)),
            anim(B.cardLit(s.d2.spot, 2.2))
          ]);
        });
      },
      function () { return K.handOver(); }
    ]);
  }

  /* ======================================================================
   * Slides 10-13 -- the border round a cut-out square
   * ====================================================================== */
  function playBorder() {
    var s = {};
    var f = C.frame(325, 80, 28);
    var O = [f(0, 0), f(15, 0), f(15, 10), f(0, 10)];
    var I = [f(3, 2), f(9, 2), f(9, 8), f(3, 8)];
    var midY = f(0, 5).y, midX = f(6, 0).x;
    return K.seq([
      K.wipeBoard,

      /* ---- 10: the rectangle, the square cut out, the lengths ----------------- */
      function () {
        K.quiet(K.tag('tagLengths'));
        s.big = G.poly(g, O, { tone: 'is-ice' });
        s.white = G.poly(g, I, { tone: 'is-white' });
        s.hollow = C.hollow(g, O, I, { tone: 'is-ice' });
        s.piece = G.poly(g, I, { tone: 'is-ice', cls: 'is-dashed' });
        s.m15 = G.measure(g, O[0], O[1], { off: -26, text: T('unitCm', { n: 15 }), gap: 20 });
        s.m10 = G.measure(g, O[0], O[3], { off: 30, text: T('unitCm', { n: 10 }), gap: 12, anchor: 'end' });
        s.m3 = C.dim(g, P(O[0].x, midY), P(I[0].x, midY), { text: T('unitCm', { n: 3 }), at: P((O[0].x + I[0].x) / 2, midY - 18) });
        s.m2 = C.dim(g, P(midX, O[0].y), P(midX, I[0].y), { text: T('unitCm', { n: 2 }), at: P(midX + 12, (O[0].y + I[0].y) / 2), anchor: 'start' });
        s.m6 = C.dim(g, P(I[0].x, f(0, 7.3).y), P(I[1].x, f(0, 7.3).y), { text: T('unitCm', { n: 6 }), at: P(midX, f(0, 7.3).y - 18) });
        s.qR = C.dim(g, P(I[1].x, midY), P(O[1].x, midY), { text: T('qMark'), ask: true, at: P((I[1].x + O[1].x) / 2, midY - 20) });
        s.qB = C.dim(g, P(midX, I[2].y), P(midX, O[2].y), { text: T('qMark'), ask: true, at: P(midX + 14, (I[2].y + O[2].y) / 2), anchor: 'start' });
        var drawn = K.onPhrase('m10Find', 'A square is cut out', function () {
          return K.seq([
            function () { return anim(B.drawPoly(s.big, { time: 1.1 })); },
            function () { M.set(s.piece.fill, { opacity: 1 }); return anim(B.drawDotted(s.piece.edge, 0.8)); },
            function () {
              M.set([s.white.fill, s.hollow.fill, s.hollow.edge, s.hollow.hole], { opacity: 1 });
              M.set([s.big.fill, s.big.edge], { opacity: 0 });
              return anim(B.fadeTo([s.piece.g], 0, 0.6));
            }
          ]);
        });
        var lengths = K.onPhrase('m10Find', 'Find the missing', function () {
          return K.seq([
            function () { return anim(B.measureIn(s.m15)); },
            function () { return anim(B.measureIn(s.m10)); },
            function () { return anim(B.measureIn(s.m3)); },
            function () { return anim(B.measureIn(s.m2)); },
            function () { return anim(B.measureIn(s.m6)); },
            function () { return Promise.all([anim(B.measureIn(s.qR)), anim(B.measureIn(s.qB))]); },
            function () { return anim(B.markPulse([s.qR.label, s.qB.label], 2)); }
          ]);
        });
        return K.say('m10Find').then(function () { return Promise.all([drawn, lengths]); });
      },

      /* ---- 11: the border on the right ---------------------------------------- */
      function () {
        s.d1 = dropdownAt(s.qR.label, 'centre', {
          options: opts([12, 6, 9]), right: 'o6', placeholder: T('qMark'), openOnAsk: true, openDelay: 200,
          onWrong: wrongSay({ o12: 'm11Wrong12', o9: 'm11Wrong9' }, 'm11Ask')
        }, { dy: -6, cls: 'is-small' });
        return K.say('m11Ask', null, function () {
          return K.seq([
            function () { return s.d1.show(); },
            function () { return flashes([s.m15, s.m3, s.m6]); }
          ]);
        });
      },
      function () { return K.turn(function () { return s.d1.dd.ask(); }); },
      function () {
        K.burstAt(s.qR.label.at.x, s.qR.label.at.y);
        return K.say('m11Right', 'yes', function () { return anim(B.partPulse([s.qR.line], 2)); });
      },
      function () { return K.handOver(); },

      /* ---- 12: the border at the bottom --------------------------------------- */
      function () {
        s.d2 = dropdownAt(s.qB.label, 'left', {
          options: opts([8, 4, 2]), right: 'o2', placeholder: T('qMark'), openOnAsk: true, openDelay: 200, up: true,
          onWrong: wrongSay({ o8: 'm12Wrong8', o4: 'm12Wrong4' }, 'm12Ask')
        }, { cls: 'is-small' });
        return K.say('m12Ask', null, function () {
          return K.seq([
            function () { return s.d2.show(); },
            function () { return flashes([s.m10, s.m2, s.m6]); }
          ]);
        });
      },
      function () { return K.turn(function () { return s.d2.dd.ask(); }); },
      function () {
        K.burstAt(s.qB.label.at.x + 60, s.qB.label.at.y);
        return K.say('m12Right', 'yes', function () { return anim(B.partPulse([s.qB.line], 2)); });
      },
      function () { return K.handOver(); },

      /* ---- 13: well done: the border glows all the way round ------------------ */
      function () {
        K.celebrate();
        return K.say('m13Done', 'yes', function () {
          return Promise.all([
            anim(B.partPulse([s.hollow.edge, s.hollow.hole], 2)),
            anim(B.holdClass([s.hollow.g], 'is-soft', 2.2))
          ]);
        });
      },
      function () { return K.handOver(); }
    ]);
  }

  global.Pages.addSection({
    name: 'lengths',
    scenes: [
      { name: 'missing lengths', play: playL },
      { name: 'border lengths', play: playBorder }
    ],
    build: function () { g = document.getElementById('figLen'); },
    parts: function () { return g ? [g] : []; },
    reset: function () { if (g) g.textContent = ''; }
  });
})(window);
