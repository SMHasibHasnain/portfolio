(function () {
  var root = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function store(key, value) {
    try { localStorage.setItem(key, value); } catch (e) {}
  }

  /* ---- Theme ---- */
  var themeBtn = document.getElementById('themeBtn');
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  function syncTheme() {
    var dark = root.dataset.theme === 'dark';
    themeMeta.setAttribute('content', dark ? '#141413' : '#fbfbfa');
    themeBtn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
  }
  syncTheme();
  themeBtn.addEventListener('click', function () {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    store('theme', root.dataset.theme);
    syncTheme();
  });

  /* ---- Language: English / বাংলা ---- */
  var langBtn = document.getElementById('langBtn');
  var nodes = document.querySelectorAll('[data-bn]');
  nodes.forEach(function (el) { el.dataset.en = el.textContent; });
  function setLang(lang) {
    nodes.forEach(function (el) { el.textContent = lang === 'bn' ? el.dataset.bn : el.dataset.en; });
    root.lang = lang;
    langBtn.textContent = lang === 'bn' ? 'English' : 'বাংলা';
    langBtn.lang = lang === 'bn' ? 'en' : 'bn';
    store('lang', lang);
  }
  var saved = null;
  try { saved = new URLSearchParams(location.search).get('lang') || localStorage.getItem('lang'); } catch (e) {}
  if (saved === 'bn') setLang('bn');
  langBtn.addEventListener('click', function () { setLang(root.lang === 'bn' ? 'en' : 'bn'); });

  /* ---- "Run again": the test rows resolve one by one ---- */
  var runTerm = document.getElementById('rerun').closest('.term');
  var rows = Array.prototype.slice.call(runTerm.querySelectorAll('li:not(.more)'));
  var sum = runTerm.querySelector('.sum');
  var timers = [];
  document.getElementById('rerun').addEventListener('click', function () {
    if (reduce) return;
    timers.forEach(clearTimeout);
    timers = [];
    rows.forEach(function (r) { r.classList.add('pend'); });
    sum.classList.add('pend');
    rows.forEach(function (r, i) {
      timers.push(setTimeout(function () { r.classList.remove('pend'); }, 240 + i * 120));
    });
    timers.push(setTimeout(function () { sum.classList.remove('pend'); }, 240 + rows.length * 120 + 100));
  });
})();
