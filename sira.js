/* ProcureLab — Sira : bascule FR/EN + Ask (RFQ) + Seal (signature & vie du contrat) */
(function () {
  'use strict';
  var btns = document.querySelectorAll('.lang button');
  function lang() { return document.documentElement.getAttribute('lang') === 'en' ? 'en' : 'fr'; }
  function t(fr, en) { return lang() === 'en' ? en : fr; }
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

  function g(id) { return document.getElementById(id); }
  function download(name, content, type) {
    var blob = new Blob([content], { type: type });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
  }
  function eur(n) { return n.toLocaleString(lang() === 'en' ? 'en-GB' : 'fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }); }
  function dstr(iso) {
    try { return new Date(iso + 'T12:00:00').toLocaleDateString(lang() === 'en' ? 'en-GB' : 'fr-FR'); } catch (e) { return iso; }
  }
  function parseISO(iso) { return new Date(iso + 'T12:00:00'); }

  /* ---------- ASK — RFQ ---------- */
  var rfqGen = g('rfqGen');
  if (rfqGen) {
    rfqGen.addEventListener('click', function () {
      var d1 = g('rfqD1').value, d2 = g('rfqD2').value;
      var q1 = g('rfqQ1').value, q2 = g('rfqQ2').value;
      var u1 = g('rfqU1').selectedOptions[0].textContent, u2 = g('rfqU2').selectedOptions[0].textContent;
      var rows = [
        [t('Fournisseur', 'Supplier'), d1 + ' (' + q1 + ' ' + u1 + ')', d2 + ' (' + q2 + ' ' + u2 + ')',
         t('Total proposé (EUR)', 'Proposed total (EUR)'), t('Délai (jours)', 'Lead time (days)'), t('Validité de l\'offre', 'Offer validity')],
        ['A', '', '', '', '', ''], ['B', '', '', '', '', ''], ['C', '', '', '', '', '']
      ];
      var csv = rows.map(function (r) {
        return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(',');
      }).join('\r\n');
      download('RFQ-grille-consultation.csv', '\uFEFF' + csv, 'text/csv;charset=utf-8');
    });
    g('rfqLevel').addEventListener('click', function () {
      var q1 = parseFloat(g('rfqQ1').value) || 0, q2 = parseFloat(g('rfqQ2').value) || 0;
      var a = (parseFloat(g('rfqA1').value) || 0) * q1 + (parseFloat(g('rfqA2').value) || 0) * q2;
      var b = (parseFloat(g('rfqB1').value) || 0) * q1 + (parseFloat(g('rfqB2').value) || 0) * q2;
      if (a <= 0 && b <= 0) return;
      var best = a <= b ? 'A' : 'B', bestV = Math.min(a, b), otherV = Math.max(a, b);
      var gap = otherV > 0 ? ((otherV - bestV) / otherV) * 100 : 0;
      var rows = [['A', a], ['B', b]].sort(function (x, y) { return x[1] - y[1]; });
      var html = '<table><tr><th>' + t('Fournisseur', 'Supplier') + '</th><th style="text-align:right">' + t('Total sur vos quantités', 'Total on your quantities') + '</th></tr>';
      rows.forEach(function (r) {
        html += '<tr' + (r[0] === best ? ' class="best"' : '') + '><td>' + t('Fournisseur ', 'Supplier ') + r[0] + (r[0] === best ? ' — ' + t('mieux disante', 'best value') : '') + '</td><td class="num">' + eur(r[1]) + '</td></tr>';
      });
      html += '</table>';
      html += '<div class="verdict ok">' + t('Écart avec la seconde offre : ', 'Gap to runner-up: ') + gap.toFixed(1) + '% — ' +
        t('votre levier de contre-négociation avec ' + best + '.', 'your counter-negotiation lever with ' + best + '.') + '</div>';
      g('rfqOut').innerHTML = html;
    });
  }

  /* ---------- SEAL — signature & vie du contrat ---------- */
  var clEvents = [];
  function icsDate(d) {
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return '' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate());
  }
  var clGo = g('clGo');
  if (clGo) {
    clGo.addEventListener('click', function () {
      var name = g('clName').value || t('Contrat', 'Contract');
      var sign = g('clSign').value, end = g('clEnd').value, win = parseInt(g('clWin').value, 10) || 90;
      var out = '<table><tr><th>' + t('Jalon', 'Milestone') + '</th><th>' + t('Date', 'Date') + '</th></tr>';
      clEvents = [];
      if (sign) {
        out += '<tr><td>🖋️ ' + t('Signature — ', 'Signature — ') + name + '</td><td>' + dstr(sign) + '</td></tr>';
        clEvents.push({ d: parseISO(sign), s: t('Signature : ', 'Signature: ') + name });
      }
      var obls = [[g('clO1').value, g('clO1d').value], [g('clO2').value, g('clO2d').value]];
      obls.forEach(function (o, i) {
        if (o[0] && o[1]) {
          out += '<tr><td>📌 ' + o[0] + '</td><td>' + dstr(o[1]) + '</td></tr>';
          clEvents.push({ d: parseISO(o[1]), s: t('Obligation : ', 'Obligation: ') + o[0] + ' — ' + name });
        }
      });
      var warn = '';
      if (end) {
        var w = new Date(parseISO(end).getTime() - win * 86400000);
        out += '<tr><td>⏰ ' + t('Dernier jour pour refuser le renouvellement tacite (fenêtre de ', 'Last day to refuse auto-renewal (window of ') + win + t(' jours)', ' days)') + '</td><td>' + dstr(w.toISOString().slice(0, 10)) + '</td></tr>';
        clEvents.push({ d: w, s: t('⏰ Dernier jour pour dénoncer le renouvellement tacite : ', '⏰ Last day to refuse auto-renewal: ') + name });
        warn = '<div class="verdict warn">' + t('Terme du contrat : ', 'Term end: ') + dstr(end) + ' — ' +
          t('si rien n\'est fait avant le ', 'if nothing is done before ') + dstr(w.toISOString().slice(0, 10)) +
          t(', le contrat se reconduit pour un nouveau terme complet.', ', the contract renews for a full new term.') + '</div>';
      }
      out += '</table>' + warn;
      g('clOut').innerHTML = out;
      g('clIcs').style.display = clEvents.length ? 'inline-block' : 'none';
    });
    g('clIcs').addEventListener('click', function () {
      var name = g('clName').value || 'Contrat';
      var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ProcureLab//Sira Seal//FR'];
      clEvents.forEach(function (ev, i) {
        lines.push('BEGIN:VEVENT', 'UID:seal-' + Date.now() + '-' + i + '@procurementlab.io',
          'DTSTAMP:' + icsDate(new Date()), 'DTSTART;VALUE=DATE:' + icsDate(ev.d),
          'SUMMARY:' + ev.s.replace(/[,;]/g, ' '),
          'DESCRIPTION:ProcureLab Seal — ' + name.replace(/[,;]/g, ' '), 'END:VEVENT');
      });
      lines.push('END:VCALENDAR');
      download('rappels-contrat.ics', lines.join('\r\n'), 'text/calendar;charset=utf-8');
    });
  }
})();
