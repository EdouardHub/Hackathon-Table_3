import Image from "next/image";
import { nomEtablissement } from "@/lib/data/intitules";
import { monogramme } from "@/lib/data/statistiques";
import type { Etablissement, MediaEtablissement } from "@/lib/data/types";
import { t } from "@/lib/textes";
import { cn } from "@/lib/utils";

const textes = t.fiche.medias;

/**
 * Vrai si `next/image` peut optimiser l'adresse (domaines de `next.config.ts`, Commons seulement).
 * Sinon on affiche l'image telle quelle : une adresse inattendue dans la base ne doit pas faire
 * planter tout le rendu de la fiche.
 */
function optimisable(url: string) {
  return /^https:\/\/(upload|thumb)\.wikimedia\.org\/wikipedia\/commons\//.test(url);
}

/** Repli quand l'établissement n'a pas de logo (C1 v1.1) : son sigle ou ses initiales. */
export function Monogramme({ etablissement: e, className }: { etablissement: Etablissement; className?: string }) {
  const lettres = monogramme(e.name, e.shortName);
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full border border-border bg-background font-heading font-extrabold tracking-tight text-primary",
        lettres.length > 3 ? "text-base" : "text-xl",
        className,
      )}
    >
      {lettres}
    </span>
  );
}


/**
 * Logo de l'établissement (Wikimedia Commons, C1 v1.1), sinon son monogramme.
 * Un logo déposé comme marque s'affiche tel quel : ni recadré, ni recoloré.
 */
export function LogoOuMonogramme({
  etablissement,
  logo,
  className,
}: {
  etablissement: Etablissement;
  logo?: MediaEtablissement | null;
  className?: string;
}) {
  if (!logo) return <Monogramme etablissement={etablissement} className={className} />;
  return (
    <span className={cn("relative block shrink-0 overflow-hidden rounded-2xl border border-border bg-white p-2", className)}>
      <span className="relative block size-full">
        <Image
          src={logo.imageUrl}
          alt={textes.logoDe(nomEtablissement(etablissement.name))}
          fill
          unoptimized={!optimisable(logo.imageUrl)}
          sizes="96px"
          className="object-contain"
        />
      </span>
    </span>
  );
}

/** Crédit d'un logo ou d'une photo : « auteur · licence », lié à la page du fichier sur Commons. */
export function CreditMedia({ media, type }: { media: MediaEtablissement; type: "logo" | "photo" }) {
  const libelle = media.attributionRequired && media.author ? `${media.author} · ${media.license}` : `Wikimedia Commons · ${media.license}`;
  return (
    <span className="text-xs text-muted-foreground">
      {type === "logo" ? textes.creditLogo : textes.creditPhoto}{" "}
      <a
        href={media.filePage}
        target="_blank"
        rel="noopener noreferrer"
        className="underline underline-offset-2 hover:text-foreground focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {libelle}
        <span className="sr-only"> {t.fiche.nouvelOnglet}</span>
      </a>
    </span>
  );
}

/** Photo de l'établissement (jamais héritée de la maison mère), avec son crédit. */
export function PhotoEtablissement({ photo, nom, className }: { photo: MediaEtablissement; nom: string; className?: string }) {
  return (
    <figure className={cn("flex flex-col gap-1.5", className)}>
      <span className="relative block aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
        <Image
          src={photo.imageUrl}
          alt={textes.photoDe(nom)}
          fill
          unoptimized={!optimisable(photo.imageUrl)}
          sizes="(min-width: 640px) 18rem, 100vw"
          className="object-cover"
        />
      </span>
      <figcaption>
        <CreditMedia media={photo} type="photo" />
      </figcaption>
    </figure>
  );
}
