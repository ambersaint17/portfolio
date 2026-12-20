/* js/boot.js - runs in <head> before first paint (external, so the CSP needs no inline script):
   applies the saved/system theme, marks the page JS-enabled and handles image fallbacks. */
(function () {
  var d = document.documentElement, t = null;
  try { t = localStorage.getItem('theme'); } catch (e) { /* storage blocked */ }
  if (t !== 'light' && t !== 'dark') t = (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
  d.setAttribute('data-theme', t); d.classList.add('js');
  document.addEventListener('error', function (e) {
    var x = e.target; if (x && x.tagName === 'IMG' && x.hasAttribute('data-rm')) x.remove();
  }, true);
})();
