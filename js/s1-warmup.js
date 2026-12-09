/* ==========================================================================
 * s1-warmup.js -- the warm-up (storyboard slides 2-5)
 * --------------------------------------------------------------------------
 *   (The title and Start are the welcome page now: js/welcome.js.)
 *   join    2  a rectangle and a square; the square is dragged onto its
 *              dashed place beside the rectangle
 *           3  the line between them fades: one composite shape; the
 *              definition card comes up from below
 *   remove  4  a smaller rectangle is lifted out of a big one
 *           5  the hollow shape is a composite shape too; its card
 * ========================================================================== */
(function (global) {
  'use strict';

  var K = global.Pages.kit, G = global.Geo, B = global.Beats, M = global.Motion, Flow = global.Flow, C = global.Comp;
  var P = G.P;
  function T(k, r) { return global.T(k, r); }
  function anim(a) { return Flow.anim(a); }

  var gWarm = null;

  /* ======================================================================
   * Slides 2-3 -- a square joined to a rectangle
   * ====================================================================== */
  var KW = 26;                                   /* units a cm */
  function playJoin() {
    var s = {};
    var f = C.frame(290, 40, KW);                /* the rectangle's top-left */
    var Lw = C.L(f);
    var HOME = 280;                              /* the square waits this far right of its place */
    var sqHome = Lw.sq.map(function (p) { return P(p.x + HOME, p.y); });
    return K.seq([
      K.wipeBoard,

      /* ---- 2: drag the square and join it to the rectangle ------------------ */
      function () {
        K.quiet(K.tag('tagWarm'));
        s.rect = G.poly(gWarm, Lw.rect, { tone: 'is-ice' });
        s.ghost = G.poly(gWarm, Lw.sq, { cls: 'is-ghost' });
        s.mover = G.el('g', {}, gWarm);
        s.sq = G.poly(s.mover, sqHome, { tone: 'is-ice' });
        var rect = K.onPhrase('w2Join', 'a rectangle', function () { return anim(B.drawPoly(s.rect, { time: 1.0 })); });
        var sq = K.onPhrase('w2Join', 'a square', function () { return anim(B.drawPoly(s.sq, { time: 0.9 })); });
        var place = K.onPhrase('w2Join', 'join it', function () { return anim(B.showPoly(s.ghost, 0.5)); });
        return K.say('w2Join').then(function () { return Promise.all([rect, sq, place]); });
      },
      function () {
        return K.turn(function () {
          return C.dragSnap({
            piece: s.sq, mover: s.mover, ghost: s.ghost, to: { x: -HOME, y: 0 },
            onWrong: function () {
              return K.say('w2Wrong', 'no').then(function () { K.remind('w2Drag'); });
            }
          });
        }).then(function (r) { s.drag = r; });
      },
      function () {
        var c = G.centroid(Lw.sq);
        if (!s.drag.auto) K.burstAt(c.x, c.y - 20);
        B.sfx('correct');
        return K.say('w2Right', 'yes', function () { return anim(B.fadeTo([s.ghost.g], 0, 0.3)); });
      },
      function () { return K.handOver(); },

      /* ---- 3: one composite shape ------------------------------------------- */
      function () {
        s.cmover = G.el('g', {}, gWarm);
        s.comp = G.poly(s.cmover, Lw.pts, { tone: 'is-ice' });
        /* the same fill, so only the outline changes: the join fades away */
        var joined = K.onPhrase('w3Composite', 'now joined', function () {
          M.set([s.comp.fill], { opacity: 1 });
          M.set([s.rect.fill, s.sq.fill], { opacity: 0 });
          return Promise.all([
            anim(B.fadeIn([s.comp.edge], 0.7)),
            anim(B.fadeTo([s.rect.edge, s.sq.edge], 0, 0.7))
          ]);
        });
        var named = K.onPhrase('w3Composite', 'This is a composite shape', function () {
          return Promise.all([
            anim(B.slideGroup(s.cmover, 80, 0, 0.8)),
            anim(B.holdClass([s.comp.g], 'is-soft', 1.6))
          ]);
        });
        var card = K.onPhrase('w3Composite', 'A composite shape is made', function () {
          s.card = C.idea(500, 338, 'cardJoin', { wide: true });
          return anim(B.ruleIn(s.card));
        });
        return K.say('w3Composite').then(function () { return Promise.all([joined, named, card]); });
      },
      function () { return K.handOver(); }
    ]);
  }

  /* ======================================================================
   * Slides 4-5 -- a rectangle taken out of the middle
   * ====================================================================== */
  function playRemove() {
    var s = {};
    var O = [P(320, 34), P(680, 34), P(680, 256), P(320, 256)];
    var I = [P(368, 82), P(632, 82), P(632, 208), P(368, 208)];
    return K.seq([
      K.wipeBoard,

      /* ---- 4: take out a smaller rectangle ------------------------------------ */
      function () {
        K.quiet(K.tag('tagWarm'));
        s.big = G.poly(gWarm, O, { tone: 'is-ice' });
        s.white = G.poly(gWarm, I, { tone: 'is-white' });
        s.hollow = C.hollow(gWarm, O, I, { tone: 'is-ice' });
        s.lift = G.el('g', {}, gWarm);
        s.piece = G.poly(s.lift, I, { tone: 'is-ice', cls: 'is-dashed' });
        var big = K.onPhrase('w4Remove', 'a big rectangle', function () { return anim(B.drawPoly(s.big, { time: 1.2 })); });
        var out = K.onPhrase('w4Remove', 'a smaller rectangle', function () {
          return K.seq([
            function () {
              M.set(s.piece.fill, { opacity: 0 });
              return anim(B.drawDotted(s.piece.edge, 0.9));
            },
            function () { return anim(B.partPulse([s.piece.edge], 2)); }
          ]);
        });
        return K.say('w4Remove').then(function () { return Promise.all([big, out]); });
      },
      function () {
        /* the piece is lifted out: underneath, the white hole */
        var c = G.centroid(I);
        M.set([s.white.fill, s.hollow.fill, s.hollow.edge, s.hollow.hole, s.piece.fill], { opacity: 1 });
        M.set([s.big.fill, s.big.edge], { opacity: 0 });
        return K.seq([
          function () {
            s.piece.g.classList.add('is-lifted');
            return anim(B.moveGroup(s.piece.g, { scale: 1.05 }, 0.35, 'power2.out', c.x + ' ' + c.y));
          },
          function () {
            return Promise.all([
              anim(B.moveGroup(s.lift, { x: 300, y: -40 }, 0.9, 'power2.in')),
              anim(B.fadeTo([s.lift], 0, 0.9))
            ]);
          }
        ]);
      },
      function () { return K.handOver(); },

      /* ---- 5: this is also a composite shape ---------------------------------- */
      function () {
        var glow = K.onPhrase('w5Also', 'This is also', function () {
          return anim(B.partPulse([s.hollow.edge, s.hollow.hole], 1));
        });
        var card = K.onPhrase('w5Also', 'can also be made', function () {
          s.card = C.idea(500, 340, 'cardRemove', { wide: true });
          return anim(B.ruleIn(s.card));
        });
        return K.say('w5Also').then(function () { return Promise.all([glow, card]); });
      },
      function () { return K.handOver(); }
    ]);
  }

  global.Pages.addSection({
    name: 'warmup',
    scenes: [
      { name: 'join shapes', play: playJoin },
      { name: 'remove a shape', play: playRemove }
    ],
    build: function () {
      gWarm = document.getElementById('figWarm');
    },
    parts: function () { return [gWarm].filter(Boolean); },
    reset: function () {
      if (gWarm) gWarm.textContent = '';
    }
  });
})(window);
