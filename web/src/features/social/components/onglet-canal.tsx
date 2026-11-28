import { Mail } from "lucide-react";
import Link from "next/link";
import { DemoBadge } from "@/components/accueil/demo-badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { envoyerMessageCanal, signaler, supprimerMessageCanal } from "../actions";
import { getBadges, isVerifiedFor } from "../lib/badges";
import { MESSAGES_CANAL, MESSAGE_CANAL_MAX, listMessagesCanal } from "../lib/canal";
import { estMajeur } from "../lib/messages";
import { textesSocial } from "../textes";
import { CanalFil } from "./canal-fil";
import { ChatForm } from "./chat-form";
import { ConfirmDeleteButton } from "./confirm-delete-button";
import { Signature } from "./question-card";
import { RealtimeRefresh } from "./realtime-refresh";
import { ReportButton } from "./report-button";

const textes = textesSocial.canal;

type Props = {
  institutionId: string;
  /** Chemin de l'espace social, pour revenir ici après la connexion. */
  chemin: string;
  utilisateurId: string | null;
  profilComplet: boolean;
};

/** Sous-onglet Canal : discussion en direct entre étudiants vérifiés et candidats (T-SOC-12). */
export async function OngletCanal({ institutionId, chemin, utilisateurId, profilComplet }: Props) {
  const retour = encodeURIComponent(`${chemin}?onglet=canal`);

  // Pas de Canal sans compte ni profil (D-EQ-05) : la base ne renverrait rien de toute façon.
  if (!utilisateurId || !profilComplet) {
    return (
      <section className="flex flex-col items-start gap-3 rounded-3xl bg-muted p-6">
        <p className="text-base">{textes.verrouSansCompte}</p>
        <Link
          href={utilisateurId ? `/profil?suivant=${retour}` : `/connexion?suivant=${retour}`}
          className={cn(buttonVariants(), "h-11 px-5 text-base font-semibold")}
        >
          {utilisateurId ? textes.finirProfil : textes.seConnecter}
        </Link>
      </section>
    );
  }

  const messages = await listMessagesCanal(institutionId);
  const [badges, verifie, majeur] = await Promise.all([
    getBadges(messages.map((m) => m.authorId), institutionId),
    isVerifiedFor(utilisateurId, institutionId),
    estMajeur(),
  ]);
  const page = `${chemin}?onglet=canal`;

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <h2 className="text-xl">{textes.titre}</h2>
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground">
            <span aria-hidden className="size-2 rounded-full bg-primary" />
            {textes.enDirect}
          </span>
        </div>
        <p className="text-base text-muted-foreground">{textes.intro}</p>
      </div>

      <CanalFil dernier={messages.at(-1)?.id ?? null} label={textes.derniers(MESSAGES_CANAL)}>
        {messages.length === 0 ? (
          <p className="p-2 text-base text-muted-foreground">{textes.aucunMessage}</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {messages.map((message) => {
              const mien = message.authorId === utilisateurId;
              return (
                <li key={message.id} className={cn("flex flex-col gap-1.5 rounded-xl p-3", mien ? "bg-accent/40" : "bg-muted")}>
                  <Signature
                    pseudo={message.authorPseudo}
                    userId={message.authorId}
                    avatar={message.authorAvatar}
                    badge={badges.get(message.authorId) ?? { kind: "candidate", isDemo: false }}
                    date={message.createdAt}
                  />
                  <p className="text-base break-words whitespace-pre-line">{message.body}</p>
                  <div className="flex flex-wrap items-center gap-2">
                    {message.isDemo && <DemoBadge />}
                    {mien ? (
                      <ConfirmDeleteButton
                        action={supprimerMessageCanal.bind(null, institutionId, message.id)}
                        libelle={textes.supprimer}
                        confirmation={textes.confirmerSuppression}
                      />
                    ) : (
                      <ReportButton action={signaler.bind(null, "channel_message", message.id, page)} verifie={verifie} />
                    )}
                    {!mien && majeur && !verifie && badges.get(message.authorId)?.kind === "verified" && (
                      <Link
                        href={`/messages/nouveau?a=${message.authorId}&etablissement=${encodeURIComponent(institutionId)}`}
                        className="inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-primary hover:bg-background focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        <Mail aria-hidden className="size-4" />
                        {textesSocial.messages.ecrire}
                      </Link>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CanalFil>

      <ChatForm
        action={envoyerMessageCanal.bind(null, institutionId)}
        maxLength={MESSAGE_CANAL_MAX}
        textes={{ label: textes.messageLabel, aide: textes.messageAide, envoyer: textes.envoyer, envoiEnCours: textes.envoiEnCours }}
      />
      <RealtimeRefresh table="channel_messages" filtre={`institution_id=eq.${institutionId}`} />
    </section>
  );
}
