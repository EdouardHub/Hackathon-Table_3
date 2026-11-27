"use client";

import { Flag } from "lucide-react";
import { useActionState, useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import type { EtatSignalement } from "../actions";
import { textesSocial } from "../textes";

const textes = textesSocial.signalement;
const ETAT_INITIAL: EtatSignalement = { statut: "initial" };
const MOTIFS = ["inappropriate", "fake_status", "advertising", "out_of_scope", "other"] as const;

type Props = {
  /** Server Action signaler, déjà liée à son contenu : signaler.bind(null, type, id, chemin). */
  action: (precedent: EtatSignalement, formData: FormData) => Promise<EtatSignalement>;
  /** Étudiant vérifié de l'établissement : peut choisir « Hors périmètre ». */
  verifie: boolean;
};

/** Bouton « Signaler » et sa fenêtre (motif, précisions). */
export function ReportButton({ action, verifie }: Props) {
  const [ouvert, setOuvert] = useState(false);
  const [etat, envoyer, enCours] = useActionState(action, ETAT_INITIAL);
  const id = useId();
  const motifs = MOTIFS.filter((m) => verifie || m !== "out_of_scope");

  return (
    <Dialog open={ouvert} onOpenChange={setOuvert}>
      <DialogTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            className="h-10 gap-1.5 self-start px-3 text-sm font-semibold text-muted-foreground hover:text-foreground"
          />
        }
      >
        <Flag aria-hidden className="size-4" />
        {textes.bouton}
      </DialogTrigger>
      <DialogContent className="gap-4 p-6 sm:max-w-md">
        <DialogTitle className="text-xl">{textes.titre}</DialogTitle>
        {etat.statut === "envoye" ? (
          <>
            <p role="status" className="text-base">
              {textes.merci}
            </p>
            <Button type="button" onClick={() => setOuvert(false)} className="h-11 self-start px-5 text-base font-semibold">
              {textes.fermer}
            </Button>
          </>
        ) : (
          <form action={envoyer} className="flex flex-col gap-4">
            <DialogDescription className="text-base text-muted-foreground">{textes.intro}</DialogDescription>
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-1 text-base font-semibold">{textes.motifLabel}</legend>
              {motifs.map((motif) => (
                <label key={motif} className="flex min-h-10 cursor-pointer items-start gap-3 text-base">
                  <input type="radio" name="motif" value={motif} required className="mt-1 size-4 accent-primary" />
                  <span>{textes.motifs[motif]}</span>
                </label>
              ))}
            </fieldset>
            <div className="flex flex-col gap-2">
              <label htmlFor={`${id}-precisions`} className="text-base font-semibold">
                {textes.precisionsLabel}
              </label>
              <Textarea
                id={`${id}-precisions`}
                name="precisions"
                maxLength={300}
                rows={2}
                aria-describedby={`${id}-aide`}
                className="rounded-xl px-3 py-2 text-base md:text-base"
              />
              <p id={`${id}-aide`} className="text-sm text-muted-foreground">
                {textes.precisionsAide}
              </p>
            </div>
            {etat.statut === "erreur" && (
              <p role="alert" className="text-base text-destructive">
                {etat.message}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <Button type="submit" disabled={enCours} className="h-11 px-5 text-base font-semibold">
                {enCours ? textes.envoiEnCours : textes.envoyer}
              </Button>
              <Button type="button" variant="outline" onClick={() => setOuvert(false)} className="h-11 px-5 text-base">
                {textes.annuler}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
