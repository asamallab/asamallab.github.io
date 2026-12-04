/* =====================================================================
   Research Videos carousel + popup player (new file)
   Provides scrollVideos(), openVideo(), closeVideo() used by the
   onclick attributes in index.html. Does not touch other scripts.
   ===================================================================== */
(function () {
  'use strict';

  var track  = document.getElementById('videoTrack');
  var modal  = document.getElementById('videoModal');
  var frame  = document.getElementById('videoFrame');
  if (!track || !modal || !frame) return;

  // Keep the popup directly under <body> so position:fixed is never
  // trapped by a transformed/animated parent.
  if (modal.parentNode !== document.body) document.body.appendChild(modal);

  var section  = track.closest('.research-videos');
  var btnLeft  = section && section.querySelector('.scroll-left');
  var btnRight = section && section.querySelector('.scroll-right');
  var lastCard = null;

  /* ---------- scrolling ---------- */
  // Scroll one "page" (the visible width) left (-1) or right (+1).
  window.scrollVideos = function (direction) {
    track.scrollBy({ left: direction * track.clientWidth, behavior: 'smooth' });
  };

  // Hide an arrow when there is nothing more to scroll that way.
  function updateArrows() {
    var max = track.scrollWidth - track.clientWidth - 2;
    if (btnLeft)  btnLeft.classList.toggle('is-hidden', track.scrollLeft <= 2);
    if (btnRight) btnRight.classList.toggle('is-hidden', track.scrollLeft >= max);
  }
  track.addEventListener('scroll', updateArrows, { passive: true });
  window.addEventListener('resize', updateArrows);
  window.addEventListener('load', updateArrows);
  updateArrows();

  if (btnLeft)  btnLeft.setAttribute('aria-label', 'Previous videos');
  if (btnRight) btnRight.setAttribute('aria-label', 'Next videos');

  /* ---------- keyboard access for cards ---------- */
  Array.prototype.forEach.call(track.querySelectorAll('.video-card'), function (card) {
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');
    var title = card.querySelector('h3');
    if (title) {
      card.setAttribute('aria-label', 'Play video: ' + title.textContent.trim());
      var img = card.querySelector('img');
      if (img && !img.alt) img.alt = title.textContent.trim();
    }
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.click(); }
    });
  });

  /* ---------- popup player ---------- */
  // YouTube refuses to play embeds that arrive without a referrer
  // (Error 153), and needs these permissions to start playback.
  frame.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
  frame.setAttribute('allow',
    'accelerometer; autoplay; clipboard-write; encrypted-media; ' +
    'gyroscope; picture-in-picture; web-share');
  frame.setAttribute('allowfullscreen', '');
  frame.setAttribute('title', 'YouTube video player');

  window.openVideo = function (videoId) {
    // Opened straight from disk (file://) there is no website origin and
    // YouTube will not play the embed, so open the video on YouTube instead.
    if (location.protocol === 'file:') {
      window.open('https://www.youtube.com/watch?v=' + encodeURIComponent(videoId), '_blank', 'noopener');
      return;
    }
    lastCard = document.activeElement;
    frame.src = 'https://www.youtube.com/embed/' + encodeURIComponent(videoId) +
                '?autoplay=1&rel=0&playsinline=1';
    modal.classList.add('is-open');
    document.body.classList.add('rv-modal-open');
    var closeBtn = modal.querySelector('.close-modal');
    if (closeBtn) closeBtn.focus();
  };

  // Called from the backdrop (with event) and the × button (no event).
  // A click inside the player box itself does not close it.
  window.closeVideo = function (event) {
    if (event && event.target !== modal) return;
    modal.classList.remove('is-open');
    document.body.classList.remove('rv-modal-open');
    frame.src = '';                       // stops playback
    if (lastCard && lastCard.focus) lastCard.focus();
  };

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) window.closeVideo();
  });
})();

