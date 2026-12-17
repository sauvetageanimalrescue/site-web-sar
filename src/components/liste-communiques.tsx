import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { communiques, numero } from "@/contenu/communiques";

export function ListeCommuniques() {
  const langue = useLocale() as Locale;
  const t = useTranslations("medias");
  const date = new Intl.DateTimeFormat(langue, { dateStyle: "long", timeZone: "UTC" });
  return <ul className="divide-y divide-border">
    {communiques.map(c => <li key={c.id}>
      <Link href={`/medias/${c.id}`} className="group block py-6 text-marine">
        <time dateTime={c.date}>{date.format(new Date(c.date))}</time> · {numero(c.id)}
        <h2 className="my-3 text-2xl font-bold">{c.contenu[langue].titre}</h2>
        <span className="font-semibold underline underline-offset-4 group-hover:text-ciel">{t("consulter")}</span>
      </Link>
    </li>)}
  </ul>;
}
