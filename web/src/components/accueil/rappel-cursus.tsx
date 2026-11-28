import { ArrowRightIcon, GraduationCapIcon } from "lucide-react";
import Link from "next/link";
import { getCurrentUser } from "@/features/social";
import { t } from "@/lib/textes";

const textes = t.accueil.rappelCursus;
const STATUTS_VERIFIES = ["email_verified", "sponsored", "manual_verified"];

/**
 * Bandeau discret pour un étudiant vérifié qui n'a pas encore déclaré sa formation (Q-SOC-09, C6 v2.1) :
 * sans elle, son badge dit seulement « Étudiant vérifié · établissement ». Rien pour les autres visiteurs.
 */
export async function RappelCursus() {
  const utilisateur = await getCurrentUser();
  const aCompleter = utilisateur?.affiliations.some((a) => STATUTS_VERIFIES.includes(a.status) && !a.programId);
  if (!aCompleter) return null;

  return (
    <div className="border-b border-border bg-accent">
      <p className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 text-sm text-accent-foreground sm:px-6">
        <GraduationCapIcon aria-hidden className="size-4 shrink-0" />
        <span>{textes.texte}</span>
        <Link
          href="/profil?onglet=cursus"
          className="inline-flex items-center gap-1 font-semibold underline underline-offset-4 focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {textes.lien}
          <ArrowRightIcon aria-hidden className="size-3.5" />
        </Link>
      </p>
    </div>
  );
}
