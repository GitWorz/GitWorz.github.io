/* boot.js — runs in <head>, before first paint.
   Sets language, capability classes and the page-transition state,
   with a failsafe so content is never left hidden if scripts fail. */
(function (d, w) {
  var h = d.documentElement, l;
  try { l = w.localStorage.getItem('pb-lang'); } catch (e) {}
  if (l !== 'fr' && l !== 'en') l = (navigator.language || 'fr').toLowerCase().indexOf('fr') === 0 ? 'fr' : 'en';
  h.setAttribute('data-l', l);
  h.lang = l;
  h.classList.add('js');
  var reduce = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce) {
    h.classList.add('motion');
    try {
      if (w.sessionStorage.getItem('pb-transit')) {
        h.classList.add('is-arriving');
        w.sessionStorage.removeItem('pb-transit');
      }
    } catch (e) {}
  }
  w.setTimeout(function () {
    if (!w.__pbReady) h.classList.remove('motion', 'is-arriving');
  }, 4000);
})(document, window);
