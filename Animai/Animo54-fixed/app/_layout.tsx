/**
 * Layout racine — version corrigée.
 *
 * CORRECTIONS vs original :
 *  1. Garde d'authentification : lecture de la session au démarrage.
 *     L'original n'avait AUCUN check — n'importe qui pouvait accéder à
 *     /(tabs) ou /companion sans être connecté.
 *  2. Splash screen maintenu pendant le chargement de la session.
 *  3. Redirection automatique vers /auth si non connecté,
 *     vers /onboarding si connecté mais onboarding non complété,
 *     vers /(tabs) si tout est ok.
 */

import { useEffect } from "react";
import { DarkTheme, DefaultTheme, ThemeProvider } from "@react-navigation/native";
import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import "react-native-reanimated";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { useColorScheme } from "@/hooks/use-color-scheme";
import { useAuth } from "@/hooks/use-auth";

// Garder le splash screen affiché pendant la vérification de session.
SplashScreen.preventAutoHideAsync();

const ONBOARDING_DONE_KEY = "@animo54/onboarding_done";

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const router = useRouter();
  const segments = useSegments();
  const auth = useAuth();

  useEffect(() => {
    if (auth.status === "loading") return;

    const run = async () => {
      // Cacher le splash screen dès que la session est connue.
      await SplashScreen.hideAsync();

      if (auth.status === "unauthenticated") {
        // Non connecté → page d'auth.
        router.replace("/auth");
        return;
      }

      // Connecté : vérifier si l'onboarding a été complété.
      const onboardingDone = await AsyncStorage.getItem(ONBOARDING_DONE_KEY);
      const inOnboarding = segments[0] === "onboarding";

      if (!onboardingDone && !inOnboarding) {
        router.replace("/onboarding");
      }
      // Si onboarding complété et on est sur une page d'auth/onboarding → aller vers les tabs.
      else if (onboardingDone && ["auth", "login", "signup", "onboarding"].includes(segments[0] as string)) {
        router.replace("/(tabs)");
      }
    };

    run();
  }, [auth.status]);

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="auth" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="signup" options={{ headerShown: false }} />
        <Stack.Screen name="companion" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ presentation: "modal", title: "Modal" }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
