/* ProcureLab — Sira, la plateforme : bascule FR/EN + navigation des spécialistes */
(function () {
  'use strict';
  var btns = document.querySelectorAll('.lang button');
  function setLang(l) {
    document.documentElement.setAttribute('lang', l);
    btns.forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-l') === l); });
    document.querySelectorAll('[data-fr]').forEach(function (el) {
      var v = el.getAttribute('data-' + l);
      if (v !== null) el.textContent = v;
    });
    try { localStorage.setItem('procurelab-lang', l); } catch (e) {}
  }
  btns.forEach(function (b) { b.addEventListener('click', function () { setLang(b.getAttribute('data-l')); }); });
  var saved = 'fr';
  try { saved = localStorage.getItem('procurelab-lang') || 'fr'; } catch (e) {}
  setLang(saved);

  /* Navigation des spécialistes */
  var navBtns = document.querySelectorAll('.snav button[data-sp]');
  var panels = document.querySelectorAll('.spec-panel');
  function openSpec(id, scroll) {
    navBtns.forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-sp') === id); });
    panels.forEach(function (p) { p.classList.toggle('active', p.id === 'sp-' + id); });
    if (scroll) window.scrollTo({ top: 0, behavior: 'smooth' });
    try { history.replaceState(null, '', '#sp-' + id); } catch (e) {}
  }
  navBtns.forEach(function (b) {
    b.addEventListener('click', function () { openSpec(b.getAttribute('data-sp'), true); });
  });
  var hash = (location.hash || '').replace('#sp-', '');
  if (hash && document.getElementById('sp-' + hash)) openSpec(hash, false);
})();
