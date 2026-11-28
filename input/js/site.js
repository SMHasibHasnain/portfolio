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

  var prose = document.querySelector('.prose');
  if (!prose) return;
  var bn = (prose.closest('[lang]') || root).lang === 'bn';

  /* ---- Code blocks: a file tab and a copy button ----
     Name a block with a "title" attribute in Markdown:  ```csharp {title="Program.cs"} */
  prose.querySelectorAll('pre > code').forEach(function (code) {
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
    copy.textContent = bn ? 'কপি' : 'copy';
    copy.addEventListener('click', function () {
      navigator.clipboard.writeText(code.innerText).then(function () {
        copy.textContent = bn ? 'কপি হয়েছে ✓' : 'copied ✓';
        copy.classList.add('done');
        setTimeout(function () { copy.textContent = bn ? 'কপি' : 'copy'; copy.classList.remove('done'); }, 1600);
      });
    });
    bar.append(tab, copy);
    pre.parentNode.insertBefore(wrap, pre);
    wrap.append(bar, pre);
    if (!tab.textContent) pre.style.borderTopLeftRadius = '8px';
  });

  /* ---- Wide tables scroll sideways instead of breaking the page ---- */
  prose.querySelectorAll('table').forEach(function (t) {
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

  /* ---- Table of contents: mark the section being read ---- */
  var links = document.querySelectorAll('.toc a');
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
