(function () {
  try {
    var root = document.documentElement;
    root.classList.add('js');
    var stored = localStorage.getItem('theme');
    if (stored === 'alexlight') stored = 'light';
    if (stored === 'alexdark') stored = 'dark';
    if (stored === 'light' || stored === 'dark') {
      root.setAttribute('data-theme', stored);
    }
    var dark =
      stored === 'dark' ||
      (stored !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    root.classList.toggle('cc--darkmode', dark);
  } catch (err) {
    void err;
  }
})();
