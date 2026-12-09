/* ==========================================================================
 * script.js -- the lesson starts
 * --------------------------------------------------------------------------
 * Once the words are loaded the welcome page is shown (js/welcome.js: the
 * title, snow, stars and Play). Play fades it away and the board fades up,
 * and the lesson runs from the warm-up. The chimes and any recorded
 * voice-over are fetched as it begins.
 *
 * Play again (the end screen) runs the lesson again from the warm-up.
 *
 * Load order: last, after every section file (devnav.js, the dev bar, may
 * follow it).
 * ========================================================================== */
(function () {
  'use strict';

  var lesson = document.getElementById('lesson');
  var begun = false;

  /* The stars in the sky behind the board, in bg.png's own pixels. The board
     hides most of the sky, so the stars crowd the strip above it and the
     margins round its frame; the keep-out boxes are the picture's clouds and
     trees. */
  var BOARD_SKY = {
    w: 1672, h: 941, seed: 1210, minGap: 30,
    keepOut: [
      [0, 160, 85, 172], [1490, 1672, 48, 126], [1340, 1570, 205, 285],
      [1170, 1345, 282, 322], [120, 312, 258, 306], [0, 235, 205, 941],
      [1470, 1672, 150, 941], [1320, 1672, 330, 941], [100, 175, 318, 941]
    ],
    fixed: [
      [300, 24, 10, 'big'], [820, 30, 9], [1250, 20, 9], [560, 46, 8],
      [1480, 34, 8], [60, 40, 8], [1620, 22, 8]
    ],
    fill: [[10, 1662, 6, 58, 34], [10, 1662, 58, 330, 46, 1.2]]
  };

  function preload() {
    var A = window.GameAudio;
    if (!A) return;
    var urls = (window.Beats ? Beats.sounds() : []).concat(window.I18n && I18n.clips ? I18n.clips() : []);
    urls.forEach(function (u) { A.load(u); });
  }

  /* The board fades up, then the lesson. Plain gsap, not Motion: the
     lesson's first scene resets Motion, which would cut this short. */
  function powerOn(done) {
    var M = window.Motion;
    var secs = M && M.reducedMotion() ? 0 : 0.8;
    gsap.fromTo(lesson, { opacity: 0 }, { opacity: 1, duration: secs, ease: 'power2.out', onComplete: done });
  }

  function begin() {
    if (begun) return;
    begun = true;
    Sky.mount(document.getElementById('sceneSky'), BOARD_SKY);
    Pages.init();
    preload();
    powerOn(function () { Pages.run(); });
  }

  document.getElementById('replayBtn').addEventListener('click', function () {
    if (window.Beats) Beats.sfx('click');
    var at = Pages.kit.sceneIndex('join shapes');
    Pages.runFrom(at < 0 ? 0 : at, 0);
  });

  /* The welcome page comes first. Play (a tap, so the browser lets sound
     start) wakes the lesson as the page fades: the board is inert until
     then, so nothing behind the welcome can be reached by Tab. */
  var scene = document.getElementById('scene');

  I18n.load(function () {
    I18n.applyStatic();
    preload();
    scene.setAttribute('inert', '');
    Welcome.show(function () {
      scene.removeAttribute('inert');
      begin();
    });
  });
})();
