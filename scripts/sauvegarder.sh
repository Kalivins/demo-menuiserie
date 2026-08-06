#!/bin/sh
set -eu

# Git Bash réécrit les chemins qui commencent par `/` en chemins Windows avant
# de les passer à un exécutable, `docker` compris : `/sortie` devient
# `C:/Program Files/Git/sortie` et `tar` ne trouve rien. Sans effet sur un
# serveur Linux, qui est la cible réelle, et indispensable pour répéter la
# livraison depuis Windows.
export MSYS_NO_PATHCONV=1
export MSYS2_ARG_CONV_EXCL='*'

# Sauvegarde du site : la base **et** le volume des photos.
#
# Les deux, toujours. Un dump seul restaure un site plein de chantiers dont
# les images ont disparu, ce qui est pire qu'une restauration ratée : le site
# revient, il a l'air correct dans la liste, et chaque fiche est vide.
#
#   sh scripts/sauvegarder.sh                 # dans ./sauvegardes
#   sh scripts/sauvegarder.sh /mnt/sauvegarde # ailleurs
#
# À poser dans une tâche planifiée chez le client :
#   0 3 * * * cd /srv/site && sh scripts/sauvegarder.sh /mnt/sauvegarde

DESTINATION="${1:-./sauvegardes}"
HORODATAGE="$(date +%Y-%m-%d_%H%M)"
UTILISATEUR="${POSTGRES_UTILISATEUR:-menuiserie}"
BASE="${POSTGRES_BASE:-menuiserie}"
PROJET="$(basename "$(pwd)")"

mkdir -p "$DESTINATION"

echo "→ base de données"
# `pg_dump -Fc` : format compressé et restaurable table par table, ce qui
# permet de rattraper une seule collection sans écraser le reste.
docker compose exec -T base pg_dump -U "$UTILISATEUR" -Fc "$BASE" \
  > "$DESTINATION/base_$HORODATAGE.dump"

echo "→ photos"
# Le volume est lu par un conteneur jetable plutôt que par le conteneur du
# site : ça marche même quand le site est arrêté, ce qui est précisément le
# moment où l'on sauvegarde avant une intervention.
docker run --rm \
  -v "${PROJET}_photos:/photos:ro" \
  -v "$(pwd)/$DESTINATION:/sortie" \
  alpine tar czf "/sortie/photos_$HORODATAGE.tar.gz" -C /photos .

echo "→ purge au-delà de trente jours"
find "$DESTINATION" -name 'base_*.dump' -mtime +30 -delete
find "$DESTINATION" -name 'photos_*.tar.gz' -mtime +30 -delete

echo
echo "Sauvegarde du $HORODATAGE :"
ls -lh "$DESTINATION" | grep "$HORODATAGE" || true
echo
echo "⚠️  Une sauvegarde qui reste sur le serveur ne protège de rien."
echo "    Copiez ce dossier ailleurs, et éprouvez une restauration une fois."
