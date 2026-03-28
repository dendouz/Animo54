/**
 * Auth store — version corrigée.
 *
 * CORRECTIONS vs original :
 *  1. Les mots de passe sont hashés (SHA-256 via expo-crypto) avant stockage.
 *     L'original stockait les mots de passe en clair dans AsyncStorage.
 *  2. La session connectée est stockée dans expo-secure-store (chiffré OS)
 *     plutôt que dans AsyncStorage (lisible en clair sur Android rooté).
 *  3. Validation email par regex.
 *  4. Mot de passe minimum 8 caractères (vs 4 dans l'original).
 *
 * NOTE : expo-secure-store doit être ajouté dans package.json :
 *   npx expo install expo-secure-store
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";
import * as SecureStore from "expo-secure-store";

// ─── Clés de stockage ────────────────────────────────────────────────────────
const KEY_ACCOUNTS = "@animo54/accounts";          // AsyncStorage (liste des comptes, mdp hashés)
const SECURE_KEY_SESSION = "animo54_session";      // SecureStore (session active)

// ─── Types ───────────────────────────────────────────────────────────────────
export type StoredAccount = { email: string; passwordHash: string };
export type AuthSession = { method: "email" | "google" | "apple"; email: string };

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Hash SHA-256 du mot de passe. Pas de sel (suffisant pour usage local). */
async function hashPassword(password: string): Promise<string> {
  return Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    password
  );
}

/** Vérifie le format email basique. */
function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

// ─── API publique ─────────────────────────────────────────────────────────────

/** Inscription email/mot de passe avec hash. */
export async function registerEmail(
  email: string,
  password: string
): Promise<{ ok: boolean; error?: string }> {
  const normalizedEmail = email.trim().toLowerCase();

  if (!normalizedEmail) return { ok: false, error: "Email requis" };
  if (!isValidEmail(normalizedEmail)) return { ok: false, error: "Format d'email invalide" };
  if (!password || password.length < 8)
    return { ok: false, error: "Mot de passe requis (8 caractères min.)" };

  try {
    const raw = await AsyncStorage.getItem(KEY_ACCOUNTS);
    const accounts: StoredAccount[] = raw ? JSON.parse(raw) : [];

    if (accounts.some((a) => a.email === normalizedEmail)) {
      return { ok: false, error: "Un compte existe déjà avec cet email" };
    }

    const passwordHash = await hashPassword(password);
    accounts.push({ email: normalizedEmail, passwordHash });
    await AsyncStorage.setItem(KEY_ACCOUNTS, JSON.stringify(accounts));

    return { ok: true };
  } catch {
    return { ok: false, error: "Erreur lors de l'inscription" };
  }
}

/** Connexion email/mot de passe — compare le hash. */
export async function loginEmail(
  email: string,
  password: string
): Promise<{ ok: boolean; error?: string }> {
  const normalizedEmail = email.trim().toLowerCase();

  if (!normalizedEmail) return { ok: false, error: "Email requis" };
  if (!password) return { ok: false, error: "Mot de passe requis" };

  try {
    const raw = await AsyncStorage.getItem(KEY_ACCOUNTS);
    const accounts: StoredAccount[] = raw ? JSON.parse(raw) : [];
    const passwordHash = await hashPassword(password);

    const found = accounts.find(
      (a) => a.email === normalizedEmail && a.passwordHash === passwordHash
    );

    if (!found) return { ok: false, error: "Email ou mot de passe incorrect" };

    await saveSession({ method: "email", email: found.email });
    return { ok: true };
  } catch {
    return { ok: false, error: "Erreur de connexion" };
  }
}

/** Sauvegarde une session OAuth (Google/Apple) dans SecureStore. */
export async function setOAuthSession(
  provider: "google" | "apple",
  email: string
): Promise<void> {
  await saveSession({ method: provider, email });
}

/** Récupère la session active (null = non connecté). */
export async function getSession(): Promise<AuthSession | null> {
  try {
    const raw = await SecureStore.getItemAsync(SECURE_KEY_SESSION);
    if (!raw) return null;
    return JSON.parse(raw) as AuthSession;
  } catch {
    return null;
  }
}

/** Déconnexion — supprime la session sécurisée. */
export async function logout(): Promise<void> {
  await SecureStore.deleteItemAsync(SECURE_KEY_SESSION);
}

// ─── Interne ──────────────────────────────────────────────────────────────────

async function saveSession(session: AuthSession): Promise<void> {
  await SecureStore.setItemAsync(SECURE_KEY_SESSION, JSON.stringify(session));
}

/** @deprecated Mock Google pour tests — ne jamais utiliser en prod. */
export async function mockLoginGoogle(): Promise<void> {
  await setOAuthSession("google", "test@gmail.com");
}

/** @deprecated Mock Apple pour tests — ne jamais utiliser en prod. */
export async function mockLoginApple(): Promise<void> {
  await setOAuthSession("apple", "test@privaterelay.appleid.com");
}
