import { Pressable, StyleSheet, Text, View, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ONBOARDING_THEME as T } from "./onboardingTheme";

export type SelectOption<T extends string> = {
  id: T;
  label: string;
};

export function SingleSelectList<T extends string>(props: {
  options: SelectOption<T>[];
  selectedId: T | null;
  onSelect: (id: T) => void;
  /** `comfort` : cartes plus hautes et typo plus forte (ex. défi principal). */
  density?: "default" | "comfort";
}) {
  const { options, selectedId, onSelect, density = "default" } = props;
  const isComfort = density === "comfort";

  return (
    <View style={styles.list}>
      {options.map((opt) => {
        const selected = selectedId === opt.id;
        return (
          <Pressable
            key={opt.id}
            style={({ pressed }) => [
              styles.option,
              isComfort && styles.optionComfort,
              selected && styles.optionSelected,
              selected && isComfort && styles.optionSelectedComfort,
              pressed && styles.optionPressed,
            ]}
            onPress={() => onSelect(opt.id)}
            accessibilityRole="button"
            accessibilityState={{ selected }}
          >
            <View style={styles.optionTextWrap}>
              <Text
                style={[
                  styles.optionLabel,
                  isComfort && styles.optionLabelComfort,
                  selected && styles.optionLabelSelected,
                ]}
              >
                {opt.label}
              </Text>
            </View>
            <View
              style={[
                styles.checkWrap,
                isComfort && styles.checkWrapComfort,
                selected && styles.checkWrapSelected,
              ]}
            >
              {selected ? (
                <Ionicons name="checkmark" size={18} color={T.white} />
              ) : (
                <View style={styles.checkPlaceholder} />
              )}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 12,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: T.backgroundElevated,
    borderWidth: 1.5,
    borderColor: T.border,
    borderRadius: T.radiusLg,
    paddingVertical: 18,
    paddingHorizontal: 18,
    minHeight: 56,
    ...Platform.select({
      ios: {
        shadowColor: T.shadow,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 1,
        shadowRadius: 10,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  optionComfort: {
    paddingVertical: 20,
    paddingHorizontal: 20,
    minHeight: 68,
    borderRadius: T.radiusLg + 2,
  },
  optionSelected: {
    borderColor: T.mint,
    backgroundColor: T.mintSoft,
    ...Platform.select({
      ios: {
        shadowColor: T.mint,
        shadowOpacity: 0.12,
        shadowRadius: 14,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  optionSelectedComfort: {
    borderWidth: 2,
    backgroundColor: T.mintSoft,
  },
  optionPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.995 }],
  },
  optionTextWrap: {
    flex: 1,
    paddingRight: 12,
  },
  optionLabel: {
    fontSize: 16,
    fontWeight: "500",
    color: T.text,
    lineHeight: 22,
  },
  optionLabelComfort: {
    fontSize: 17,
    lineHeight: 24,
  },
  optionLabelSelected: {
    fontWeight: "700",
    color: T.text,
  },
  checkWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: T.borderStrong,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: T.white,
  },
  checkWrapComfort: {
    width: 30,
    height: 30,
    borderRadius: 15,
  },
  checkWrapSelected: {
    borderColor: T.mint,
    backgroundColor: T.mint,
  },
  checkPlaceholder: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "transparent",
  },
});
