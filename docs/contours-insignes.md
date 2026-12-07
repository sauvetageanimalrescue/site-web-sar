# Correction des contours des insignes

Les quinze PNG enfants publiés et le PNG de l’insigne officiel étaient identiques, octet par octet, à leurs originaux. Ils sont en sRGB, sans profil ICC intégré; le composant n’applique aucun filtre de couleur. La teinte olive provenait donc des fichiers, tandis que la représentation de la pile possédait déjà un jaune plus lumineux.

À la demande du propriétaire, seule la composante connexe de l’aplat extérieur `#BEA411` a été remplacée par `#E4BE12`, un jaune doré plus clair choisi en comparaison visuelle avec la pile. La retouche est déterministe, sans génération. Les pixels de texte, de dessin, des contours foncés, des couleurs internes et de transparence sont conservés; les pixels de transition non exactement égaux à l’aplat restent également inchangés.

Les originaux restent dans `public/images/boutique-demo/insignes/` et `public/images/boutique-demo/autocollant-insigne-officiel-sar.png`. Les dérivés se trouvent dans `public/images/boutique-demo/visuels/insignes-jaune/`. Le fichier de cadrage commun les emploie dans le catalogue, les fiches, les suggestions, le panier et les vues individuelles de l’ensemble. L’image principale de la pile reste inchangée, tout comme le fond gris et le cadrage.

Reproduction et vérification: `node scripts/corriger-contours-insignes.cjs`. Le rapport `contours-insignes-verification.json` fournit les empreintes originales/dérivées et confirme zéro pixel modifié hors sélection et zéro modification de transparence. La couleur de la pile est une référence visuelle de présentation, sans modification des fichiers destinés à l’impression.
