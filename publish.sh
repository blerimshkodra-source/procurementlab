#!/bin/bash
# Publication de la page vers GitHub Pages.
#
# PRÉREQUIS (une seule fois) :
#   1. Installer les outils de ligne de commande Apple (git) :
#        xcode-select --install
#      (ou installer Xcode Command Line Tools depuis l'App Store)
#   2. Installer GitHub CLI : https://cli.github.com/ puis :
#        gh auth login
#   3. Créer le dépôt et publier la première fois :
#        ./publish.sh init
#
# MISES À JOUR SUIVANTES :
#        ./publish.sh
#
# Alternative sans git : sur github.com, créer un dépôt public nommé
# « tendances-achats », puis « Add file → Upload files » en glissant index.html,
# puis Settings → Pages → Branch: main → Save. URL obtenue :
#   https://<votre-utilisateur>.github.io/tendances-achats/
set -euo pipefail
cd "$(dirname "$0")"

case "${1:-update}" in
  init)
    git init -b main
    git add index.html
    git commit -m "Initialisation de la page de veille Tendances Achats"
    gh repo create tendances-achats --public --source=. --push
    # Activer GitHub Pages
    gh api -X POST "repos/{owner}/tendances-achats/pages" -f "source[branch]=main" -f "source[path]=/" >/dev/null
    echo "✅ Page publiée : https://$(gh api user -q .login).github.io/tendances-achats/"
    ;;
  update)
    git add index.html
    git commit -m "Mise à jour hebdomadaire de la veille $(date +%F)" || echo "Rien de nouveau à publier."
    git push
    echo "✅ Page mise à jour (GitHub Pages se recharge en 1-2 minutes)."
    ;;
  *)
    echo "Usage : ./publish.sh [init|update]" ; exit 1 ;;
esac
