import { formaterDate } from "@/lib/data/libelles";
import { t } from "@/lib/textes";

/** Source et licence des données affichées (obligatoire pour toute donnée importée). */
export function SourceDonnees({ lignes }: { lignes: { source: string; license: string; importedAt: string; isDemo: boolean }[] }) {
  const uniques = new Map(lignes.map((l) => [`${l.source}|${l.license}`, l]));
  if (uniques.size === 0) return null;

  return (
    <p className="text-sm leading-relaxed text-muted-foreground">
      {t.fiche.sources}{" "}
      {[...uniques.values()]
        .map((l) =>
          l.isDemo && l.source === "demo"
            ? t.demo.titre
            : `${l.source} (${l.license}, ${t.fiche.importe} ${formaterDate(l.importedAt)})`,
        )
        .join(" ; ")}
      .
    </p>
  );
}
