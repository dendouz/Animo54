/**
 * Hook d'authentification — NOUVEAU fichier (absent de l'original).
 *
 * Rôle : lire la session au démarrage et exposer l'état auth à toute l'app.
 * Utilisé dans app/_layout.tsx pour protéger les routes.
 */

import { useState, useEffect } from "react";
import { getSession, type AuthSession } from "@/lib/auth-store";

export type AuthState =
  | { status: "loading" }
  | { status: "unauthenticated" }
  | { status: "authenticated"; session: AuthSession };

export function useAuth(): AuthState {
  const [state, setState] = useState<AuthState>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;

    getSession().then((session) => {
      if (cancelled) return;
      if (session) {
        setState({ status: "authenticated", session });
      } else {
        setState({ status: "unauthenticated" });
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
