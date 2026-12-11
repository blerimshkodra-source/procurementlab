/* ProcureLab — bascule FR/EN du guide Odoo (identique au patron checkout) */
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
})();
