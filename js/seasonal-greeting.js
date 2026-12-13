/*
 * Seasonal greeting card (homepage only, Christmas 2026).
 *
 * A small fixed card in the bottom-left corner. It is added to the page by this script and
 * sits outside the normal layout, so it never changes the size or position of anything else.
 *
 * It only appears when css/seasonal-christmas.css is active (that file sets
 * --season-greeting: on). Deleting the stylesheet's @import line in css/style.css turns it off,
 * or remove the <script src="js/seasonal-greeting.js"> line from index.html.
 *
 * Behavior: slides in about 2.5s after the page loads, slides away as soon as the visitor
 * scrolls (before the hero quote form appears at 50px), comes back at the very top, and stays
 * closed for the rest of the browser session once the visitor closes it.
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'df-christmas-greeting-dismissed';
  var SHOW_DELAY_MS = 2500;
  var SCROLL_HIDE_AT = 8; // px; the hero quote form appears at 50px

  function isDismissed() {
    try { return sessionStorage.getItem(STORAGE_KEY) === '1'; } catch (e) { return false; }
  }

  function remember() {
    try { sessionStorage.setItem(STORAGE_KEY, '1'); } catch (e) { /* private mode: just close */ }
  }

  function seasonActive() {
    return getComputedStyle(document.documentElement).getPropertyValue('--season-greeting').trim() === 'on';
  }

  // Flat, hand-drawn-style illustrations (no gradients or metallic effects)

  // Small five-point star
  function star(cls) {
    return '<svg class="xmas-card__star ' + cls + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      '<path d="M12 2.5l2.7 6.1 6.6.6-5 4.4 1.5 6.5L12 16.7l-5.8 3.4 1.5-6.5-5-4.4 6.6-.6z"/></svg>';
  }

  // Red ribbon bow; the two tails sway gently
  var BOW =
    '<svg class="xmas-card__bow" viewBox="0 0 80 46" aria-hidden="true" focusable="false">' +
      '<g class="xmas-card__tail xmas-card__tail--left">' +
        '<path d="M38.5 18.5C35 26 29.5 34 23 42.5l6.2-1.2 1.6 4.2C34.6 36 37.8 27 41 19.5z"/>' +
      '</g>' +
      '<g class="xmas-card__tail xmas-card__tail--right">' +
        '<path d="M41.5 18.5C45 26 50.5 34 57 42.5l-6.2-1.2-1.6 4.2C45.4 36 42.2 27 39 19.5z"/>' +
      '</g>' +
      '<path class="xmas-card__loop" d="M40 16.5C31 5.5 15.5 2.5 12.5 9.5 9.8 16 25 22 40 16.5z"/>' +
      '<path class="xmas-card__loop" d="M40 16.5C49 5.5 64.5 2.5 67.5 9.5 70.2 16 55 22 40 16.5z"/>' +
      '<path class="xmas-card__fold" d="M38 15.5C31 10 21 7.5 17 10.5M42 15.5C49 10 59 7.5 63 10.5"/>' +
      '<rect class="xmas-card__knot" x="35.8" y="12" width="8.4" height="9.4" rx="3.2"/>' +
    '</svg>';

  // Holly sprig for the top-left corner
  var HOLLY =
    '<svg class="xmas-card__holly" viewBox="0 0 60 44" aria-hidden="true" focusable="false">' +
      '<path class="xmas-card__leaf" d="M30 24C25 16 16 11 3 12c3 2.4 3 4.6 1 6.8 4 .2 6.2 2.4 5.2 5.6 4-1.8 7.2-1 8.4 2 3-3 7.4-3.4 12.4-2.4z"/>' +
      '<path class="xmas-card__leaf" d="M31 25c2-9 8.6-16.8 20.6-21.4-1.2 3.4 0 5.4 2.6 6.4-3.6 1.8-4.6 4.8-2.8 7.4-4.4 0-7 1.8-7.2 5-3.8-2-8-1.2-13.2 2.6z"/>' +
      '<path class="xmas-card__vein" d="M28.5 23.5C22 18 14 15 6 14M32.5 23.5C38 15 44 9.5 50.5 6"/>' +
      '<circle class="xmas-card__berry" cx="29" cy="28" r="3.6"/>' +
      '<circle class="xmas-card__berry" cx="35.6" cy="28.6" r="3.3"/>' +
      '<circle class="xmas-card__berry" cx="32" cy="33.6" r="3.1"/>' +
    '</svg>';

  function build() {
    var card = document.createElement('aside');
    card.className = 'xmas-card';
    card.setAttribute('aria-label', 'Christmas greeting from DF Cleaning');
    card.innerHTML =
      HOLLY + BOW +
      star('xmas-card__star--a') + star('xmas-card__star--b') +
      '<button type="button" class="xmas-card__close" aria-label="Close Christmas greeting">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18"/></svg>' +
      '</button>' +
      '<p class="xmas-card__eyebrow">Warm wishes from DF&nbsp;Cleaning</p>' +
      '<p class="xmas-card__title">Merry Christmas!</p>' +
      '<p class="xmas-card__message">Wishing you and your family a season filled with joy, peace, and warmth.</p>';
    return card;
  }

  function init() {
    if (!document.getElementById('home-hero')) return; // homepage only
    if (!seasonActive() || isDismissed()) return;

    var card = build();
    document.body.appendChild(card);

    var shown = false;
    var ticking = false;

    function syncScroll() {
      ticking = false;
      card.classList.toggle('is-away', window.scrollY > SCROLL_HIDE_AT);
    }

    function onScroll() {
      if (!ticking) { ticking = true; requestAnimationFrame(syncScroll); }
    }

    function close() {
      remember();
      window.removeEventListener('scroll', onScroll);
      card.classList.add('is-closing');
      card.classList.remove('is-visible');
      var done = function () { if (card.parentNode) card.parentNode.removeChild(card); };
      card.addEventListener('transitionend', done, { once: true });
      setTimeout(done, 700); // in case transitions are off (reduced motion)
    }

    card.querySelector('.xmas-card__close').addEventListener('click', close);
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
    });

    window.addEventListener('scroll', onScroll, { passive: true });
    syncScroll();

    // Two frames so the starting (off-screen) state is painted before sliding in
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        if (shown) return;
        shown = true;
        card.classList.add('is-visible');
      });
    });
  }

  function start() { setTimeout(init, SHOW_DELAY_MS); }

  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, { once: true });
})();
