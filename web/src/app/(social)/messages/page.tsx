import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { DemoBadge } from "@/components/accueil/demo-badge";
import { Avatar } from "@/components/profil/avatar";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/features/social";
import { repondreDemande, signaler } from "@/features/social/actions";
import { dateCourte } from "@/features/social/components/question-card";
import { RealtimeRefresh } from "@/features/social/components/realtime-refresh";
import { ReportButton } from "@/features/social/components/report-button";
import { estMajeur, listDemandes, type DemandeContact } from "@/features/social/lib/messages";
import { textesSocial } from "@/features/social/textes";

const textes = textesSocial.messages;

export const metadata: Metadata = { title: textes.titre };

/** Messagerie : demandes reçues (le sas), conversations, demandes envoyées. */
export default async function MessagesPage() {
  const utilisateur = await getCurrentUser();
  if (!utilisateur) redirect("/connexion?suivant=%2Fmessages");
  if (!utilisateur.profileComplete) redirect("/profil?suivant=%2Fmessages");
  const majeur = await estMajeur();

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-10 sm:px-6 md:py-12">
      <header className="flex flex-col gap-3">
        <h1 className="text-3xl md:text-4xl">{textes.titre}</h1>
        <p className="text-lg text-muted-foreground">{majeur ? textes.intro : textes.reserveMajeurs}</p>
      </header>
      {majeur && <Messagerie userId={utilisateur.id} />}
    </div>
  );
}

async function Messagerie({ userId }: { userId: string }) {
  const demandes = await listDemandes(userId);
  const recues = demandes.filter((d) => d.sens === "recue" && d.status === "pending");
  const conversations = demandes.filter((d) => d.status === "accepted" || d.status === "closed");
  const envoyees = demandes.filter((d) => d.sens === "envoyee" && (d.status === "pending" || d.status === "declined"));

  return (
    <>
      {demandes.length === 0 && <p className="text-base text-muted-foreground">{textes.aucune}</p>}

      {recues.length > 0 && (
        <section aria-labelledby="titre-recues" className="flex flex-col gap-3">
          <h2 id="titre-recues" className="text-xl">
            {textes.recues} ({recues.length})
          </h2>
          <ul className="flex flex-col gap-3">
            {recues.map((d) => (
              <li key={d.id} className="flex flex-col gap-3 rounded-2xl border border-border p-5">
                <EnTete demande={d} />
                <p className="text-sm text-muted-foreground">{textes.demandeDe(d.autrePseudo)}</p>
                <p className="text-base whitespace-pre-line">{d.message}</p>
                <div className="flex flex-wrap gap-2">
                  <form action={repondreDemande.bind(null, d.id, true)}>
                    <Button type="submit" className="h-11 px-5 text-base font-semibold">
                      {textes.accepter}
                    </Button>
                  </form>
                  <form action={repondreDemande.bind(null, d.id, false)}>
                    <Button type="submit" variant="outline" className="h-11 px-5 text-base">
                      {textes.refuser}
                    </Button>
                  </form>
                  <ReportButton action={signaler.bind(null, "contact_request", d.id, "/messages")} verifie={false} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {conversations.length > 0 && <ListeLiens titre={textes.conversations} demandes={conversations} id="titre-conversations" />}
      {envoyees.length > 0 && <ListeLiens titre={textes.envoyees} demandes={envoyees} id="titre-envoyees" />}

      <RealtimeRefresh table="contact_requests" filtre={`recipient_id=eq.${userId}`} />
    </>
  );
}

/** Avec qui, à propos de quel établissement, statut et date. */
function EnTete({ demande }: { demande: DemandeContact }) {
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
      <Avatar pseudo={demande.autrePseudo} choix={demande.autreAvatar} taille="sm" />
      <span className="font-semibold text-foreground">{demande.autrePseudo}</span>
      <span className="text-muted-foreground">{textes.etablissement(demande.institutionName)}</span>
      <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold">{textes.statuts[demande.status]}</span>
      <time dateTime={demande.createdAt} className="text-muted-foreground">
        {dateCourte(demande.createdAt)}
      </time>
      {demande.isDemo && <DemoBadge />}
    </div>
  );
}

function ListeLiens({ titre, demandes, id }: { titre: string; demandes: DemandeContact[]; id: string }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-3">
      <h2 id={id} className="text-xl">
        {titre}
      </h2>
      <ul className="flex flex-col gap-3">
        {demandes.map((d) => (
          <li key={d.id}>
            <Link
              href={`/messages/${d.id}`}
              className="flex flex-col gap-2 rounded-2xl bg-muted p-5 hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <EnTete demande={d} />
              <span className="line-clamp-2 text-base text-foreground">{d.message}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
