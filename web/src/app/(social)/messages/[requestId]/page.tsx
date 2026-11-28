import type { Metadata } from "next";
import { LogOut } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { DemoBadge } from "@/components/accueil/demo-badge";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/features/social";
import { envoyerMessagePrive, fermerConversation, repondreDemande, signaler } from "@/features/social/actions";
import { CanalFil } from "@/features/social/components/canal-fil";
import { ChatForm } from "@/features/social/components/chat-form";
import { ConfirmDeleteButton } from "@/features/social/components/confirm-delete-button";
import { Signature } from "@/features/social/components/question-card";
import { RealtimeRefresh } from "@/features/social/components/realtime-refresh";
import { ReportButton } from "@/features/social/components/report-button";
import { getBadges } from "@/features/social/lib/badges";
import { MESSAGE_PRIVE_MAX, getConversation } from "@/features/social/lib/messages";
import { textesSocial } from "@/features/social/textes";
import { cn } from "@/lib/utils";

const textes = textesSocial.messages;

export const metadata: Metadata = { title: textes.titre };

/** Une conversation privée : la demande (le sas), puis les messages en direct. */
export default async function ConversationPage({ params }: PageProps<"/messages/[requestId]">) {
  const { requestId } = await params;
  const chemin = `/messages/${requestId}`;
  const utilisateur = await getCurrentUser();
  if (!utilisateur) redirect(`/connexion?suivant=${encodeURIComponent(chemin)}`);

  const conversation = await getConversation(requestId, utilisateur.id);
  if (!conversation) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-10 sm:px-6 md:py-12">
        <p className="text-lg">{textes.introuvable}</p>
        <Retour />
      </div>
    );
  }

  const { demande, messages } = conversation;
  const moi = utilisateur.id;
  const candidatId = demande.sens === "envoyee" ? moi : demande.autreId;
  const badges = await getBadges([moi, demande.autreId], demande.institutionId);
  const pseudoDe = (id: string) => (id === moi ? (utilisateur.pseudo ?? "?") : demande.autrePseudo);
  const avatarDe = (id: string) => (id === moi ? utilisateur.avatar : demande.autreAvatar);
  const badgeDe = (id: string) => badges.get(id) ?? { kind: "candidate" as const, isDemo: false };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-10 sm:px-6 md:py-12">
      <Retour />
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl md:text-3xl">{textes.avec(demande.autrePseudo)}</h1>
        <p className="text-base text-muted-foreground">
          {textes.etablissement(demande.institutionName)} · {textes.statuts[demande.status]}
        </p>
      </header>

      <CanalFil dernier={messages.at(-1)?.id ?? demande.id} label={textes.avec(demande.autrePseudo)}>
        <ul className="flex flex-col gap-3">
          {/* La demande est le premier message de la conversation. */}
          <Bulle
            mien={candidatId === moi}
            signature={
              <Signature
                pseudo={pseudoDe(candidatId)}
                userId={candidatId}
                avatar={avatarDe(candidatId)}
                badge={badgeDe(candidatId)}
                date={demande.createdAt}
              />
            }
            texte={demande.message}
            demo={demande.isDemo}
            signalement={
              demande.sens === "recue" && (
                <ReportButton action={signaler.bind(null, "contact_request", demande.id, chemin)} verifie={false} />
              )
            }
          />
          {messages.map((m) => (
            <Bulle
              key={m.id}
              mien={m.authorId === moi}
              signature={
                <Signature pseudo={pseudoDe(m.authorId)} userId={m.authorId} avatar={avatarDe(m.authorId)} badge={badgeDe(m.authorId)} date={m.createdAt} />
              }
              texte={m.body}
              demo={m.isDemo}
              signalement={
                m.authorId !== moi && (
                  <ReportButton action={signaler.bind(null, "private_message", m.id, chemin)} verifie={false} />
                )
              }
            />
          ))}
        </ul>
      </CanalFil>

      {demande.status === "pending" && demande.sens === "recue" && (
        <div className="flex flex-col gap-3 rounded-2xl border border-border p-5">
          <p className="text-base">{textes.demandeDe(demande.autrePseudo)}</p>
          <div className="flex flex-wrap gap-2">
            <form action={repondreDemande.bind(null, demande.id, true)}>
              <Button type="submit" className="h-11 px-5 text-base font-semibold">
                {textes.accepter}
              </Button>
            </form>
            <form action={repondreDemande.bind(null, demande.id, false)}>
              <Button type="submit" variant="outline" className="h-11 px-5 text-base">
                {textes.refuser}
              </Button>
            </form>
          </div>
        </div>
      )}
      {demande.status === "pending" && demande.sens === "envoyee" && (
        <div className="flex flex-col gap-2">
          <p className="text-base text-muted-foreground">{textes.attente}</p>
          <ConfirmDeleteButton
            action={fermerConversation.bind(null, demande.id)}
            libelle={textes.retirer}
            confirmation={textes.confirmerRetrait}
          />
        </div>
      )}
      {demande.status === "declined" && <p className="text-base text-muted-foreground">{textes.refusee}</p>}
      {demande.status === "closed" && <p className="text-base text-muted-foreground">{textes.fermee}</p>}
      {demande.status === "accepted" && (
        <>
          <ChatForm
            action={envoyerMessagePrive.bind(null, demande.id)}
            maxLength={MESSAGE_PRIVE_MAX}
            textes={{ label: textes.messageLabel, aide: textes.messageAide, envoyer: textes.envoyer, envoiEnCours: textes.envoiEnCours }}
          />
          <ConfirmDeleteButton
            action={fermerConversation.bind(null, demande.id)}
            libelle={textes.fermer}
            confirmation={textes.confirmerFermeture}
            icone={<LogOut aria-hidden className="size-4" />}
          />
        </>
      )}

      <RealtimeRefresh table="private_messages" filtre={`request_id=eq.${demande.id}`} />
    </div>
  );
}

function Retour() {
  return (
    <Link href="/messages" className="self-start text-base font-semibold text-primary underline-offset-4 hover:underline">
      ← {textes.retour}
    </Link>
  );
}

function Bulle({
  mien,
  signature,
  texte,
  demo,
  signalement,
}: {
  mien: boolean;
  signature: ReactNode;
  texte: string;
  demo: boolean;
  signalement?: ReactNode;
}) {
  return (
    <li className={cn("flex flex-col gap-1.5 rounded-xl p-3", mien ? "bg-accent/40" : "bg-muted")}>
      {signature}
      <p className="text-base break-words whitespace-pre-line">{texte}</p>
      {(demo || signalement) && (
        <div className="flex flex-wrap items-center gap-2">
          {demo && <DemoBadge />}
          {signalement}
        </div>
      )}
    </li>
  );
}
