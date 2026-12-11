/* ProcureLab — checkout.js
   ───────────────────────────
   POUR ACTIVER LES PAIEMENTS (5 minutes, sans code) :
   1. Créer un compte Stripe → Dashboard → Payment Links.
   2. Créer 2 liens : "Pack Starter" 29 € (EUR) et "Pack Studio" 89 € (EUR),
      avec "After payment → redirect" vers :
      https://blerimshkodra-source.github.io/procurementlab/checkout.html?ok=1
   3. Coller les URLs ci-dessous (elles commencent par https://buy.stripe.com/…).
   Tant que les liens sont vides, la page enregistre la commande et propose
   l'envoi par email — rien n'est facturé. */
var STRIPE_LINKS = {
  starter: '', // ex. https://buy.stripe.com/xxxxxxxx
  studio:  ''
};
var PACKS = {
  starter:    { fr: 'Pack Starter',  en: 'Starter pack',  price: '29 € HT', credits: '30' },
  studio:     { fr: 'Pack Studio',   en: 'Studio pack',   price: '89 € HT', credits: '120' },
  entreprise: { fr: 'Entreprise',    en: 'Enterprise',    price: null,      credits: '—' }
};
(function () {
  var params = new URLSearchParams(location.search);

  // ---- Langue ----
  function setLang(l) {
    document.documentElement.lang = l;
    document.querySelectorAll('[data-fr]').forEach(function (el) {
      el.textContent = el.getAttribute('data-' + l);
    });
    document.querySelectorAll('.lang button').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-l') === l);
    });
  }
  document.querySelectorAll('.lang button').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.getAttribute('data-l')); });
  });
  setLang(params.get('lang') === 'en' ? 'en' : 'fr');

  // ---- Retour de paiement réussi ----
  if (params.get('ok')) {
    document.getElementById('buyView').style.display = 'none';
    document.getElementById('okView').style.display = 'block';
    document.getElementById('okRef').textContent =
      params.get('ref') || ('PL-' + Date.now().toString(36).toUpperCase());
    return;
  }

  // ---- Sélection du pack (pré-remplie depuis index.html?pack=…) ----
  var form = document.getElementById('buyForm');
  var wanted = ['starter', 'studio', 'entreprise'].indexOf(params.get('pack')) > -1 ? params.get('pack') : 'starter';
  form.querySelector('input[value="' + wanted + '"]').checked = true;

  function fr() { return document.documentElement.lang === 'fr'; }
  function refresh() {
    var p = PACKS[form.querySelector('input[name="pack"]:checked').value];
    var name = fr() ? p.fr : p.en;
    document.getElementById('sPack').textContent = name;
    document.getElementById('sPrice').textContent = p.price || (fr() ? 'Sur devis' : 'Quote');
    document.getElementById('sCredits').textContent = p.credits;
    document.getElementById('sTotal').textContent = p.price || (fr() ? 'Sur devis' : 'Quote');
    var btn = document.getElementById('buyBtn');
    btn.textContent = (p.price ? (fr() ? 'Payer en toute sécurité → ' : 'Pay securely → ') + p.price
                               : (fr() ? 'Recevoir un devis →' : 'Request a quote →'));
  }
  form.querySelectorAll('input[name="pack"]').forEach(function (r) { r.addEventListener('change', refresh); });
  refresh();

  // ---- Soumission ----
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var pack = form.querySelector('input[name="pack"]:checked').value;
    var p = PACKS[pack];
    var email = form.email.value.trim();

    // Entreprise : devis par email
    if (pack === 'entreprise' || !p.price) {
      var body = (fr() ? 'Bonjour, je souhaite un devis Entreprise.' : 'Hello, I would like an Enterprise quote.')
        + '%0D%0A' + form.nom.value + ' — ' + email + (form.societe.value ? ' — ' + form.societe.value : '');
      location.href = 'mailto:contact@procurelab.eu?subject=' + encodeURIComponent(fr() ? 'Devis Entreprise ProcureLab' : 'ProcureLab Enterprise quote') + '&body=' + body;
      return;
    }

    // Commande mémorisée localement (traçabilité avant branchement Stripe)
    var ref = 'PL-' + Date.now().toString(36).toUpperCase();
    try {
      var orders = JSON.parse(localStorage.getItem('procurelab-orders') || '[]');
      orders.unshift({ ref: ref, t: Date.now(), pack: pack, email: email,
        nom: form.nom.value, societe: form.societe.value, pays: form.pays.value, tva: form.tva.value });
      localStorage.setItem('procurelab-orders', JSON.stringify(orders.slice(0, 20)));
    } catch (err) {}

    // Stripe branché → redirection vers le Payment Link
    var link = STRIPE_LINKS[pack];
    if (link) {
      location.href = link + '?prefilled_email=' + encodeURIComponent(email);
      return;
    }

    // Stripe non branché : email de commande, aucun paiement
    var subject = encodeURIComponent((fr() ? 'Commande ' : 'Order ') + ref + ' — ' + p.fr);
    var body2 = (fr()
      ? 'Bonjour, je souhaite obtenir ce pack :\n— Pack : ' + p.fr + ' (' + p.price + ')\n— Référence : ' + ref
      : 'Hello, I would like this pack:\n— Pack: ' + p.en + ' (' + p.price + ')\n— Reference: ' + ref)
      + '\n— ' + form.nom.value + ' — ' + email + (form.societe.value ? ' — ' + form.societe.value : '')
      + '\n— ' + (fr() ? 'Pays : ' : 'Country: ') + form.pays.value + (form.tva.value ? '\n— TVA: ' + form.tva.value : '');
    var mail = 'mailto:contact@procurelab.eu?subject=' + subject + '&body=' + encodeURIComponent(body2);

    var msg = document.getElementById('pendingMsg');
    msg.innerHTML = (fr()
      ? '<b>Votre commande ' + ref + ' est enregistrée.</b><br>Le paiement en ligne s’ouvre dans quelques jours. Deux options : <a href="' + mail + '">envoyer votre commande par email</a> (réponse sous 24 h, paiement par lien sécurisé), ou laisser votre email et nous vous prévenons à l’ouverture.'
      : '<b>Your order ' + ref + ' is saved.</b><br>Online payment opens within days. Two options: <a href="' + mail + '">email your order</a> (reply within 24 h, payment via secure link), or leave your email and we will notify you at opening.');
  });
})();
