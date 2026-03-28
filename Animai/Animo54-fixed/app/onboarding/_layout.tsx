import { Stack } from "expo-router";

export default function OnboardingLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="age" />
      <Stack.Screen name="breed" />
      <Stack.Screen name="breed-search" />
      <Stack.Screen name="breed-photo" />
      <Stack.Screen name="challenge" />
      <Stack.Screen name="behavior-duration" />
      <Stack.Screen name="behavior-frequency" />
      <Stack.Screen name="behavior-contexts" />
      <Stack.Screen name="living-environment" />
      <Stack.Screen name="daily-routine" />
      <Stack.Screen name="profile-summary" />
      <Stack.Screen name="initial-analysis" />
      <Stack.Screen name="personalized-program" />
    </Stack>
  );
}
