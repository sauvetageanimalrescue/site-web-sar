import { TexteRiche } from "./texte-riche";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { Section } from "@/components/ui";
import type { PartieEditoriale } from "@/contenu/fiches/types";

export function FicheEditoriale({ sections, image }: { sections: PartieEditoriale[]; image: string }) {
  return sections.map(({ titre, blocs }, index) => (
    <Section key={titre} titre={titre} largeur="carte" fond={index % 2 === 1}>
      <div className="space-y-4">
        {blocs.map(({ type, texte, href, detail, accent, valeurs }, i) => {
          if (type === "riche") return (
            <p key={i} className="paragraphe text-base leading-relaxed text-foreground/90 [&_a]:whitespace-nowrap">
              <TexteRiche texte={texte} />
            </p>
          );
          if (type === "image") return (
            <div key={i} className="relative mt-6 aspect-video overflow-hidden rounded-xl">
              <Image src={image} alt={texte} fill sizes="(max-width: 672px) 100vw, 640px" className="object-cover" />
            </div>
          );
          if (type === "h3") return <h3 key={i} className="mt-6 text-lg font-semibold text-marine lg:text-base">{texte}</h3>;
          if (type === "small") return <p key={i} className="text-sm text-muted">{texte}</p>;
          if (type === "lien" && href) {
            const style = "font-medium text-ciel underline underline-offset-4";
            return (
              <p key={i} className="lg:text-sm lg:leading-relaxed">
                {href.startsWith("/") ? <Link href={href} className={style}>{texte}</Link>
                  : <a href={href} target="_blank" rel="noreferrer" className={style}>{texte}</a>}
                {detail && <span className="text-sm text-muted"> {detail}</span>}
              </p>
            );
          }
          if (type === "graphique" && valeurs) return (
            <figure key={i} className="space-y-3">
              <figcaption className="font-semibold lg:text-sm">{texte}</figcaption>
              {valeurs.map(([animal, valeur], rang) => (
                <div key={animal} className="grid grid-cols-[6rem_1fr_4.5rem] items-center gap-2 text-sm">
                  <span>{animal}</span>
                  <div aria-hidden className="bg-surface-2">
                    <div className="h-4 bg-ciel" style={{ width: `${[30,18,15,9.4,8,4][rang] / 30 * 100}%` }} />
                  </div>
                  <strong className="text-right">{valeur}</strong>
                </div>
              ))}
            </figure>
          );
          const [avant, apres] = accent ? texte.split(accent) : [texte];
          return <p key={i} className="paragraphe text-base leading-relaxed text-foreground/90">{avant}{accent && <strong>{accent}</strong>}{apres}</p>;
        })}
      </div>
    </Section>
  ));
}
