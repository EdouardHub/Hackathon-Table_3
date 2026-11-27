"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState, type ComponentProps } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { textesSocial } from "../textes";

const textes = textesSocial.connexion;

type Props = Omit<ComponentProps<"input">, "type"> & {
  /** « current-password » pour se connecter, « new-password » pour en choisir un. */
  autoComplete: "current-password" | "new-password";
};

/** Champ mot de passe avec un bouton pour l'afficher ou le masquer. */
export function PasswordInput({ className, ...props }: Props) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <Input
        {...props}
        type={visible ? "text" : "password"}
        className={cn("h-11 rounded-xl pr-24 pl-3 text-base md:text-base", className)}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? textes.masquerMotDePasse : textes.afficherMotDePasse}
        aria-pressed={visible}
        className="absolute inset-y-1 right-1 inline-flex items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
      >
        {visible ? <EyeOff aria-hidden className="size-4" /> : <Eye aria-hidden className="size-4" />}
        {visible ? textes.masquer : textes.afficher}
      </button>
    </div>
  );
}
