/* =========================================================
   Seasonal snowfall overlay (homepage hero and Request Estimate page)

   The <video class="seasonal-snow"> elements are hidden by css/style.css and only shown by
   css/seasonal-christmas.css. If the seasonal theme is off, this script does nothing and the
   video is never downloaded (preload="none", no autoplay attribute).

   - Starts after the page has finished loading, so it never competes with the hero photo.
   - Plays only while its section is on screen and the tab is visible; otherwise paused.
   - data-snow-fade-on-scroll (homepage): fades out over the first half-screen of scrolling,
     pauses once invisible, and fades back in when scrolling back to the top.
   - Respects prefers-reduced-motion (never plays).
   - The .seasonal-snow-toggle button (visible on keyboard focus) pauses/resumes snowfall;
     the choice is remembered on both pages.
   ========================================================= */
(function () {
  const videos = document.querySelectorAll('.seasonal-snow');
  if (!videos.length) return;

  const STORAGE_KEY = 'df-snowfall';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const readPref = () => {
    try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  };
  const writePref = (value) => {
    try { localStorage.setItem(STORAGE_KEY, value); } catch (e) { /* storage unavailable */ }
  };

  const start = () => {
    videos.forEach((video) => {
      // Theme disabled (or reduced-motion CSS) hides the element: leave it untouched.
      if (getComputedStyle(video).display === 'none') return;

      const section = video.parentElement;
      const toggle = section.querySelector('.seasonal-snow-toggle');
      const fadeOnScroll = video.hasAttribute('data-snow-fade-on-scroll');

      let userOff = readPref() === 'off';
      let inView = true;
      let fade = 1;
      let failed = false;

      const update = () => {
        const off = userOff || reduceMotion.matches || failed;
        const shouldPlay = !off && inView && fade > 0.01 && !document.hidden;

        video.style.setProperty('--snow-fade', off ? '0' : fade.toFixed(3));

        if (shouldPlay && video.paused) {
          const attempt = video.play();
          if (attempt && attempt.then) {
            attempt.then(() => video.classList.add('is-playing')).catch(() => { /* blocked: stays invisible */ });
          } else {
            video.classList.add('is-playing');
          }
        } else if (!shouldPlay && !video.paused) {
          video.pause();
        }

        if (toggle) {
          toggle.textContent = userOff ? 'Play snowfall' : 'Pause snowfall';
          toggle.setAttribute('aria-pressed', String(userOff));
          toggle.hidden = reduceMotion.matches || failed;
        }
      };

      // If the video can't load, the page simply shows no snow.
      video.addEventListener('error', () => { failed = true; update(); }, true);

      if (toggle) {
        toggle.addEventListener('click', () => {
          userOff = !userOff;
          writePref(userOff ? 'off' : 'on');
          update();
        });
      }

      if ('IntersectionObserver' in window) {
        new IntersectionObserver((entries) => {
          inView = entries[0].isIntersecting;
          update();
        }).observe(section);
      }

      if (fadeOnScroll) {
        let ticking = false;
        const onScroll = () => {
          if (ticking) return;
          ticking = true;
          requestAnimationFrame(() => {
            const distance = Math.max(240, window.innerHeight * 0.5);
            fade = Math.min(1, Math.max(0, 1 - window.scrollY / distance));
            ticking = false;
            update();
          });
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll, { passive: true });
        onScroll();
      }

      document.addEventListener('visibilitychange', update);
      if (reduceMotion.addEventListener) reduceMotion.addEventListener('change', update);

      update();
    });
  };

  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, { once: true });
})();
