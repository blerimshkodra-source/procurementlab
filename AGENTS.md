# Tendances Achats & Transformation Digitale

Page web de veille hebdomadaire sur les tendances achats, la digitalisation et la transformation de la fonction achats. Maintenue par un agent Vibe.

## Contenu

- `index.html` — la page publique, **bilingue FR / EN**, portant sur les tendances
  **européennes** (sélecteur de langue en haut ; auto-contenue : HTML + CSS inline,
  aucune dépendance externe)
- `posts/` — un fichier `.md` par post LinkedIn, nommé `AAAA-MM-JJ.md`,
  contenant les deux versions du post (français, anglais)
- `archives/` — copies datées des anciennes éditions de la page

## Langues et périmètre

- **Périmètre éditorial : l'Europe entière** — tendances achats, digitalisation et
  réglementation européennes (CSRD, CBAM, AI Act, directives UE), études et actualités
  de l'ensemble des pays européens. Les actualités purement nationales (France, Allemagne…)
  ne sont retenues que comme illustrations d'une tendance européenne.
- La page contient deux blocs `<div data-lang="fr|en">` et un sélecteur FR/EN.
  Le contenu des deux langues doit être une traduction fidèle du même fond éditorial
  (mêmes cartes, mêmes chiffres) — seules les formulations varient.
- Les sections communes (sources, pied de page) restent partagées.
- Le français reste la langue d'édition de référence : rédiger d'abord en français,
  puis traduire en anglais.
- Chaque post LinkedIn comprend les deux versions : FR (principal) et EN.

## Workflow de mise à jour hebdomadaire

À chaque mise à jour (manuelle via `/tendances-achats` ou planifiée) :

1. **Rechercher** sur internet les tendances et actualités des 7 derniers jours,
   à l'échelle **européenne** :
   - requêtes en anglais : European procurement trends, procurement AI adoption Europe,
     CSRD CBAM procurement, supply chain Europe, CPO survey Europe ;
   - requêtes en français : tendances achats, digitalisation achats, IA agentique,
     Procure-to-Pay, ESG fournisseurs, transformation digitale achats.
   Inclure au moins une source datée de la semaine écoulée et privilégier les
   études et actualités à l'échelle européenne (réglementation UE, enquêtes CPO
   européennes, études multi-pays).
2. **Vérifier** que chaque affirmation chiffrée provient d'une source des résultats de recherche.
   Ne jamais inventer un chiffre ou une citation.
3. **Mettre à jour `index.html`** en conservant sa structure et la marque **ProcureLab**
   (logo : `assets/logo-icon.svg` = sceau fiole-laboratoire, `assets/logo.svg` sur fond clair,
   `assets/logo-dark.svg` sur fond sombre — ne pas modifier) :
   - un **hero animé** avec badge (`data-lang-badge`), titre (`data-lang-h`), sous-titre
     (`data-lang-p`), CTA (`data-lang-cta`/`data-lang-cta2`) et sélecteur FR/EN ;
   - un **ticker défilant** de 6 faits marquants (dictionnaire JS `TICKER`, clés fr/en) ;
   - un **bandeau de compteurs animés** (libellés `data-lang-c1` à `data-lang-c4`) ;
   - une section **« chiffres vérifiés et sourcés »** : 6 cartes, chacune avec un chiffre
     **repris tel quel d'une étude liée** (valeur, périmètre exact, lien de la source).
     Interdit d'inventer, d'arrondir ou d'agréger un chiffre sans source ;
   - **5 onglets domaines** (Transformation, CAPEX, Digitalisation, Direct, Indirect) dans
     les deux blocs `data-lang="fr"`/`"en"` : 2 tendances sourcées + 1 chiffre clé sourcé par domaine ;
   - un **débat de la semaine** (camp Oui / camp Non) avec bouton « voter sur LinkedIn »
     et ligne de sources des arguments ;
   - la section **témoignages** (« Ils l'ont dit », 3 verbatims réels attribués) ;
   - la section **communauté** (3 cartes d'action) ;
   - la **boîte à outils** (2 calculateurs TCO carbone et ROI digitalisation, actifs dans
     les deux langues, calculs 100 % locaux — vérifier les formules si elles sont modifiées) ;
   - la **checklist** « évaluer un fournisseur d'IA agentique » (8 critères, progression
     sauvegardée en localStorage) — ne l'étendre qu'avec des critères issus de sources ;
   - le **glossaire** (12 termes bilingues) et la **bibliothèque** (études vérifiées,
     à enrichir avec les nouvelles études de la semaine) ;
   - les **sources repliables** (`<details>`, commune) et le **pied de page** (`data-lang-f`).
   Tout élément traduit porte un attribut `data-lang-*` avec sa variante (l'élément EN porte
   `hidden`). Ne pas toucher aux balises Open Graph, au script ni aux animations.

## Règle d'intégrité des données (impérative)

- **Chaque chiffre affiché doit provenir d'une source vérifiée** trouvée par la recherche
  de la semaine, et être repris tel quel (ne pas inventer, extrapoler, arrondir ou transformer
  un pourcentage en « score »).
- Ne pas agréger des chiffres de périmètres différents en une note unique (pas de « score
  /100 », pas d'indice composite) : les études mesurent des choses différentes.
- Chaque chiffre est accompagné de son lien de source, et, si le périmètre est ambigu,
  de sa définition exacte (panel, pays, année).
4. **Archiver** : copier l'ancienne version dans `archives/index-AAAA-MM-JJ.html`.
5. **Rédiger le post LinkedIn** dans `posts/AAAA-MM-JJ.md` avec ses deux versions
   (français principal, anglais) : accroche, 3 à 4 points clés
   avec chiffres, une question ouverte, 5 hashtags adaptés à chaque langue.
6. **Publier** : exécuter `./publish.sh` (voir sa documentation ; si git n'est pas disponible,
   avertir l'utilisateur et lui donner les étapes de publication manuelle via github.com).

## Règles

- Tout le contenu utilisateur visible est en **français** ou en **anglais**.
- Citer les sources avec des liens cliquables vers les articles d'origine.
- Ne modifier ni la structure générale ni le style de la page sans demande explicite.
- Un post LinkedIn ne contient jamais de données confidentielles de l'entreprise.

## Charte graphique (inspirée de www.synera.ch — à conserver à chaque mise à jour)

- **Bleu marine `#001679`** : fonds principaux (hero, cartes de chiffres clés, pied de page),
  couleur des titres.
- **Turquoise `#68ccd1`** : bandeau supérieur fin, badge d'édition, boutons du sélecteur
  de langue, soulignés de titres, tags, citations.
- **Fond de page gris clair `#f7f7f7`**, cartes blanches, texte `#313131`,
  texte secondaire `#666666`, bordures `#ececec`.
- **Polices** : Montserrat (titres, en gras 700–800, centrés) et Lato (texte courant),
  chargées via Google Fonts avec polices système de secours.
- Titres h2 centrés avec un petit trait turquoise dessous ; cartes à coins arrondis (10 px)
  avec ombre légère bleutée.
