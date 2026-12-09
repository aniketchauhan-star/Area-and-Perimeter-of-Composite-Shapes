/* ==========================================================================
 * welcome.js -- the welcome page
 * --------------------------------------------------------------------------
 * Welcome.show(onPlay) puts the page up; a tap on Play fades it away and
 * calls onPlay as the fade begins, so the lesson comes up through it.
 *
 * Two things move on the page, both on ONE canvas over the picture and both
 * time-based (requestAnimationFrame, delta time):
 *
 *   SNOW   flakes of three depths. Near ones are big, quick and soft, far
 *          ones small, slow and faint; each sways as it falls. Positions are
 *          kept as fractions of the picture, so a resize needs no re-seeding.
 *   STARS  the night sky's twinkling stars (js/sky.js, shared with the
 *          board's own sky), over the open sky above and beside the title.
 *
 * The Play button pops in and breathes (gsap, transform and opacity only).
 *
 * prefers-reduced-motion: one still frame of snow and stars, no loops.
 * Clean-up: hide() stops the loop and the observer, kills the timelines and
 * removes the page.
 *
 * Load order: after js/vendor/gsap.min.js and js/sky.js, before js/script.js.
 * ========================================================================== */
(function (global) {
  'use strict';

  var TAU = Math.PI * 2;

  /* the picture is 1670 x 942; every place below is in its own pixels */
  var PIC_W = 1670;
  var PIC_H = 942;

  var SNOW_COUNT = 150;
  var DPR_CAP = 1.5;

  /* ---- the sky's stars: where they may be, and the ones with a place of their own */
  var SKY = {
    w: PIC_W, h: PIC_H, seed: 20261210, minGap: 34,
    keepOut: [                                            /* x0, x1, y0, y1 */
      [255, 1435, 160, 445],                              /* the title */
      [0, 150, 85, 170],                                  /* the clouds ... */
      [1490, 1670, 45, 130],
      [100, 310, 250, 300],
      [1390, 1570, 245, 300],
      [0, 120, 195, 942],                                 /* the trees */
      [1590, 1670, 140, 942]
    ],
    fixed: [                                              /* the stars of the first picture */
      [562, 22, 15, 'big'], [655, 43, 11], [295, 68, 10], [126, 48, 9], [232, 92, 8],
      [397, 107, 9], [270, 153, 8], [183, 160, 8], [1036, 138, 9], [1287, 86, 9],
      [1400, 65, 8]
    ],
    fill: [[10, 1660, 8, 288, 72, 1.35]]                  /* thicker at the top */
  };

  var el = {};
  var ctx = null;
  var W = 0, H = 0, dpr = 1;
  var flakes = [], stars = [];
  var flakeSprite = null;
  var raf = 0, last = 0, clock = 0;
  var still = false;
  var ro = null;
  var tl = null, pulse = null, glow = null;
  var shown = false, gone = false;

  function rand(a, b) { return a + Math.random() * (b - a); }
  function reduced() { return !!(global.Motion && global.Motion.reducedMotion()); }

  /* ---- the cast ------------------------------------------------------------- */

  function seedSnow() {
    flakes = [];
    for (var i = 0; i < SNOW_COUNT; i++) {
      var depth = Math.pow(Math.random(), 1.6);          /* most are far */
      flakes.push({
        x: Math.random(),
        y: Math.random(),
        d: depth,
        r: 1.3 + 4.4 * depth,                            /* px at the picture's own size */
        v: 26 + 70 * depth,                              /* px per second, likewise */
        a: 0.35 + 0.6 * depth,
        sway: 6 + 22 * depth,                            /* px */
        freq: rand(0.4, 1.1),
        ph: rand(0, TAU)
      });
    }
  }

  /* ---- sizing ---------------------------------------------------------------- */

  function size() {
    /* the stage only ever moves by translate, so its layout box is its size */
    W = Math.max(1, Math.round(el.stage.clientWidth));
    H = Math.max(1, Math.round(el.stage.clientHeight));
    dpr = Math.min(global.devicePixelRatio || 1, DPR_CAP);
    el.canvas.width = Math.round(W * dpr);
    el.canvas.height = Math.round(H * dpr);
    if (still && ctx) paint(0);
  }

  /* ---- drawing --------------------------------------------------------------- */

  function drawSnow(dt) {
    var k = W / PIC_W;
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      if (dt) {
        f.y += (f.v * k * dt) / H;
        if (f.y > 1.03) { f.y = -0.03; f.x = Math.random(); }
      }
      var px = (f.x + 0.012 * f.d) * W + Math.sin(clock * f.freq + f.ph) * f.sway * k;
      var py = f.y * H;
      var s = f.r * k * 2;
      ctx.globalAlpha = f.a;
      ctx.drawImage(flakeSprite, px - s, py - s, s * 2, s * 2);
    }
    ctx.globalAlpha = 1;
  }

  function paint(dt) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    Sky.draw(ctx, W, H, clock, stars, PIC_W);
    drawSnow(dt);
  }

  /* ---- the loop -------------------------------------------------------------- */

  function tick(now) {
    raf = global.requestAnimationFrame(tick);
    var dt = Math.min(0.05, (now - last) / 1000);        /* a long pause is one short step */
    last = now;
    clock += dt;
    paint(dt);
  }

  /* ---- the button -------------------------------------------------------------- */

  function buttonIn() {
    var pop = el.play.querySelector('.welcome__pop');
    if (reduced()) { gsap.set(el.glow, { opacity: 0.7 }); return; }
    el.play.style.willChange = 'transform';
    gsap.set(pop, { scale: 0, opacity: 0, transformOrigin: '50% 50%' });
    tl = gsap.timeline({ delay: 0.25 });
    tl.to(pop, { scale: 1, opacity: 1, duration: 0.7, ease: 'back.out(1.8)' });
    tl.add(function () {
      pulse = gsap.to(pop, { scale: 1.06, duration: 0.9, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      glow = gsap.to(el.glow, { opacity: 1, scale: 1.22, duration: 0.9, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    });
  }

  /* ---- coming and going ------------------------------------------------------- */

  function show(onPlay) {
    if (shown) return;
    shown = true;
    el.root = document.getElementById('welcome');
    el.stage = document.getElementById('welcomeStage');
    el.canvas = document.getElementById('welcomeFx');
    el.play = document.getElementById('welcomePlay');
    el.glow = el.play.querySelector('.welcome__glow');
    ctx = el.canvas.getContext('2d');
    el.root.hidden = false;

    flakeSprite = Sky.softDot();
    seedSnow();
    stars = Sky.layout(SKY);
    still = reduced();
    size();
    if (global.ResizeObserver) { ro = new ResizeObserver(size); ro.observe(el.stage); }
    else global.addEventListener('resize', size);

    if (still) {
      clock = 1.3;
      paint(0);
    } else {
      last = performance.now();
      raf = global.requestAnimationFrame(tick);
    }
    buttonIn();

    el.play.addEventListener('click', function () {
      if (gone) return;
      gone = true;
      el.play.disabled = true;
      if (global.Beats) global.Beats.sfx('click');
      if (onPlay) onPlay();
      leave();
    });
  }

  /* the page fades away (ease-in: it is leaving) with a small press first */
  function leave() {
    var pop = el.play.querySelector('.welcome__pop');
    if (tl) tl.kill();
    if (pulse) pulse.kill();
    if (glow) glow.kill();
    if (reduced()) { hide(); return; }
    gsap.timeline({ onComplete: hide })
      .to(pop, { scale: 0.9, duration: 0.12, ease: 'power2.out' })
      .to(el.root, { opacity: 0, duration: 0.6, ease: 'power2.in' }, '>');
  }

  function hide() {
    if (raf) global.cancelAnimationFrame(raf);
    raf = 0;
    if (ro) ro.disconnect();
    else global.removeEventListener('resize', size);
    ro = null;
    gsap.killTweensOf([el.root, el.glow, el.play.querySelector('.welcome__pop')]);
    el.play.style.willChange = '';
    el.root.hidden = true;
    ctx = null;
    flakes = []; stars = [];
  }

  global.Welcome = { show: show, hide: hide };
})(window);
