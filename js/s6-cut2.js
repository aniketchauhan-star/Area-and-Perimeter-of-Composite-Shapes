/* ==========================================================================
 * s6-cut2.js -- practice: the same shape cut the other way (storyboard 40-46)
 *   40  the shape back in one piece: join the glowing points (H to C)
 *   41  two rectangles: tap the top one
 *   42  its area? 20 / 18 / 9 cm2
 *   43  "5 x 4 = 20 cm2" in it: tap the bottom one
 *   44  its area? 50 / 30 / 15 cm2
 *   45  "10 x 5 = 50 cm2" in it: the whole shape? 70 / 30 / 38 cm2
 *   46  the card: cut vertically 45 + 25 = 70, cut horizontally 20 + 50 = 70
 * ========================================================================== */
(function (global) {
  'use strict';

  var K = global.Pages.kit, G = global.Geo, B = global.Beats, M = global.Motion, Flow = global.Flow, C = global.Comp;
  function T(k, r) { return global.T(k, r); }
  function anim(a) { return Flow.anim(a); }

  var g = null;
  var FRAME = [150, 82, 30];

  /* A row of the card: "45 + 25 = 70 cm2", its total in a span of its own. */
  function sumRow(host, a, b, n) {
    var r = K.h('div', 'plate__row', host);
    var hot = C.markUp(r, T('exprSumEq', { a: a, b: b, n: n }), [{ s: T('unitCm2', { n: n }), cls: 'hot' }]);
    return { row: r, total: hot[0] };
  }

  function play() {
    var s, L;
    return K.seq([
      K.wipeBoard,

      /* ---- 40: one piece again; join the points --------------------------------------- */
      function () {
        s = C.areaL(g, C.frame(FRAME[0], FRAME[1], FRAME[2]));
        L = s.L;
        K.quiet(K.tag('tagPractice'));
        var pts = K.onPhrase('a40Again', 'Join the glowing', function () {
          return s.points(L.H, L.C).then(function (d) { s.pair = d; });
        });
        return K.say('a40Again', null, function () { return s.show(true); }).then(function () { return pts; });
      },
      function () {
        return K.turn(function () {
          return C.joinPoints(s.pair[0].g.parentNode, s.pair[0], s.pair[1], {
            onWrong: function () { return K.say('a33Wrong', 'no').then(function () { K.remind('a40Title'); }); }
          });
        });
      },
      function () { return s.cut(s.pair, 'h'); },

      /* ---- 41: tap the top rectangle ---------------------------------------------------- */
      function () {
        var split = K.onPhrase('a41Tap', 'Now we have', function () { return s.split('h'); });
        return K.say('a41Tap').then(function () { return split; });
      },
      function () {
        return K.turn(function () {
          return C.tapPart({
            right: s.pp[0], wrong: s.pp[1],
            onWrong: function () { return K.say('a41Wrong', 'no').then(function () { K.remind('a41Title'); }); }
          });
        });
      },

      /* ---- 42: the top rectangle's area ---------------------------------------------- */
      function () {
        s.back = C.focusPart(s.pp[0], s.pp[1]);
        s.q = C.question({ title: 'qShape', values: [20, 18, 9], right: 0,
                           wrongs: { 1: 'wPerimLB', 2: 'a42Wrong9' }, remind: 'a42Title' });
        return K.say('a42Ask', null, function () { return s.q.show(); });
      },
      function () { return s.q.ask(); },
      function () {
        var c = s.pp[0].centre();
        K.burstAt(c.x, c.y);
        return K.say('a42Right', 'yes', function () { return s.back(); });
      },
      function () { return K.handOver(); },

      /* ---- 43: "5 x 4 = 20 cm2"; tap the bottom rectangle ------------------------------- */
      function () {
        var written = K.onPhrase('a43Tap', 'The top rectangle', function () {
          s.topWords = C.areaText(s.words, s.pp[0].centre(), 5, 4, 20);
          return anim(B.labelsIn(s.topWords, 0.2));
        });
        return K.say('a43Tap', null, function () { return s.q.away(); }).then(function () { return written; });
      },
      function () {
        return K.turn(function () {
          return C.tapPart({
            right: s.pp[1], wrong: s.pp[0],
            onWrong: function () { return K.say('a43Wrong', 'no').then(function () { K.remind('a43Title'); }); }
          });
        });
      },

      /* ---- 44: the bottom rectangle's area ------------------------------------------- */
      function () {
        s.back = C.focusPart(s.pp[1], s.pp[0]);
        s.q = C.question({ title: 'qShape', values: [50, 30, 15], right: 0,
                           wrongs: { 1: 'wPerimLB', 2: 'a44Wrong15' }, remind: 'a44Title' });
        return K.say('a44Ask', null, function () { return s.q.show(); });
      },
      function () { return s.q.ask(); },
      function () {
        var c = s.pp[1].centre();
        K.burstAt(c.x, c.y);
        return K.say('a44Right', 'yes', function () { return s.back(); });
      },
      function () { return K.handOver(); },

      /* ---- 45: the whole shape ------------------------------------------------------------ */
      function () {
        return K.say('a38Ask', null, function () {
          return K.seq([
            function () { return s.q.away(); },
            function () {
              s.botWords = C.areaText(s.words, s.pp[1].centre(), 10, 5, 50, { one: true });
              s.q = C.question({ title: 'qWhole', values: [70, 30, 38], right: 0,
                                 wrongs: { 1: 'wSubtracted', 2: 'wPerimAdd' }, remind: 'a38Title' });
              return Promise.all([anim(B.labelsIn(s.botWords)), s.q.show()]);
            }
          ]);
        });
      },
      function () { return s.q.ask(); },
      function () {
        K.burstAt(L.C.x, L.C.y + 40);
        return K.say('a45Right', 'yes');
      },
      function () { return K.handOver(); },

      /* ---- 46: the same area, whichever way we cut ---------------------------------------- */
      function () {
        var out = s.q.away();
        var card = K.piece('plate', 720, 212);
        var v = K.h('div', 'plate__head', card);
        v.textContent = T('lblCutVColon');
        var vRow = sumRow(card, 45, 25, 70);
        var hHead = K.h('div', 'plate__head plate__head--gap', card);
        hHead.textContent = T('lblCutHColon');
        var hRow = sumRow(card, 20, 50, 70);
        M.set([v, vRow.row, hHead, hRow.row], { opacity: 0 });
        var cutH = K.onPhrase('a46Same', 'Cut the other way', function () {
          return anim(B.rowIn(hHead)).then(function () { return anim(B.rowIn(hRow.row)); });
        });
        var both = K.onPhrase('a46Same', 'Both give 70', function () {
          return cutH.then(function () { return anim(B.glowText([vRow.total, hRow.total], 2)); });
        });
        return K.say('a46Same', null, function () {
          return K.seq([
            function () { return out; },
            function () { return anim(B.cardIn(card)); },
            function () { return anim(B.rowIn(v)); },
            function () { return anim(B.rowIn(vRow.row)); }
          ]);
        }).then(function () { return Promise.all([cutH, both]); });
      },
      function () { K.celebrate(); return K.handOver(); }
    ]);
  }

  global.Pages.addSection({
    name: 'cut2',
    scenes: [{ name: 'practice: cut horizontally', play: play }],
    build: function () { g = document.getElementById('figCut2'); },
    parts: function () { return g ? [g] : []; },
    reset: function () { if (g) g.textContent = ''; }
  });
})(window);
