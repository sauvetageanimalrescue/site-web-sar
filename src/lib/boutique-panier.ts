import { PRODUITS_DEMO } from "./boutique-demo";

export const EXPEDITION_BOUTIQUE_CENTS = 300;
export type LigneBoutique = { id: string; quantite: number; prix_cents: number };

// Un seul tarif par commande, partagé par le panier et la création du paiement.
export function expeditionPanierBoutique(lignes: readonly { id: string }[]) {
  return lignes.length > 0 && lignes.every(l => l.id === "autocollant-pare-chocs-faune-petit") ? 200 : EXPEDITION_BOUTIQUE_CENTS;
}

// Le navigateur ne choisit jamais le tarif, les taxes ou les frais d'envoi.
export function validerPanierBoutique(valeur: unknown): LigneBoutique[] {
  if (!Array.isArray(valeur) || valeur.length < 1 || valeur.length > PRODUITS_DEMO.length) throw new Error("panier_invalide");
  const vus = new Set<string>();
  let quantiteTotale = 0;
  const lignes = valeur.map(ligne => {
    if (!ligne || typeof ligne !== "object" || Array.isArray(ligne)) throw new Error("panier_invalide");
    const { id, quantite } = ligne;
    if (Object.keys(ligne).some(cle => !["id", "quantite"].includes(cle))) throw new Error("panier_invalide");
    if (typeof id !== "string" || vus.has(id) || !Number.isInteger(quantite) || quantite < 1 || quantite > 99) throw new Error("panier_invalide");
    const produit = PRODUITS_DEMO.find(p => p.id === id && p.enVente && p.prix !== null);
    if (!produit || produit.prix === null) throw new Error("produit_fictif");
    vus.add(id);
    quantiteTotale += quantite;
    return { id, quantite, prix_cents: Math.round(produit.prix * 100) };
  });
  if (quantiteTotale > 99) throw new Error("panier_invalide");
  return lignes.sort((a, b) => a.id.localeCompare(b.id));
}

export function totalPanierBoutique(lignes: LigneBoutique[]) {
  return lignes.reduce((total, ligne) => total + ligne.prix_cents * ligne.quantite, 0);
}
