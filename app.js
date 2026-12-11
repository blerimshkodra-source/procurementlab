  (function () {
    var keys = ['data-lang-h','data-lang-p','data-lang-badge','data-lang-q','data-lang-f','data-lang-sec',
                'data-lang-cta','data-lang-cta2','data-lang-t','data-lang-c1','data-lang-c2','data-lang-c3','data-lang-c4',
                'data-lang-v','data-lang-v2'];
    var buttons = document.querySelectorAll('[data-lang-btn]');
    var blocks = document.querySelectorAll('[data-lang]');
    var translated = document.querySelectorAll('[' + keys.join('],[') + ']');
    function show(lang) {
      blocks.forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-lang') === lang); });
      translated.forEach(function (el) {
        var match = keys.some(function (k) { return el.getAttribute(k) === lang; });
        el.hidden = !match;
      });
      buttons.forEach(function (b) {
        var on = b.getAttribute('data-lang-btn') === lang;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      document.documentElement.setAttribute('lang', lang);
      buildTicker(lang);
      var ov = document.getElementById('specOverlay');
      if (ov && !ov.hidden) ov.hidden = true;
      document.dispatchEvent(new CustomEvent('langchange', { detail: lang }));
    }
    buttons.forEach(function (b) { b.addEventListener('click', function () { show(b.getAttribute('data-lang-btn')); }); });
    document.addEventListener('langchange', function () { document.querySelectorAll('form').forEach(function (f) { f.dispatchEvent(new Event('input', { bubbles: true })); }); });
    var fromUrl = new URLSearchParams(window.location.search).get('lang');
    var initialLang = ['fr','en'].indexOf(fromUrl) > -1 ? fromUrl : 'fr';

    // Partage LinkedIn
    document.querySelectorAll('.share').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        window.open('https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(window.location.href.split('?')[0]), '_blank', 'width=600,height=500');
      });
    });

    // Compteurs animés
    document.querySelectorAll('.count').forEach(function (el) {
      var target = parseInt(el.getAttribute('data-to'), 10), start = null;
      function step(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / 1400, 1), eased = 1 - Math.pow(1 - p, 3);
        el.textContent = (el.getAttribute('data-prefix') || '') + Math.round(eased * target);
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });

    // Onglets des domaines (par bloc de langue)
    document.querySelectorAll('.tabs').forEach(function (tabs) {
      var scope = tabs.parentElement;
      tabs.querySelectorAll('.tab-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          tabs.querySelectorAll('.tab-btn').forEach(function (b) { b.classList.toggle('active', b === btn); });
          scope.querySelectorAll(':scope > .panel').forEach(function (p) {
            p.classList.toggle('active', p.getAttribute('data-panel') === btn.getAttribute('data-tab'));
          });
        });
      });
    });

    // ---------- TICKER ----------
    var TICKER = {
      fr: ['IA : <strong>&gt;60&nbsp;%</strong> des directions achats équipées', 'Agents autonomes : <strong>70&nbsp;%</strong> des appels d\'offres en ligne de mire', 'CBAM en vigueur depuis le <strong>1er janvier 2026</strong>', 'Données : frein n°1 pour <strong>77&nbsp;%</strong> des CPO européens', 'Géopolitique : risque n°1 pour <strong>52&nbsp;%</strong> des entreprises', 'P2P augmenté : <strong>+40&nbsp;%</strong> de temps gagné'],
      en: ['AI: <strong>&gt;60&nbsp;%</strong> of procurement teams equipped', 'Autonomous agents: <strong>70&nbsp;%</strong> of tenders in scope', 'CBAM in force since <strong>1 January 2026</strong>', 'Data: the #1 barrier for <strong>77&nbsp;%</strong> of European CPOs', 'Geopolitics: the #1 risk for <strong>52&nbsp;%</strong> of companies', 'AI-augmented P2P: <strong>+40&nbsp;%</strong> time saved']
    };
    function buildTicker(lang) {
      var el = document.getElementById(lang === 'fr' ? 'tickerFr' : 'tickerEn');
      var other = document.getElementById(lang === 'fr' ? 'tickerEn' : 'tickerFr');
      other.hidden = true; el.hidden = false;
      if (el.dataset.built) return;
      var items = TICKER[lang].map(function (t) { return '<span class="ticker-item">' + t + '</span>'; }).join('');
      el.innerHTML = items + items; // doublé pour la boucle
      el.dataset.built = '1';
    }

    // ---------- CALCULATEURS ----------
    function fmt(n) { return n.toLocaleString(document.documentElement.lang === 'en' ? 'en-GB' : 'fr-FR', { maximumFractionDigits: 0 }); }
    function num(form, name) { var v = parseFloat(form.querySelector('[name="' + name + '"]').value); return isNaN(v) ? 0 : v; }

    document.querySelectorAll('form.tco').forEach(function (form) {
      function compute() {
        var vol = num(form, 'vol'), pc = num(form, 'prixC');
        var tA = (num(form, 'puA') + num(form, 'logA') + num(form, 'co2A') * pc) * vol;
        var tB = (num(form, 'puB') + num(form, 'logB') + num(form, 'co2B') * pc) * vol;
        var carB = num(form, 'co2B') * pc * vol, carA = num(form, 'co2A') * pc * vol;
        form.querySelector('.rA').textContent = fmt(tA) + ' €';
        form.querySelector('.rB').textContent = fmt(tB) + ' €';
        form.querySelector('.rC').textContent = '+ ' + fmt(Math.max(carB - carA, 0)) + ' €';
        var d = tA - tB;
        var fr = document.documentElement.lang !== 'en';
        form.querySelector('.verdictTco').textContent = d > 0.5
          ? (fr ? '➡️ Fournisseur B moins cher en TCO carbone (économie de ' + fmt(d) + ' €/an)' : '➡️ Supplier B cheaper on carbon TCO (saving of ' + fmt(d) + ' €/yr)')
          : d < -0.5
            ? (fr ? '➡️ Fournisseur A moins cher en TCO carbone (économie de ' + fmt(-d) + ' €/an)' : '➡️ Supplier A cheaper on carbon TCO (saving of ' + fmt(-d) + ' €/yr)')
            : (fr ? '➡️ Égalité en TCO carbone' : '➡️ Tied on carbon TCO');
      }
      form.addEventListener('input', compute); compute();
    });

    document.querySelectorAll('form.roi').forEach(function (form) {
      function compute() {
        var hours = num(form, 'vol') * 52 * (num(form, 'min') / 60) * (num(form, 'pct') / 100);
        var saving = hours * num(form, 'taux');
        form.querySelector('.rH').textContent = fmt(hours) + ' h';
        form.querySelector('.rE').textContent = fmt(saving) + ' €';
        var fr = document.documentElement.lang !== 'en';
        form.querySelector('.rT').textContent = fr
          ? 'soit l\u2019équivalent de ' + (Math.round(hours / 160) / 10) + ' ETP à temps plein (1 600 h/an)'
          : 'i.e. the equivalent of ' + (Math.round(hours / 160) / 10) + ' full-time roles (1,600 h/yr)';
      }
      form.addEventListener('input', compute); compute();
    });

    // ---------- AUDIT DE CONTRAT (v2 — base légale) ----------
    var CLAUSES = [
      { kw: /(r[eé]vision|indexation|price (adjustment|revision)|prix unitaire|pricing)/i, fr: 'Prix & révision / indexation', en: 'Price & revision / indexation',
        risk: /(indexation)[^.\n]{0,80}(non|sans|not applicable|excluded)/i, rfr: 'Clause d\u2019indexation neutralisée : vérifier la formule et la périodicité.', ren: 'Indexation clause neutralised: check formula and frequency.', ref: 'Directive 2011/7/UE (intérêts) · libre négociation' },
      { kw: /(dur[eé]e|tacite|renouvellement|term (of|of the) (contract|agreement)|renewal|expiry)/i, fr: 'Durée & renouvellement', en: 'Term & renewal',
        risk: /(tacite reconduction|automatic(al)? renewal|evergreen)/i, rfr: 'Renouvellement tacite : exiger une fenêtre de dénonciation écrite et un rappel calendaire.', ren: 'Auto-renewal: require a written notice window and a calendar reminder.', ref: 'Pratique contractuelle · droit national' },
      { kw: /(r[eé]siliation|r[eé]silier|termination|terminate)/i, fr: 'Résiliation (préavis, motifs)', en: 'Termination (notice, grounds)',
        risk: /(r[eé]siliation|r[eé]silier|termination)[^.\n]{0,120}(unilat[eé]ral|unilateral|at any time|discr[eé]tionnaire)/i, rfr: 'Résiliation unilatérale : exiger la réciprocité, un préavis et des motifs définis.', ren: 'Unilateral termination: require reciprocity, notice period and defined grounds.', ref: 'Liberté contractuelle encadrée · abus de droit (art. 1240 C. civ. FR)' },
      { kw: /(p[eé]nalit|service level|SLA|niveau de service|liquidated damages)/i, fr: 'Pénalités & niveaux de service (SLA)', en: 'Penalties & service levels (SLA)',
        risk: /(p[eé]nalit|penalt)[^.\n]{0,80}(plafonn|capped|limited)[^.\n]{0,40}(0|absen|none)/i, rfr: 'Pénalités sans plafond clair : fixer un plafond contractuel réciproque.', ren: 'Penalties without a clear cap: set a reciprocal contractual cap.', ref: 'Directive 2011/7/UE — pénalités dues de plein droit' },
      { kw: /(garantie|warrant)/i, fr: 'Garanties', en: 'Warranties' },
      { kw: /(responsabilit|liabilit|indemnif)/i, fr: 'Responsabilité & plafond', en: 'Liability & cap',
        risk: /(responsabilit|liabilit)[^.\n]{0,120}(illimit[eé]e?|sans plafond|unlimited|no cap)/i, rfr: 'Responsabilité illimitée détectée : exiger un plafond (pratique de marché : 12 mois de valeur du contrat), hors faute lourde et dommages corporels.', ren: 'Unlimited liability detected: require a cap (market practice: 12 months of contract value), excluding gross fault and personal injury.', ref: 'Pratique de marché · ordre public (dommages corporels)' },
      { kw: /(confidentialit|NDA|non-disclosure)/i, fr: 'Confidentialité', en: 'Confidentiality' },
      { kw: /(RGPD|GDPR|donn[eé]es personnelles|data protection|DPA|traitement des donn[eé]es)/i, fr: 'Protection des données (RGPD art. 28)', en: 'Data protection (GDPR art. 28)' },
      { kw: /(propri[eé]t[eé] intellectuelle|intellectual property|copyright|licen[cs]e)/i, fr: 'Propriété intellectuelle', en: 'Intellectual property' },
      { kw: /(sous[- ]traitant|subcontract)/i, fr: 'Sous-traitance', en: 'Subcontracting',
        risk: /(sous[- ]traitant|subcontract)[^.\n]{0,80}(libre|freely|without consent|sans (accord|approbation))/i, rfr: 'Sous-traitance sans approbation : exiger l\u2019accord préalable et la responsabilité du cocontractant.', ren: 'Subcontracting without approval: require prior consent and prime-party liability.', ref: 'RGPD art. 28 (sous-traitance de données)' },
      { kw: /(force majeure|act of god)/i, fr: 'Force majeure', en: 'Force majeure' },
      { kw: /(ESG|RSE|durabilit|sustainability|CSRD|devoir de vigilance|carbon)/i, fr: 'ESG / durabilité', en: 'ESG / sustainability',
        ref: 'CSRD — dir. (UE) 2022/2464 · CSDDD — dir. (UE) 2024/1760' },
      { kw: /(loi applicable|governing law|juridiction comp[eé]tente|exclusive jurisdiction)/i, fr: 'Droit applicable & juridictions', en: 'Governing law & jurisdiction',
        ref: 'CISG (Vienne 1980) — opt-out écrit si non souhaitée · Convention de New York 1958 (arbitrage)' },
      { kw: /(paiement|payment|facture|invoice|delai de paiement|payment terms)/i, fr: 'Délais & conditions de paiement', en: 'Payment terms',
        risk: /((9|9?0|1[02]0)\s*(j(ours)?|days?))/i, rfr: 'Délai de paiement de 90+ jours détecté : au-delà de 60 jours B2B, il faut une convention expresse non manifestement abusive — sinon non conforme.', ren: '90+ day payment term detected: beyond 60 days B2B, an express, not grossly unfair agreement is required — otherwise non-compliant.', ref: 'Directive 2011/7/UE · art. L.441-10 C. com. (FR)' }
    ];
    var PAYCAP = {
      ue: { cap: 60, fr: 'UE — défaut 30 j, maximum 60 j B2B (dir. 2011/7/UE) ; intérêts : BCE + 8 pts ; indemnité 40 €.', en: 'EU — default 30 days, 60-day B2B maximum (dir. 2011/7/EU); interest: ECB + 8 pts; €40 fee.' },
      fr: { cap: 60, fr: 'France — 60 j ou 45 j fin de mois (C. com. art. L.441-10) ; pénalités automatiques ; indemnité 40 €.', en: 'France — 60 days or 45 end-of-month (Fr. Commercial Code L.441-10); automatic penalties; €40 fee.' },
      de: { cap: 60, fr: 'Allemagne — défaut 30 j (BGB §271a), 60 j max en convention expresse.', en: 'Germany — 30-day default (BGB §271a), 60-day maximum by express agreement.' },
      es: { cap: 60, fr: 'Espagne — 60 j maximum (Ley 3/2004).', en: 'Spain — 60-day maximum (Ley 3/2004).' },
      it: { cap: 60, fr: 'Italie — 60 j maximum (DL 231/2002).', en: 'Italy — 60-day maximum (DL 231/2002).' },
      be: { cap: 60, fr: 'Belgique — défaut 30 j, 60 j max (loi du 2 août 2002).', en: 'Belgium — 30-day default, 60-day maximum (law of 2 Aug 2002).' },
      nl: { cap: 60, fr: 'Pays-Bas — défaut 30 j (art. 6:83 BW).', en: 'Netherlands — 30-day default (art. 6:83 DCC).' },
      pl: { cap: 60, fr: 'Pologne — défaut 30 j B2B, maximum 60 j sauf convention expresse (loi anti-retards 2019).', en: 'Poland — 30-day B2B default, 60-day maximum absent express agreement (2019 anti-delay act).' },
      uk: { cap: 60, fr: 'Royaume-Uni — Late Payment Act : défaut 30 j, 60 j max conventionnel ; intérêts base + 8 %.', en: 'UK — Late Payment Act: 30-day default, 60-day contractual maximum; interest base + 8%.' },
      ch: { cap: null, fr: 'Suisse — pas de plafond B2B strict ; intérêts légaux par défaut 5 % (CO art. 73). Vigilance contractuelle.', en: 'Switzerland — no strict B2B cap; statutory default interest 5% (CO art. 73). Contractual vigilance.' }
    };
    document.querySelectorAll('form.audit').forEach(function (form) {
      function compute() {
        var txt = form.querySelector('[name="txt"]').value || '';
        var fr = document.documentElement.lang !== 'en';
        var country = form.querySelector('[name="pays"]').value;
        var wantsPd = form.querySelector('[name="pd"]').checked;
        var wantsCbam = form.querySelector('[name="cbam"]').checked;
        var wantsIa = form.querySelector('[name="ia"]').checked;
        var ok = 0, warn = 0, missing = [], findings = [];
        function line(icon, text, ref) {
          findings.push('<div>' + icon + ' <b>' + text + '</b>' + (ref ? ' <span style="opacity:.75;">— ' + ref + '</span>' : '') + '</div>');
        }
        if (txt) {
          CLAUSES.forEach(function (c) {
            var name = fr ? c.fr : c.en;
            if (!c.kw.test(txt)) { missing.push(name); line('❌', name, c.ref || ''); return; }
            if (c.risk && c.risk.test(txt)) {
              warn++; line('⚠️', name + ' — ' + (fr ? c.rfr : c.ren), c.ref || '');
            } else { ok++; line('✅', name, c.ref || ''); }
          });
          if (wantsPd && !CLAUSES[7].kw.test(txt)) {
            line('🛑', fr ? 'Données personnelles échangées mais aucune clause RGPD : obligation d\u2019un contrat de traitement (art. 28) avant signature.' : 'Personal data exchanged but no GDPR clause: an art. 28 processing agreement is mandatory before signing.', 'RGPD — règlement (UE) 2016/679, art. 28');
          }
          if (wantsCbam) {
            var hasCarbon = /(CBAM|carbone|carbon|e Mission|emissions?)/i.test(txt);
            line(hasCarbon ? '✅' : '🛑', hasCarbon
              ? (fr ? 'Clause carbone/CBAM détectée : vérifier le partage des données d\u2019émissions et le prix du carbone dans la formule de prix.' : 'Carbon/CBAM clause detected: check emission-data sharing and the carbon price in the pricing formula.')
              : (fr ? 'Importations hors UE sans clause CBAM : prévoir la déclaration, le partage des données d\u2019émissions et la répercussion du coût carbone.' : 'Imports from outside the EU with no CBAM clause: provide for declaration, emission-data sharing and carbon-cost pass-through.'),
              'CBAM — règlement (UE) 2023/956, en vigueur 1er janvier 2026');
          }
          if (wantsIa) {
            var hasOversight = /(supervision humaine|human oversight|human in the loop|gouvernance de l'IA|AI governance)/i.test(txt);
            line(hasOversight ? '✅' : '🛑', hasOversight
              ? (fr ? 'Gouvernance IA détectée : documenter le niveau de risque et la supervision humaine prévus par l\u2019AI Act.' : 'AI governance detected: document the risk level and human oversight required by the AI Act.')
              : (fr ? 'Système d\u2019IA sans clause de gouvernance : prévoir transparence, niveau de risque, supervision humaine et gestion des données.' : 'AI system with no governance clause: provide transparency, risk level, human oversight and data handling.'),
              'AI Act — règlement (UE) 2024/1689');
          }
          var cap = PAYCAP[country];
          if (cap) {
            findings.push('<div style="margin-top:6px;">📍 ' + (fr ? cap.fr : cap.en) + '</div>');
          }
        }
        form.querySelector('.rN').textContent = txt ? ok + ' / ' + CLAUSES.length : '—';
        form.querySelector('.rR').textContent = txt ? warn : '—';
        form.querySelector('.rM').textContent = txt ? missing.length : '—';
        form.querySelector('.findings').innerHTML = findings.join('');
        var total = ok + warn + missing.length;
        form.querySelector('.verdictAudit').textContent = !txt
          ? (fr ? '➡️ Collez le texte de votre contrat pour lancer l\u2019analyse contre le socle légal.' : '➡️ Paste your contract text to run the analysis against the legal baseline.')
          : (warn + missing.length === 0
            ? (fr ? '✅ Aucune alerte contre le socle. La conformité formelle n\u2019exonère pas d\u2019une relecture du fond par votre juriste.' : '✅ No alerts against the baseline. Formal compliance does not exempt a substance review by your counsel.')
            : (missing.length > total / 2
              ? (fr ? '🛑 Contrat très incomplet : ' + missing.length + ' clauses du socle absentes. Ne pas signer en l\u2019état.' : '🛑 Very incomplete contract: ' + missing.length + ' baseline clauses missing. Do not sign as is.')
              : (fr ? '⚠️ ' + warn + ' clause(s) à risque et ' + missing.length + ' manquante(s) : points à traiter listés ci-dessus, avec références.' : '⚠️ ' + warn + ' at-risk and ' + missing.length + ' missing clause(s): issues listed above, with references.')));
      }
      form.addEventListener('input', compute); form.addEventListener('change', compute); compute();
    });

    // ---------- PRÉPARATEUR DE NÉGOCIATION (v2 — ZOPA & garde-fous) ----------
    var LEVIERS = {
      vol:       { fr: 'mettez en avant la hausse de volume ou la consolidation d\u2019autres sites pour justifier une remise sur quantité', en: 'lead with the volume growth or cross-site consolidation to justify a quantity discount' },
      duree:     { fr: 'échangez l\u2019engagement de durée contre un engagement de prix ferme (avec clause de révision)', en: 'trade the multi-year commitment for firm pricing (with a revision clause)' },
      paiement:  { fr: 'monétisez le paiement anticipé : un acompte se paye en escompte, pas en promesse', en: 'monetise early payment: an upfront instalment is paid for with a discount, not a promise' },
      spec:      { fr: 'proposez d\u2019ajuster les spécifications là où elles dépassent le besoin réel (sur-qualité = sur-coût)', en: 'offer to adjust specifications where they exceed the real need (over-quality = over-cost)' },
      logistique:{ fr: 'renégociez Incoterms, conditionnement ou fréquence de livraison : c\u2019est souvent la marge cachée du fournisseur', en: 'renegotiate Incoterms, packaging or delivery frequency: that is often the supplier\u2019s hidden margin' },
      multi:     { fr: 'rendez l\u2019alternative crédible : une offre concurrente chiffrée vaut mieux que toute menace verbale', en: 'make the alternative credible: a priced competing quote beats any verbal threat' }
    };
    document.querySelectorAll('form.nego').forEach(function (form) {
      function compute() {
        var fr = document.documentElement.lang !== 'en';
        var spend = num(form, 'spend'), obj = num(form, 'obj') / 100;
        var batna = num(form, 'batna'), wacc = num(form, 'wacc') / 100;
        var d1 = num(form, 'd1'), d2 = num(form, 'd2'), esc = num(form, 'esc') / 100;
        var country = form.querySelector('[name="pays"]').value;
        var target = spend * obj, ceiling = spend - batna;
        form.querySelector('.nTarget').textContent = fmt(target) + ' €';
        form.querySelector('.nBatna').textContent = ceiling > 0 ? fmt(ceiling) + ' €' : (fr ? '— (alternative non avantageuse)' : '— (alternative not advantageous)');
        form.querySelector('.nOpen').textContent = '- ' + fmt(spend * obj * 1.8) + ' €';
        form.querySelector('.nFloor').textContent = '- ' + fmt(spend * obj * 0.6) + ' €';
        form.querySelector('.nCash').textContent = fmt(spend * wacc * d1 / 365) + ' €';
        var escRate = (d1 > 10 && esc > 0) ? (esc / (1 - esc)) * (365 / (d1 - 10)) : 0;
        form.querySelector('.nEsc').textContent = escRate ? (Math.round(escRate * 10) / 10) + ' %/an' : '—';
        var lines = [];
        var cap = PAYCAP[country];
        if (cap && fr !== null) lines.push('📍 ' + (fr ? cap.fr : cap.en));
        if (cap && cap.cap && d2 > cap.cap) {
          lines.push('⚠️ ' + (fr ? 'Délai visé de ' + d2 + ' j > plafond légal de ' + cap.cap + ' j : demandez-le comme ancrage, attendez-vous à devoir revenir sous le plafond.' : 'Target of ' + d2 + ' days > legal cap of ' + cap.cap + ' days: ask for it as an anchor, expect to settle under the cap.'));
        }
        lines.push('⚖️ ' + (fr ? 'En cas de retard de paiement : intérêts au minimum BCE + 8 points + indemnité de 40 € — à inscrire au contrat (dir. 2011/7/UE).' : 'Late payment: interest at least ECB + 8 points + €40 statutory fee — write it into the contract (dir. 2011/7/EU).'));
        if (escRate) lines.push((escRate >= wacc * 100 ? '✅' : '⚠️') + ' ' + (fr ? 'L\u2019escompte de ' + Math.round(esc * 1000) / 10 + ' % rapporte un taux annualisé de ' + Math.round(escRate * 10) / 10 + ' %, ' + (escRate >= wacc * 100 ? 'au-dessus' : 'en dessous') + ' de votre WACC (' + Math.round(wacc * 1000) / 10 + ' %).' : 'The ' + Math.round(esc * 1000) / 10 + '% discount yields an annualised ' + Math.round(escRate * 10) / 10 + '%, ' + (escRate >= wacc * 100 ? 'above' : 'below') + ' your WACC (' + Math.round(wacc * 1000) / 10 + '%).'));
        if (batna > 0 && target > ceiling && ceiling > 0) {
          lines.push('🛑 ' + (fr ? 'Objectif de ' + fmt(target) + ' € au-delà de votre BATNA (' + fmt(ceiling) + ' € max) : baisser l\u2019objectif ou améliorer l\u2019alternative avant la séance.' : 'Target of ' + fmt(target) + ' € beyond your BATNA (' + fmt(ceiling) + ' € max): lower the target or improve the alternative before the meeting.'));
        }
        var levers = Array.prototype.slice.call(form.querySelectorAll('[name="lev"]:checked')).map(function (el) { return el.value; });
        if (levers.length) {
          lines.push((fr ? 'Argumentaire de séance :' : 'Meeting playbook:'));
          levers.forEach(function (l, i) { lines.push((i + 1) + '. ' + (fr ? LEVIERS[l].fr : LEVIERS[l].en)); });
        }
        form.querySelector('.plan').innerHTML = lines.map(function (t) { return '<div>• ' + t + '</div>'; }).join('');
        form.querySelector('.verdictNego').textContent = fr
          ? (levers.length >= 3 ? '➡️ Position solide : ' + levers.length + ' leviers actifs. Ouvrez à -' + fmt(spend * obj * 1.8) + ' €, ne signez jamais sous -' + fmt(spend * obj * 0.6) + ' € sans contrepartie.' : '➡️ Position limitée : ' + levers.length + ' levier(s). Préparez des contreparties non monétaires (reporting, forecast, co-innovation).')
          : (levers.length >= 3 ? '➡️ Strong position: ' + levers.length + ' active levers. Open at -' + fmt(spend * obj * 1.8) + ' €, never sign below -' + fmt(spend * obj * 0.6) + ' € without a trade-off.' : '➡️ Limited position: ' + levers.length + ' lever(s). Prepare non-monetary trade-offs (reporting, forecasts, co-innovation).');
      }
      form.addEventListener('input', compute); form.addEventListener('change', compute); compute();
    });

    // ---------- CHECKLIST ----------
    document.querySelectorAll('.check-wrap').forEach(function (wrap) {
      var boxes = wrap.querySelectorAll('input[type="checkbox"]'), key = 'procurelab-checklist';
      try {
        var saved = JSON.parse(localStorage.getItem(key) || '[]');
        boxes.forEach(function (b, i) { b.checked = saved.indexOf(i) > -1; });
      } catch (e) {}
      function update() {
        var n = 0;
        boxes.forEach(function (b, i) { if (b.checked) { n++; b.closest('li').classList.add('done'); } else { b.closest('li').classList.remove('done'); } });
        wrap.querySelectorAll('.pcount').forEach(function (s) { s.textContent = n + ' / ' + boxes.length; });
        wrap.querySelectorAll('.progress i').forEach(function (b) { b.style.width = (n / boxes.length * 100) + '%'; });
        try { localStorage.setItem(key, JSON.stringify(Array.prototype.map.call(boxes, function (b, i) { return b.checked ? i : -1; }).filter(function (i) { return i > -1; }))); } catch (e) {}
      }
      boxes.forEach(function (b) { b.addEventListener('change', update); });
      update();
    });

    // Appel initial unique, une fois tous les composants construits
    show(initialLang);
  })();

    // ---------- SÉCURITÉ : aucun envoi de formulaire (site statique, tout est local) ----------
    document.querySelectorAll('form').forEach(function (f) {
      f.addEventListener('submit', function (e) { e.preventDefault(); });
    });

    // ---------- SCOUT — GUIDE VISITEUR 100 % LOCAL ----------
    var SCOUT = {
      fr: [
        { k: /(commande|bon de commande|p2p|r[ée]ception|facture|conduit)/i, a: '<a href="#outils">Flow</a>, l\u2019exécution : budget contrôlé, référence de commande générée, rapprochement à 3 voies (commande / réception / facture) avec tolérance, export JSON vers Odoo ou ERPNext.' },
        { k: /(onboarding|nouveau fournisseur|iban|rib|activer un fournisseur|harbor)/i, a: '<a href="#outils">Vault</a>, l\u2019onboarding fournisseurs : identité (Pulse), IBAN validé par le checksum ISO 13616, sanctions UE, assurance, RGPD art. 28 — score de complétude 0-5 avant activation.' },
        { k: /(outil|calcul|tco|carbone|balance)/i, a: 'Le <a href="#outils">calculateur TCO carbone</a> (Scale) compare deux fournisseurs prix + logistique + carbone, avec le prix du carbone que vous choisissez. Tout se calcule dans votre navigateur.' },
        { k: /(contrat|audit|clause|bastion)/i, a: '<a href="#outils">Clause</a>, l\u2019audit de contrats, confronte votre texte à un socle de 14 clauses et aux règles européennes (délais de paiement, RGPD art. 28, CBAM, AI Act). Collez votre contrat — il ne quitte jamais votre machine.' },
        { k: /(n[ée]goci|leverage|remise|escompte|batna|zopa)/i, a: '<a href="#outils">Deal</a>, le préparateur de négociation, calcule votre ancrage, votre repli, votre plafond BATNA, le coût de trésorerie des délais et l\u2019escompte annualisé — avec les garde-fous légaux de votre pays.' },
        { k: /(roi|retour|investissement|temps gagn)/i, a: 'Le <a href="#outils">calculateur ROI</a> chiffre les heures et les euros gagnés sur un processus automatisé, en ETP équivalents.' },
        { k: /(chiffre|statistique|donn[ée]e de march[ée]|source)/i, a: 'Les <a href="#chiffres">chiffres de la semaine</a> sont repris tels quels d\u2019études publiées, avec le lien vers chaque source. Aucun chiffre inventé, aucune agrégation.' },
        { k: /(domaine|transformation|capex|digital|direct|indirect)/i, a: 'La plateforme couvre <a href="#domaines">5 domaines</a> : transformation achats, CAPEX, digitalisation, achats directs et indirects — chacun avec ses onglets dédiés.' },
        { k: /[ée]quipe|sp[ée]cialiste|draft|rank|sift|pulse|masthead|gatekeeper|echo|beacon|compass|anchor|agora|gauge|concierge|forge|shield|watchtower|yield|catalyst|keystone|circuit|anvil|meridian|lumen/i, a: 'Découvrez <a href="#agents">l\u2019équipe du Lab</a> : 7 spécialistes achats, 5 superviseurs par domaine et l\u2019Académie (Lumen). Chacun a un nom et un livrable.' },
        { k: /(prix|tarif|offre|abonnement|pro|entreprise|gratuit)/i, a: 'Pas d\u2019abonnement ici : <a href="#offres">payez à l\u2019usage</a>. 1 crédit = 1 livrable d\u2019un spécialiste. Pack Starter : 30 crédits à 29 € HT, valables 12 mois, changeables à tout moment. Les outils restent gratuits.' },
        { k: /(newsletter|email|abonn|r[ée]cevoir)/i, a: 'Recevez l\u2019édition chaque jeudi : <a href="#communaute">inscription à la newsletter</a> en un clic, FR et EN.' },
        { k: /(donn[ée]e|confidentialit|rgpd|gdpr|stock|cookie|traceur|s[ée]curit|rgpd)/i, a: 'Tout est expliqué dans <a href="#donnees">Vos données</a> : stockage local dans votre navigateur, traitement 100 % local, aucun cookie ni traceur, statistiques d\u2019audience agrégées uniquement.' },
        { k: /(blog|article|guide)/i, a: 'Le <a href="blog/ia-achats-2026-europe.html">blog</a> publie un article de fond chaque semaine, optimisé pour la recherche et sourcé.' },
        { k: /(checklist|fournisseur ia|ia agentique|gouvernance)/i, a: 'La <a href="#checklist">checklist d\u2019évaluation d\u2019un fournisseur d\u2019IA agentique</a> couvre gouvernance, traçabilité et cadre de délégation. Elle reste dans votre navigateur.' },
        { k: /(communaut[ée]|linkedin|d[ée]bat|partager)/i, a: 'Réagissez au <a href="#debat">débat de la semaine</a>, rejoignez la <a href="#communaute">communauté</a> et partagez l\u2019édition sur LinkedIn en un clic.' },
        { k: /(dashboard|tableau de bord|utilisation|suivi|usage|cr[ée]dit)/i, a: fr0() ? 'Votre <a href="#dashboard">tableau de bord</a> compte chaque action en temps réel — localement, dans votre navigateur.' : 'Your <a href="#dashboard">dashboard</a> counts every action in real time — locally, in your browser.' },
        { k: /(contact|aide|support|question)/i, a: 'Une question précise ? <a href="mailto:contact@procurelab.eu">contact@procurelab.eu</a> — réponse en FR ou EN sous 24 h ouvrées.' }
      ],
      en: [
        { k: /(order|purchase order|p2p|receipt|invoice|conduit)/i, a: '<a href="#outils">Flow</a>, execution: budget checked, order reference generated, 3-way match (order / receipt / invoice) with tolerance, JSON export to Odoo or ERPNext.' },
        { k: /(onboarding|new supplier|iban|activate a supplier|harbor)/i, a: '<a href="#outils">Vault</a>, supplier onboarding: identity (Pulse), IBAN validated with the ISO 13616 checksum, EU sanctions, insurance, GDPR art. 28 — 0-5 completeness score before activation.' },
        { k: /(tool|calculat|tco|carbon|balance)/i, a: 'The <a href="#outils">carbon TCO calculator</a> (Scale) compares two suppliers on price + logistics + carbon, with the carbon price you set. Everything computes in your browser.' },
        { k: /(contract|audit|clause|bastion)/i, a: '<a href="#outils">Clause</a>, the contract audit, checks your text against a 14-clause baseline and European rules (payment terms, GDPR art. 28, CBAM, AI Act). Paste your contract — it never leaves your machine.' },
        { k: /(negoti|leverage|discount|batna|zopa)/i, a: '<a href="#outils">Deal</a>, the negotiation prep, computes your anchor, fallback, BATNA ceiling, cash cost of terms and annualised discount — with your country\u2019s legal guardrails.' },
        { k: /(roi|return|investment|time saved)/i, a: 'The <a href="#outils">ROI calculator</a> quantifies hours and euros saved on an automated process, in full-time equivalents.' },
        { k: /(figure|statistic|market data|source)/i, a: 'The <a href="#chiffres">week\u2019s figures</a> are taken as published, with a link to every source. No invented numbers, no aggregation.' },
        { k: /(domain|transformation|capex|digital|direct|indirect)/i, a: 'The platform covers <a href="#domaines">5 domains</a>: procurement transformation, CAPEX, digitalisation, direct and indirect procurement — each with its own tabs.' },
        { k: /team|specialist|draft|rank|sift|pulse|masthead|gatekeeper|echo|beacon|compass|anchor|agora|gauge|concierge|forge|shield|watchtower|yield|catalyst|keystone|circuit|anvil|meridian|lumen/i, a: 'Meet <a href="#agents">the Lab team</a>: 7 procurement specialists, 5 domain supervisors and the Academy (Lumen). Each has a name and a deliverable.' },
        { k: /(price|pricing|plan|subscription|pro|enterprise|free)/i, a: 'No subscription here: <a href="#offres">pay as you go</a>. 1 credit = 1 specialist deliverable. Starter pack: 30 credits for €29 excl. VAT, valid 12 months, switchable anytime. The tools stay free.' },
        { k: /(newsletter|email|subscri|receive)/i, a: 'Get the edition every Thursday: <a href="#communaute">one-click newsletter signup</a>, FR and EN.' },
        { k: /(data|privacy|gdpr|storage|cookie|tracker|securit)/i, a: 'Everything is explained in <a href="#donnees">Your data</a>: local browser storage, 100% local processing, no cookies or trackers, aggregated audience stats only.' },
        { k: /(blog|article|guide)/i, a: 'The <a href="blog/ia-achats-2026-europe.html">blog</a> publishes an in-depth article every week, search-optimised and sourced.' },
        { k: /(checklist|ai supplier|agentic|governance)/i, a: 'The <a href="#checklist">agentic AI supplier checklist</a> covers governance, traceability and delegation frameworks. It stays in your browser.' },
        { k: /(community|linkedin|debate|share)/i, a: 'React to the <a href="#debat">weekly debate</a>, join the <a href="#communaute">community</a> and share the edition on LinkedIn in one click.' },
        { k: /(contact|help|support|question)/i, a: 'A specific question? <a href="mailto:contact@procurelab.eu">contact@procurelab.eu</a> — answered in FR or EN within 24 business hours.' }
      ]
    };
    function fr0() { return document.documentElement.lang !== 'en'; }
    var SCOUT_CHIPS = {
      fr: ['Outils', 'Tarifs', 'Vos données', 'L\u2019équipe'],
      en: ['Tools', 'Pricing', 'Your data', 'The team']
    };
    (function () {
      var fab = document.getElementById('scoutFab'), panel = document.getElementById('scoutPanel');
      var log = document.getElementById('scoutLog'), chips = document.getElementById('scoutChips');
      var input = document.getElementById('scoutInput');
      if (!fab) return;
      function opened() { return !panel.hidden; }
      function fr() { return document.documentElement.lang !== 'en'; }
      function addMsg(html, who) {
        var d = document.createElement('div');
        d.className = 'scout-msg ' + who;
        if (who === 'user') { d.textContent = html; } else { d.innerHTML = html; }
        log.appendChild(d); log.scrollTop = log.scrollHeight;
      }
      function greet() {
        addMsg(fr()
          ? 'Bonjour, je suis <b>Scout</b>, votre guide dans le Lab. Où voulez-vous aller ? (Tout tourne dans votre navigateur — vos questions ne sortent pas de votre machine.)'
          : 'Hi, I am <b>Scout</b>, your guide in the Lab. Where can I take you? (Everything runs in your browser — your questions never leave your machine.)', 'bot');
        chips.innerHTML = '';
        (fr() ? SCOUT_CHIPS.fr : SCOUT_CHIPS.en).forEach(function (c) {
          var b = document.createElement('button'); b.type = 'button'; b.textContent = c;
          b.addEventListener('click', function () { ask(c); });
          chips.appendChild(b);
        });
      }
      function ask(q) {
        addMsg(q, 'user');
        var base = fr() ? SCOUT.fr : SCOUT.en;
        var hit = null;
        for (var i = 0; i < base.length; i++) { if (base[i].k.test(q)) { hit = base[i]; break; } }
        addMsg(hit ? hit.a
          : (fr() ? 'Je n\u2019ai pas de réponse sûre à ça — je ne devine pas. Essayez un mot-clé (outils, tarifs, données, équipe) ou écrivez à <a href="mailto:contact@procurelab.eu">contact@procurelab.eu</a>.'
                  : 'I have no verified answer for that — I will not guess. Try a keyword (tools, pricing, data, team) or write to <a href="mailto:contact@procurelab.eu">contact@procurelab.eu</a>.'), 'bot');
      }
      function toggle() {
        if (opened()) { panel.hidden = true; return; }
        panel.hidden = false;
        if (!log.children.length) greet();
        input.focus();
      }
      fab.addEventListener('click', toggle);
      document.getElementById('scoutClose').addEventListener('click', function () { panel.hidden = true; });
      document.getElementById('navScout').addEventListener('click', function (e) { e.preventDefault(); toggle(); });
      document.getElementById('scoutForm').addEventListener('submit', function (e) {
        e.preventDefault();
        var q = input.value.trim();
        if (!q) return;
        input.value = ''; ask(q);
      });
    })();

    // ---------- BARRE DE PROGRESSION DE LECTURE ----------
    var progress = document.getElementById('progress');
    if (progress) {
      window.addEventListener('scroll', function () {
        var h = document.documentElement;
        var p = h.scrollTop / (h.scrollHeight - h.clientHeight || 1);
        progress.style.width = (p * 100).toFixed(2) + '%';
      }, { passive: true });
    }

    // ---------- FICHES SPÉCIALISTES (100 % local) ----------
    var SPECS = {
      blueprint: {
        ico: '<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#68ccd1" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17 17 3l4 4L7 21z"/><path d="m8 16 1.5 1.5"/><path d="m11 13 1.5 1.5"/><path d="m14 10 1.5 1.5"/></svg>', fr: { name: 'Draft', role: 'Cahier des charges',
          input: 'Votre besoin, même flou : une phrase, un cahier des charges existant, ou une liste de contraintes.',
          method: ['Critères pondérés : la somme des pondérations est vérifiée = 100 %, sinon Draft refuse de livrer.',
                   'Échelle de notation 0-4 avec descripteurs par niveau (pas de note libre, donc pas de biais).',
                   'Grilles prêtes pour l\u2019AI Act (niveau de risque, supervision humaine) et le RGPD art. 28 si données personnelles.',
                   'Exigence d\u2019émissions intégrée quand le besoin relève du CBAM.'],
          sources: 'Directive marchés publics 2014/24/UE (art. 69 pour les offres anormalement basses) · RGPD art. 28 · Règlement CBAM 2023/956 · AI Act 2024/1689.',
          output: 'Un cahier des charges structuré + une grille de scoring pondérée, prêts à lancer en consultation.',
          avail: 'Par crédits — dès le pack Starter (29 € HT)' },
        en: { name: 'Draft', role: 'Specifications (RFP)',
          input: 'Your need, even vague: one sentence, an existing spec, or a list of constraints.',
          method: ['Weighted criteria: the sum of weights is checked to equal 100%, otherwise Draft refuses to deliver.',
                   '0-4 rating scale with descriptors per level (no free-form scores, so no bias).',
                   'Ready-made grids for the AI Act (risk level, human oversight) and GDPR art. 28 when personal data is involved.',
                   'Emissions requirement built in when the need falls under CBAM.'],
          sources: 'Public procurement directive 2014/24/EU (art. 69 on abnormally low tenders) · GDPR art. 28 · CBAM regulation 2023/956 · AI Act 2024/1689.',
          output: 'A structured specification pack + a weighted scoring grid, ready to launch your consultation.',
          avail: 'By credits — from the Starter pack (€29 excl. VAT)' } },
      verdict: {
        ico: '<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#68ccd1" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 21 19H3z"/><path d="M12 3v16"/><path d="M3 19c3-1.5 6-1.5 9 0 3-1.5 6-1.5 9 0" opacity=".45"/></svg>', fr: { name: 'Rank', role: 'Analyse d\u2019offres',
          input: 'Les réponses fournisseurs + votre grille Draft (pondérations et échelle).',
          method: ['Score = somme de (note × poids) sur chaque critère — calcul transparent, reproductible.',
                   'Normalisation du prix pour comparer des volumes ou périmètres différents.',
                   'TCO carbone intégré au score quand des émissions sont fournies.',
                   'Détection des offres anormalement basses et des offres déséquilibrées.'],
          sources: 'Directive 2014/24/UE, art. 69 (offres anormalement basses) · méthode de scoring de votre grille.',
          output: 'Matrice notée + rapport d\u2019analyse prêt à présenter en comité d\u2019attribution.',
          avail: 'Par crédits — dès le pack Starter (29 € HT)' },
        en: { name: 'Rank', role: 'Bid analysis',
          input: 'Supplier responses + your Draft grid (weights and scale).',
          method: ['Score = sum of (rating × weight) per criterion — transparent, reproducible maths.',
                   'Price normalisation to compare different volumes or scopes.',
                   'Carbon TCO built into the score when emissions data is provided.',
                   'Detection of abnormally low and unbalanced bids.'],
          sources: 'Directive 2014/24/EU art. 69 (abnormally low tenders) · the scoring method of your grid.',
          output: 'A scored matrix + analysis report ready for your award committee.',
          avail: 'By credits — from the Starter pack (€29 excl. VAT)' } },
      distiller: {
        ico: '<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#68ccd1" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5h18l-7 8v6l-4 2v-8z"/><path d="M7 9h10" opacity=".45"/></svg>', fr: { name: 'Sift', role: 'Nettoyeur de dépenses',
          input: 'Un export de vos données de dépenses (CSV, Excel) — traité localement, jamais envoyé.',
          method: ['Classification par familles d\u2019achat et détection des doublons.',
                   'Achats sauvages : dépenses hors contrats identifiées par les libellés fournisseurs.',
                   'Pareto ABC : concentration de la dépense pour prioriser vos efforts.',
                   'DPO (délai moyen de paiement) comparé au plafond légal de votre pays.',
                   'Exposition CBAM : importations concernées selon l\u2019annexe I du règlement.'],
          sources: 'Directive 2011/7/UE (délais de paiement) + plafonds nationaux FR/DE/ES/IT/BE/NL/PL/UK/CH · Règlement CBAM 2023/956, annexe I.',
          output: 'CSV classé + rapport d\u2019anomalies avec recommandations de consolidation.',
          avail: 'Par crédits — dès le pack Starter (29 € HT)' },
        en: { name: 'Sift', role: 'Spend cleaner',
          input: 'An export of your spend data (CSV, Excel) — processed locally, never sent.',
          method: ['Category classification and duplicate detection.',
                   'Maverick buying: off-contract spend flagged via supplier names.',
                   'Pareto ABC: spend concentration to prioritise your effort.',
                   'DPO (average payment terms) checked against your country\u2019s legal cap.',
                   'CBAM exposure: in-scope imports per the regulation\u2019s Annex I.'],
          sources: 'Directive 2011/7/EU (late payment) + national caps FR/DE/ES/IT/BE/NL/PL/UK/CH · CBAM regulation 2023/956, Annex I.',
          output: 'A classified CSV + anomaly report with consolidation recommendations.',
          avail: 'By credits — from the Starter pack (€29 excl. VAT)' } },
      sentinel: {
        ico: '<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#68ccd1" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19.1 4.9A10 10 0 0 0 4.9 4.9"/><path d="M16.2 7.8a6 6 0 0 0-8.4 0"/><circle cx="12" cy="12" r="2"/><path d="m13.4 13.4 6.4 6.4"/></svg>', fr: { name: 'Pulse', role: 'Veille fournisseurs',
          input: 'Le nom d\u2019un fournisseur critique — Pulse construit sa fiche complète.',
          method: ['Santé financière : registres officiels par pays (Infogreffe, Handelsregister, Companies House, KVK…).',
                   'Listes de sanctions de l\u2019UE vérifiées systématiquement.',
                   'Actualités, risques géopolitiques et signaux ESG — chaque fait est daté et lié.',
                   'Règle d\u2019or : ce qui n\u2019est pas confirmé est marqué « à confirmer », jamais présenté comme un fait.'],
          sources: 'Registres officiels nationaux · sanctions UE (EUR-Lex) · presse et sources citées article par article.',
          output: 'Une fiche de veille sourcée, prête pour votre revue fournisseurs.',
          avail: 'Par crédits — dès le pack Starter (29 € HT)' },
        en: { name: 'Pulse', role: 'Supplier watch',
          input: 'The name of a critical supplier — Pulse builds the full brief.',
          method: ['Financial health: official registries per country (Infogreffe, Handelsregister, Companies House, KVK…).',
                   'EU sanctions lists checked systematically.',
                   'News, geopolitical risk and ESG signals — every fact is dated and linked.',
                   'Golden rule: anything unconfirmed is marked "to be confirmed", never presented as fact.'],
          sources: 'National official registries · EU sanctions (EUR-Lex) · press and sources cited item by item.',
          output: 'A sourced supplier brief, ready for your supplier review.',
          avail: 'By credits — from the Starter pack (€29 excl. VAT)' } },
      leverage: {
        ico: '<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#68ccd1" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m3 19 15-13"/><path d="M18 6 21 9"/><path d="M12 19h-2a2 2 0 0 1 2-2z"/></svg>', fr: { name: 'Deal', role: 'Préparation de négociation',
          input: 'La dépense annuelle, votre objectif de gain, le coût de votre alternative (BATNA), vos délais de paiement.',
          method: ['ZOPA : ancrage = objectif × 1,8 · repli = objectif × 0,6 · plafond = dépense − coût de l\u2019alternative.',
                   'Coût de trésorerie des délais = dépense × WACC × jours / 365.',
                   'Taux annualisé de l\u2019escompte = e/(1−e) × 365/(délai − 10) — comparé à votre WACC.',
                   'Garde-fous légaux : alerte si le délai visé dépasse le plafond de votre pays.',
                   'L\u2019outil gratuit de la page applique exactement ces formules — testez-le.'],
          sources: 'Directive 2011/7/UE (60 j B2B max, intérêts BCE + 8 pts, indemnité 40 €) + spécificités nationales · WACC à votre taux.',
          output: 'Plan de négociation : ouverture, cible, repli, plafond BATNA + mémo 1 page et argumentaire de séance.',
          avail: 'Par crédits — calculateur gratuit sur la page' },
        en: { name: 'Deal', role: 'Negotiation prep',
          input: 'Annual spend, your savings target, the cost of your alternative (BATNA), your payment terms.',
          method: ['ZOPA: anchor = target × 1.8 · fallback = target × 0.6 · ceiling = spend − alternative cost.',
                   'Cash cost of terms = spend × WACC × days / 365.',
                   'Annualised discount rate = e/(1−e) × 365/(days − 10) — compared to your WACC.',
                   'Legal guardrails: alert if the target terms exceed your country\u2019s cap.',
                   'The free tool on this page applies exactly these formulas — try it.'],
          sources: 'Directive 2011/7/EU (60-day B2B cap, ECB + 8 pts interest, €40 fee) + national specifics · WACC at your rate.',
          output: 'Negotiation plan: opening, target, fallback, BATNA ceiling + 1-page memo and meeting playbook.',
          avail: 'By credits — free calculator on the page' } },
      bastion: {
        ico: '<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#68ccd1" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2.5"/><path d="M12 7.5V21"/><path d="M8 10h8"/><path d="M5 13a7 7 0 0 0 14 0"/></svg>', fr: { name: 'Clause', role: 'Audit de contrats',
          input: 'Le texte de votre contrat — collé dans l\u2019outil ou l\u2019offre Pro. Rien ne quitte votre machine.',
          method: ['Socle de 14 clauses confrontées à votre texte : prix & révision, durée & reconduction, résiliation, SLA, garanties, responsabilité, confidentialité, RGPD, PI, sous-traitance, force majeure, ESG, droit applicable, paiement.',
                   '8 détections de risque : indexation neutralisée, reconduction tacite, résiliation unilatérale, pénalités sans plafond, responsabilité illimitée, sous-traitance libre, délai 90 j+, absence de clause RGPD.',
                   'Garde-fous pays : plafond de délai et régime d\u2019intérêts de chaque juridiction.',
                   'Score calculé par famille — pas d\u2019interprétation libre.'],
          sources: 'Dir. 2011/7/UE + caps nationaux · RGPD art. 28 · CSRD 2022/2464 · CSDDD 2024/1760 · CBAM 2023/956 · AI Act 2024/1689 · CISG · Convention de New York 1958 · Incoterms 2020.',
          output: 'Rapport d\u2019audit : clauses OK / à risque / manquantes, avec références légales et avenants à négocier.',
          avail: 'Audit gratuit sur la page — version crédits avec votre socle mémorisé' },
        en: { name: 'Clause', role: 'Contract audit',
          input: 'Your contract text — pasted into the tool or in the Pro plan. Nothing leaves your machine.',
          method: ['A 14-clause baseline checked against your text: price & revision, term & renewal, termination, SLAs, warranties, liability, confidentiality, GDPR, IP, subcontracting, force majeure, ESG, governing law, payment.',
                   '8 risk detections: neutralised indexation, auto-renewal, unilateral termination, uncapped penalties, unlimited liability, free subcontracting, 90-day terms, missing GDPR clause.',
                   'Country guardrails: payment cap and interest regime per jurisdiction.',
                   'Score computed per family — no free interpretation.'],
          sources: 'Dir. 2011/7/EU + national caps · GDPR art. 28 · CSRD 2022/2464 · CSDDD 2024/1760 · CBAM 2023/956 · AI Act 2024/1689 · CISG · New York Convention 1958 · Incoterms 2020.',
          output: 'Audit report: OK / at-risk / missing clauses, with legal references and clauses to renegotiate.',
          avail: 'Free audit tool on the page — credits version with your saved baseline' } },
      balance: {
        ico: '<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#68ccd1" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 19a9 9 0 1 1 15 0"/><path d="m12 13 4-4.5"/><circle cx="12" cy="13" r="1.4"/><path d="M2.5 19h19" opacity=".45"/></svg>', fr: { name: 'Scale', role: 'TCO carbone & CBAM',
          input: 'Deux scénarios fournisseurs : prix unitaire, logistique, émissions (à obtenir de vos fournisseurs — c\u2019est l\u2019exigence CBAM).',
          method: ['TCO = (prix unitaire + logistique + émissions × prix du carbone) × volume, par fournisseur.',
                   'Prix du carbone : le vôtre (prix interne) ou une référence de marché — vous le fixez.',
                   'Sensibilité ±20 % sur le prix du carbone pour tester la robustesse de la décision.',
                   'Actualisation financière au WACC pour les engagements pluriannuels.'],
          sources: 'Règlement CBAM 2023/956 (en vigueur 1er janvier 2026) · prix EU ETS de référence · Incoterms 2020 pour la composante logistique.',
          output: 'Note comparative : fournisseur le moins cher en coût total carbone inclus, avec sensibilité.',
          avail: 'Outil gratuit sur la page — version crédits avec historique' },
        en: { name: 'Scale', role: 'Carbon & CBAM TCO',
          input: 'Two supplier scenarios: unit price, logistics, emissions (to obtain from suppliers — exactly what CBAM requires).',
          method: ['TCO = (unit price + logistics + emissions × carbon price) × volume, per supplier.',
                   'Carbon price: yours (internal price) or a market reference — you set it.',
                   '±20% sensitivity on the carbon price to test how robust the decision is.',
                   'Financial discounting at your WACC for multi-year commitments.'],
          sources: 'CBAM regulation 2023/956 (in force 1 January 2026) · EU ETS reference price · Incoterms 2020 for the logistics component.',
          output: 'Comparison note: the cheapest supplier on total cost including carbon, with sensitivity.',
          avail: 'Free tool on the page — credits version with history' } },
      harbor: {
        ico: '<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#68ccd1" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20c1.5-1.5 3-1.5 4.5 0 1.5-1.5 3-1.5 4.5 0 1.5-1.5 3-1.5 4.5 0 1-1 1.5-2 1.5-2"/><path d="M4 20h16"/><path d="M6 17V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v11"/><path d="M9 8h6"/><path d="M9 12h6"/></svg>',
        fr: { name: 'Vault', role: 'Onboarding fournisseurs',
          input: 'Le nom du fournisseur, son IBAN et ses pièces : registre, sanctions, assurance, contrat, RGPD.',
          method: ['Identité : la fiche Pulse (registres officiels) sert de pièce d\u2019identité du fournisseur.',
                   'Compte bancaire : validité de l\u2019IBAN calculée par le mod-97 ISO 13616 — une erreur de saisie est détectée avant le premier virement.',
                   'Sanctions UE : vérification obligatoire, tracée à la date du jour.',
                   'Assurance RC, contrat signé, clause RGPD art. 28 : chaque pièce manquante est listée.',
                   'Score de complétude 0-5 : Vault ne déclare « prêt à activer » qu\u2019à 5/5.'],
          sources: 'ISO 13616 (checksum IBAN) · registres officiels nationaux (via Pulse) · sanctions UE (EUR-Lex) · RGPD art. 28.',
          output: 'Un dossier fournisseur complet avec score, prêt pour la première commande.',
          avail: 'Par crédits — dès le pack Starter (29 € HT)' },
        en: { name: 'Vault', role: 'Supplier onboarding',
          input: 'The supplier\u2019s name, its IBAN and its documents: registry, sanctions, insurance, contract, GDPR.',
          method: ['Identity: the Pulse brief (official registries) acts as the supplier\u2019s ID.',
                   'Bank account: IBAN validity computed with the ISO 13616 mod-97 — a typo is caught before the first transfer.',
                   'EU sanctions: mandatory check, dated on the day.',
                   'Liability insurance, signed contract, GDPR art. 28 clause: every missing piece is listed.',
                   'Completeness score 0-5: Vault only says "ready to activate" at 5/5.'],
          sources: 'ISO 13616 (IBAN checksum) · national official registries (via Pulse) · EU sanctions (EUR-Lex) · GDPR art. 28.',
          output: 'A complete supplier file with score, ready for the first order.',
          avail: 'By credits — from the Starter pack (€29 excl. VAT)' } },
      conduit: {
        ico: '<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#68ccd1" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/><path d="M7 14h6"/><path d="M7 17h4"/></svg>',
        fr: { name: 'Flow', role: 'Exécution & commandes',
          input: 'La demande validée par Warrant, les lignes d\u2019achat, le budget approuvé — puis, à la facture, les montants reçus et facturés.',
          method: ['Budget : total TTC comparé à l\u2019enveloppe approuvée — hors enveloppe, pas de commande.',
                   'Référence de commande générée, horodatée, journalisée localement.',
                   'Rapprochement à 3 voies : commande vs réception vs facture, tolérance paramétrable (2 % par défaut).',
                   'Au-delà de la tolérance : paiement bloqué jusqu\u2019à résolution — la pratique anti-fraude standard.',
                   'Export JSON générique, mappable vers Odoo (purchase.order) ou ERPNext (Purchase Order).'],
          sources: 'Directive 2011/7/UE (délais de paiement sur facture) · tolérances de rapprochement paramétrables (politique achats).',
          output: 'Un bon de commande contrôlé et un statut de paiement clair : à payer, à vérifier, bloqué.',
          avail: 'Par crédits — dès le pack Starter (29 € HT)' },
        en: { name: 'Flow', role: 'Execution & orders',
          input: 'The request approved by Warrant, the purchase lines, the approved budget — then, at invoice time, received and invoiced amounts.',
          method: ['Budget: total incl. VAT against the approved envelope — beyond it, no order.',
                   'Order reference generated, timestamped, logged locally.',
                   '3-way match: order vs receipt vs invoice, configurable tolerance (2% default).',
                   'Beyond tolerance: payment blocked until resolution — standard anti-fraud practice.',
                   'Generic JSON export, mappable to Odoo (purchase.order) or ERPNext (Purchase Order).'],
          sources: 'Directive 2011/7/EU (invoice payment terms) · configurable match tolerances (procurement policy).',
          output: 'A controlled purchase order and a clear payment status: payable, to review, blocked.',
          avail: 'By credits — from the Starter pack (€29 excl. VAT)' } },
    };
    (function () {
      var overlay = document.getElementById('specOverlay');
      if (!overlay) return;
      var dlg = document.getElementById('specDialog'), body = document.getElementById('specBody');
      function fr() { return document.documentElement.lang !== 'en'; }
      function esc(x) { var d = document.createElement('div'); d.textContent = x; return d.innerHTML; }
      function open(key) {
        var sp = SPECS[key]; if (!sp) return;
        var L = fr() ? sp.fr : sp.en;
        document.getElementById('specIco').innerHTML = sp.ico;
        document.getElementById('specTitle').textContent = L.name;
        document.getElementById('specRole').textContent = L.role;
        var h = '<h5>' + (fr() ? 'Ce que vous fournissez' : 'What you provide') + '</h5><p>' + esc(L.input) + '</p>'
          + '<h5>' + (fr() ? 'Sa méthode — des calculs, pas des impressions' : 'Its method — calculations, not impressions') + '</h5><ul>'
          + L.method.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul>'
          + '<h5>' + (fr() ? 'Ses sources' : 'Its sources') + '</h5><p>' + esc(L.sources) + '</p>'
          + '<h5>' + (fr() ? 'Livrable' : 'Deliverable') + '</h5><p>' + esc(L.output) + '</p>'
          + '<span class="spec-tag">' + esc(L.avail) + '</span>'
          + '<div class="spec-demo-row"><button type="button" class="spec-demo" data-demo="' + key + '">'
          + (fr() ? '\u25B6 Essayer avec un exemple' : '\u25B6 Try a worked example') + '</button>'
          + '<button type="button" class="spec-sira" data-sira="' + key + '">'
          + (fr() ? '\uD83C\uDF99\uFE0F Démo guidée par Sira' : '\uD83C\uDF99\uFE0F Guided demo by Sira') + '</button></div>'
          + '<div class="spec-demo-out" id="specDemoOut" hidden></div>';
        body.innerHTML = h;
        track('fiches', L.name);
        body.scrollTop = 0;
        overlay.hidden = false;
        document.getElementById('specClose').focus();
      }
      function close() { overlay.hidden = true; stopSira(); }
      document.querySelectorAll('.ag-card.spec').forEach(function (card) {
        var key = card.getAttribute('data-spec');
        card.addEventListener('click', function () { open(key); });
        card.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(key); }
        });
      });
      document.getElementById('specClose').addEventListener('click', close);
      overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !overlay.hidden) close(); });
    })();

    // ---------- SUIVI D'UTILISATION LOCAL + DASHBOARD ----------
    var UKEY = 'procurelab-usage';
    var TRACK_LABELS = {
      tco:  { fr: 'Simulation TCO carbone (Scale)', en: 'Carbon TCO run (Scale)' },
      roi:  { fr: 'Calcul de ROI', en: 'ROI calculation' },
      audit:{ fr: 'Audit de contrats (Clause)', en: 'Contract audit (Clause)' },
      nego: { fr: 'Plan de négociation (Deal)', en: 'Negotiation plan (Deal)' },
      fiches:{ fr: 'Fiche de spécialiste consultée', en: 'Specialist card opened' },
      demos:{ fr: 'Exemple testé', en: 'Example tried' },
      checklist: { fr: 'Checklist remplie', en: 'Checklist used' }
    };
    function track(kind, label) {
      var u;
      try { u = JSON.parse(localStorage.getItem(UKEY) || '{}'); } catch (e) { u = {}; }
      if (!u.counters) u.counters = {};
      if (!u.log) u.log = [];
      u.counters[kind] = (u.counters[kind] || 0) + 1;
      u.log.unshift({ t: Date.now(), label: label || (TRACK_LABELS[kind] ? (fr0() ? TRACK_LABELS[kind].fr : TRACK_LABELS[kind].en) : kind) });
      u.log = u.log.slice(0, 8);
      try { localStorage.setItem(UKEY, JSON.stringify(u)); } catch (e) {}
      refreshDash();
    }
    function refreshDash() {
      var u;
      try { u = JSON.parse(localStorage.getItem(UKEY) || '{}'); } catch (e) { u = {}; }
      var c = u.counters || {};
      ['audit','nego','tco','roi','fiches','demos'].forEach(function (k) {
        var el = document.getElementById('d-' + k);
        if (el) el.textContent = c[k] || 0;
      });
      var log = document.getElementById('d-log');
      if (log) {
        log.innerHTML = '';
        var items = u.log || [];
        if (!items.length) {
          var li = document.createElement('li');
          li.className = 'empty';
          li.textContent = fr0() ? 'Aucune action encore — vos actions apparaîtront ici.' : 'No actions yet — your activity will appear here.';
          log.appendChild(li);
        } else {
          items.forEach(function (it) {
            var li = document.createElement('li');
            var t = document.createElement('span'); t.className = 't';
            t.textContent = new Date(it.t).toLocaleTimeString(fr0() ? 'fr-FR' : 'en-GB', { hour: '2-digit', minute: '2-digit' });
            var l = document.createElement('span'); l.textContent = it.label;
            li.appendChild(t); li.appendChild(l); log.appendChild(li);
          });
        }
      }
    }
    (function () {
      ['tco','roi','audit','nego'].forEach(function (t) {
        document.querySelectorAll('form.' + t).forEach(function (f) {
          var timer = null;
          f.addEventListener('input', function () {
            clearTimeout(timer);
            timer = setTimeout(function () { track(t); }, 1500);
          });
        });
      });
      document.querySelectorAll('.check-wrap input[type="checkbox"]').forEach(function (b) {
        b.addEventListener('change', function () { track('checklist'); });
      });
      var rbs = document.querySelectorAll('#d-reset');
      rbs.forEach(function (r) {
        r.addEventListener('click', function () {
          try { localStorage.removeItem(UKEY); } catch (e) {}
          refreshDash();
        });
      });
      refreshDash();
      document.addEventListener('langchange', function () { refreshDash(); });
    })();

    // ---------- DEMOS PAR SPÉCIALISTE ----------
    var DEMOS = {
      blueprint: function (out, fr) {
        var rows = [
          ['Prix & TCO carbone', '25 %'], ['Sécurité & RGPD art. 28 (MDM, données des utilisateurs)', '15 %'],
          ['Carbone & CBAM (émissions déclarées)', '15 %'], ['Garantie & SLA (3 ans, pièces, délais)', '15 %'],
          ['Délais & logistique (livraison échelonnée 3 sites)', '10 %'], ['ESG & CSRD (chaîne de production)', '10 %'],
          ['Service & support (formation, hotline)', '10 %']
        ];
        out.innerHTML = '<p><b>' + (fr ? 'Besoin exemple :' : 'Sample need:') + '</b> ' +
          (fr ? '200 ordinateurs portables, 3 sites, MDM (données personnelles), engagement 3 ans.'
              : '200 laptops, 3 sites, MDM (personal data), 3-year commitment.') + '</p>'
          + '<table><tr><th>' + (fr ? 'Critère' : 'Criterion') + '</th><th>' + (fr ? 'Pondération' : 'Weight') + '</th></tr>'
          + rows.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>'; }).join('')
          + '</table>'
          + '<p class="ok">✓ ' + (fr ? 'Somme des pondérations = 100 % — Draft livre.'
              : 'Weights sum to 100% — Draft delivers.') + '</p>'
          + '<p>' + (fr ? 'Chaque critère est noté de 0 à 4 avec descripteurs : ex. « Garantie » — 0 : 1 an · 2 : 3 ans pièces · 4 : 3 ans pièces + main-d\u2019œuvre + sur site.'
              : 'Each criterion is scored 0-4 with descriptors: e.g. "Warranty" — 0: 1 yr · 2: 3-yr parts · 4: 3-yr parts + labour + on-site.') + '</p>';
      },
      verdict: function (out, fr) {
        var w = [0.40, 0.30, 0.15, 0.15];
        var bids = [
          ['A', [3, 4, 3, 3]], ['B', [4, 3, 2, 2]], ['C', [2, 4, 4, 4]]
        ];
        var heads = (fr ? ['Critère', 'Poids', 'A', 'B', 'C'] : ['Criterion', 'Weight', 'A', 'B', 'C']);
        var names = (fr ? ['Prix', 'Qualité', 'Délai', 'ESG'] : ['Price', 'Quality', 'Lead time', 'ESG']);
        var h = '<table><tr>' + heads.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr>';
        names.forEach(function (n, i) {
          h += '<tr><td>' + n + '</td><td>' + Math.round(w[i] * 100) + ' %</td>'
            + bids.map(function (b) { return '<td>' + b[1][i] + '</td>'; }).join('') + '</tr>';
        });
        h += '</table>';
        var scores = bids.map(function (b) {
          return b[0] + ' = ' + b[1].map(function (n, i) { return n + '×' + w[i]; }).join(' + ') + ' = '
            + (b[1].reduce(function (s, n, i) { return s + n * w[i]; }, 0)).toFixed(2);
        }).join(' · ');
        out.innerHTML = '<p><b>' + (fr ? 'Exemple :' : 'Example:') + '</b> ' +
          (fr ? '3 offres notées sur votre grille (0-4).' : '3 bids scored on your grid (0-4).') + '</p>' + h
          + '<p>' + scores + '</p>'
          + '<p class="win">🏆 ' + (fr ? 'Choix : Fournisseur A (3,30) — pas le moins cher, mais le meilleur équilibre. C (3,20) meilleur sur la qualité/délai : levier de contre-négociation avec A.'
              : 'Winner: Supplier A (3.30) — not the cheapest, but the best balance. C (3.20) stronger on quality/lead time: your counter-leverage with A.') + '</p>';
      },
      distiller: function (out, fr) {
        var rows = [
          ['Fournisseur X —licence SaaS', '12 400 €', (fr ? 'Logiciels' : 'Software'), ''],
          ['Fournisseur X — licence SaaS', '12 400 €', (fr ? 'Logiciels' : 'Software'), '⚠️ ' + (fr ? 'doublon' : 'duplicate')],
          ['Amazon Business', '2 180 €', (fr ? 'Divers' : 'Misc'), '🛑 ' + (fr ? 'hors contrat (achat sauvage)' : 'off-contract (maverick)')],
          ['Fournisseur Y — maintenance', '48 000 €', (fr ? 'Maintenance' : 'Maintenance'), ''],
          ['Fournisseur Z — transport', '31 200 €', (fr ? 'Logistique' : 'Logistics'), ''],
          ['Fournisseur W — import hors UE', '96 500 €', (fr ? 'Import' : 'Import'), '⚠️ CBAM']
        ];
        out.innerHTML = '<p><b>' + (fr ? 'Exemple :' : 'Example:') + '</b> ' +
          (fr ? '6 lignes de dépenses sur un trimestre.' : '6 spend lines over one quarter.') + '</p>'
          + '<table><tr><th>' + (fr ? 'Dépense' : 'Spend') + '</th><th>' + (fr ? 'Montant' : 'Amount') + '</th><th>' + (fr ? 'Famille' : 'Family') + '</th><th>' + (fr ? 'Signal' : 'Flag') + '</th></tr>'
          + rows.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + r[3] + '</td></tr>'; }).join('')
          + '</table>'
          + '<p class="alert">🛑 ' + (fr ? 'Achat sauvage détecté : 2 180 € hors contrat.'
              : 'Maverick spend detected: €2,180 off-contract.') + ' '
          + '<span class="alert">⚠️ ' + (fr ? 'DPO trimestre = 68 j &gt; plafond légal 60 j (dir. 2011/7/UE).' : 'Quarterly DPO = 68 days &gt; 60-day legal cap (dir. 2011/7/EU).') + '</span> '
          + '<span>⚠️ ' + (fr ? 'Import hors UE : exposition CBAM à chiffrer (annexe I, règl. 2023/956).' : 'Non-EU import: CBAM exposure to quantify (Annex I, reg. 2023/956).') + '</span></p>'
          + '<p class="ok">💡 ' + (fr ? 'Recommandation : consolider les 2 licences X en un seul contrat — levier de renégociation immédiat.'
              : 'Recommendation: consolidate the 2 X licences into one contract — immediate renegotiation leverage.') + '</p>';
      },
      sentinel: function (out, fr) {
        out.innerHTML = '<p><b>' + (fr ? 'Exemple de fiche :' : 'Sample brief:') + '</b> Fournisseur Y GmbH</p>'
          + '<ul>'
          + '<li>✓ ' + (fr ? 'Registre : Handelsregister — capital social et mandataires confirmés (source officielle).'
              : 'Registry: Handelsregister — share capital and directors confirmed (official source).') + '</li>'
          + '<li>✓ ' + (fr ? 'Sanctions UE : aucune correspondance sur les listes officielles.'
              : 'EU sanctions: no match on official lists.') + '</li>'
          + '<li>✓ ' + (fr ? 'Presse : extension d\u2019usine annoncée en Pologne (source datée et liée).'
              : 'Press: factory expansion announced in Poland (dated, linked source).') + '</li>'
          + '<li>⚠️ ' + (fr ? 'Risque géopolitique : dépendance à un sous-traitant asiatique — <i>à confirmer</i> avec le fournisseur.'
              : 'Geopolitical risk: reliance on one Asian subcontractor — <i>to be confirmed</i> with the supplier.') + '</li>'
          + '</ul>'
          + '<p>' + (fr ? 'Règle Pulse : chaque fait est daté et lié à sa source ; ce qui n\u2019est pas confirmé est marqué « à confirmer », jamais présenté comme un fait.'
              : 'Pulse\u2019s rule: every fact is dated and linked to its source; anything unconfirmed is marked "to be confirmed", never presented as fact.') + '</p>';
      },
      harbor: function (out, fr) {
        prefill('.tool.harbor', { fnom: fr ? 'Fournisseur Y GmbH' : 'Fournisseur Y GmbH', fpays: 'DE', iban: 'DE89370400440532013000' }, ['c1', 'c2']);
        out.innerHTML = '<p class="ok">✓ ' + (fr ? 'Fiche pré-remplie : IBAN allemand valide (checksum OK), 2 pièces sur 5 cochées.'
            : 'Form pre-filled: valid German IBAN (checksum OK), 2 of 5 items checked.') + '</p>'
          + '<p>' + (fr ? 'Regardez le score : 2/5 — Vault refuse l\u2019activation. Cochez assurance, contrat et RGPD pour atteindre 5/5. Changez un chiffre de l\u2019IBAN : le checksum tombe en erreur immédiatement.'
              : 'Look at the score: 2/5 — Vault refuses activation. Tick insurance, contract and GDPR to reach 5/5. Change one IBAN digit: the checksum fails instantly.') + '</p>';
        gotoTool();
      },
      conduit: function (out, fr) {
        prefill('.tool.conduit', { d1x: fr ? 'Licences SaaS — 120 mois' : 'SaaS licences — 120 months', q1: '120', p1: '95', d2x: fr ? 'Formation équipe (2 j)' : 'Team training (2 days)', q2: '2', p2: '1400', tva: '20', budget: '14000', recu: '14240', fact: '14500' });
        out.innerHTML = '<p class="ok">✓ ' + (fr ? 'Commande pré-remplie : 14 240 € HT / 17 088 € TTC, budget 14 000 € TTC.'
            : 'Order pre-filled: €14,240 excl. VAT / €17,088 incl. VAT, budget €14,000 incl. VAT.') + '</p>'
          + '<p>' + (fr ? 'Deux signaux : le TTC dépasse le budget approuvé (+3 088 €), et la facture (14 500 €) dépasse le reçu de 1,8 % — sous la tolérance de 2 %, donc payable, mais à documenter. Changez la facture à 14 600 € : le rapprochement bloque le paiement.'
              : 'Two signals: the total exceeds the approved budget (+€3,088), and the invoice (14,500) exceeds the receipt by 1.8% — within the 2% tolerance, so payable, but to document. Change the invoice to 14,600: the match blocks payment.') + '</p>';
        gotoTool();
      },
      leverage: function (out, fr) {
        prefill('.tool.nego', { spend: '2500000', obj: '8', batna: '300000', wacc: '8', d1: '45', d2: '30', esc: '1.5', pays: 'fr' }, ['lev-vol', 'lev-duree', 'lev-paiement']);
        out.innerHTML = '<p class="ok">✓ ' + (fr ? 'Outil pré-rempli avec un exemple : 2,5 M€ de dépense, objectif 8 %, BATNA 300 k€, WACC 8 %, délais 45 → 30 j, escompte 1,5 %.'
            : 'Tool pre-filled with an example: €2.5M spend, 8% target, €300k BATNA, 8% WACC, 45 → 30 days, 1.5% discount.') + '</p>'
          + '<p>' + (fr ? 'Faites défiler vers l\u2019outil et modifiez les chiffres : les calculs (ZOPA, WACC, escompte annualisé, garde-fous) se recalculent en direct.'
              : 'Scroll to the tool and change the numbers: all calculations (ZOPA, WACC, annualised discount, guardrails) recompute live.') + '</p>';
        gotoTool();
      },
      bastion: function (out, fr) {
        var txt = (fr
          ? 'Article 5 — Durée. Le présent contrat est conclu pour une durée de trois ans, avec tacite reconduction.\nArticle 8 — Prix. Les prix sont fermes pendant toute la durée du contrat.\nArticle 12 — Paiement. Les factures sont payables à 90 jours.\nArticle 14 — Responsabilité. La responsabilité du Prestataire est illimitée.\nArticle 17 — Sous-traitance. Le Prestataire peut recourir librement à la sous-traitance.\nArticle 20 — Données personnelles. (absent)'
          : 'Clause 5 — Term. This agreement runs for three years, with automatic renewal.\nClause 8 — Price. Prices are firm for the whole term.\nClause 12 — Payment. Invoices are payable within 90 days.\nClause 14 — Liability. The Supplier\u2019s liability is unlimited.\nClause 17 — Subcontracting. The Supplier may subcontract freely.\nClause 20 — Personal data. (absent)');
        prefillText('.tool.audit textarea', txt);
        var sel = visEl(document.querySelectorAll('.tool.audit select[name="pays"]'));
        if (sel) { sel.value = 'fr'; sel.dispatchEvent(new Event('input', { bubbles: true })); }
        out.innerHTML = '<p class="ok">✓ ' + (fr ? 'Contrat exemple collé dans l\u2019outil (France).'
            : 'Sample contract pasted into the tool (France).') + '</p>'
          + '<p>' + (fr ? 'Faites défiler : Clause signale la reconduction tacite, le délai de 90 j (dir. 2011/7/UE), la responsabilité illimitée, la sous-traitance libre et l\u2019absence de clause RGPD art. 28.'
              : 'Scroll down: Clause flags the auto-renewal, the 90-day terms (dir. 2011/7/EU), unlimited liability, free subcontracting and the missing GDPR art. 28 clause.') + '</p>';
        gotoTool();
      },
      balance: function (out, fr) {
        prefill('.tool.tco', { vol: '10000', puA: '100', logA: '6', co2A: '0.8', puB: '97', logB: '9', co2B: '1.1', prixC: '80' });
        out.innerHTML = '<p class="ok">✓ ' + (fr ? 'Outil pré-rempli : 10 000 unités/an, fournisseur A (100 €, 0,8 t) vs fournisseur B (97 €, 1,1 t), prix du carbone 80 €.'
            : 'Tool pre-filled: 10,000 units/yr, supplier A (€100, 0.8 t) vs supplier B (€97, 1.1 t), carbon price €80.') + '</p>'
          + '<p>' + (fr ? 'B est 3 € moins cher à l\u2019achat mais émet +0,3 t/unité : le TCO carbone inverse le classement. Changez le prix du carbone et regardez le verdict.'
              : 'B is €3 cheaper on price but emits +0.3 t/unit: the carbon TCO flips the ranking. Change the carbon price and watch the verdict.') + '</p>';
        gotoTool();
      }
    };
    function gotoTool() {
      var el = document.getElementById('outils');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
    function visEl(list) {
      for (var i = 0; i < list.length; i++) {
        if (list[i].offsetParent !== null) return list[i];
      }
      return list[0];
    }
    function prefill(sel, vals, checkNames) {
      var f = visEl(document.querySelectorAll(sel));
      if (!f) return;
      Object.keys(vals).forEach(function (n) {
        var el = f.querySelector('[name="' + n + '"]');
        if (el) { el.value = vals[n]; }
      });
      (checkNames || []).forEach(function (n) {
        var el = f.querySelector('[value="' + n.replace('lev-', '') + '"], [name="lev"][value="' + n.replace('lev-', '') + '"]');
        if (el) el.checked = true;
      });
      f.dispatchEvent(new Event('input', { bubbles: true }));
      f.dispatchEvent(new Event('change', { bubbles: true }));
    }
    function prefillText(sel, text) {
      var el = visEl(document.querySelectorAll(sel));
      if (!el) return;
      el.value = text;
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }
    document.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('.spec-demo') : null;
      if (!btn) return;
      var out = document.getElementById('specDemoOut');
      if (!out) return;
      var key = btn.getAttribute('data-demo');
      var fn = DEMOS[key];
      if (fn) { fn(out, fr0()); out.hidden = false; track('demos'); }
    });

    // ---------- WARRANT — SUPERVISEUR DES AUTORISATIONS ----------
    TRACK_LABELS.warrant = { fr: 'Autorisation évaluée (Warrant)', en: 'Authorisation checked (Warrant)' };
    var W_TXT = {
      fr: {
        buyer: 'Acheteur — seuil ≤ 10 k€', dual: 'Double validation — ≤ 100 k€', com: 'Comité achats — > 100 k€',
        sentinel: 'Fournisseur nouveau : diligence requise avant signature (fiche de veille complète).',
        cbam: 'Marchandises visées par le CBAM : émissions réelles exigées du fournisseur (règl. (UE) 2023/956, en vigueur depuis le 1er janvier 2026).',
        rgpd: 'Données personnelles : contrat de sous-traitance art. 28 RGPD obligatoire avant tout traitement.',
        tacite: 'Reconduction tacite : clause de revue et date de sortie à inscrire au contrat.',
        sentBtn: 'Ouvrir la fiche Pulse →',
        duree: 'Engagement > 36 mois : clause de revoyure des prix recommandée.',
        over: 'Hors enveloppe budgétaire approuvée : escalade au budget owner — décision hors du périmètre acheteur.',
        ok: '\u2705 ACCORDÉE — aucune condition. Décision horodatée et journalisée.',
        okc: '\u26A0\uFE0F ACCORDÉE SOUS CONDITIONS — compléter les points ci-dessus avant signature.',
        esc: '\uD83D\uDED1 ESCALADE — la demande remonte : hors du périmètre acheteur.'
      },
      en: {
        buyer: 'Buyer — up to €10k', dual: 'Dual approval — up to €100k', com: 'Procurement committee — above €100k',
        sentinel: 'New supplier: due diligence required before signature (full watch brief).',
        cbam: 'Goods in scope of CBAM: actual emissions required from the supplier (reg. (EU) 2023/956, in force since 1 January 2026).',
        rgpd: 'Personal data: a GDPR art. 28 processor agreement is mandatory before any processing.',
        tacite: 'Automatic renewal: review clause and exit date must be written into the contract.',
        sentBtn: 'Open the Pulse brief →',
        duree: 'Commitment over 36 months: a price-review clause is recommended.',
        over: 'Beyond the approved budget envelope: escalate to the budget owner — outside the buyer\u2019s authority.',
        ok: '\u2705 GRANTED — no conditions. Decision timestamped and logged.',
        okc: '\u26A0\uFE0F GRANTED WITH CONDITIONS — complete the points above before signature.',
        esc: '\uD83D\uDED1 ESCALATED — the request goes up: outside the buyer\u2019s authority.'
      }
    };
    function computeWarrant(f) {
      var wrap = f.closest('[data-lang]');
      var T = W_TXT[wrap && wrap.getAttribute('data-lang') === 'en' ? 'en' : 'fr'];
      function g(n) { var el = f.querySelector('[name="' + n + '"]'); return el ? el.value : ''; }
      function c(n) { var el = f.querySelector('[name="' + n + '"]'); return !!(el && el.checked); }
      var montant = parseFloat(g('montant')) || 0;
      var budget = parseFloat(g('budget')) || 0;
      var duree = parseFloat(g('duree')) || 0;
      var s1 = parseFloat(g('s1')) || 10000;
      var s2 = Math.max(parseFloat(g('s2')) || 100000, s1 + 1);
      var lvl = montant <= s1 ? 'buyer' : (montant <= s2 ? 'dual' : 'com');
      f.querySelector('[data-w="lvl"]').textContent = T[lvl];
      var conds = [];
      if (g('nature') === 'new') conds.push(T.sentinel + ' <button type="button" class="w-sentinel">' + T.sentBtn + '</button>');
      if (c('cbam')) conds.push(T.cbam);
      if (c('perso')) conds.push(T.rgpd);
      if (c('tacite')) conds.push(T.tacite);
      if (duree > 36) conds.push(T.duree);
      var box = f.querySelector('.wCond');
      box.innerHTML = conds.length
        ? '<ul style="margin:0;padding-left:18px;">' + conds.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'
        : '';
      var v = f.querySelector('.verdictW');
      if (budget > 0 && montant > budget) v.textContent = T.esc;
      else if (conds.length) v.textContent = T.okc;
      else v.textContent = T.ok;
    }
    var W_SCEN = {
      a: { montant: '48000', budget: '250000', nature: 'renew', duree: '12' },
      b: { montant: '220000', budget: '400000', nature: 'new', duree: '24' },
      c: { montant: '95000', budget: '60000', nature: 'renew', duree: '48' }
    };
    (function () {
      document.querySelectorAll('form.warrant').forEach(function (f) {
        f.addEventListener('input', function () { computeWarrant(f); });
        computeWarrant(f);
      });
      document.addEventListener('click', function (e) {
        var btn = e.target.closest ? e.target.closest('.w-scen') : null;
        if (!btn) return;
        var f = btn.closest('form.warrant');
        if (!f) return;
        var scen = btn.getAttribute('data-scen');
        var s = W_SCEN[scen];
        Object.keys(s).forEach(function (n) {
          var el = f.querySelector('[name="' + n + '"]');
          if (el) el.value = s[n];
        });
        var checks = { b: ['cbam', 'perso'], c: ['tacite'] }[scen] || [];
        f.querySelectorAll('[type="checkbox"]').forEach(function (cb) {
          cb.checked = checks.indexOf(cb.name) !== -1;
        });
        computeWarrant(f);
        track('warrant');
      });
      document.addEventListener('click', function (e) {
        var btn = e.target.closest ? e.target.closest('.w-sentinel') : null;
        if (!btn) return;
        var card = document.querySelector('.ag-card.spec[data-spec="sentinel"]');
        if (card) card.click();
      });
    })();

    // ---------- SIRA — DEMOS GUIDEES (voix de synthese) ----------
    TRACK_LABELS.sira = { fr: 'Démo Sira écoutée', en: 'Sira demo played' };
    var SIRA = {
      blueprint: {
        fr: ['C\u2019est lundi matin. Votre direction vous passe une commande simple en apparence : deux cents ordinateurs portables, trois sites, avant la fin du trimestre.',
             'Et une question qui fâche : par où commencer ? Un tableur de plus, et dans trois semaines vous comparerez des choux et des carottes.',
             'C\u2019est précisément le travail de Draft. Il transforme cette demande floue en une grille d\u2019évaluation, critère par critère.',
             'Le prix, oui — mais avec le carbone. La sécurité, forcément : ces machines porteront des données personnelles. La garantie, les délais, le service.',
             'Sept critères, des pondérations qui font cent pour cent, et pour chacun une échelle de zéro à quatre, écrite noir sur blanc. Personne n\u2019interprète : tout le monde mesure.',
             'Résultat : vos fournisseurs répondent sur la même partition, et vous recevez un cahier des charges opposable en une heure, pas en trois semaines.',
             'Cliquez sur « Essayer avec un exemple » : le cas est prêt, à vous de jouer.'],
        en: ['It\u2019s Monday morning. Your leadership hands you an order that looks simple: two hundred laptops, three sites, before the end of the quarter.',
             'And one awkward question: where do you start? Another spreadsheet, and in three weeks you will be comparing apples with oranges.',
             'That is exactly Draft\u2019s job. It turns that vague request into an evaluation grid, criterion by criterion.',
             'Price, yes — but with carbon. Security, obviously: those machines will carry personal data. Warranty, lead times, service.',
             'Seven criteria, weights that sum to one hundred percent, and for each a zero-to-four scale written in black and white. Nobody interprets: everybody measures.',
             'Result: your suppliers answer on the same sheet of music, and you get an enforceable specification in one hour, not three weeks.',
             'Click "Try a worked example": the case is ready, your move.'] },
      verdict: {
        fr: ['Trois offres sur votre bureau. Trois promesses, trois argumentaires brillants — et aucune ne se ressemble.',
             'C\u2019est là que tout se joue : sans méthode commune, le plus beau PowerPoint gagne.',
             'Rank impose la même règle à tout le monde : chaque offre notée de zéro à quatre, critère par critère, avec vos pondérations.',
             'Prix quarante pour cent, qualité trente, délai quinze, ESG quinze. Les calculs tombent : A trois virgule trente, C trois virgule vingt, B trois virgule dix.',
             'A gagne. Mais regardez C : plus fort sur la qualité. Ce n\u2019est pas un concurrent, c\u2019est votre levier de contre-négociation avec A.',
             'Un tableau défendable en comité, où chaque note se justifie. Testez avec un exemple.'],
        en: ['Three bids on your desk. Three promises, three brilliant pitch decks — and none of them comparable.',
             'That is where everything is decided: without a common method, the best PowerPoint wins.',
             'Rank applies one rule to everyone: each bid scored zero to four, criterion by criterion, with your weights.',
             'Price forty percent, quality thirty, lead time fifteen, ESG fifteen. The numbers come out: A three point three, C three point two, B three point one.',
             'A wins. But look at C: stronger on quality. Not a competitor — your counter-leverage with A.',
             'A table you can defend in committee, where every score is justified. Try a worked example.'] },
      distiller: {
        fr: ['Un export de dépenses brut, six lignes en vrac, trois langues mélangées. Comme chaque trimestre.',
             'Et pourtant, il y a de l\u2019or dans ces lignes — à condition de les faire parler.',
             'Sift les classe par famille, et les signaux apparaissent.',
             'Deux licences identiques payées deux fois : un doublon. Un achat sur Amazon hors contrat : un achat sauvage.',
             'Votre délai moyen de paiement ? Soixante-huit jours — huit de plus que le plafond légal européen. Et un import hors Union européenne : votre exposition CBAM, à chiffrer.',
             'En sortie : un fichier propre et une liste de recommandations chiffrées, dont une consolidation qui paie la prestation d\u2019elle-même.',
             'Glissez vos propres lignes et regardez ce qui sort.'],
        en: ['A raw spend export, six messy lines, three languages mixed together. Every quarter, same story.',
             'Yet there is gold in those lines — if you make them talk.',
             'Sift classifies them by family, and the signals surface.',
             'Two identical licences paid twice: a duplicate. An off-contract Amazon purchase: maverick spend.',
             'Your payment terms? Sixty-eight days — eight beyond the European legal cap. And one non-EU import: your CBAM exposure, waiting to be priced.',
             'Out comes a clean file and a list of costed recommendations — one consolidation that pays for itself.',
             'Drop in your own lines and see what surfaces.'] },
      sentinel: {
        fr: ['Votre fournisseur critique annonce une belle croissance. Mais qui vérifie derrière la façade ?',
             'Pulse, lui, vérifie. Il commence par les registres officiels : Infogreffe, Handelsregister, Companies House — capital, mandataires, vraie santé légale.',
             'Il passe ensuite les listes de sanctions de l\u2019Union européenne. Systématiquement. Pas « quand on y pense ».',
             'Puis la presse et les signaux ESG — chaque fait daté, chaque fait lié à sa source.',
             'Et sa règle d\u2019or : ce qui n\u2019est pas confirmé est marqué « à confirmer ». Jamais déguisé en vérité.',
             'Avant votre prochaine revue fournisseurs, vous saurez exactement qui est en face. Testez avec un nom.'],
        en: ['Your critical supplier announces strong growth. But who checks behind the façade?',
             'Pulse checks. It starts with official registries: Companies House, Handelsregister, Infogreffe — capital, directors, real legal health.',
             'Then it screens the EU sanctions lists. Systematically. Not "when we remember".',
             'Then press and ESG signals — every fact dated, every fact linked to its source.',
             'And its golden rule: anything unconfirmed is marked "to be confirmed". Never dressed up as truth.',
             'Before your next supplier review, you will know exactly who is across the table. Try it with a name.'] },
      leverage: {
        fr: ['Vous entrez demain en négociation avec un fournisseur qui représente deux millions et demi d\u2019euros par an.',
             'Quel est votre premier chiffre ? Votre dernier ? Et surtout : où est la limite à ne pas franchir ?',
             'Deal répond par le calcul. Votre alternative crédible vaut trois cent mille d\u2019économie : voilà votre plafond physique.',
             'L\u2019ancrage d\u2019ouverture, le seuil de repli, la zone d\u2019accord possible : tout se déduit, rien ne s\u2019improvise.',
             'Chaque jour de délai de paiement coûte de la trésorerie — Deal le chiffre au taux réel de votre entreprise. Et l\u2019escompte de deux pour cent ? Il vaut bien plus qu\u2019il n\u2019y paraît, annualisé.',
             'Vous entrez dans la salle avec un plan, levier par levier. L\u2019exemple est pré-rempli : changez un chiffre, tout se recalcule.'],
        en: ['Tomorrow you sit down with a supplier worth two and a half million a year.',
             'What is your first number? Your last? And above all: where is the line you must not cross?',
             'Deal answers by calculation. Your credible alternative is worth three hundred thousand in savings: that is your physical ceiling.',
             'The opening anchor, the walk-away floor, the zone of possible agreement: all derived, nothing improvised.',
             'Every day of payment terms costs cash — Deal prices it at your company\u2019s real rate. And that two-percent discount? Annualised, it is worth far more than it looks.',
             'You walk into the room with a plan, lever by lever. The example is pre-filled: change one number, everything recomputes.'] },
      bastion: {
        fr: ['Le contrat est signé, tout va bien. C\u2019est exactement ce que pensait l\u2019acheteur qui a découvert sa reconduction tacite un an trop tard.',
             'Clause lit vos contrats comme un juriste achats, et il ne se fatigue jamais.',
             'Collez le texte, choisissez le pays — le droit applicable change tout. La directive européenne plafonne les délais à soixante jours : ce contrat en prévoit quatre-vingt-dix.',
             'Responsabilité illimitée, sous-traitance libre, reconduction tacite : trois clauses à risque détectées en quelques secondes.',
             'Et des données personnelles dans le périmètre ? La clause RGPD article vingt-huit est absente. Clause le signale, avec le texte de substitution à demander.',
             'Un rapport d\u2019audit clause par clause, corrections à l\u2019appui. Collez le contrat d\u2019exemple et regardez.'],
        en: ['The contract is signed, everything is fine. That is exactly what the buyer thought — a year before discovering the automatic renewal.',
             'Clause reads your contracts like a procurement lawyer, and it never gets tired.',
             'Paste the text, pick the country — the applicable law changes everything. The EU directive caps payment terms at sixty days: this contract says ninety.',
             'Unlimited liability, free subcontracting, automatic renewal: three risky clauses flagged in seconds.',
             'And personal data in scope? The GDPR article twenty-eight clause is missing. Clause flags it, with replacement wording to request.',
             'A clause-by-clause audit report, corrections included. Paste the sample contract and watch.'] },
      balance: {
        fr: ['Deux fournisseurs, un même produit. B est trois euros moins cher : l\u2019affaire est-elle faite ?',
             'Pas si vite. B émet trois cents grammes de CO2 de plus par unité — et cent mille unités par an.',
             'Avec le carbone à quatre-vingts euros la tonne, l\u2019avantage de B fond, puis s\u2019inverse : A redevient le moins cher en coût total.',
             'C\u2019est exactement la mécanique du CBAM, en vigueur depuis le premier janvier deux mille vingt-six : le carbone a un prix, partout.',
             'Scale intègre aussi la logistique et actualise sur plusieurs années au taux de votre entreprise.',
             'Déplacez le curseur du carbone et regardez le classement basculer. L\u2019exemple est déjà en place.'],
        en: ['Two suppliers, one product. B is three euros cheaper: deal done?',
             'Not so fast. B emits three hundred grams more CO2 per unit — and you buy a hundred thousand units a year.',
             'With carbon at eighty euros a tonne, B\u2019s edge melts, then flips: A becomes the cheapest on total cost again.',
             'That is exactly the CBAM mechanics, in force since the first of January twenty twenty-six: carbon has a price, everywhere.',
             'Scale also folds in logistics and discounts multi-year cash flows at your company\u2019s rate.',
             'Move the carbon slider and watch the ranking flip. The example is already set.'] },
      harbor: {
        fr: ['Un nouveau fournisseur remporte la consultation. Félicitations — et maintenant, la partie que tout le monde sous-estime : l\u2019activer sans lui ouvrir une porte dérobée.',
             'Vault demande cinq pièces. La première : qui est-il vraiment ? La fiche Pulse fait office de pièce d\u2019identité — registre officiel, capital, mandataires.',
             'Deuxième pièce : son compte bancaire. Vault valide l\u2019IBAN par le calcul — le checksum ISO 13616. Changez un chiffre : il le voit avant votre premier virement.',
             'Troisième : les sanctions de l\u2019Union européenne. Quatrième : l\u2019assurance et le contrat signé. Cinquième : la clause RGPD si des données personnelles circulent.',
             'Cinq sur cinq, pas un de moins : Vault ne dit « prêt à activer » qu\u2019à ce moment-là. Un dossier incomplet, c\u2019est une fraude au virement qui attend de se produire.',
             'L\u2019exemple est pré-rempli : le score bloque à deux sur cinq. Complétez-le.'],
        en: ['A new supplier wins the bid. Congratulations — and now the part everyone underestimates: activating it without opening a side door.',
             'Vault asks for five items. First: who are they, really? The Pulse brief is their ID — official registry, capital, directors.',
             'Second: their bank account. Vault validates the IBAN by calculation — the ISO 13616 checksum. Change one digit: it sees it before your first transfer.',
             'Third: EU sanctions. Fourth: insurance and the signed contract. Fifth: the GDPR clause if personal data flows.',
             'Five out of five, not one less: Vault only says "ready to activate" then. An incomplete file is a payment fraud waiting to happen.',
             'The example is pre-filled: the score is stuck at two out of five. Complete it.'] },
      conduit: {
        fr: ['La demande est validée, le contrat signé. Reste le vrai travail : commander, réceptionner, payer — sans surprise.',
             'Flow commence par le budget : quatorze mille euros TTC approuvés. La commande sort à dix-sept mille ? Blocage, retour chez Warrant — pas de dépense hors enveloppe.',
             'Ensuite, la référence de commande : générée, horodatée, journalisée. Plus jamais un achat sans numéro.',
             'Puis, le jour où la facture arrive, le rapprochement à 3 voies : commandé, réceptionné, facturé.',
             'Tolérance deux pour cent. En dessous, le paiement se programme — dans les délais de la directive européenne. Au-dessus, il se bloque : c\u2019est comme ça qu\u2019on attrape les factures en double.',
             'Et à la fin ? Un export JSON que votre ERP — Odoo, ERPNext — avale sans reproche. Testez : faites dévier la facture et regardez Flow réagir.'],
        en: ['Request approved, contract signed. Now the real work: order, receive, pay — no surprises.',
             'Flow starts with the budget: fourteen thousand incl. VAT approved. The order comes out at seventeen? Blocked, back to Warrant — no spend beyond the envelope.',
             'Then the order reference: generated, timestamped, logged. Never again a purchase without a number.',
             'Then, when the invoice lands, the 3-way match: ordered, received, invoiced.',
             'Two percent tolerance. Below it, payment is scheduled — within the EU directive\u2019s terms. Above it, payment blocks: that is how duplicate invoices get caught.',
             'And at the end? A JSON export your ERP — Odoo, ERPNext — swallows without complaint. Try it: make the invoice drift and watch Flow react.'] }
    };
    var siraTimer = null;
    var siraAudio = null;
    function stopSira() {
      try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
      if (siraTimer) { clearTimeout(siraTimer); siraTimer = null; }
      try { if (siraAudio) { siraAudio.pause(); siraAudio = null; } } catch (e) {}
    }
    function siraVoice(wantFr) {
      try {
        if (!window.speechSynthesis) return null;
        var vs = speechSynthesis.getVoices() || [];
        var pool = vs.filter(function (v) { return ((v.lang || '').toLowerCase()).indexOf(wantFr ? 'fr' : 'en') === 0; });
        var fem = /amelie|amélie|aurelie|aurélie|audrey|julie|marie|céline|celine|chantal|virginie|charlotte|female|samantha|karen|moira|tessa|fiona|serena|zira|aria|jenny|libby|sonia/i;
        var score = function (v) {
          var n = (v.name || '').toLowerCase(), s = 0;
          if (/natural/.test(n)) s += 8;
          if (/google/.test(n)) s += 7;
          if (/premium/.test(n)) s += 6;
          if (/enhanced/.test(n)) s += 5;
          if (fem.test(v.name)) s += 3;
          if (/amelie|amélie|aurelie|aurélie|thomas|audrey/.test(n)) s += 2;
          if (/samantha|serena|aria|jenny|libby|sonia|eva/.test(n)) s += 2;
          if (/compact|eloquence|espeak|novelty|whisper|bad news|good news|organ|zarvox|albert|bells|bubbles|deranged|hysterical|junior|kathy|ralph|trinoids|cellos|superstar|robot/.test(n)) s -= 10;
          return s;
        };
        pool.sort(function (a, b) { return score(b) - score(a); });
        return pool[0] || null;
      } catch (e) { return null; }
    }
    function playSira(key) {
      stopSira();
      var fr0 = document.documentElement.lang !== 'en';
      var lib = SIRA[key];
      if (!lib) return;
      var steps = fr0 ? lib.fr : lib.en;
      var out = document.getElementById('specDemoOut');
      if (!out) return;
      out.hidden = false;
      out.innerHTML = '<div class="sira"><div class="sira-head"><span class="sira-ava">\uD83C\uDF99\uFE0F</span>'
        + '<div><b>Sira</b><small>' + (fr0 ? 'Votre guide ProcureLab' : 'Your ProcureLab guide') + '</small></div>'
        + '<button type="button" class="sira-stop">\u25A0 ' + (fr0 ? 'Arrêter' : 'Stop') + '</button></div>'
        + '<div class="sira-step"></div><div class="sira-dots"></div>'
        + '<small style="display:block;margin-top:10px;color:var(--muted);font-size:.72rem;">'
        + (fr0 ? 'Voix de synthèse Sira — générée par votre navigateur, aucun son n\u2019est enregistré.'
               : 'Sira synthetic voice — generated by your browser, no audio is recorded.') + '</small></div>';
      out.querySelector('.sira-stop').addEventListener('click', stopSira);
      var stepEl = out.querySelector('.sira-step'), dots = out.querySelector('.sira-dots');
      var offsets = [], pos = 0;
      steps.forEach(function (s) { offsets.push(pos); pos += s.length + 1; });
      var cur = -1;
      function showStep(idx) {
        if (idx === cur) return;
        cur = idx;
        if (idx >= steps.length) {
          stepEl.textContent = fr0
            ? '— Fin de la démo. Cliquez maintenant sur « Essayer avec un exemple » : le cas concret est pré-rempli pour vous.'
            : '— End of the demo. Now click "Try a worked example": the real case is pre-filled for you.';
          dots.textContent = '\u2713';
          return;
        }
        var txt = steps[idx];
        stepEl.style.animation = 'none'; void stepEl.offsetWidth; stepEl.style.animation = '';
        stepEl.textContent = txt;
        dots.textContent = new Array(Math.min(idx + 1, 7) + 1).join('\u25CF ') || '\u25CF';
      }
      function runSynth() {
        if (window.speechSynthesis) {
          try {
            var full = steps.join(' ');
            var u = new SpeechSynthesisUtterance(full);
            var v = siraVoice(fr0);
            if (v) { u.voice = v; u.lang = v.lang; } else { u.lang = fr0 ? 'fr-FR' : 'en-GB'; }
            u.rate = 1.0; u.pitch = 1.0;
            var boundarySeen = false, estStopped = false;
            function stopEst() { if (!estStopped) { estStopped = true; if (siraTimer) clearTimeout(siraTimer); } }
            u.onboundary = function (ev) {
              if (!boundarySeen) { boundarySeen = true; stopEst(); }
              var idx = 0;
              for (var k = 0; k < offsets.length; k++) { if (offsets[k] <= ev.charIndex) idx = k; }
              showStep(idx);
            };
            u.onend = function () { stopEst(); showStep(steps.length); };
            u.onerror = function () { stopEst(); showStep(steps.length); };
            speechSynthesis.speak(u);
            (function schedule(idx, delay) {
              if (idx >= steps.length) return;
              siraTimer = setTimeout(function () {
                if (estStopped) return;
                showStep(idx);
                schedule(idx + 1, (steps[idx] || '').length * 68 + 700);
              }, delay);
            })(0, 10);
            return;
          } catch (e) {}
        }
        (function walk(idx) {
          if (idx >= steps.length) { showStep(steps.length); return; }
          showStep(idx);
          siraTimer = setTimeout(function () { walk(idx + 1); }, 3600);
        })(0);
      }
      // Voix studio ElevenLabs si le fichier existe, sinon voix du navigateur
      var started = false;
      function begin(f) { if (!started) { started = true; f(); } }
      try {
        var audio = new Audio('sira/' + key + (fr0 ? '-fr' : '-en') + '.mp3');
        siraAudio = audio;
        audio.addEventListener('error', function () { begin(runSynth); });
        audio.addEventListener('loadedmetadata', function () {
          if (!audio.duration || !isFinite(audio.duration)) { begin(runSynth); return; }
          begin(function () {
            var total = 0; steps.forEach(function (s) { total += s.length; });
            (function sched(idx, delay) {
              if (idx >= steps.length) return;
              siraTimer = setTimeout(function () {
                showStep(idx);
                sched(idx + 1, (steps[idx].length / total) * audio.duration * 1000);
              }, delay);
            })(0, 10);
            var p = audio.play();
            if (p && p.catch) p.catch(function () { runSynth(); });
          });
        });
        audio.load();
        setTimeout(function () { begin(runSynth); }, 4000);
      } catch (e) { begin(runSynth); }
    }
    document.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('.spec-sira') : null;
      if (!btn) return;
      playSira(btn.getAttribute('data-sira'));
      track('sira');
    });
    try { if (window.speechSynthesis) speechSynthesis.getVoices(); } catch (e) {}
    document.addEventListener('langchange', function () { stopSira(); });

    // ---------- HARBOR — IBAN (mod-97 ISO 13616) + SCORE ----------
    TRACK_LABELS.harbor = { fr: 'Dossier fournisseur Vault', en: 'Vault supplier file' };
    TRACK_LABELS.conduit = { fr: 'Commande Flow', en: 'Flow order' };
    function ibanOk(raw) {
      var s = (raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (s.length < 15 || s.length > 34) return false;
      s = s.slice(4) + s.slice(0, 4);
      var rem = 0;
      for (var i = 0; i < s.length; i++) {
        var c = s.charAt(i);
        rem = (c >= '0' && c <= '9') ? (rem * 10 + (c.charCodeAt(0) - 48)) % 97
                                     : (rem * 100 + (c.charCodeAt(0) - 55)) % 97;
      }
      return rem === 1;
    }
    (function () {
      document.querySelectorAll('form.harbor').forEach(function (f) {
        function compute() {
          var ok = ibanOk(f.querySelector('[name="iban"]').value);
          var n = 0;
          ['c1', 'c2', 'c3', 'c4', 'c5'].forEach(function (c) { if (f.querySelector('[name="' + c + '"]').checked) n++; });
          var frL = (f.closest('[data-lang]') || {}).getAttribute && f.closest('[data-lang]').getAttribute('data-lang') === 'en';
          f.querySelector('.hIban').textContent = ok ? (frL ? '✓ valide (mod-97)' : '✓ valide (mod-97)') : (frL ? '✗ INVALIDE' : '✗ INVALIDE');
          f.querySelector('.hScore').textContent = n + ' / 5';
          var v = f.querySelector('.verdictH');
          if (!ok) v.textContent = frL ? '\u26A0\uFE0F ' + (n) + '/5 — IBAN invalid: fix the bank details before any activation.' : '\u26A0\uFE0F ' + n + '/5 — IBAN invalide : corrigez le compte bancaire avant toute activation.';
          else if (n === 5) v.textContent = frL ? '\u2705 READY TO ACTIVATE — complete file, dated and logged.' : '\u2705 PRÊT À ACTIVER — dossier complet, daté et journalisé.';
          else v.textContent = frL ? '\u23F8 ' + (5 - n) + ' item(s) missing before activation.' : '\u23F8 ' + (5 - n) + ' pièce(s) manquante(s) avant activation.';
        }
        f.addEventListener('input', compute);
        f.addEventListener('change', compute);
        compute();
      });

      // ---------- CONDUIT — budget + 3 voies + PO ----------
      function computeFlow(f) {
        var g = function (n) { return parseFloat(f.querySelector('[name="' + n + '"]').value) || 0; };
        var frL = (f.closest('[data-lang]') || {}).getAttribute && f.closest('[data-lang]').getAttribute('data-lang') === 'en';
        function fmt(x) { return x.toLocaleString(frL ? 'en-GB' : 'fr-FR', { maximumFractionDigits: 2 }); }
        var ht = g('q1') * g('p1') + g('q2') * g('p2');
        var tva = ht * g('tva') / 100;
        var ttc = ht + tva;
        var budget = g('budget');
        f.querySelector('.cTot').textContent = fmt(ht) + ' / ' + fmt(tva) + ' / ' + fmt(ttc) + ' €';
        f.querySelector('.cBud').textContent = fmt(budget) + ' €';
        var recu = g('recu'), fact = g('fact');
        var tol = 0.02;
        var matchTxt, matchOk = true;
        if (recu <= 0 || fact <= 0) matchTxt = frL ? '— (fill receipt & invoice)' : '— (renseignez réception & facture)';
        else {
          var gap = Math.abs(fact - recu) / Math.max(recu, fact);
          matchOk = gap <= tol && fact <= recu * (1 + tol);
          matchTxt = frL
            ? (matchOk ? '\u2713 aligned (' + (gap * 100).toFixed(1) + '% \u2264 2%)' : '\u2717 ' + (gap * 100).toFixed(1) + '% > 2% \u2014 blocked')
            : (matchOk ? '\u2713 aligné (' + (gap * 100).toFixed(1) + '% \u2264 2 %)' : '\u2717 ' + (gap * 100).toFixed(1) + '% > 2 % \u2014 bloqué');
        }
        f.querySelector('.cMatch').textContent = matchTxt;
        var over = budget > 0 && ttc > budget;
        var v = f.querySelector('.verdictC');
        var plan = f.querySelector('.plan');
        var lines = [];
        if (over) lines.push(frL ? '• Budget exceeded by ' + fmt(ttc - budget) + ' € — back to Warrant (escalation).' : '• Budget dépassé de ' + fmt(ttc - budget) + ' € — retour chez Warrant (escalade).');
        if (recu > 0 && fact > recu * (1 + tol)) lines.push(frL ? '• Invoiced above received (beyond tolerance): request a credit note before payment.' : '• Facturé au-dessus du reçu (hors tolérance) : demandez un avoir avant paiement.');
        if (!lines.length) lines.push(frL ? '• Budget OK \u00B7 3-way match OK \u2014 payment can be scheduled (dir. 2011/7/EU terms).' : '• Budget OK \u00B7 rapprochement OK \u2014 paiement programmable (délais dir. 2011/7/UE).');
        plan.innerHTML = lines.join('<br>');
        if (over || !matchOk) v.textContent = frL ? '\uD83D\uDED1 BLOCKED — resolve the points above before payment.' : '\uD83D\uDED1 BLOQUÉ — résolvez les points ci-dessus avant paiement.';
        else v.textContent = frL ? '\u2705 COMPLIANT ORDER — budget respected, receipt aligned.' : '\u2705 COMMANDE CONFORME — budget respecté, réception alignée.';
      }
      var PO_KEY = 'procurelab-po';
      var lastPO = null;
      function genPO(f) {
        var frL = (f.closest('[data-lang]') || {}).getAttribute && f.closest('[data-lang]').getAttribute('data-lang') === 'en';
        var n = 1;
        try { n = (JSON.parse(localStorage.getItem(PO_KEY) || '{"n":0}').n || 0) + 1; } catch (e) {}
        try { localStorage.setItem(PO_KEY, JSON.stringify({ n: n })); } catch (e) {}
        var ref = 'PL-PO-' + new Date().getFullYear() + '-' + String(n).padStart(4, '0');
        lastPO = ref;
        var g = function (nm) { return f.querySelector('[name="' + nm + '"]').value; };
        var ht = (parseFloat(g('q1')) || 0) * (parseFloat(g('p1')) || 0) + (parseFloat(g('q2')) || 0) * (parseFloat(g('p2')) || 0);
        var tva = ht * (parseFloat(g('tva')) || 0) / 100;
        var po = { ref: ref, date: new Date().toISOString().slice(0, 10), supplier: g('fourn'),
          lines: [
            { description: g('d1x'), quantity: parseFloat(g('q1')) || 0, unit_price_excl_vat: parseFloat(g('p1')) || 0 },
            { description: g('d2x'), quantity: parseFloat(g('q2')) || 0, unit_price_excl_vat: parseFloat(g('p2')) || 0 }
          ],
          vat_rate: parseFloat(g('tva')) || 0, total_excl_vat: +ht.toFixed(2), total_vat: +tva.toFixed(2),
          total_incl_vat: +(ht + tva).toFixed(2), budget_incl_vat: parseFloat(g('budget')) || 0,
          status: (parseFloat(g('budget')) || 0) > 0 && (ht + tva) > (parseFloat(g('budget')) || 0) ? 'blocked_budget' : 'approved',
          source: 'ProcureLab Flow', odoo_model: 'purchase.order', erpnext_doctype: 'Purchase Order' };
        var plan = f.querySelector('.plan');
        var frL2 = (f.closest('[data-lang]') || {}).getAttribute && f.closest('[data-lang]').getAttribute('data-lang') === 'en';
        plan.insertAdjacentHTML('afterbegin', '<b>' + (frL2 ? 'Order reference: ' : 'Référence de commande : ') + ref + '</b> — ' + (frL2 ? 'timestamped and logged locally. Use Export to hand it to your ERP.' : 'horodatée et journalisée localement. Utilisez Exporter pour la transmettre à votre ERP.'));
        f.setAttribute('data-lastpo', ref);
        track('conduit');
      }
      function exportPO(f) {
        var frL = (f.closest('[data-lang]') || {}).getAttribute && f.closest('[data-lang]').getAttribute('data-lang') === 'en';
        var ref = f.getAttribute('data-lastpo') || 'PL-PO-DRAFT';
        var g = function (nm) { return f.querySelector('[name="' + nm + '"]').value; };
        var ht = (parseFloat(g('q1')) || 0) * (parseFloat(g('p1')) || 0) + (parseFloat(g('q2')) || 0) * (parseFloat(g('p2')) || 0);
        var tva = ht * (parseFloat(g('tva')) || 0) / 100;
        var po = { ref: ref, date: new Date().toISOString().slice(0, 10), supplier: g('fourn'),
          lines: [
            { description: g('d1x'), quantity: parseFloat(g('q1')) || 0, unit_price_excl_vat: parseFloat(g('p1')) || 0 },
            { description: g('d2x'), quantity: parseFloat(g('q2')) || 0, unit_price_excl_vat: parseFloat(g('p2')) || 0 }
          ],
          vat_rate: parseFloat(g('tva')) || 0, total_excl_vat: +ht.toFixed(2), total_vat: +tva.toFixed(2),
          total_incl_vat: +(ht + tva).toFixed(2), source: 'ProcureLab Flow',
          odoo_model: 'purchase.order', erpnext_doctype: 'Purchase Order' };
        try {
          var blob = new Blob([JSON.stringify(po, null, 2)], { type: 'application/json' });
          var a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = ref + '.json';
          document.body.appendChild(a); a.click(); a.remove();
        } catch (e) {}
      }
      document.querySelectorAll('form.conduit').forEach(function (f) {
        f.addEventListener('input', function () { computeFlow(f); });
        computeFlow(f);
        f.querySelector('.c-gen').addEventListener('click', function (e) { e.preventDefault(); genPO(f); });
        f.querySelector('.c-exp').addEventListener('click', function (e) { e.preventDefault(); exportPO(f); track('conduit'); });
      });
    })();
