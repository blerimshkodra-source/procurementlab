# Plan backend & paywall — ProcureLab (phase 2)

Objectif : vendre les agents (offre Pro 49 €/mois) sans développeur dédié, en gardant
le site actuel comme vitrine. Trois phases, chaque phase est indépendante et livrable.

## Phase 1 — Encaisser (1 semaine, sans code)

Les 14 agents sont des skills Vibe exécutés par un agent. Le premier produit vendable
n'est donc pas un logiciel : c'est un **service avec exécution humaine assistée par agents**.

- Comptes à créer : **Stripe** (payments), **Buttondown** (newsletter, remplaçant le mailto actuel).
- Stripe Payment Links pour l'offre Pro (49 €/mois) et l'Équipe (devis = facture Stripe).
- Après paiement : email d'accueil manuel + accès à une session d'exécution d'agents
  (partage d'écran ou fichiers traités dans la semaine).
- Remplacer le formulaire newsletter de la page par l'embed Buttondown
  (le JS de la section Communauté est déjà prêt à être remplacé).
- Coût : 0 € fixe + ~1,5 % + 0,25 € par transaction Stripe.

## Phase 2 — Automatiser la livraison (2-3 semaines)

- **Comptes à créer** : un fournisseur d'exécution serverless (Cloudflare Workers,
  généreux gratuit) + un stockage (Cloudflare R2 ou Supabase).
- Formulaire de brief en ligne (le client remplit le besoin) → Worker → génération
  du livrable par appel API au modèle → email du livrable (Buttondown transactionnel).
- Agents concernés en premier (sorties textuelles simples) :
  cahier des charges, préparation de négociation, audit de contrats, veille fournisseur.
- Authentification minimale : lien magique envoyé par email (pas de mots de passe à gérer).

## Phase 3 — Paywall et comptes (1 mois)

- Comptes acheteur (email + lien magique), abonnements gérés par Stripe Billing
  (périodes d'essai, résiliation en un clic — obligation européenne).
- Historique des livrables par utilisateur, réutilisation des grilles (promis sur la page Offres).
- Marque blanche Équipe & Entreprise : sous-domaine client + logo.
- Conformité : RGPD (DPA modèles, données hébergées en UE — Supabase/Cloudflare UE),
  mention des limites des agents sur la page légale, CGV.

## Décisions déjà prises (à respecter)

- Le site vitrine reste statique (GitHub Pages) — rapide, gratuit, déjà en ligne.
- Aucun chiffre inventé sur la page : le pricing Pro (49 €) est un prix de lancement
  assumé, pas une donnée de marché.
- Règle d'intégrité : tout contenu produit par un agent passe le contrôle qualité
  (agent-qualite) avant envoi au client.

## Prochaines actions possibles dès cette semaine

1. Créer les comptes Stripe + Buttondown (20 min).
2. Me donner l'URL du Payment Link et le nom d'utilisateur Buttondown : je branche
   les deux sur la page (boutons « Demander l'accès » → Payment Link ; formulaire → embed).
3. Lancer une offre d'accès anticipé auprès des premiers abonnés LinkedIn.
