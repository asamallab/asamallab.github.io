/* =====================================================================
   Research page: videos inside each research panel (new file)
   - Each .rxv-card only needs data-video="YOUTUBE_ID"; the thumbnail is
     filled in automatically.
   - Arrows appear only when a panel has more videos than fit.
   - Clicking a card plays it in a popup (same look as the homepage).
   ===================================================================== */
(function () {
  'use strict';

  var blocks = document.querySelectorAll('.rxv');
  if (!blocks.length) return;

  /* ---------- popup player (created here, styled by research-videos.css) ---------- */
  var modal = document.getElementById('videoModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.className = 'video-modal';
    modal.id = 'videoModal';
    modal.innerHTML =
      '<div class="modal-content">' +
        '<button type="button" class="close-modal" aria-label="Close video">&times;</button>' +
        '<iframe id="videoFrame" src="" title="YouTube video player"></iframe>' +
      '</div>';
    document.body.appendChild(modal);
  }
  var frame = modal.querySelector('iframe');
  var closeBtn = modal.querySelector('.close-modal');
  var lastCard = null;

  // YouTube needs a referrer (otherwise Error 153) and these permissions.
  frame.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
  frame.setAttribute('allow',
    'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
  frame.setAttribute('allowfullscreen', '');

  function openVideo(id, card) {
    if (location.protocol === 'file:') {   // no website origin: play on YouTube instead
      window.open('https://www.youtube.com/watch?v=' + encodeURIComponent(id), '_blank', 'noopener');
      return;
    }
    lastCard = card || null;
    frame.src = 'https://www.youtube.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0&playsinline=1';
    modal.classList.add('is-open');
    document.body.classList.add('rv-modal-open');
    closeBtn.focus();
  }
  function closeVideo() {
    if (!modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    document.body.classList.remove('rv-modal-open');
    frame.src = '';
    if (lastCard) lastCard.focus();
  }
  closeBtn.addEventListener('click', closeVideo);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeVideo(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeVideo(); });

  /* ---------- each panel's video block ---------- */
  Array.prototype.forEach.call(blocks, function (block) {
    var row = block.querySelector('.rxv-row');
    var prev = block.querySelector('.rxv-prev');
    var next = block.querySelector('.rxv-next');
    if (!row) return;
    var clampChecks = [];

    Array.prototype.forEach.call(row.querySelectorAll('.rxv-card'), function (card) {
      var id = card.getAttribute('data-video');
      var img = card.querySelector('img');
      if (img && !img.getAttribute('src') && id) {
        img.src = 'https://img.youtube.com/vi/' + encodeURIComponent(id) + '/hqdefault.jpg';
      }
      var name = card.querySelector('.rxv-name');
      var sub = card.querySelector('.rxv-sub');
      var label = (name || sub);
      card.setAttribute('aria-label', 'Play video' + (label ? ': ' + label.textContent.trim().slice(0, 80) : ''));
      card.addEventListener('click', function () { if (id) openVideo(id, card); });

      // Card layout: [thumbnail (plays video)] + [text with Show more].
      // The text is moved out of the play button so "Show more" is its own button.
      var item = document.createElement('div');
      item.className = 'rxv-item';
      card.parentNode.insertBefore(item, card);
      item.appendChild(card);

      var body = document.createElement('div');
      body.className = 'rxv-body';
      var tag = card.getAttribute('data-tag');          // optional label chip, e.g. data-tag="IMPPAT"
      if (tag) {
        var chip = document.createElement('span');
        chip.className = 'rxv-tag';
        chip.textContent = tag;
        body.appendChild(chip);
      }
      if (name) {
        body.appendChild(name);
        name.addEventListener('click', function () { if (id) openVideo(id, card); });
      }
      if (sub) {
        body.appendChild(sub);
        var more = document.createElement('button');
        more.type = 'button';
        more.className = 'rxv-more';
        more.textContent = 'Show more';
        more.setAttribute('aria-expanded', 'false');
        more.hidden = true;
        more.addEventListener('click', function () {
          var open = item.classList.toggle('is-open');
          more.textContent = open ? 'Show less' : 'Show more';
          more.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
        body.appendChild(more);
        clampChecks.push(function () {
          if (item.classList.contains('is-open')) return;
          more.hidden = sub.scrollHeight <= sub.clientHeight + 1;   // only when text is cut off
        });
      }
      if (body.childNodes.length) item.appendChild(body);
    });

    function update() {
      var max = row.scrollWidth - row.clientWidth;
      block.classList.toggle('has-overflow', max > 2);
      if (prev) prev.disabled = row.scrollLeft <= 2;
      if (next) next.disabled = row.scrollLeft >= max - 2;
      clampChecks.forEach(function (fn) { fn(); });
    }
    if (prev) prev.addEventListener('click', function () { row.scrollBy({ left: -row.clientWidth, behavior: 'smooth' }); });
    if (next) next.addEventListener('click', function () { row.scrollBy({ left: row.clientWidth, behavior: 'smooth' }); });
    row.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    // Panels start hidden; re-check when a panel becomes visible.
    if ('ResizeObserver' in window) new ResizeObserver(update).observe(row);
    update();
  });
})();

