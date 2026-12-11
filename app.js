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
    }
    buttons.forEach(function (b) { b.addEventListener('click', function () { show(b.getAttribute('data-lang-btn')); }); });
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
        { k: /(outil|calcul|tco|carbone|balance)/i, a: 'Le <a href="#outils">calculateur TCO carbone</a> (Balance) compare deux fournisseurs prix + logistique + carbone, avec le prix du carbone que vous choisissez. Tout se calcule dans votre navigateur.' },
        { k: /(contrat|audit|clause|bastion)/i, a: '<a href="#outils">Bastion</a>, l\u2019audit de contrats, confronte votre texte à un socle de 14 clauses et aux règles européennes (délais de paiement, RGPD art. 28, CBAM, AI Act). Collez votre contrat — il ne quitte jamais votre machine.' },
        { k: /(n[ée]goci|leverage|remise|escompte|batna|zopa)/i, a: '<a href="#outils">Leverage</a>, le préparateur de négociation, calcule votre ancrage, votre repli, votre plafond BATNA, le coût de trésorerie des délais et l\u2019escompte annualisé — avec les garde-fous légaux de votre pays.' },
        { k: /(roi|retour|investissement|temps gagn)/i, a: 'Le <a href="#outils">calculateur ROI</a> chiffre les heures et les euros gagnés sur un processus automatisé, en ETP équivalents.' },
        { k: /(chiffre|statistique|donn[ée]e de march[ée]|source)/i, a: 'Les <a href="#chiffres">chiffres de la semaine</a> sont repris tels quels d\u2019études publiées, avec le lien vers chaque source. Aucun chiffre inventé, aucune agrégation.' },
        { k: /(domaine|transformation|capex|digital|direct|indirect)/i, a: 'La plateforme couvre <a href="#domaines">5 domaines</a> : transformation achats, CAPEX, digitalisation, achats directs et indirects — chacun avec ses onglets dédiés.' },
        { k: /[ée]quipe|sp[ée]cialiste|blueprint|verdict|distiller|sentinel|masthead|gatekeeper|echo|beacon|compass|anchor|agora|gauge|concierge|forge|shield|watchtower|yield|catalyst|keystone|circuit|anvil|meridian|lumen/i, a: 'Découvrez <a href="#agents">l\u2019équipe du Lab</a> : 7 spécialistes achats, 5 superviseurs par domaine et l\u2019Académie (Lumen). Chacun a un nom et un livrable.' },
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
        { k: /(tool|calculat|tco|carbon|balance)/i, a: 'The <a href="#outils">carbon TCO calculator</a> (Balance) compares two suppliers on price + logistics + carbon, with the carbon price you set. Everything computes in your browser.' },
        { k: /(contract|audit|clause|bastion)/i, a: '<a href="#outils">Bastion</a>, the contract audit, checks your text against a 14-clause baseline and European rules (payment terms, GDPR art. 28, CBAM, AI Act). Paste your contract — it never leaves your machine.' },
        { k: /(negoti|leverage|discount|batna|zopa)/i, a: '<a href="#outils">Leverage</a>, the negotiation prep, computes your anchor, fallback, BATNA ceiling, cash cost of terms and annualised discount — with your country\u2019s legal guardrails.' },
        { k: /(roi|return|investment|time saved)/i, a: 'The <a href="#outils">ROI calculator</a> quantifies hours and euros saved on an automated process, in full-time equivalents.' },
        { k: /(figure|statistic|market data|source)/i, a: 'The <a href="#chiffres">week\u2019s figures</a> are taken as published, with a link to every source. No invented numbers, no aggregation.' },
        { k: /(domain|transformation|capex|digital|direct|indirect)/i, a: 'The platform covers <a href="#domaines">5 domains</a>: procurement transformation, CAPEX, digitalisation, direct and indirect procurement — each with its own tabs.' },
        { k: /team|specialist|blueprint|verdict|distiller|sentinel|masthead|gatekeeper|echo|beacon|compass|anchor|agora|gauge|concierge|forge|shield|watchtower|yield|catalyst|keystone|circuit|anvil|meridian|lumen/i, a: 'Meet <a href="#agents">the Lab team</a>: 7 procurement specialists, 5 domain supervisors and the Academy (Lumen). Each has a name and a deliverable.' },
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
        ico: '📋', fr: { name: 'Blueprint', role: 'Cahier des charges',
          input: 'Votre besoin, même flou : une phrase, un cahier des charges existant, ou une liste de contraintes.',
          method: ['Critères pondérés : la somme des pondérations est vérifiée = 100 %, sinon Blueprint refuse de livrer.',
                   'Échelle de notation 0-4 avec descripteurs par niveau (pas de note libre, donc pas de biais).',
                   'Grilles prêtes pour l\u2019AI Act (niveau de risque, supervision humaine) et le RGPD art. 28 si données personnelles.',
                   'Exigence d\u2019émissions intégrée quand le besoin relève du CBAM.'],
          sources: 'Directive marchés publics 2014/24/UE (art. 69 pour les offres anormalement basses) · RGPD art. 28 · Règlement CBAM 2023/956 · AI Act 2024/1689.',
          output: 'Un cahier des charges structuré + une grille de scoring pondérée, prêts à lancer en consultation.',
          avail: 'Par crédits — dès le pack Starter (29 € HT)' },
        en: { name: 'Blueprint', role: 'Specifications (RFP)',
          input: 'Your need, even vague: one sentence, an existing spec, or a list of constraints.',
          method: ['Weighted criteria: the sum of weights is checked to equal 100%, otherwise Blueprint refuses to deliver.',
                   '0-4 rating scale with descriptors per level (no free-form scores, so no bias).',
                   'Ready-made grids for the AI Act (risk level, human oversight) and GDPR art. 28 when personal data is involved.',
                   'Emissions requirement built in when the need falls under CBAM.'],
          sources: 'Public procurement directive 2014/24/EU (art. 69 on abnormally low tenders) · GDPR art. 28 · CBAM regulation 2023/956 · AI Act 2024/1689.',
          output: 'A structured specification pack + a weighted scoring grid, ready to launch your consultation.',
          avail: 'By credits — from the Starter pack (€29 excl. VAT)' } },
      verdict: {
        ico: '\u2696\uFE0F', fr: { name: 'Verdict', role: 'Analyse d\u2019offres',
          input: 'Les réponses fournisseurs + votre grille Blueprint (pondérations et échelle).',
          method: ['Score = somme de (note × poids) sur chaque critère — calcul transparent, reproductible.',
                   'Normalisation du prix pour comparer des volumes ou périmètres différents.',
                   'TCO carbone intégré au score quand des émissions sont fournies.',
                   'Détection des offres anormalement basses et des offres déséquilibrées.'],
          sources: 'Directive 2014/24/UE, art. 69 (offres anormalement basses) · méthode de scoring de votre grille.',
          output: 'Matrice notée + rapport d\u2019analyse prêt à présenter en comité d\u2019attribution.',
          avail: 'Par crédits — dès le pack Starter (29 € HT)' },
        en: { name: 'Verdict', role: 'Bid analysis',
          input: 'Supplier responses + your Blueprint grid (weights and scale).',
          method: ['Score = sum of (rating × weight) per criterion — transparent, reproducible maths.',
                   'Price normalisation to compare different volumes or scopes.',
                   'Carbon TCO built into the score when emissions data is provided.',
                   'Detection of abnormally low and unbalanced bids.'],
          sources: 'Directive 2014/24/EU art. 69 (abnormally low tenders) · the scoring method of your grid.',
          output: 'A scored matrix + analysis report ready for your award committee.',
          avail: 'By credits — from the Starter pack (€29 excl. VAT)' } },
      distiller: {
        ico: '🧹', fr: { name: 'Distiller', role: 'Nettoyeur de dépenses',
          input: 'Un export de vos données de dépenses (CSV, Excel) — traité localement, jamais envoyé.',
          method: ['Classification par familles d\u2019achat et détection des doublons.',
                   'Achats sauvages : dépenses hors contrats identifiées par les libellés fournisseurs.',
                   'Pareto ABC : concentration de la dépense pour prioriser vos efforts.',
                   'DPO (délai moyen de paiement) comparé au plafond légal de votre pays.',
                   'Exposition CBAM : importations concernées selon l\u2019annexe I du règlement.'],
          sources: 'Directive 2011/7/UE (délais de paiement) + plafonds nationaux FR/DE/ES/IT/BE/NL/PL/UK/CH · Règlement CBAM 2023/956, annexe I.',
          output: 'CSV classé + rapport d\u2019anomalies avec recommandations de consolidation.',
          avail: 'Par crédits — dès le pack Starter (29 € HT)' },
        en: { name: 'Distiller', role: 'Spend cleaner',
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
        ico: '📡', fr: { name: 'Sentinel', role: 'Veille fournisseurs',
          input: 'Le nom d\u2019un fournisseur critique — Sentinel construit sa fiche complète.',
          method: ['Santé financière : registres officiels par pays (Infogreffe, Handelsregister, Companies House, KVK…).',
                   'Listes de sanctions de l\u2019UE vérifiées systématiquement.',
                   'Actualités, risques géopolitiques et signaux ESG — chaque fait est daté et lié.',
                   'Règle d\u2019or : ce qui n\u2019est pas confirmé est marqué « à confirmer », jamais présenté comme un fait.'],
          sources: 'Registres officiels nationaux · sanctions UE (EUR-Lex) · presse et sources citées article par article.',
          output: 'Une fiche de veille sourcée, prête pour votre revue fournisseurs.',
          avail: 'Par crédits — dès le pack Starter (29 € HT)' },
        en: { name: 'Sentinel', role: 'Supplier watch',
          input: 'The name of a critical supplier — Sentinel builds the full brief.',
          method: ['Financial health: official registries per country (Infogreffe, Handelsregister, Companies House, KVK…).',
                   'EU sanctions lists checked systematically.',
                   'News, geopolitical risk and ESG signals — every fact is dated and linked.',
                   'Golden rule: anything unconfirmed is marked "to be confirmed", never presented as fact.'],
          sources: 'National official registries · EU sanctions (EUR-Lex) · press and sources cited item by item.',
          output: 'A sourced supplier brief, ready for your supplier review.',
          avail: 'By credits — from the Starter pack (€29 excl. VAT)' } },
      leverage: {
        ico: '\U0001F91D', fr: { name: 'Leverage', role: 'Préparation de négociation',
          input: 'La dépense annuelle, votre objectif de gain, le coût de votre alternative (BATNA), vos délais de paiement.',
          method: ['ZOPA : ancrage = objectif × 1,8 · repli = objectif × 0,6 · plafond = dépense − coût de l\u2019alternative.',
                   'Coût de trésorerie des délais = dépense × WACC × jours / 365.',
                   'Taux annualisé de l\u2019escompte = e/(1−e) × 365/(délai − 10) — comparé à votre WACC.',
                   'Garde-fous légaux : alerte si le délai visé dépasse le plafond de votre pays.',
                   'L\u2019outil gratuit de la page applique exactement ces formules — testez-le.'],
          sources: 'Directive 2011/7/UE (60 j B2B max, intérêts BCE + 8 pts, indemnité 40 €) + spécificités nationales · WACC à votre taux.',
          output: 'Plan de négociation : ouverture, cible, repli, plafond BATNA + mémo 1 page et argumentaire de séance.',
          avail: 'Par crédits — calculateur gratuit sur la page' },
        en: { name: 'Leverage', role: 'Negotiation prep',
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
        ico: '\U0001F50D', fr: { name: 'Bastion', role: 'Audit de contrats',
          input: 'Le texte de votre contrat — collé dans l\u2019outil ou l\u2019offre Pro. Rien ne quitte votre machine.',
          method: ['Socle de 14 clauses confrontées à votre texte : prix & révision, durée & reconduction, résiliation, SLA, garanties, responsabilité, confidentialité, RGPD, PI, sous-traitance, force majeure, ESG, droit applicable, paiement.',
                   '8 détections de risque : indexation neutralisée, reconduction tacite, résiliation unilatérale, pénalités sans plafond, responsabilité illimitée, sous-traitance libre, délai 90 j+, absence de clause RGPD.',
                   'Garde-fous pays : plafond de délai et régime d\u2019intérêts de chaque juridiction.',
                   'Score calculé par famille — pas d\u2019interprétation libre.'],
          sources: 'Dir. 2011/7/UE + caps nationaux · RGPD art. 28 · CSRD 2022/2464 · CSDDD 2024/1760 · CBAM 2023/956 · AI Act 2024/1689 · CISG · Convention de New York 1958 · Incoterms 2020.',
          output: 'Rapport d\u2019audit : clauses OK / à risque / manquantes, avec références légales et avenants à négocier.',
          avail: 'Audit gratuit sur la page — version crédits avec votre socle mémorisé' },
        en: { name: 'Bastion', role: 'Contract audit',
          input: 'Your contract text — pasted into the tool or in the Pro plan. Nothing leaves your machine.',
          method: ['A 14-clause baseline checked against your text: price & revision, term & renewal, termination, SLAs, warranties, liability, confidentiality, GDPR, IP, subcontracting, force majeure, ESG, governing law, payment.',
                   '8 risk detections: neutralised indexation, auto-renewal, unilateral termination, uncapped penalties, unlimited liability, free subcontracting, 90-day terms, missing GDPR clause.',
                   'Country guardrails: payment cap and interest regime per jurisdiction.',
                   'Score computed per family — no free interpretation.'],
          sources: 'Dir. 2011/7/EU + national caps · GDPR art. 28 · CSRD 2022/2464 · CSDDD 2024/1760 · CBAM 2023/956 · AI Act 2024/1689 · CISG · New York Convention 1958 · Incoterms 2020.',
          output: 'Audit report: OK / at-risk / missing clauses, with legal references and clauses to renegotiate.',
          avail: 'Free audit tool on the page — credits version with your saved baseline' } },
      balance: {
        ico: '🌍', fr: { name: 'Balance', role: 'TCO carbone & CBAM',
          input: 'Deux scénarios fournisseurs : prix unitaire, logistique, émissions (à obtenir de vos fournisseurs — c\u2019est l\u2019exigence CBAM).',
          method: ['TCO = (prix unitaire + logistique + émissions × prix du carbone) × volume, par fournisseur.',
                   'Prix du carbone : le vôtre (prix interne) ou une référence de marché — vous le fixez.',
                   'Sensibilité ±20 % sur le prix du carbone pour tester la robustesse de la décision.',
                   'Actualisation financière au WACC pour les engagements pluriannuels.'],
          sources: 'Règlement CBAM 2023/956 (en vigueur 1er janvier 2026) · prix EU ETS de référence · Incoterms 2020 pour la composante logistique.',
          output: 'Note comparative : fournisseur le moins cher en coût total carbone inclus, avec sensibilité.',
          avail: 'Outil gratuit sur la page — version crédits avec historique' },
        en: { name: 'Balance', role: 'Carbon & CBAM TCO',
          input: 'Two supplier scenarios: unit price, logistics, emissions (to obtain from suppliers — exactly what CBAM requires).',
          method: ['TCO = (unit price + logistics + emissions × carbon price) × volume, per supplier.',
                   'Carbon price: yours (internal price) or a market reference — you set it.',
                   '±20% sensitivity on the carbon price to test how robust the decision is.',
                   'Financial discounting at your WACC for multi-year commitments.'],
          sources: 'CBAM regulation 2023/956 (in force 1 January 2026) · EU ETS reference price · Incoterms 2020 for the logistics component.',
          output: 'Comparison note: the cheapest supplier on total cost including carbon, with sensitivity.',
          avail: 'Free tool on the page — credits version with history' } }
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
        document.getElementById('specIco').textContent = sp.ico;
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
      tco:  { fr: 'Simulation TCO carbone (Balance)', en: 'Carbon TCO run (Balance)' },
      roi:  { fr: 'Calcul de ROI', en: 'ROI calculation' },
      audit:{ fr: 'Audit de contrats (Bastion)', en: 'Contract audit (Bastion)' },
      nego: { fr: 'Plan de négociation (Leverage)', en: 'Negotiation plan (Leverage)' },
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
          + '<p class="ok">✓ ' + (fr ? 'Somme des pondérations = 100 % — Blueprint livre.'
              : 'Weights sum to 100% — Blueprint delivers.') + '</p>'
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
          + '<p class="win">🏆 ' + (fr ? 'Verdict : Fournisseur A (3,30) — pas le moins cher, mais le meilleur équilibre. C (3,20) meilleur sur la qualité/délai : levier de contre-négociation avec A.'
              : 'Verdict: Supplier A (3.30) — not the cheapest, but the best balance. C (3.20) stronger on quality/lead time: your counter-leverage with A.') + '</p>';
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
          + '<p>' + (fr ? 'Règle Sentinel : chaque fait est daté et lié à sa source ; ce qui n\u2019est pas confirmé est marqué « à confirmer », jamais présenté comme un fait.'
              : 'Sentinel\u2019s rule: every fact is dated and linked to its source; anything unconfirmed is marked "to be confirmed", never presented as fact.') + '</p>';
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
          + '<p>' + (fr ? 'Faites défiler : Bastion signale la reconduction tacite, le délai de 90 j (dir. 2011/7/UE), la responsabilité illimitée, la sous-traitance libre et l\u2019absence de clause RGPD art. 28.'
              : 'Scroll down: Bastion flags the auto-renewal, the 90-day terms (dir. 2011/7/EU), unlimited liability, free subcontracting and the missing GDPR art. 28 clause.') + '</p>';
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
        sentBtn: 'Ouvrir la fiche Sentinel →',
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
        sentBtn: 'Open the Sentinel brief →',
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
        fr: ['Bonjour, je suis Sira, votre guide ProcureLab. En une minute, je vous montre ce que Blueprint fait pour vous.',
             'Partons d\u2019un cas réel : deux cents ordinateurs portables, trois sites, des données personnelles, un engagement de trois ans.',
             'Blueprint transforme ce besoin en grille d\u2019évaluation : sept critères pondérés, dont la somme fait exactement cent pour cent.',
             'Prix et TCO carbone vingt-cinq pour cent, sécurité et RGPD quinze, CBAM quinze, garantie et niveaux de service quinze…',
             'Chaque critère se note de zéro à quatre, avec des descripteurs précis : personne n\u2019interprète, tout le monde mesure.',
             'Le livrable : un cahier des charges opposable, prêt à envoyer. À vous : cliquez sur « Essayer avec un exemple ».'],
        en: ['Hi, I\u2019m Sira, your ProcureLab guide. In one minute, here is what Blueprint does for you.',
             'Start from a real case: two hundred laptops, three sites, personal data, a three-year commitment.',
             'Blueprint turns that need into a scoring grid: seven weighted criteria summing to exactly one hundred percent.',
             'Price and carbon TCO twenty-five percent, security and GDPR fifteen, CBAM fifteen, warranty and SLA fifteen…',
             'Each criterion is scored zero to four with precise descriptors: nobody interprets, everybody measures.',
             'The deliverable: an enforceable specification, ready to send. Your turn: click "Try a worked example".'] },
      verdict: {
        fr: ['Bonjour, je suis Sira. Voici comment Verdict compare vos offres — sans intuition, avec des calculs.',
             'Trois offres reçues. Votre grille : prix quarante pour cent, qualité trente, délai quinze, ESG quinze.',
             'Chaque offre est notée de zéro à quatre sur chaque critère, puis pondérée.',
             'Verdict calcule : fournisseur A trois virgule trente, C trois virgule vingt, B trois virgule dix.',
             'A gagne — mais C est meilleur sur la qualité : c\u2019est votre levier de contre-négociation avec A.',
             'Le livrable : un tableau de comparaison défendable en comité. Testez avec un exemple.'],
        en: ['Hi, I\u2019m Sira. Here is how Verdict compares your bids — no gut feeling, just calculations.',
             'Three bids received. Your grid: price forty percent, quality thirty, lead time fifteen, ESG fifteen.',
             'Each bid is scored zero to four on every criterion, then weighted.',
             'Verdict computes: supplier A three point three zero, C three point two zero, B three point one zero.',
             'A wins — but C is stronger on quality: that is your counter-leverage with A.',
             'The deliverable: a comparison table you can defend in committee. Try a worked example.'] },
      distiller: {
        fr: ['Bonjour, je suis Sira. Distiller transforme un export de dépenses brut en décisions.',
             'Six lignes de dépenses arrivent ici — même mal formatées, même en plusieurs langues.',
             'Distiller les classe par famille, repère les doublons, les achats hors contrat, les fournisseurs dispersés.',
             'Il calcule aussi votre délai moyen de paiement — soixante-huit jours ici — et le compare au plafond légal de soixante jours.',
             'Il signale les imports hors Union européenne, pour chiffrer l\u2019exposition CBAM.',
             'Le livrable : un fichier classé et un rapport d\u2019anomalies avec recommandations. Testez.'],
        en: ['Hi, I\u2019m Sira. Distiller turns a raw spend export into decisions.',
             'Six spend lines come in — even badly formatted, even in several languages.',
             'Distiller classifies them by family, spots duplicates, off-contract buys and scattered suppliers.',
             'It also computes your DPO — sixty-eight days here — and checks it against the sixty-day legal cap.',
             'It flags non-EU imports, to quantify your CBAM exposure.',
             'The deliverable: a classified file and an anomaly report with recommendations. Try it.'] },
      sentinel: {
        fr: ['Bonjour, je suis Sira. Sentinel surveille vos fournisseurs critiques, fait par fait, source par source.',
             'Donnez un nom : Sentinel interroge les registres officiels — Infogreffe, Handelsregister, Companies House.',
             'Il vérifie les listes de sanctions de l\u2019Union européenne, systématiquement.',
             'Il agrège la presse et les signaux ESG, chaque fait daté et lié à sa source.',
             'Sa règle d\u2019or : ce qui n\u2019est pas confirmé est marqué « à confirmer » — jamais présenté comme un fait.',
             'Le livrable : une fiche de veille prête pour votre revue fournisseurs. Testez.'],
        en: ['Hi, I\u2019m Sira. Sentinel watches your critical suppliers, fact by fact, source by source.',
             'Give one name: Sentinel queries the official registries — Infogreffe, Handelsregister, Companies House.',
             'It checks the EU sanctions lists, systematically.',
             'It aggregates press and ESG signals, every fact dated and linked to its source.',
             'Its golden rule: anything unconfirmed is marked "to be confirmed" — never presented as fact.',
             'The deliverable: a watch brief ready for your supplier review. Try it.'] },
      leverage: {
        fr: ['Bonjour, je suis Sira. Leverage prépare vos négociations avec des chiffres, pas du bluff.',
             'Entrez votre dépense annuelle, votre objectif, le coût de votre alternative — votre BATNA.',
             'Leverage calcule la ZOPA : ancrage d\u2019ouverture, seuil de repli, plafond physique au-delà duquel vous sortez de table.',
             'Il chiffre le coût de trésorerie de chaque jour de délai, au taux de votre entreprise.',
             'Il convertit l\u2019escompte en taux annualisé, et alerte si un délai dépasse le plafond légal de votre pays.',
             'Le livrable : un plan de négociation complet, levier par levier. Testez avec l\u2019exemple pré-rempli.'],
        en: ['Hi, I\u2019m Sira. Leverage prepares your negotiations with numbers, not bluff.',
             'Enter your annual spend, your target, the cost of your alternative — your BATNA.',
             'Leverage computes the ZOPA: opening anchor, walk-away floor, and the physical ceiling beyond which you leave the table.',
             'It prices the cash cost of every day of payment terms, at your company\u2019s rate.',
             'It converts early-payment discounts into annualised rates, and alerts if a term exceeds your country\u2019s legal cap.',
             'The deliverable: a full negotiation plan, lever by lever. Try the pre-filled example.'] },
      bastion: {
        fr: ['Bonjour, je suis Sira. Bastion lit vos contrats comme un juriste achats — en quelques secondes.',
             'Collez votre contrat, choisissez le pays : le droit applicable change les règles.',
             'Bastion détecte les clauses à risque : reconduction tacite, responsabilité illimitée, sous-traitance libre, pénalités déséquilibrées.',
             'Il vérifie les délais de paiement contre la directive européenne et les plafonds nationaux.',
             'Il vérifie la clause de sous-traitance RGPD article vingt-huit si des données personnelles sont traitées.',
             'Le livrable : un rapport d\u2019audit clause par clause, avec les corrections à demander. Testez.'],
        en: ['Hi, I\u2019m Sira. Bastion reads your contracts like a procurement lawyer — in seconds.',
             'Paste your contract, pick the country: the applicable law changes the rules.',
             'Bastion detects risky clauses: automatic renewal, unlimited liability, free subcontracting, one-sided penalties.',
             'It checks payment terms against the EU directive and national caps.',
             'It checks the GDPR article twenty-eight processor clause whenever personal data is processed.',
             'The deliverable: a clause-by-clause audit report with the corrections to request. Try it.'] },
      balance: {
        fr: ['Bonjour, je suis Sira. Balance compare deux fournisseurs en intégrant le coût du carbone.',
             'Prix, logistique, émissions par unité : trois données par fournisseur suffisent.',
             'Ici, B est trois euros moins cher à l\u2019achat, mais émet trois cents grammes de plus par unité.',
             'Avec le carbone à quatre-vingts euros la tonne, le classement s\u2019inverse : A redevient le moins cher en coût total.',
             'C\u2019est exactement la logique du CBAM, en vigueur depuis le premier janvier deux mille vingt-six.',
             'Le livrable : une note de comparaison avec la sensibilité au prix du carbone. Testez.'],
        en: ['Hi, I\u2019m Sira. Balance compares two suppliers including the cost of carbon.',
             'Price, logistics, emissions per unit: three data points per supplier are enough.',
             'Here, B is three euros cheaper on price, but emits three hundred grams more per unit.',
             'With carbon at eighty euros a tonne, the ranking flips: A becomes the cheapest on total cost again.',
             'That is exactly the CBAM logic, in force since the first of January twenty twenty-six.',
             'The deliverable: a comparison note with carbon-price sensitivity. Try it.'] }
    };
    var siraTimer = null;
    function stopSira() {
      try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
      if (siraTimer) { clearTimeout(siraTimer); siraTimer = null; }
    }
    function siraVoice(wantFr) {
      try {
        if (!window.speechSynthesis) return null;
        var vs = speechSynthesis.getVoices() || [];
        var pool = vs.filter(function (v) { return ((v.lang || '').toLowerCase()).indexOf(wantFr ? 'fr' : 'en') === 0; });
        var fem = /amelie|amélie|aurelie|aurélie|audrey|julie|marie|céline|celine|chantal|virginie|charlotte|female|samantha|karen|moira|tessa|fiona|serena|zira|aria|jenny|libby|sonia/i;
        var f = pool.filter(function (v) { return fem.test(v.name); });
        return f[0] || pool[0] || null;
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
      var i = 0;
      function advance(delay) {
        if (siraTimer) clearTimeout(siraTimer);
        siraTimer = setTimeout(next, delay);
      }
      function next() {
        if (i >= steps.length) {
          stepEl.textContent = fr0
            ? '— Fin de la démo. Cliquez maintenant sur « Essayer avec un exemple » : le cas concret est pré-rempli pour vous.'
            : '— End of the demo. Now click "Try a worked example": the real case is pre-filled for you.';
          dots.textContent = '\u2713';
          return;
        }
        var txt = steps[i];
        stepEl.style.animation = 'none'; void stepEl.offsetWidth; stepEl.style.animation = '';
        stepEl.textContent = txt;
        dots.textContent = new Array(Math.min(i + 1, 7) + 1).join('\u25CF ') || '\u25CF';
        i++;
        var done = false;
        function mark(d) { if (!done) { done = true; advance(d); } }
        if (window.speechSynthesis) {
          try {
            speechSynthesis.cancel();
            var u = new SpeechSynthesisUtterance(txt);
            var v = siraVoice(fr0);
            if (v) { u.voice = v; u.lang = v.lang; } else { u.lang = fr0 ? 'fr-FR' : 'en-GB'; }
            u.rate = 1.02; u.pitch = 1.05;
            u.onend = function () { mark(600); };
            u.onerror = function () { mark(1800); };
            speechSynthesis.speak(u);
            setTimeout(function () { mark(txt.length * 95 + 5000); }, 100);
            return;
          } catch (e) {}
        }
        mark(3400);
      }
      next();
    }
    document.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('.spec-sira') : null;
      if (!btn) return;
      playSira(btn.getAttribute('data-sira'));
      track('sira');
    });
    try { if (window.speechSynthesis) speechSynthesis.getVoices(); } catch (e) {}
