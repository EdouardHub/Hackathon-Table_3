"use client";

import { CircleAlertIcon, GraduationCapIcon, MailCheckIcon } from "lucide-react";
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
const classeBoutonPrincipal = "h-12 w-full text-base font-semibold";
const classeBoutonSecondaire = "h-12 w-full text-base";

/** Titre et introduction du mode affiché. */
function EnTete({ titre, intro }: { titre: string; intro: string }) {
  return (
    <header className="flex flex-col gap-2">
      <h1 className="text-3xl sm:text-4xl">{titre}</h1>
      <p className="text-base text-pretty text-muted-foreground">{intro}</p>
    </header>
  );
}

/** Message d'erreur, annoncé aux lecteurs d'écran. */
function Erreur({ message }: { message: string }) {
  return (
    <p role="alert" className="flex gap-2 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
      <CircleAlertIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
      <span>{message}</span>
    </p>
  );
}

/** Séparateur « ou » entre l'action principale et l'autre mode. */
function Ou() {
  return (
    <div className="flex items-center gap-3 text-sm text-muted-foreground" aria-hidden>
      <span className="h-px flex-1 bg-border" />
      {textes.ou}
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}

/**
 * Connexion : e-mail + mot de passe par défaut ; lien par e-mail pour la première connexion
 * (création du compte, vérification de l'adresse) ou un mot de passe oublié.
 */
export function LoginForm({ suivant, erreurInitiale }: { suivant: string; erreurInitiale?: string }) {
  // Un lien expiré ramène ici avec une erreur : on propose directement d'en recevoir un nouveau.
  const [mode, setMode] = useState<"motdepasse" | "lien">(erreurInitiale ? "lien" : "motdepasse");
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
      <label htmlFor="email" className="text-sm font-semibold">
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
        placeholder="prenom.nom@exemple.fr"
        className="h-12 rounded-xl px-4 text-base md:text-base"
      />
      {/* Création du compte : l'adresse étudiante donne le badge vérifié, on le dit clairement (demande de Milyan). */}
      {aide && (
        <p id="email-aide" className="flex gap-2.5 rounded-xl bg-accent p-3 text-sm text-accent-foreground">
          <GraduationCapIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span>{textes.emailAide}</span>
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
      <EnTete titre={textes.titre} intro={textes.intro} />
      <form action={connecter} className="flex flex-col gap-5" noValidate>
        <input type="hidden" name="suivant" value={suivant} />
        <ChampEmail email={email} setEmail={setEmail} invalide={Boolean(message)} />
        <div className="flex flex-col gap-2">
          <label htmlFor="motdepasse" className="text-sm font-semibold">
            {textes.motDePasseLabel}
          </label>
          <PasswordInput
            id="motdepasse"
            name="motdepasse"
            required
            autoComplete="current-password"
            aria-invalid={Boolean(message) || undefined}
            className="h-12 pl-4"
          />
        </div>
        {message && <Erreur message={message} />}
        <Button type="submit" disabled={enCours} className={classeBoutonPrincipal}>
          {enCours ? textes.connexionEnCours : textes.seConnecter}
        </Button>
      </form>
      <Ou />
      <div className="flex flex-col gap-2">
        <Button type="button" variant="outline" onClick={versLien} className={classeBoutonSecondaire}>
          {textes.premiereFoisBouton}
        </Button>
        <p className="text-sm text-muted-foreground">{textes.creationAide}</p>
      </div>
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
      <div role="status" className="flex flex-col gap-4">
        <span className="flex size-12 items-center justify-center rounded-full bg-accent text-primary">
          <MailCheckIcon aria-hidden className="size-6" />
        </span>
        <h1 className="text-3xl">{textes.envoyeTitre}</h1>
        <p className="text-base text-pretty text-muted-foreground">{textes.envoye(etat.email)}</p>
        <Button variant="outline" className={classeBoutonSecondaire} onClick={() => setMasquerConfirmation(true)}>
          {textes.autreAdresse}
        </Button>
      </div>
    );
  }

  const message = etat.statut === "erreur" ? etat.message : erreurInitiale;

  return (
    <div className="flex flex-col gap-6">
      <EnTete titre={textes.titreLien} intro={textes.introLien} />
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
        {message && <Erreur message={message} />}
        <Button type="submit" disabled={enCours} className={classeBoutonPrincipal}>
          {enCours ? textes.envoiEnCours : textes.envoyer}
        </Button>
      </form>
      <Ou />
      <Button type="button" variant="outline" onClick={versMotDePasse} className={classeBoutonSecondaire}>
        {textes.retourMotDePasse}
      </Button>
    </div>
  );
}
