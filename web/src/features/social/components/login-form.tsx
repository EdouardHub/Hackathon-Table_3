"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  envoyerLienConnexion,
  seConnecterAvecMotDePasse,
  type EtatConnexion,
  type EtatConnexionMotDePasse,
} from "../actions";
import { textesSocial } from "../textes";
import { PasswordInput } from "./password-input";

const textes = textesSocial.connexion;
const classeLien =
  "self-start rounded-sm text-base font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

/**
 * Connexion : e-mail + mot de passe par défaut ; lien par e-mail pour la première connexion
 * (création du compte, vérification de l'adresse) ou un mot de passe oublié.
 */
export function LoginForm({
  suivant,
  erreurInitiale,
  modeInitial = "motdepasse",
}: {
  suivant: string;
  erreurInitiale?: string;
  /** « lien » : création de compte ou mot de passe oublié (`/connexion?mode=inscription`). */
  modeInitial?: "motdepasse" | "lien";
}) {
  // Un lien expiré ramène ici avec une erreur : on propose directement d'en recevoir un nouveau.
  const [mode, setMode] = useState<"motdepasse" | "lien">(erreurInitiale ? "lien" : modeInitial);
  const [email, setEmail] = useState("");

  return mode === "motdepasse" ? (
    <FormulaireMotDePasse suivant={suivant} email={email} setEmail={setEmail} versLien={() => setMode("lien")} />
  ) : (
    <FormulaireLien
      suivant={suivant}
      email={email}
      setEmail={setEmail}
      erreurInitiale={erreurInitiale}
      versMotDePasse={() => setMode("motdepasse")}
    />
  );
}

type ChampEmailProps = { email: string; setEmail: (email: string) => void; invalide: boolean; aide?: boolean };

function ChampEmail({ email, setEmail, invalide, aide }: ChampEmailProps) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="email" className="text-base font-semibold">
        {textes.emailLabel}
      </label>
      <Input
        id="email"
        name="email"
        type="email"
        inputMode="email"
        autoComplete="email"
        required
        value={email}
        onChange={(evenement) => setEmail(evenement.target.value)}
        aria-invalid={invalide || undefined}
        aria-describedby={aide ? "email-aide" : undefined}
        className="h-11 rounded-xl px-3 text-base md:text-base"
      />
      {aide && (
        <p id="email-aide" className="text-sm text-muted-foreground">
          {textes.emailAide}
        </p>
      )}
    </div>
  );
}

function FormulaireMotDePasse({
  suivant,
  email,
  setEmail,
  versLien,
}: {
  suivant: string;
  email: string;
  setEmail: (email: string) => void;
  versLien: () => void;
}) {
  const [etat, connecter, enCours] = useActionState<EtatConnexionMotDePasse, FormData>(seConnecterAvecMotDePasse, {
    statut: "initial",
  });
  const message = etat.statut === "erreur" ? etat.message : undefined;

  return (
    <div className="flex flex-col gap-6">
      <p className="text-lg text-muted-foreground">{textes.intro}</p>
      <form action={connecter} className="flex flex-col gap-5" noValidate>
        <input type="hidden" name="suivant" value={suivant} />
        <ChampEmail email={email} setEmail={setEmail} invalide={Boolean(message)} />
        <div className="flex flex-col gap-2">
          <label htmlFor="motdepasse" className="text-base font-semibold">
            {textes.motDePasseLabel}
          </label>
          <PasswordInput id="motdepasse" name="motdepasse" required autoComplete="current-password" aria-invalid={Boolean(message) || undefined} />
        </div>
        {message && (
          <p role="alert" className="text-base text-destructive">
            {message}
          </p>
        )}
        <Button type="submit" disabled={enCours} className="h-11 self-start px-5 text-base font-semibold">
          {enCours ? textes.connexionEnCours : textes.seConnecter}
        </Button>
      </form>
      <button type="button" onClick={versLien} className={classeLien}>
        {textes.premiereFois}
      </button>
    </div>
  );
}

function FormulaireLien({
  suivant,
  email,
  setEmail,
  erreurInitiale,
  versMotDePasse,
}: {
  suivant: string;
  email: string;
  setEmail: (email: string) => void;
  erreurInitiale?: string;
  versMotDePasse: () => void;
}) {
  const [etat, envoyer, enCours] = useActionState<EtatConnexion, FormData>(envoyerLienConnexion, { statut: "initial" });
  // Permet de revenir au formulaire après un envoi, pour corriger l'adresse.
  const [masquerConfirmation, setMasquerConfirmation] = useState(false);

  if (etat.statut === "envoye" && !masquerConfirmation) {
    return (
      <div role="status" className="flex flex-col gap-4 rounded-2xl border border-border bg-muted p-6">
        <h2 className="text-xl">{textes.envoyeTitre}</h2>
        <p className="text-base text-muted-foreground">{textes.envoye(etat.email)}</p>
        <Button variant="outline" className="h-11 self-start px-5 text-base" onClick={() => setMasquerConfirmation(true)}>
          {textes.autreAdresse}
        </Button>
      </div>
    );
  }

  const message = etat.statut === "erreur" ? etat.message : erreurInitiale;

  return (
    <div className="flex flex-col gap-6">
      <p className="text-lg text-muted-foreground">{textes.introLien}</p>
      <form
        action={(formData) => {
          setMasquerConfirmation(false);
          envoyer(formData);
        }}
        className="flex flex-col gap-5"
        noValidate
      >
        <input type="hidden" name="suivant" value={suivant} />
        <ChampEmail email={email} setEmail={setEmail} invalide={Boolean(message)} aide />
        {message && (
          <p role="alert" className="text-base text-destructive">
            {message}
          </p>
        )}
        <Button type="submit" disabled={enCours} className="h-11 self-start px-5 text-base font-semibold">
          {enCours ? textes.envoiEnCours : textes.envoyer}
        </Button>
      </form>
      <button type="button" onClick={versMotDePasse} className={classeLien}>
        {textes.retourMotDePasse}
      </button>
    </div>
  );
}
