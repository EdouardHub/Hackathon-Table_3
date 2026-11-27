"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { verifierMonAdresse, type EtatVerification } from "../actions";
import { textesSocial } from "../textes";

const textes = textesSocial.profil;
const ETAT_INITIAL: EtatVerification = { statut: "initial" };

/** Section « Vérification étudiante » du profil. */
export function VerificationPanel({ etablissementVerifie }: { etablissementVerifie: string | null }) {
  const [etat, verifier, enCours] = useActionState(verifierMonAdresse, ETAT_INITIAL);

  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-border p-6">
      <h2 className="text-xl">{textes.verificationTitre}</h2>
      {etablissementVerifie ? (
        <p className="text-base">{textes.verifieChez(etablissementVerifie)}</p>
      ) : (
        <>
          <p className="text-base text-muted-foreground">{textes.nonVerifie}</p>
          <form action={verifier}>
            <Button type="submit" variant="outline" disabled={enCours} className="h-11 px-5 text-base">
              {enCours ? textes.verificationEnCours : textes.verifierAdresse}
            </Button>
          </form>
          {etat.statut === "aucune" && (
            <p role="status" className="text-sm text-muted-foreground">
              {textes.verificationAucune}
            </p>
          )}
        </>
      )}
    </section>
  );
}
