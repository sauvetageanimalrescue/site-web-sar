# Photos et vidéos réelles de l’insigne sur socle

Les cinq photos IMG_0120, IMG_0121, IMG_0122, IMG_0124 et IMG_0125 et les vidéos IMG_0123 et IMG_0126 proviennent des fichiers fournis par le propriétaire le 12/12/2026. Les originaux restent inchangés dans son dossier Downloads.

`scripts/preparer-medias-socle.cjs` crée les dérivés dans `public/images/boutique-demo/socle`. Il utilise Sharp et un exécutable FFmpeg indiqué par `FFMPEG`; le dossier source peut être indiqué par `SOURCES_MEDIAS`. Les coordonnées des recadrages sont explicites et reproductibles. Aucune génération, correction du dessin ou modification des couleurs n’est appliquée.

- Photos WebP carrées de 1200 × 1200 pixels. IMG_0124 est la photo principale; les quatre autres sont accessibles en galerie. La photo principale est aussi utilisée dans le catalogue et le panier.
- Vidéos MP4 H.264/AAC de 960 × 960 pixels avec démarrage rapide. Les deux séquences sont conservées dans leur durée complète, avec leur piste audio. Le lecteur démarre en sourdine, au choix du visiteur, avec commandes natives et sans lecture automatique.
- La vidéo de manipulation conserve une zone verticale de 1080 × 1600 pixels, complétée par des marges grises #f3f3f3 pour atteindre un carré sans couper davantage le produit en mouvement. Le bord gauche de l’insigne sort brièvement du champ dans la prise de vue d’origine; aucune reconstruction n’est effectuée.
- La vidéo dans le sapin utilise un recadrage carré de 900 pixels avant redimensionnement.
- Les métadonnées photographiques et les métadonnées de localisation des vidéos ne sont pas publiées.

La galerie affiche cinq photos et deux vidéos sur la fiche existante, sans créer de nouveau produit. Les miniatures vidéo comportent un symbole de lecture et un libellé traduit FR/EN/ES. Les vidéos ne sont chargées que lorsque le visiteur lance leur lecture. La galerie d’images de l’ensemble des quinze conserve ses libellés et son fonctionnement.

Validation: `scripts/test-boutique-medias.cjs [origine]` vérifie les sept médias, leur format carré, la lecture et le déplacement en fin des deux vidéos, les trois langues, les largeurs 390 et 1280 pixels, le catalogue et la galerie de l’ensemble. Aucun paiement n’est déclenché.
