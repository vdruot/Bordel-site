# BORDEL, mise en ligne et mise à jour du site

Le site fonctionne avec trois services gratuits qui s'enchaînent. GitHub garde les fichiers du site. Cloudflare Pages les met en ligne et republie le site automatiquement à chaque changement. Pages CMS te donne des formulaires pour modifier les événements et la boutique sans toucher au code. Quand tu enregistres dans le CMS, la modification part dans GitHub, Cloudflare la voit et le site est à jour environ une minute plus tard.

Pourquoi Cloudflare plutôt que Vercel : l'offre gratuite de Vercel est réservée aux sites non commerciaux, et BORDEL vend des billets et des tirages. Celle de Cloudflare autorise un site commercial et n'a pas de plafond de trafic.


## Ce que contient le dossier

`index.html` est la page. `content/evenements.json` et `content/boutique.json` contiennent le programme et la boutique, ce sont les seuls fichiers que le CMS modifie. `images/uploads` reçoit les photos et les affiches. `.pages.yml` décrit les formulaires du CMS. `css`, `js` et `fonts` sont le design et les animations, tu n'as pas à y toucher.

Le fichier `.pages.yml` commence par un point, il est donc invisible par défaut sur Mac. Dans le Finder, `Cmd + Maj + .` affiche les fichiers cachés.


## Étape 1. Mettre les fichiers sur GitHub

Crée un compte sur github.com si tu n'en as pas. Clique sur New repository, nomme le dépôt `bordel-site`, laisse le en Public ou Private (les deux fonctionnent), et coche Add a README file pour que le dépôt ne soit pas vide. Valide.

Dans le dépôt, clique sur Add file puis Upload files. Ouvre le dossier du site dans le Finder, affiche les fichiers cachés avec `Cmd + Maj + .`, sélectionne tout le contenu du dossier (pas le dossier lui même) et glisse le dans la fenêtre. Clique sur Commit changes.

Vérifie que tu vois bien `index.html` et `.pages.yml` à la racine du dépôt. Si `.pages.yml` manque, clique sur Add file puis Create new file, nomme le `.pages.yml`, colle le contenu du fichier du même nom et enregistre.


## Étape 2. Mettre le site en ligne avec Cloudflare Pages

Crée un compte sur dash.cloudflare.com. Va dans Workers & Pages, clique sur Create application, choisis l'onglet Pages puis Connect to Git (ou Import an existing Git repository). Cloudflare te demande d'autoriser son application GitHub : donne lui accès au dépôt `bordel-site` seulement.

Sélectionne le dépôt, puis dans les réglages de publication mets Framework preset sur None, Build command sur `exit 0`, et laisse Build output directory vide (ou mets `/`). Lance le déploiement.

Au bout d'une minute environ, le site est en ligne à une adresse du type `bordel-site.pages.dev`. Ouvre la sur ordinateur et sur ton téléphone pour vérifier.


## Étape 3. Brancher ton nom de domaine

Le plus simple est d'acheter le domaine directement chez Cloudflare (Domain Registration, puis Register Domains), il est vendu au prix coûtant et tout se règle tout seul. Si tu l'as déjà ailleurs (OVH, Gandi…), c'est aussi possible.

Dans ton projet Pages, onglet Custom domains, clique sur Set up a custom domain et entre ton domaine, par exemple `bordel-bordeaux.fr`. Si le domaine est chez Cloudflare, valide et c'est fini. S'il est ailleurs, Cloudflare t'indique un enregistrement à ajouter chez ton registraire, puis le certificat de sécurité (le cadenas) se met en place automatiquement. Ajoute aussi la version `www.` de la même façon.


## Étape 4. Activer le CMS

Va sur app.pagescms.org et connecte toi avec ton compte GitHub. Autorise l'application Pages CMS sur le dépôt `bordel-site`. Ouvre le dépôt : tu vois dans le menu de gauche Événements, Boutique et Media.

Tu peux inviter quelqu'un d'autre de l'équipe par email depuis les réglages du dépôt dans Pages CMS, sans qu'il ait besoin d'un compte GitHub.


## Ajouter ou modifier un événement

Dans Événements, ajoute une entrée avec le bouton +. Remplis le titre, le type (Soirée ou Exposition), la date. Pour une expo qui dure plusieurs jours, mets le premier jour dans Date et le dernier dans Dernier jour ; pour une soirée, laisse Dernier jour vide et remplis l'heure.

Le champ Billetterie décide de ce que fait la ligne. Billetterie en ligne affiche Réserver et ouvre le lien que tu colles dans Lien de la billetterie (Shotgun, Weezevent, un lien Stripe…). Si le lien est vide, un clic propose de réserver par mail. Entrée libre et Complet affichent simplement l'information.

L'affiche est optionnelle : elle apparaît au survol de la ligne sur ordinateur.

Tu n'as rien à faire quand un événement est passé : le site le grise et le classe en bas tout seul, et ne garde que les quatre derniers. Les événements à venir sont toujours triés par date, quel que soit l'ordre dans le CMS. Clique sur Save pour publier.


## Ajouter ou modifier un produit

Dans Boutique, ajoute une entrée avec le bouton +. Choisis Photo ou Merch, mets le nom, le prix tel qu'il doit s'afficher (par exemple `35 €`), une description courte et l'image.

L'ordre dans le CMS est l'ordre sur le site : déplace les entrées pour les réordonner. Coche Épuisé pour garder une pièce visible mais grisée et non achetable, ou supprime la ligne pour la retirer.

Pour le paiement, crée le produit dans Stripe (Payment Links, Create payment link), copie le lien qu'il te donne et colle le dans Lien de paiement Stripe. Le bouton Acheter ouvre alors directement la page de paiement Stripe. Tant que le lien est vide, le bouton propose de commander par mail.


## Les images

Exporte les photos à 2000 pixels de large au maximum et en JPG qualité 80 environ avant de les envoyer. Une photo brute d'appareil pèse souvent 10 à 20 fois plus pour un rendu identique à l'écran, et ralentirait beaucoup le site sur mobile. Format conseillé pour une affiche : vertical, 2:3.


## Si quelque chose ne s'affiche pas

Après un Save, compte une à deux minutes, puis recharge la page. Dans Cloudflare, l'onglet Deployments de ton projet montre chaque mise à jour ; si l'une est en rouge, c'est presque toujours un fichier de contenu mal enregistré, et un retour en arrière se fait en un clic avec Rollback sur le déploiement précédent.

Ouvrir `index.html` directement en double cliquant dessus sur ton ordinateur affiche le site sans les événements ni la boutique : le navigateur interdit de lire les fichiers de contenu dans ce mode. C'est normal, le site en ligne n'a pas ce problème.

L'adresse mail de contact (`contact@bordel-bordeaux.fr`) est écrite dans `index.html` et `js/site.js`. Si tu en utilises une autre, remplace la dans ces deux fichiers depuis GitHub (bouton crayon pour modifier un fichier).
