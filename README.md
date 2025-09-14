
# Game Shop – Boutique en ligne de jeux (GitHub Pages)

Ce projet est une boutique **statique** (HTML/CSS/JS) prête à être publiée sur **GitHub Pages**.
Il inclut :
- Un site vitrine (`index.html`) qui affiche les jeux depuis `products.json`
- Un mini-panier et un formulaire de commande (envoi par mail ou PayPal.me)
- Une page **admin** (`admin.html`) protégée par mot de passe (côté client) pour **éditer les jeux**
- Export des données au format `products.json` (à **commiter** ensuite dans le repo)

> ⚠️ GitHub Pages est un hébergement statique : l'admin **ne peut pas** sauvegarder directement
dans le dépôt. L’admin te permet d’éditer et **d’exporter** un nouveau `products.json` que tu
déposes/commites ensuite dans GitHub.

---

## Déploiement sur GitHub Pages

1. Crée un repo `game-shop` sur GitHub et **uploade** tous les fichiers du zip.
2. Va dans **Settings → Pages → Build and deployment** : sélectionne **Deploy from a branch**, branche `main`,
   dossier `/ (root)`.
3. L’URL sera `https://<ton-user>.github.io/game-shop/`.

---

## Utilisation de l’admin

- Ouvre `admin.html` (même en local).
- Mot de passe **par défaut** : `admin123` (change-le dans le code si tu veux).
- Clique **Importer** pour charger un `products.json` (ou **Charger depuis le site**).
- Édite / ajoute / supprime des jeux.
- Clique **Exporter** pour télécharger le nouveau `products.json`.
- **Commit** ce fichier dans le repo GitHub pour que la boutique soit à jour.

---

## Conseils images
- Place tes images dans le dossier `images/` et référence-les comme `images/nom.png`.
- Utilise des images 1:1 (~512x512) si possible.

---

## Paiement
- Par défaut, le bouton **Commander** prépare un email avec le récapitulatif.
- Tu peux configurer un lien **PayPal.me** dans `script.js` (variable PAYPAL_ME_URL).
