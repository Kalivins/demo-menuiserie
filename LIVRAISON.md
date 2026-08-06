# Mettre le site en ligne chez le client

Procédure de livraison, éprouvée en entier sur cette démonstration. Elle
suppose un serveur nu avec Docker, un nom de domaine acheté au nom du client,
et rien d'autre.

Compter **une demi-journée**, dont la moitié en attente de propagation DNS.

---

## Ce que le client reçoit à la fin

Écrit ici pour que ce soit relu avant l'envoi du solde, et parce que la ligne
d'offre l'annonce :

- Le **nom de domaine**, enregistré à son nom, dont il est propriétaire.
- Le **code source** en entier, sans licence ni abonnement à ma prestation.
- **Deux identifiants** : le sien, et l'accès au serveur.
- Le **guide écrit** (`GUIDE.md`), plus une heure de prise en main en visio.
- La procédure de **sauvegarde**, en marche, et une restauration déjà éprouvée
  devant lui.
- Ce document, pour que son prochain prestataire n'ait rien à deviner.

---

## 1. Avant de toucher au serveur

Trois décisions se prennent maintenant, parce qu'elles sont **lues une seule
fois** et qu'y revenir coûte une destruction de volume.

```bash
cp .env.example .env
openssl rand -hex 32          # → PAYLOAD_SECRET
openssl rand -base64 24       # → POSTGRES_MOT_DE_PASSE
```

Remplir dans `.env` :

| Variable | Valeur |
|---|---|
| `PAYLOAD_SECRET` | le premier tirage |
| `POSTGRES_UTILISATEUR`, `POSTGRES_MOT_DE_PASSE`, `POSTGRES_BASE` | figées à la création du volume |
| `COMPTE_COURRIEL` | l'adresse professionnelle du client |
| `COMPTE_MOT_DE_PASSE` | un mot de passe provisoire, changé devant lui le jour de la formation |
| `AMORCAGE` | `non` |
| `DOMAINE` | son domaine |
| `COURRIEL_TLS` | **votre** adresse, pour les avis d'expiration de certificat |

> ⚠️ `POSTGRES_*` et `PAYLOAD_SECRET` ne sont lus qu'à la première création des
> volumes. Les changer ensuite ne reconfigure rien : ça casse la
> correspondance, et la pile refuse de démarrer avec
> `password authentication failed`.

**Le contenu de démonstration ne part pas.** `AMORCAGE=non` suffit, et il se
vérifie après coup plutôt que de se supposer, à l'étape 5.

## 2. Le domaine

Un enregistrement `A` vers l'adresse du serveur, et un `AAAA` s'il a de l'IPv6.
Attendre la propagation avant l'étape suivante : Caddy demande son certificat
au premier démarrage, et une demande qui échoue se represente avec un délai
qui grandit.

```bash
dig +short son-domaine.fr        # doit rendre l'adresse du serveur
```

## 3. Démarrer

```bash
docker compose -f compose.yaml -f compose.production.yaml up -d
docker compose logs -f caddy     # « certificate obtained successfully »
```

Trois conteneurs : Caddy, le site, PostgreSQL. **Seul Caddy publie des ports.**
L'application n'est joignable que par lui, et la base par personne.

Les migrations s'appliquent seules au démarrage. Le vérifier :

```bash
docker compose logs site | grep -i migrat
```

## 4. Le compte du client

Il est déjà créé. `AMORCAGE=non` coupe le contenu de démonstration, pas le
compte : au premier démarrage, l'application crée celui que `.env` décrit, et
rien d'autre. Le site est vide, et son propriétaire peut publier.

```bash
docker compose logs site | grep -i "sans contenu de démonstration"
```

Éprouvé sur une pile neuve, montée à côté de la démonstration avec des volumes
vierges et `AMORCAGE=non` : le compte décrit dans `.env` se connecte en **200**,
la base rend **zéro chantier et zéro photo**, et le site répond. C'est
exactement ce que voit le client à la première minute.

> Une version précédente de cette procédure proposait ici une commande
> `docker compose exec site node -e '...getPayload...'`. **Elle ne peut pas
> fonctionner**, et c'est écrit pour que personne ne la ressuscite : l'image de
> production est une sortie `standalone`, où Payload est empaqueté dans les
> fragments du serveur Next et non installé dans `node_modules`. Elle rend
> `Cannot find module 'payload'`. Elle avait été écrite et jamais lancée, ce
> qui est exactement le défaut que le reste de ce document cherche à éviter.

## 5. Vérifier, avant de dire que c'est en ligne

Rien de ce qui suit ne se suppose.

```bash
# TLS, et redirection depuis le HTTP
curl -sI http://son-domaine.fr | head -1          # 308
curl -sI https://son-domaine.fr | head -1         # 200

# Les en-têtes de sécurité sont bien posés
curl -sI https://son-domaine.fr | grep -iE "strict-transport|content-security|x-content-type"

# L'application n'est joignable QUE par le proxy
curl -s -m 5 http://ADRESSE-DU-SERVEUR:3000 || echo "injoignable, c'est voulu"

# Aucun contenu de démonstration n'a été livré
curl -s https://son-domaine.fr/api/chantiers | grep -c "Bois du Doubs" # → 0
curl -s https://son-domaine.fr | grep -c "entreprise fictive"          # → 0

# Les écritures restent fermées à un inconnu
curl -s -o /dev/null -w "%{http_code}\n" -X POST \
  -H "Content-Type: application/json" -d '{}' \
  https://son-domaine.fr/api/chantiers                                 # → 403
```

Puis la suite d'intégration, qui vérifie la règle du masquage et le reste :

```bash
BASE_URL=https://son-domaine.fr \
COMPTE_COURRIEL=... COMPTE_MOT_DE_PASSE=... pnpm test:integration
```

Et l'audit, sur la vraie machine, qui donne de meilleurs chiffres qu'un
portable chargé :

```bash
pnpm audit:lh https://son-domaine.fr
```

## 6. Les sauvegardes, en marche le jour de la livraison

Pas la semaine suivante. Un site livré sans sauvegarde est un site dont la
première panne efface le travail du client.

```bash
sh scripts/sauvegarder.sh /mnt/sauvegarde
crontab -e
# 0 3 * * * cd /srv/site && sh scripts/sauvegarder.sh /mnt/sauvegarde
```

**Puis éprouver une restauration, devant le client si possible.** Une
sauvegarde jamais restaurée est une sauvegarde dont on ignore si elle
fonctionne, et on l'apprend le seul jour où ça compte.

```bash
JE_SAIS_CE_QUE_JE_FAIS=oui sh scripts/restaurer.sh \
  /mnt/sauvegarde/base_XXXX.dump /mnt/sauvegarde/photos_XXXX.tar.gz
```

> Une sauvegarde qui dort sur le même serveur que le site ne protège que de
> l'erreur humaine. Elle ne protège ni du disque, ni de l'hébergeur. Copiez-la
> ailleurs.

## 7. La formation, une heure

Dans cet ordre, sur **le téléphone du client**, jamais sur votre écran :

1. Poser le raccourci sur son écran d'accueil.
2. Lui faire changer son mot de passe, depuis `/admin`, en appuyant sur son nom
   en haut à droite. C'est le moment où le provisoire disparaît.
3. Lui faire publier un vrai chantier, avec ses vraies photos, sans l'aider.
4. Lui faire retirer ce chantier, puis le remettre en ligne.
5. Lui faire corriger un texte, puis vider le champ pour voir le texte
   d'origine revenir. C'est la mécanique qu'il oubliera, montrez-la deux fois.
6. Lui remettre `GUIDE.md`, imprimé.

**Ce qui n'est pas expliqué pendant l'heure ne sera jamais utilisé.** S'il
faut expliquer une chose deux fois, elle est à revoir dans l'outil, pas dans
le guide.

## 8. Ce qui reste à faire de votre côté

- Surveiller l'expiration du domaine, qui est la seule chose capable
  d'éteindre le site sans prévenir.
- Les montées de version de Payload, Next et sharp : à la main, relues,
  jamais automatiques. Une pile qui se met à jour toute seule casse toute
  seule.
- Après douze mois, l'hébergement passe à 25 € par mois, ou le client reprend
  la main. Tout est ici pour ça.

---

## Ce que cette procédure ne couvre pas

Écrit pour que personne ne le découvre en production.

- **Le courrier dépend de la boîte du client.** Les réglages SMTP sont dans
  `.env` et se vérifient avant de partir : demandez un lien depuis
  `/mot-de-passe-oublie` et regardez-le arriver. `SITE_URL` doit porter le
  vrai domaine, sinon le lien du message pointe sur `localhost`. Sans SMTP
  configuré, Payload journalise le message au lieu de l'envoyer, et la
  récupération repasse par vous.
- **Une photo partagée entre deux chantiers**, l'un visible et l'autre masqué,
  se résout au dernier enregistré. Le formulaire ne produit jamais ce cas ;
  l'API le permet.
- **La limite de débit repose sur Caddy.** L'application compte les écritures
  par adresse en lisant `X-Forwarded-For`, et c'est Caddy qui pose cet en-tête
  en **remplaçant** ce que le client aurait envoyé. Servez le site sans lui, ou
  derrière un proxy qui se contente d'ajouter sa valeur derrière celle du
  client, et la limite se contourne en changeant un en-tête. Le port de
  l'application ne doit être publié nulle part, et la pile de production s'en
  charge déjà.
- **Les images des pages sont modifiables** depuis l'onglet Images des textes,
  derrière la case « mode avancé ». Un champ vidé rétablit l'image livrée. À
  montrer pendant la formation seulement si le client le demande : c'est le
  réglage qui casse le plus vite une mise en page, et il ne sert que quelques
  fois dans la vie du site.
- **La purge des photos orphelines n'est pas planifiée par défaut.** Le script
  existe et se pose dans une tâche hebdomadaire :
  ```
  30 3 * * 0 cd /srv/site && node scripts/purger-photos.mjs --supprimer
  ```
  Il ne touche jamais une photo de moins de vingt-quatre heures, parce qu'un
  formulaire en cours de saisie en produit, ni une photo choisie comme image
  d'une page, qui n'est rattachée à aucun chantier et qu'il aurait sinon prise
  pour une orpheline.
- **Pas de deuxième facteur.** Sur un outil manipulé au pouce sur un chantier,
  il serait abandonné en une semaine.
