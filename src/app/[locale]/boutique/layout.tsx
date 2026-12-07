import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BOUTIQUE_DEMO_ACTIVE } from "@/lib/boutique-demo";
import { ContexteBoutiqueDemo } from "@/components/boutique-demo/boutique";
import { modeBoutique } from "@/lib/boutique-configuration";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function DispositionBoutique({ children }: { children: React.ReactNode }) {
  if (!BOUTIQUE_DEMO_ACTIVE) notFound();
  return <ContexteBoutiqueDemo persister={modeBoutique() !== "simulation"}>{children}</ContexteBoutiqueDemo>;
}
