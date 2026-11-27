"use client";

import { useActionState, useState, useTransition } from "react";
import { Avatar, type CouleurAvatar, type IconeAvatar } from "@/components/profil/avatar";
import { AvatarPicker } from "@/components/profil/avatar-picker";
import { Button, buttonVariants } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { enregistrerAvatar, enregistrerPhotoAvatar, retirerPhotoAvatar, type EtatAvatar } from "../actions";
import { AVATARS_BUCKET, PHOTO_TAILLE_MAX, PHOTO_TYPES } from "../lib/avatars";
import { textesSocial } from "../textes";

const textes = textesSocial.profil;
const ETAT_INITIAL: EtatAvatar = { statut: "initial" };

type Props = {
  userId: string;
  pseudo: string;
  couleur: CouleurAvatar | null;
  icone: IconeAvatar | null;
  photoUrl: string | null;
  /** Étudiant vérifié et majeur (la base refuse de toute façon les autres). */
  peutMettrePhoto: boolean;
};

/** Section « Avatar et photo » du profil : couleur + icône pour tous, photo pour les vérifiés majeurs. */
export function AvatarPanel({ userId, pseudo, couleur, icone, photoUrl, peutMettrePhoto }: Props) {
  const [etat, enregistrer, enCours] = useActionState(enregistrerAvatar, ETAT_INITIAL);
  const [etatPhoto, setEtatPhoto] = useState<EtatAvatar>(ETAT_INITIAL);
  const [photoEnCours, demarrerPhoto] = useTransition();

  function envoyerPhoto(fichier: File) {
    const extension = PHOTO_TYPES[fichier.type];
    if (!extension) return setEtatPhoto({ statut: "erreur", message: textes.photoErreurType });
    if (fichier.size > PHOTO_TAILLE_MAX) return setEtatPhoto({ statut: "erreur", message: textes.photoErreurTaille });

    setEtatPhoto(ETAT_INITIAL);
    demarrerPhoto(async () => {
      // Envoi direct du navigateur vers Storage (les Server Actions sont limitées à 1 Mo),
      // dans le dossier de l'utilisateur ; un nouveau nom à chaque photo, l'ancienne est supprimée ensuite.
      const chemin = `${userId}/${Date.now().toString(36)}.${extension}`;
      const { error } = await createClient()
        .storage.from(AVATARS_BUCKET)
        .upload(chemin, fichier, { contentType: fichier.type, upsert: false });
      const resultat: EtatAvatar = error
        ? { statut: "erreur", message: textes.photoErreurEnvoi }
        : await enregistrerPhotoAvatar(chemin);
      setEtatPhoto(resultat);
    });
  }

  function retirerPhoto() {
    setEtatPhoto(ETAT_INITIAL);
    demarrerPhoto(async () => setEtatPhoto(await retirerPhotoAvatar()));
  }

  return (
    <section className="flex flex-col gap-6 rounded-2xl border border-border p-6">
      <h2 className="text-xl">{textes.avatarTitre}</h2>

      <form action={enregistrer} className="flex flex-col gap-4">
        <AvatarPicker pseudo={pseudo} couleurInitiale={couleur} iconeInitiale={icone} />
        {etat.statut !== "initial" && (
          <p
            role={etat.statut === "erreur" ? "alert" : "status"}
            className={cn("text-base", etat.statut === "erreur" ? "text-destructive" : "text-muted-foreground")}
          >
            {etat.message}
          </p>
        )}
        <Button type="submit" disabled={enCours} className="h-11 self-start px-5 text-base font-semibold">
          {enCours ? textes.avatarEnCours : textes.avatarEnregistrer}
        </Button>
      </form>

      <div className="flex flex-col gap-3 border-t border-border pt-6">
        <h3 className="text-lg">{textes.photoTitre}</h3>
        {peutMettrePhoto ? (
          <>
            {photoUrl && (
              <div className="flex items-center gap-4">
                <Avatar pseudo={pseudo} choix={{ couleur, icone, photoUrl }} taille="lg" />
                <p className="text-sm text-muted-foreground">{textes.photoActuelle}</p>
              </div>
            )}
            <p className="text-sm text-muted-foreground">{textes.photoAide}</p>
            <div className="flex flex-wrap gap-3">
              <label
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "h-11 cursor-pointer px-5 text-base has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring",
                  photoEnCours && "pointer-events-none opacity-50",
                )}
              >
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  disabled={photoEnCours}
                  onChange={(evenement) => {
                    const fichier = evenement.target.files?.[0];
                    // Permet de choisir à nouveau le même fichier après une erreur.
                    evenement.target.value = "";
                    if (fichier) envoyerPhoto(fichier);
                  }}
                />
                {photoEnCours ? textes.photoEnvoi : photoUrl ? textes.photoChanger : textes.photoChoisir}
              </label>
              {photoUrl && (
                <Button
                  type="button"
                  variant="outline"
                  disabled={photoEnCours}
                  onClick={retirerPhoto}
                  className="h-11 px-5 text-base"
                >
                  {textes.photoRetirer}
                </Button>
              )}
            </div>
            {etatPhoto.statut !== "initial" && (
              <p
                role={etatPhoto.statut === "erreur" ? "alert" : "status"}
                className={cn("text-base", etatPhoto.statut === "erreur" ? "text-destructive" : "text-muted-foreground")}
              >
                {etatPhoto.message}
              </p>
            )}
          </>
        ) : (
          <p className="text-sm text-muted-foreground">{textes.photoReservee}</p>
        )}
      </div>
    </section>
  );
}
