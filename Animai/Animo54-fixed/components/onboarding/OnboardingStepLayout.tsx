import { ReactNode } from "react";
import { View, Text, StyleSheet, Pressable, ScrollView, Platform } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { OnboardingHero, type OnboardingHeroKind } from "./OnboardingHero";
import { ONBOARDING_THEME as T } from "./onboardingTheme";

export function OnboardingStepLayout(props: {
  title: string;
  subtitle?: string;
  /** Texte de réassurance. Si absent, rien n'est affiché (plus de texte par défaut répétitif). */
  reassurance?: string;
  /** `banner` = encart vert. `inline` = ligne discrète sous le sous-titre. */
  reassuranceStyle?: "banner" | "inline";
  stepProgress?: { current: number; total: number };
  hero?: OnboardingHeroKind;
  /** Affiche la ligne « Comprendre · Agir · Progresser » sous le héros (ex. première étape). */
  showTagline?: boolean;
  onBack?: () => void;
  showFooter?: boolean;
  scrollable?: boolean;
  continueLabel?: string;
  continueDisabled: boolean;
  onContinue: () => void;
  children: ReactNode;
}) {
  const {
    title,
    subtitle,
    reassurance,
    reassuranceStyle = "inline",
    stepProgress,
    hero = "paw",
    showTagline = false,
    onBack,
    showFooter = true,
    scrollable = true,
    continueLabel = "Continuer",
    continueDisabled,
    onContinue,
    children,
  } = props;

  const insets = useSafeAreaInsets();
  const hasReassurance =
    typeof reassurance === "string" && reassurance.trim().length > 0;
  const progress =
    stepProgress && stepProgress.total > 0
      ? Math.min(1, Math.max(0, stepProgress.current / stepProgress.total))
      : null;

  const headerBlock = (
    <>
      <OnboardingHero kind={hero} />
      {showTagline ? (
        <Text style={styles.microBrand}>Comprendre · Agir · Progresser</Text>
      ) : null}
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      {hasReassurance && reassuranceStyle === "inline" ? (
        <Text style={styles.reassuranceInline}>{reassurance!.trim()}</Text>
      ) : null}
      {hasReassurance && reassuranceStyle === "banner" ? (
        <Text style={styles.reassuranceBanner}>{reassurance!.trim()}</Text>
      ) : null}
    </>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
      <View style={styles.root}>
        <View style={styles.topBar}>
          {onBack ? (
            <Pressable
              style={styles.backPressable}
              onPress={onBack}
              hitSlop={12}
              accessibilityRole="button"
            >
              <Text style={styles.backText}>← Retour</Text>
            </Pressable>
          ) : (
            <Text style={styles.brandMark}>Animo54</Text>
          )}
          {stepProgress ? (
            <View style={styles.stepBadge}>
              <Text style={styles.stepBadgeText}>
                {stepProgress.current} / {stepProgress.total}
              </Text>
            </View>
          ) : (
            <View style={styles.stepBadgePlaceholder} />
          )}
        </View>

        {progress != null ? (
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
          </View>
        ) : null}

        {scrollable ? (
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {headerBlock}
            <View style={styles.content}>{children}</View>
          </ScrollView>
        ) : (
          <View style={styles.nonScrollRoot}>
            {headerBlock}
            <View style={styles.contentFlex}>{children}</View>
          </View>
        )}

        {showFooter ? (
          <View
            style={[
              styles.footer,
              {
                paddingBottom: Math.max(insets.bottom, 14),
              },
            ]}
          >
            <Pressable
              style={({ pressed }) => [
                styles.continueBtn,
                continueDisabled && styles.continueBtnDisabled,
                pressed && !continueDisabled && styles.continueBtnPressed,
              ]}
              onPress={onContinue}
              disabled={continueDisabled}
              accessibilityRole="button"
            >
              <Text style={styles.continueBtnText}>{continueLabel}</Text>
            </Pressable>
          </View>
        ) : (
          <View style={{ height: Math.max(insets.bottom, 16) }} />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: T.background,
  },
  root: {
    flex: 1,
    maxWidth: 420,
    alignSelf: "center",
    width: "100%",
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 22,
    paddingTop: 4,
    paddingBottom: 10,
  },
  backPressable: {
    minWidth: 88,
  },
  backText: {
    fontSize: 16,
    fontWeight: "600",
    color: T.textSoft,
  },
  brandMark: {
    fontSize: 17,
    fontWeight: "800",
    color: T.mint,
    letterSpacing: 0.4,
    minWidth: 88,
  },
  stepBadge: {
    backgroundColor: T.white,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: T.border,
    shadowColor: T.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 6,
    elevation: 2,
  },
  stepBadgeText: {
    fontSize: 13,
    fontWeight: "700",
    color: T.text,
    letterSpacing: 0.2,
  },
  stepBadgePlaceholder: {
    minWidth: 72,
  },
  progressTrack: {
    height: 3,
    marginHorizontal: 22,
    borderRadius: 3,
    backgroundColor: T.border,
    overflow: "hidden",
    marginBottom: 10,
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
    backgroundColor: T.mint,
  },
  scroll: {
    flex: 1,
  },
  nonScrollRoot: {
    flex: 1,
    paddingHorizontal: 22,
    paddingTop: 2,
    paddingBottom: 8,
  },
  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 2,
    paddingBottom: 32,
  },
  contentFlex: {
    flex: 1,
    minHeight: 0,
  },
  microBrand: {
    alignSelf: "center",
    fontSize: 10,
    fontWeight: "700",
    color: T.textMuted,
    letterSpacing: 1.4,
    textTransform: "uppercase",
    marginBottom: 12,
    marginTop: -4,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: T.text,
    lineHeight: 30,
    marginBottom: 10,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 15,
    fontWeight: "400",
    color: T.textSoft,
    lineHeight: 22,
    marginBottom: 8,
  },
  reassuranceInline: {
    fontSize: 14,
    fontWeight: "500",
    color: T.mintDark,
    lineHeight: 20,
    marginBottom: 20,
    fontStyle: "italic",
  },
  reassuranceBanner: {
    fontSize: 14,
    fontWeight: "600",
    color: T.mintDark,
    lineHeight: 20,
    marginBottom: 22,
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: T.mintSoft,
    borderRadius: T.radiusMd,
    overflow: "hidden",
  },
  content: {
    flex: 1,
  },
  footer: {
    paddingHorizontal: 22,
    paddingTop: 12,
    backgroundColor: T.background,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: T.border,
    ...Platform.select({
      ios: {
        shadowColor: T.shadowStrong,
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 1,
        shadowRadius: 12,
      },
      android: {
        elevation: 0,
      },
    }),
  },
  continueBtn: {
    width: "100%",
    backgroundColor: T.mint,
    paddingVertical: 17,
    borderRadius: T.radiusMd,
    alignItems: "center",
    ...Platform.select({
      ios: {
        shadowColor: T.mintDark,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.35,
        shadowRadius: 12,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  continueBtnPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
  continueBtnDisabled: {
    opacity: 0.42,
    ...Platform.select({
      ios: {
        shadowOpacity: 0,
      },
      android: {
        elevation: 0,
      },
    }),
  },
  continueBtnText: {
    color: T.white,
    fontSize: 17,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
});
