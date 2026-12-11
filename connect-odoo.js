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

  /* Générateur de commande Terminal — 100 % local, rien n'est envoyé. */
  var gHost = document.getElementById('gHost');
  if (gHost) {
    var gUser = document.getElementById('gUser');
    var gMode = document.getElementById('gMode');
    var gFile = document.getElementById('gFile');
    var gOut = document.getElementById('gOut');
    var gCopy = document.getElementById('gCopy');

    var cmd = function () {
      var host = (gHost.value || 'mon-entreprise.odoo.com').trim().replace(/^https?:\/\//, '').replace(/\/+$/, '');
      var db = host.replace(/\.odoo\.com.*$/, '') || 'ma-base';
      var user = (gUser.value || 'vous@entreprise.eu').trim();
      var flag = gMode.value === 'supplier' ? '--supplier' : '--po';
      var file = (gFile.value || (gMode.value === 'supplier' ? 'fournisseur.json' : 'PL-PO-2026-0001.json')).trim();
      gOut.textContent =
        'export ODOO_API_KEY="votre-clé-api"\n' +
        'python3 odoo-connector.py \\\n' +
        '  --host https://' + host + ' \\\n' +
        '  --db   ' + db + ' \\\n' +
        '  --user ' + user + ' \\\n' +
        '  ' + flag + '   ' + file;
    };
    [gHost, gUser, gFile].forEach(function (el) { el.addEventListener('input', cmd); });
    gMode.addEventListener('change', function () {
      gFile.value = '';
      gFile.placeholder = gMode.value === 'supplier' ? 'fournisseur.json' : 'PL-PO-2026-0001.json';
      cmd();
    });
    gCopy.addEventListener('click', function () {
      var done = function () {
        var old = gCopy.textContent;
        gCopy.textContent = gCopy.getAttribute('data-' + (document.documentElement.getAttribute('lang') || 'fr')) + ' ✓';
        setTimeout(function () { gCopy.textContent = old; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(gOut.textContent).then(done, function () {});
      }
    });
    cmd();
  }
})();
