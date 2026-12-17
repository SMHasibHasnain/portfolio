// Small progressive enhancements. Every page works without this file.
(function () {
  var root = document.documentElement;

  /* ---- Theme toggle ---- */
  var themeBtn = document.getElementById('themeBtn');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
    });
  }

  /* ---- Header: hidden while you scroll down to read, back as soon as you scroll up ---- */
  var top = document.querySelector('.top');
  if (top) {
    var lastY = 0, ticking = false, ready = false;
    // Three states: "full" near the top of the page, "hidden" while scrolling down, and
    // "peek" when scrolling back up mid-page. On phones the peek header is one slim line
    // instead of two; a bottom margin makes up the difference so the page never jumps.
    var state = 'full', fullH = 0;
    var setState = function (next) {
      if (next === state) return;
      if (state === 'full') fullH = top.offsetHeight;
      var peek = next === 'peek' || (next === 'hidden' && top.classList.contains('is-peek'));
      top.classList.toggle('is-peek', peek);
      top.style.marginBottom = peek ? (fullH - top.offsetHeight) + 'px' : '';
      top.classList.toggle('is-hidden', next === 'hidden');
      state = next;
      // sticky things below the header (the table of contents) move with it
      root.style.setProperty('--top-h', next === 'hidden' ? '0px' : top.offsetHeight + 'px');
    };
    var update = function () {
      ticking = false;
      if (!ready) return;
      var y = window.scrollY, dy = y - lastY;
      if (y <= 4) setState('full');
      else if (dy > 6 && y > fullH) setState('hidden');
      else if (dy < -6) setState(y < fullH ? 'full' : 'peek');
      else return; // small moves: wait until the direction is clear
      lastY = y;
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    // a keyboard user tabbing into the header always gets it back
    top.addEventListener('focusin', function () { if (state === 'hidden') setState(window.scrollY < fullH ? 'full' : 'peek'); });
    // The header's height is read once the browser has laid the page out (a ResizeObserver runs
    // then), never while it loads: reading it earlier would make the browser lay out the page
    // ahead of time just to answer. It runs again whenever the header changes size.
    var measure = function () {
      if (state === 'full') {
        fullH = top.offsetHeight;
        root.style.setProperty('--top-h', fullH + 'px');
      }
      if (!ready) {
        ready = true;
        lastY = window.scrollY;
        update();
      }
    };
    if ('ResizeObserver' in window) new ResizeObserver(measure).observe(top);
    else addEventListener('load', measure);
  }

  /* ---- Share: the phone's own share sheet, and "Copy link", where the browser has them ---- */
  document.querySelectorAll('.share').forEach(function (box) {
    var native = box.querySelector('[data-share-native]');
    if (native && navigator.share) {
      native.hidden = false;
      native.querySelector('button').addEventListener('click', function () {
        var b = this;
        navigator.share({ title: b.dataset.title, url: b.dataset.url }).catch(function () {});
      });
    }
    var copy = box.querySelector('[data-share-copy]');
    if (copy && navigator.clipboard) {
      copy.hidden = false;
      var btn = copy.querySelector('button'), label = btn.querySelector('span'), text = label.textContent;
      btn.addEventListener('click', function () {
        navigator.clipboard.writeText(btn.dataset.url).then(function () {
          label.textContent = btn.dataset.done;
          btn.classList.add('done');
          setTimeout(function () { label.textContent = text; btn.classList.remove('done'); }, 1800);
        });
      });
    }
  });

  /* ---- Comments (giscus): the script loads only when the reader scrolls near,
     so a post nobody comments on costs nothing. The theme is the site's own
     (input/css/giscus-light.css / giscus-dark.css, the data/theme.yml colours),
     following light/dark including when the reader flips it after the frame
     loaded. Bump the ?v= when those files change, so frames fetch them afresh. ---- */
  var commentsBox = document.querySelector('[data-comments]');
  if (commentsBox) {
    var giscusTheme = function () {
      return location.origin + '/css/giscus-' +
        (root.dataset.theme === 'dark' ? 'dark' : 'light') + '.css?v=1';
    };
    var loadComments = function () {
      var s = document.createElement('script');
      s.src = 'https://giscus.app/client.js';
      s.async = true;
      s.crossOrigin = 'anonymous';
      s.dataset.repo = commentsBox.dataset.repo;
      s.dataset.repoId = commentsBox.dataset.repoId;
      s.dataset.category = commentsBox.dataset.category;
      s.dataset.categoryId = commentsBox.dataset.categoryId;
      s.dataset.mapping = 'pathname';
      s.dataset.strict = '1';
      s.dataset.reactionsEnabled = commentsBox.dataset.reactions;
      s.dataset.emitMetadata = '0';
      s.dataset.inputPosition = 'bottom';
      s.dataset.theme = giscusTheme();
      s.dataset.lang = 'en';
      s.dataset.loading = 'lazy';
      commentsBox.querySelector('.giscus').appendChild(s);
    };
    if ('IntersectionObserver' in window) {
      var cio = new IntersectionObserver(function (entries) {
        if (!entries.some(function (e) { return e.isIntersecting; })) return;
        cio.disconnect();
        loadComments();
      }, { rootMargin: '600px 0px' });
      cio.observe(commentsBox);
    } else {
      loadComments();
    }
    if (themeBtn) {
      themeBtn.addEventListener('click', function () {
        var frame = commentsBox.querySelector('iframe.giscus-frame');
        if (frame) {
          frame.contentWindow.postMessage(
            { giscus: { setConfig: { theme: giscusTheme() } } }, 'https://giscus.app');
        }
      });
    }
  }

  /* ---- Embeds: nothing from YouTube, Spotify or a map loads until the reader asks for it ---- */
  document.querySelectorAll('[data-embed]').forEach(function (box) {
    var go = box.querySelector('.embed-go');
    if (!go) return;
    go.addEventListener('click', function (e) {
      e.preventDefault();
      var f = document.createElement('iframe');
      f.src = box.dataset.embed;
      f.title = box.dataset.title || '';
      f.loading = 'lazy';
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen; clipboard-write';
      f.setAttribute('allowfullscreen', '');
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      box.querySelector('.embed-stage').replaceChildren(f);
      box.classList.add('is-live');
    });
  });

  /* ---- The message form on /work: send in place with fetch; without JS it posts normally ---- */
  var msgForm = document.querySelector('[data-msg-form]');
  if (msgForm) {
    var msgText = {};
    try { msgText = JSON.parse(document.getElementById('ui-text').textContent); } catch (e) {}
    var msgStatus = msgForm.querySelector('.msg-status');
    var msgBtn = msgForm.querySelector('button[type="submit"]');
    var say = function (key, cls) {
      msgStatus.textContent = msgText[key] || '';
      msgStatus.className = 'msg-status' + (cls ? ' ' + cls : '');
    };
    msgForm.addEventListener('submit', function (e) {
      e.preventDefault();
      // No form service set up: hand the message to the visitor's email app instead.
      if (msgForm.dataset.mailto) {
        var f = new FormData(msgForm);
        var body = f.get('message') + '\n\n' + f.get('name') + ' <' + f.get('email') + '>';
        window.location.href = 'mailto:' + msgForm.dataset.mailto +
          '?subject=' + encodeURIComponent(f.get('subject') + ': ' + f.get('type')) +
          '&body=' + encodeURIComponent(body);
        say('form.mail', 'is-ok');
        return;
      }
      msgBtn.disabled = true;
      say('form.sending');
      fetch(msgForm.action, {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: new FormData(msgForm)
      }).then(function (r) { return r.json().then(function (d) { return r.ok && d.success; }); })
        .catch(function () { return false; })
        .then(function (ok) {
          msgBtn.disabled = false;
          if (ok) { msgForm.reset(); say('form.ok', 'is-ok'); }
          else say('form.fail', 'is-bad');
        });
    });
  }

  var prose = document.querySelector('.prose');
  if (!prose) return;

  // Interface text in the page's language, from data/strings/*.yml (the layout writes it into the page).
  var ui = {};
  try { ui = JSON.parse(document.getElementById('ui-text').textContent); } catch (e) {}
  var t = function (key) { return ui[key] || ''; };
  var digits = function (n) {
    var d = ui.digits || '0123456789';
    return String(n).replace(/[0-9]/g, function (c) { return d.charAt(+c); });
  };

  /* ---- Code blocks: a file tab and a copy button ----
     Name a block with a "title" attribute in Markdown:  ```csharp {title="Program.cs"} */
  prose.querySelectorAll('pre > code').forEach(function (code) {
    if (code.closest('.blk')) return; // ready-made blocks draw their own frame
    var pre = code.parentElement;
    var wrap = document.createElement('div');
    wrap.className = 'code';
    var bar = document.createElement('div');
    bar.className = 'code-bar';
    var title = pre.getAttribute('title') || code.getAttribute('title');
    var lang = (code.className.match(/language-([\w#+-]+)/) || [])[1];
    var tab = document.createElement('span');
    tab.className = 'code-tab';
    tab.textContent = title || (lang && lang !== 'text' ? lang : '');
    if (!tab.textContent) tab.style.visibility = 'hidden';
    pre.removeAttribute('title');
    var copy = document.createElement('button');
    copy.type = 'button';
    copy.className = 'code-copy';
    copy.textContent = t('copy');
    copy.addEventListener('click', function () {
      navigator.clipboard.writeText(code.innerText).then(function () {
        copy.textContent = t('copied');
        copy.classList.add('done');
        setTimeout(function () { copy.textContent = t('copy'); copy.classList.remove('done'); }, 1600);
      });
    });
    bar.append(tab, copy);
    pre.parentNode.insertBefore(wrap, pre);
    wrap.append(bar, pre);
    if (!tab.textContent) pre.style.borderTopLeftRadius = '8px';
  });

  /* ---- Copy buttons inside blocks (prompts): copy the text of the element they name ---- */
  prose.querySelectorAll('.blk-copy[data-copy]').forEach(function (btn) {
    var target = document.getElementById(btn.getAttribute('data-copy'));
    if (!target || !navigator.clipboard) return;
    btn.hidden = false;
    var label = btn.textContent;
    btn.addEventListener('click', function () {
      navigator.clipboard.writeText(target.innerText).then(function () {
        btn.textContent = t('copied');
        btn.classList.add('done');
        setTimeout(function () { btn.textContent = label; btn.classList.remove('done'); }, 1600);
      });
    });
  });

  /* ---- Wide tables scroll sideways instead of breaking the page ---- */
  prose.querySelectorAll('table').forEach(function (t) {
    if (t.closest('.blk')) return;
    var s = document.createElement('div');
    s.className = 'table-scroll';
    t.parentNode.insertBefore(s, t);
    s.appendChild(t);
  });

  /* ---- Sidenotes: copy each footnote next to where it is referenced ---- */
  var refs = prose.querySelectorAll('a.footnote-ref');
  refs.forEach(function (ref) {
    var id = decodeURIComponent((ref.getAttribute('href') || '').slice(1));
    var li = document.getElementById(id);
    if (!li) return;
    var note = document.createElement('span');
    note.className = 'sidenote';
    note.setAttribute('aria-hidden', 'true'); // the real footnote stays for screen readers
    var n = document.createElement('span');
    n.className = 'sidenote-n';
    n.textContent = ref.textContent.trim();
    note.appendChild(n);
    var clone = li.cloneNode(true);
    clone.querySelectorAll('.footnote-back-ref').forEach(function (b) { b.remove(); });
    note.insertAdjacentHTML('beforeend', ' ' + clone.innerHTML.replace(/<\/?p>/g, ' '));
    var block = ref.closest('p, li, blockquote') || ref.parentNode;
    block.parentNode.insertBefore(note, block);
  });
  if (refs.length) prose.classList.add('has-sidenotes');

  /* ---- Photos: tap one to see it large; arrows and swipes move through the post ----
     Each picture is already a link to its largest size, so without this it still works. */
  var zooms = Array.prototype.slice.call(document.querySelectorAll('.post-cover .ph-zoom, .prose .ph-zoom'));
  if (zooms.length && window.HTMLDialogElement) {
    var box = document.createElement('dialog');
    box.className = 'lightbox' + (zooms.length === 1 ? ' single' : '');
    box.setAttribute('aria-label', t('viewer'));
    box.innerHTML =
      '<figure><img alt=""><figcaption></figcaption></figure>' +
      '<p class="lb-count" aria-live="polite"></p>' +
      '<button type="button" class="lb-prev" aria-label="' + t('prev') + '">‹</button>' +
      '<button type="button" class="lb-next" aria-label="' + t('next') + '">›</button>' +
      '<button type="button" class="lb-close" aria-label="' + t('close') + '">×</button>';
    document.body.appendChild(box);
    var big = box.querySelector('img');
    var cap = box.querySelector('figcaption');
    var count = box.querySelector('.lb-count');
    var at = 0;

    var show = function (i) {
      at = (i + zooms.length) % zooms.length;
      var a = zooms[at];
      var thumb = a.querySelector('img');
      var fig = a.closest('figure');
      // a single photo shows its own caption; one in a pair or grid shows its alt text
      var own = fig && fig.querySelectorAll('.ph-zoom').length === 1 && fig.querySelector('figcaption');
      big.style.setProperty('--ph', a.style.getPropertyValue('--ph'));
      big.style.aspectRatio = a.dataset.w + ' / ' + a.dataset.h;
      big.src = thumb.currentSrc || thumb.src;   // what's already loaded, at once
      big.alt = thumb.alt;
      var full = new Image();
      full.onload = function () { if (zooms[at] === a) big.src = a.href; };
      full.src = a.href;
      var ownCap = own && own.querySelector('.ph-cap');
      cap.textContent = ownCap ? ownCap.textContent : thumb.alt;
      count.textContent = digits(at + 1) + ' / ' + digits(zooms.length);
    };

    zooms.forEach(function (a, i) {
      a.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        show(i);
        box.showModal();
      });
    });
    var swiped = false;
    box.addEventListener('click', function (e) {
      if (swiped) { swiped = false; return; }   // the end of a swipe is not a tap to close
      if (e.target.closest('.lb-prev')) show(at - 1);
      else if (e.target.closest('.lb-next')) show(at + 1);
      else if (!e.target.closest('img, .lb-count')) box.close();
    });
    box.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(at - 1);
      else if (e.key === 'ArrowRight') show(at + 1);
    });
    var startX = null;
    box.addEventListener('pointerdown', function (e) { startX = e.clientX; });
    box.addEventListener('pointerup', function (e) {
      if (startX === null) return;
      var dx = e.clientX - startX;
      startX = null;
      if (Math.abs(dx) > 50) { swiped = true; show(dx < 0 ? at + 1 : at - 1); }
    });
    box.addEventListener('close', function () { big.removeAttribute('src'); zooms[at].focus({ preventScroll: true }); });
  }

  /* ---- ambient and glitch frames draw with the photo itself, so they wait until the
     (lazy) photo has loaded and reuse that same file: nothing extra is downloaded ---- */
  prose.querySelectorAll('.f-ambient, .f-glitch').forEach(function (fig) {
    var img = fig.querySelector('.ph-zoom img');
    if (!img) return;
    var use = function () {
      if (!img.currentSrc) return;
      fig.style.setProperty('--src', 'url("' + img.currentSrc + '")');
      fig.classList.add('has-src');
    };
    if (img.complete && img.naturalWidth) use(); else img.addEventListener('load', use, { once: true });
  });

  /* ---- Table of contents: mark the section being read ---- */
  var links = document.querySelectorAll('.toc a, .entries-side a');
  if (links.length && 'IntersectionObserver' in window) {
    var byId = {};
    links.forEach(function (a) { byId[decodeURIComponent(a.hash.slice(1))] = a; });
    var current = null;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        if (current) current.classList.remove('active');
        current = byId[e.target.id];
        if (current) current.classList.add('active');
      });
    }, { rootMargin: '0px 0px -70% 0px' });
    prose.querySelectorAll('h2[id], h3[id]').forEach(function (h) { if (byId[h.id]) io.observe(h); });
  }
})();

/* ---- project cards: pictures slide while the cursor rests on the card; a click opens the case study ---- */
(function () {
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.pcard-shot').forEach(function (shot) {
    var card = shot.closest('.pcard');
    var link = card && card.querySelector('h3 a');
    if (link) shot.addEventListener('click', function () { link.click(); });
    if (!shot.hasAttribute('data-shots')) return;
    var track = shot.querySelector('.pcard-track');
    var dots = shot.querySelectorAll('.pcard-dots i');
    var n = dots.length, timer = null;
    function at() { return Math.round(track.scrollLeft / track.clientWidth); }
    function mark(i) { dots.forEach(function (d, k) { d.classList.toggle('is-on', k === i); }); }
    function go(i) { mark(i); track.scrollTo({ left: i * track.clientWidth, behavior: still.matches ? 'auto' : 'smooth' }); }
    // A swipe on a touch screen moves the dots too.
    track.addEventListener('scroll', function () { if (!timer) mark(at()); }, { passive: true });
    card.addEventListener('mouseenter', function () {
      clearInterval(timer);
      go((at() + 1) % n);
      timer = setInterval(function () { go((at() + 1) % n); }, 1800);
    });
    card.addEventListener('mouseleave', function () { clearInterval(timer); timer = null; go(0); });
  });
})();

/* ---- /work: filter project cards by type ---- */
(function () {
  var group = document.querySelector('[data-pfilter]');
  if (!group) return;
  var cards = document.querySelectorAll('.projects .pcard');
  group.addEventListener('click', function (e) {
    var btn = e.target.closest('button');
    if (!btn) return;
    var type = btn.dataset.type;
    group.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
    cards.forEach(function (c) { c.hidden = !!type && c.dataset.type !== type; });
  });
})();
