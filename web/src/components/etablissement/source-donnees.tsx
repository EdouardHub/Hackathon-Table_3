import { sourcesAffichees, type SourceAffichee } from "@/lib/data/sources";
import { t } from "@/lib/textes";
import { cn } from "@/lib/utils";

type Ligne = { source: string; license: string; isDemo: boolean };

const lien =
  "underline underline-offset-2 hover:text-foreground focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

function Source({ source }: { source: SourceAffichee }) {
  // « Licence Ouverte 2.0 » contient déjà le mot ; « ODbL 1.0 » devient « licence ODbL 1.0 ».
  const licence = /^licence/i.test(source.licence) ? source.licence : `licence ${source.licence}`;
  return (
    <>
      {source.url ? (
        <a href={source.url} target="_blank" rel="noopener noreferrer" className={lien}>
          {source.nom}
        </a>
      ) : (
        source.nom
      )}{" "}
      (
      {source.urlLicence ? (
        <a href={source.urlLicence} target="_blank" rel="noopener noreferrer" className={lien}>
          {licence}
        </a>
      ) : (
        licence
      )}
      )
    </>
  );
}

/**
 * Attribution des données affichées (obligatoire : ODbL pour l'Onisep,
 * Licence Ouverte pour Parcoursup et le ministère). Une seule ligne, sans doublon.
 */
export function SourceDonnees({ lignes, className }: { lignes: Ligne[]; className?: string }) {
  const reelles = lignes.filter((l) => !(l.isDemo && l.source === "demo"));
  const demo = reelles.length < lignes.length;

  const parNom = new Map<string, SourceAffichee>();
  for (const l of reelles) for (const s of sourcesAffichees(l.source, l.license)) parNom.set(s.nom, s);
  const sources = [...parNom.values()];

  if (sources.length === 0 && !demo) return null;

  return (
    <p className={cn("text-sm leading-relaxed text-muted-foreground", className)}>
      {sources.length > 0 && (
        <>
          {sources.length > 1 ? t.fiche.sourcesPluriel : t.fiche.source}{" "}
          {sources.map((s, i) => (
            <span key={s.nom}>
              {i > 0 && " ; "}
              <Source source={s} />
            </span>
          ))}
          .{" "}
        </>
      )}
      {demo && t.demo.titre + "."}
    </p>
  );
}
