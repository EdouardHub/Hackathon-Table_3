import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DemoBadge } from "@/components/accueil/demo-badge";
import { buttonVariants } from "@/components/ui/button";
import { ReviewsSummary } from "@/features/social";
import { getDestinations, getOrigines, type Destination, type Origine } from "@/features/social/lib/anciens";
import { getChiffres } from "@/features/social/lib/chiffres";
import { typeDeFormation } from "@/features/social/lib/faq";
import { textesSocial } from "@/features/social/textes";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

const textes = textesSocial.formation;
const textesAnciens = textesSocial.anciens;

type LigneFormation = {
  id: string;
  name: string;
  degree_type: string;
  institution_id: string;
  level_after_bac: number | null;
  duration_years: number | null;
  admission_platform: string;
  is_selective: boolean | null;
  capacity: number | null;
  applicants: number | null;
  access_rate: number | null;
  apprenticeship: boolean | null;
  url: string | null;
  source: string;
  license: string;
  parcoursup_track?: string | null;
  institutions: { id: string; name: string; short_name: string | null; city: string | null; kind: string } | null;
};

const SOURCES: Record<string, string> = { "parcoursup-2025": "Parcoursup 2025", "monmaster-2026": "Mon Master 2026", onisep: "ONISEP" };
const entier = new Intl.NumberFormat("fr-FR");
const pourcent = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });

/** Faits de C2 v1.3 (#161, profil des admis) et v1.4 (#178, filtres), lus à part : null tant qu'ils ne sont pas en base. */
type FaitsComplementaires = {
  state_recognition?: string | null;
  tuition_text?: string | null;
  has_boarding?: boolean | null;
  boarding_note?: string | null;
  star_classes?: string[] | null;
  admitted_new_bac?: number | null;
  admitted_pct_very_good?: number | null;
  admitted_pct_highest_honours?: number | null;
  admitted_pct_same_academy?: number | null;
  admitted_pct_general_bac?: number | null;
  admitted_pct_techno_bac?: number | null;
  admitted_pct_vocational_bac?: number | null;
  admitted_pct_scholarship?: number | null;
  admitted_boarding?: number | null;
};

async function lireFaitsComplementaires(id: string): Promise<FaitsComplementaires> {
  if (!isSupabaseConfigured) return {};
  const supabase = await createClient();
  const lire = async (colonnes: string) => {
    const { data, error } = await supabase.from("programs").select(colonnes).eq("id", id).maybeSingle();
    return error || !data ? {} : (data as unknown as FaitsComplementaires);
  };
  const [filtres, admis] = await Promise.all([
    lire("state_recognition, tuition_text, has_boarding, boarding_note, star_classes"),
    lire(
      "admitted_new_bac, admitted_pct_very_good, admitted_pct_highest_honours, admitted_pct_same_academy, admitted_pct_general_bac, admitted_pct_techno_bac, admitted_pct_vocational_bac, admitted_pct_scholarship, admitted_boarding",
    ),
  ]);
  return { ...filtres, ...admis };
}

async function lireFormation(id: string): Promise<LigneFormation | null> {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const colonnes =
    "id, name, degree_type, institution_id, level_after_bac, duration_years, admission_platform, is_selective, capacity, applicants, access_rate, apprenticeship, url, source, license, institutions(id, name, short_name, city, kind)";
  const avecPiste = await supabase.from("programs").select(`${colonnes}, parcoursup_track`).eq("id", id).maybeSingle();
  if (!avecPiste.error) return avecPiste.data as unknown as LigneFormation | null;
  const { data } = await supabase.from("programs").select(colonnes).eq("id", id).maybeSingle();
  return data as unknown as LigneFormation | null;
}

export async function generateMetadata({ params }: PageProps<"/formations/[id]">): Promise<Metadata> {
  const { id } = await params;
  const formation = await lireFormation(decodeURIComponent(id));
  if (!formation?.institutions) return {};
  return { title: textes.titre(formation.name, formation.institutions.short_name ?? formation.institutions.name) };
}

/**
 * Page d'une formation (D-SOC-09) : chiffres officiels, « Où vont les anciens », chiffres des étudiants
 * vérifiés et avis. On y arrive depuis l'onglet Formations de la fiche ou depuis la recherche.
 */
export default async function FormationPage({ params }: PageProps<"/formations/[id]">) {
  const { id: brut } = await params;
  const id = decodeURIComponent(brut);
  const formation = await lireFormation(id);
  if (!formation?.institutions) notFound();
  const etablissement = formation.institutions;
  const type = typeDeFormation(formation, etablissement);

  const supabase = await createClient();
  const [{ destinations, total: totalAnciens }, { origines, total: totalOrigines }, chiffres, { data: insertion }, faits] =
    await Promise.all([
      getDestinations(id),
      getOrigines(etablissement.id, id),
      getChiffres(id),
      supabase
        .from("program_outcomes")
        .select("employment_rate, scope, cohort_year")
        .eq("program_id", id)
        .eq("months_after", 18)
        .maybeSingle<{ employment_rate: number; scope: string; cohort_year: number | null }>(),
      lireFaitsComplementaires(id),
    ]);

  const officiels: { libelle: string; valeur: string; note?: string }[] = [];
  if (formation.capacity != null) officiels.push({ libelle: textes.places, valeur: entier.format(formation.capacity) });
  if (formation.applicants != null) officiels.push({ libelle: textes.candidats, valeur: entier.format(formation.applicants) });
  if (formation.access_rate != null) {
    officiels.push({ libelle: textes.tauxAcces, valeur: `${pourcent.format(Number(formation.access_rate))} %` });
  }
  if (formation.apprenticeship) officiels.push({ libelle: textes.apprentissage, valeur: textes.oui });
  if (formation.duration_years != null) officiels.push({ libelle: textes.duree, valeur: textes.annees(Number(formation.duration_years)) });
  if (formation.level_after_bac != null) officiels.push({ libelle: textes.sortie, valeur: textes.bacPlus(formation.level_after_bac) });
  if (insertion) {
    officiels.push({
      libelle: textes.emploi,
      valeur: `${pourcent.format(Number(insertion.employment_rate))} %${insertion.scope === "mention" ? ` (${textes.emploiMention})` : ""}`,
    });
  }
  // C2 v1.4 (#178) : chaque fait seulement pour les types concernés (« Filtres par type » de C2, remarque de data).
  const horsPlateforme = formation.admission_platform === "direct"; // écoles d'art, de cinéma, de commerce, privées
  const lycee = etablissement.kind === "lycee";
  const universite = ["university", "ufr", "iut"].includes(etablissement.kind);
  if (horsPlateforme && faits.state_recognition) {
    officiels.push({ libelle: textes.reconnaissance, valeur: textes.reconnaissances[faits.state_recognition] ?? faits.state_recognition });
  }
  if (horsPlateforme && faits.tuition_text) officiels.push({ libelle: textes.cout, valeur: faits.tuition_text });
  // Internat : « Oui » ou « Non » pour une prépa ou un BTS en lycée ; ailleurs, seulement s'il y en a un.
  const internatPertinent = type === "cpge" || (type === "bts" && lycee);
  if (faits.has_boarding != null && (internatPertinent || (faits.has_boarding && !universite))) {
    officiels.push({
      libelle: textes.internat,
      valeur: faits.has_boarding ? textes.oui : textes.non,
      note: faits.has_boarding ? (faits.boarding_note ?? undefined) : undefined,
    });
  }
  if (type === "cpge" && faits.star_classes && faits.star_classes.length > 0) {
    officiels.push({ libelle: textes.classesEtoilees, valeur: faits.star_classes.join(", ") });
  }
  // C2 v1.3 (#161) : profil des admis Parcoursup. Pas de pourcentage sous 10 admis néo-bacheliers (remarque de data).
  const admis: { libelle: string; valeur: string }[] = [];
  const taux = (n: number | null | undefined) => (n == null ? null : `${pourcent.format(Number(n))} %`);
  const assezDAdmis = faits.admitted_new_bac != null && faits.admitted_new_bac >= 10;
  if (assezDAdmis) {
    // « Très bien » = mention Très bien + félicitations du jury (comptées à part dans C2).
    if (faits.admitted_pct_very_good != null || faits.admitted_pct_highest_honours != null) {
      admis.push({
        libelle: textes.admisTresBien,
        valeur: taux(Number(faits.admitted_pct_very_good ?? 0) + Number(faits.admitted_pct_highest_honours ?? 0))!,
      });
    }
    if (faits.admitted_pct_general_bac != null) {
      admis.push({
        libelle: textes.admisBacs,
        valeur: [faits.admitted_pct_general_bac, faits.admitted_pct_techno_bac, faits.admitted_pct_vocational_bac]
          .map((n) => taux(n) ?? "?")
          .join(" · "),
      });
    }
    if (faits.admitted_pct_scholarship != null) admis.push({ libelle: textes.admisBoursiers, valeur: taux(faits.admitted_pct_scholarship)! });
    if (type === "cpge" && faits.admitted_pct_same_academy != null) {
      admis.push({ libelle: textes.admisMemeAcademie, valeur: taux(faits.admitted_pct_same_academy)! });
    }
  }
  if (internatPertinent && faits.admitted_boarding != null && faits.admitted_boarding > 0) {
    admis.push({ libelle: textes.admisInternes, valeur: entier.format(faits.admitted_boarding) });
  }
  const trop = faits.admitted_new_bac != null && faits.admitted_new_bac < 10 ? faits.admitted_new_bac : null;
  const sources = [
    SOURCES[formation.source] ?? formation.source,
    officiels.some((o) => ([textes.reconnaissance, textes.cout, textes.internat, textes.classesEtoilees] as string[]).includes(o.libelle))
      ? "ONISEP, RNCP, ministère"
      : null,
    admis.length > 0 ? textes.sourceAdmis : null,
    insertion ? "InserSup" : null,
  ]
    .flatMap((source) => (source ? source.split(", ") : []))
    .filter((source, i, toutes) => toutes.indexOf(source) === i) // « ONISEP » une seule fois
    .join(", ");
  const lienFaq = `${routes.social(etablissement.id)}?faq=${encodeURIComponent(type)}&formation=${encodeURIComponent(id)}`;

  return (
    <>
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-10 px-4 py-10 sm:px-6 md:py-12">
        <header className="flex flex-col gap-3">
          <span className="self-start rounded-full bg-muted px-3 py-1 text-sm font-semibold text-muted-foreground">
            {textesSocial.faq.types[type]}
          </span>
          <h1 className="text-3xl md:text-4xl">{formation.name}</h1>
          <p className="text-lg text-muted-foreground">
            <Link
              href={routes.etablissement(etablissement.id, undefined, { formation: id })}
              className="font-semibold text-primary underline-offset-4 hover:underline"
            >
              {etablissement.name}
            </Link>
            {etablissement.city && ` · ${etablissement.city}`}
          </p>
        </header>

        <section aria-labelledby="officiels" className="flex flex-col gap-4">
          <h2 id="officiels" className="text-xl">
            {textes.officielsTitre}
          </h2>
          {officiels.length === 0 ? (
            <p className="text-base text-muted-foreground">{textes.aucunChiffreOfficiel}</p>
          ) : (
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {officiels.map((o) => (
                <div key={o.libelle} className="rounded-2xl bg-muted p-4">
                  <dt className="text-sm text-muted-foreground">{o.libelle}</dt>
                  <dd className="mt-1 text-xl font-semibold">{o.valeur}</dd>
                  {o.note && <dd className="mt-1 text-sm text-muted-foreground">{o.note}</dd>}
                </div>
              ))}
            </dl>
          )}
          {trop !== null && <p className="text-sm text-muted-foreground">{textes.admisTropPeu(trop)}</p>}
          {admis.length > 0 && (
            <>
              <h3 className="text-lg">{textes.admisTitre}</h3>
              <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {admis.map((o) => (
                  <div key={o.libelle} className="rounded-2xl bg-muted p-4">
                    <dt className="text-sm text-muted-foreground">{o.libelle}</dt>
                    <dd className="mt-1 text-xl font-semibold">{o.valeur}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
          <p className="text-sm text-muted-foreground">
            {textes.source(sources)}{" "}
            {formation.url && (
              <a href={formation.url} className="font-semibold text-primary underline-offset-4 hover:underline" rel="noopener noreferrer" target="_blank">
                {textes.ficheOfficielle}
              </a>
            )}
          </p>
        </section>

        <SectionDestinations destinations={destinations} total={totalAnciens} />

        {totalOrigines > 0 && <SectionOrigines origines={origines} total={totalOrigines} />}

        <section aria-labelledby="etudiants" className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h2 id="etudiants" className="text-xl">
              {textes.etudiantsTitre}
            </h2>
            <p className="text-sm text-muted-foreground">{textes.etudiantsIntro}</p>
          </div>
          {chiffres.length === 0 ? (
            <p className="text-base text-muted-foreground">{textes.aucunChiffreEtudiant}</p>
          ) : (
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {chiffres.map((c) => (
                <div key={c.cle} className="flex flex-col gap-1 rounded-2xl bg-muted p-4">
                  <dt className="text-sm text-muted-foreground">{c.libelle}</dt>
                  <dd className="text-xl font-semibold">{c.valeur}</dd>
                  <dd className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                    {textesSocial.chiffres.source(c.students)}
                    {c.isDemo && <DemoBadge />}
                  </dd>
                </div>
              ))}
            </dl>
          )}
          <div className="flex flex-col items-start gap-3 rounded-2xl border border-border p-5">
            <p className="text-base">{textes.raconter}</p>
            <Link href={routes.profil} className={cn(buttonVariants({ variant: "outline" }), "h-10 px-4 text-sm font-semibold")}>
              {textes.raconterLien}
            </Link>
          </div>
        </section>

        <section aria-labelledby="avis" className="flex flex-col gap-4">
          <h2 id="avis" className="text-xl">
            {textes.avisTitre}
          </h2>
          <ReviewsSummary institutionId={etablissement.id} programId={id} />
        </section>
      </div>

      {/* Bandeau fixe en bas (maquette C de front) : la FAQ reste à portée pendant toute la lecture. */}
      <div className="sticky bottom-0 z-30 border-t border-border bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <p className="text-base sm:text-lg">
            <span className="font-semibold">{textes.bandeauQuestion}</span>{" "}
            <span className="hidden text-muted-foreground sm:inline">{textes.bandeauReponse}</span>
          </p>
          <Link href={lienFaq} className={cn(buttonVariants(), "h-11 shrink-0 px-5 text-base font-semibold")}>
            {textes.bandeauBouton}
          </Link>
        </div>
      </div>
    </>
  );
}

function Barre({
  libelle,
  href,
  nombre,
  total,
  demo,
}: {
  libelle: string;
  href?: string;
  nombre: number;
  total: number;
  demo: boolean;
}) {
  const part = total > 0 ? Math.round((nombre / total) * 100) : 0;
  return (
    <li className="flex flex-col gap-1">
      <div className="flex flex-wrap items-baseline justify-between gap-2 text-base">
        {href ? (
          <Link href={href} className="font-semibold text-primary underline-offset-4 hover:underline">
            {libelle}
          </Link>
        ) : (
          <span className="font-semibold">{libelle}</span>
        )}
        <span className="flex items-center gap-2 text-muted-foreground">
          {textesAnciens.etudiants(nombre)}
          {demo && <DemoBadge />}
        </span>
      </div>
      <div className="h-2 rounded-full bg-muted" aria-hidden>
        <div className="h-2 rounded-full bg-primary" style={{ width: `${part}%` }} />
      </div>
    </li>
  );
}

function SectionDestinations({ destinations, total }: { destinations: Destination[]; total: number }) {
  return (
    <section aria-labelledby="anciens" className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 id="anciens" className="text-xl">
          {textesAnciens.destinationsTitre}
        </h2>
        {total > 0 && <p className="text-sm text-muted-foreground">{textesAnciens.destinationsSource(total)}</p>}
      </div>
      {total === 0 ? (
        <p className="text-base text-muted-foreground">{textesAnciens.vide}</p>
      ) : (
        <>
          <ul className="flex flex-col gap-3">
            {destinations.map((d) => (
              <Barre
                key={d.institutionId ?? "ailleurs"}
                libelle={d.institutionName ?? textesAnciens.ailleurs}
                href={d.institutionId ? routes.etablissement(d.institutionId) : undefined}
                nombre={d.students}
                total={total}
                demo={d.isDemo}
              />
            ))}
          </ul>
          <p className="text-sm text-muted-foreground">{textesAnciens.seuil}</p>
        </>
      )}
    </section>
  );
}

function SectionOrigines({ origines, total }: { origines: Origine[]; total: number }) {
  return (
    <section aria-labelledby="origines" className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 id="origines" className="text-xl">
          {textesSocial.formation.origineTitre}
        </h2>
        <p className="text-sm text-muted-foreground">{textesAnciens.destinationsSource(total)}</p>
      </div>
      <ul className="flex flex-col gap-3">
        {origines.map((o) => (
          <Barre
            key={o.programId ?? "ailleurs"}
            libelle={o.programName ? `${o.programName} · ${o.institutionName}` : textesAnciens.ailleurs}
            href={o.programId ? `/formations/${encodeURIComponent(o.programId)}` : undefined}
            nombre={o.students}
            total={total}
            demo={o.isDemo}
          />
        ))}
      </ul>
      <p className="text-sm text-muted-foreground">{textesAnciens.seuil}</p>
    </section>
  );
}
