import Image from "next/image";
import cadrages from "@/lib/boutique-visuels.json";

// Les marges transparentes des fichiers sources ne déterminent pas la taille du produit.
// Un cadrage commun conserve les proportions et laisse le dessin original intact.
export function VisuelProduit({ fichier, alt, className = "aspect-square w-full", sizes, priority = false }: {
  fichier: string; alt: string; className?: string; sizes: string; priority?: boolean;
}) {
  const visuel = cadrages[fichier as keyof typeof cadrages];
  return <div data-visuel-produit className={`relative overflow-hidden rounded-lg bg-[#f3f3f3] ${className}`}>
    <Image src={`/images/boutique-demo/${visuel?.source ?? fichier}`} alt={alt}
      width={visuel?.largeur ?? 800} height={visuel?.hauteur ?? 800}
      sizes={sizes} priority={priority} className="absolute max-w-none object-contain"
      style={visuel?.style ?? { width: "84%", height: "84%", left: "8%", top: "8%" }} />
  </div>;
}
