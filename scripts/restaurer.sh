#!/bin/sh
set -eu

# Git Bash réécrit les chemins qui commencent par `/` en chemins Windows avant
# de les passer à un exécutable, `docker` compris : `/sortie` devient
# `C:/Program Files/Git/sortie` et `tar` ne trouve rien. Sans effet sur un
# serveur Linux, qui est la cible réelle, et indispensable pour répéter la
# livraison depuis Windows.
export MSYS_NO_PATHCONV=1
export MSYS2_ARG_CONV_EXCL='*'

# Restauration du site depuis une sauvegarde.
#
#   sh scripts/restaurer.sh sauvegardes/base_2026-08-06_0300.dump \
#                           sauvegardes/photos_2026-08-06_0300.tar.gz
#
# ⚠️ Écrase la base et les photos actuelles. C'est le but, et c'est aussi la
# raison pour laquelle ce script demande confirmation.
#
# **Éprouvez cette restauration une fois avant d'en avoir besoin.** Une
# sauvegarde jamais restaurée est une sauvegarde dont on ignore si elle
# fonctionne, et on l'apprend le seul jour où ça compte.

DUMP="${1:?chemin du dump de la base}"
ARCHIVE="${2:?chemin de l'archive des photos}"
UTILISATEUR="${POSTGRES_UTILISATEUR:-menuiserie}"
BASE="${POSTGRES_BASE:-menuiserie}"
PROJET="$(basename "$(pwd)")"

[ -f "$DUMP" ] || { echo "Introuvable : $DUMP"; exit 1; }
[ -f "$ARCHIVE" ] || { echo "Introuvable : $ARCHIVE"; exit 1; }

if [ "${JE_SAIS_CE_QUE_JE_FAIS:-}" != "oui" ]; then
  echo "Ceci écrase la base et les photos en place."
  echo "Relancez avec : JE_SAIS_CE_QUE_JE_FAIS=oui sh scripts/restaurer.sh ..."
  exit 1
fi

echo "→ arrêt du site, pour qu'il n'écrive pas pendant la restauration"
docker compose stop site

echo "→ base de données"
# `--clean --if-exists` remet le schéma à zéro avant de recharger. Sans lui,
# la restauration s'empile sur les données présentes et les clés en double
# font échouer la moitié des tables, en silence.
docker compose exec -T base pg_restore -U "$UTILISATEUR" -d "$BASE" \
  --clean --if-exists --no-owner < "$DUMP"

echo "→ photos"
docker run --rm \
  -v "${PROJET}_photos:/photos" \
  -v "$(pwd)/$(dirname "$ARCHIVE"):/entree:ro" \
  alpine sh -c "rm -rf /photos/* && tar xzf /entree/$(basename "$ARCHIVE") -C /photos"

echo "→ redémarrage"
docker compose start site

echo
echo "Restauré. Vérifiez avant de repartir :"
echo "  pnpm test:integration"
