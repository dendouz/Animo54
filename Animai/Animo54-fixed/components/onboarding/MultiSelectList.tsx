import { Pressable, StyleSheet, Text, View, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ONBOARDING_THEME as T } from "./onboardingTheme";

export type SelectOption<T extends string> = {
  id: T;
  label: string;
};

export function MultiSelectList<T extends string>(props: {
  options: SelectOption<T>[];
  selectedIds: T[];
  onToggle: (id: T) => void;
}) {
  const { options, selectedIds, onToggle } = props;
  const selectedSet = new Set(selectedIds);

  return (
    <View style={styles.list}>
      {options.map((opt) => {
        const selected = selectedSet.has(opt.id);
        return (
          <Pressable
            key={opt.id}
            style={({ pressed }) => [
              styles.option,
              selected && styles.optionSelected,
              pressed && styles.optionPressed,
            ]}
            onPress={() => onToggle(opt.id)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: selected }}
          >
            <View style={[styles.box, selected && styles.boxSelected]}>
              {selected ? <Ionicons name="checkmark" size={16} color={T.white} /> : null}
            </View>
            <Text style={[styles.optionLabel, selected && styles.optionLabelSelected]}>
              {opt.label}
            </Text>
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
    backgroundColor: T.backgroundElevated,
    borderWidth: 1.5,
    borderColor: T.border,
    borderRadius: T.radiusLg,
    paddingVertical: 16,
    paddingHorizontal: 18,
    gap: 14,
    minHeight: 58,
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
  optionPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.995 }],
  },
  box: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: T.borderStrong,
    backgroundColor: T.white,
    alignItems: "center",
    justifyContent: "center",
  },
  boxSelected: {
    borderColor: T.mint,
    backgroundColor: T.mint,
  },
  optionLabel: {
    flex: 1,
    fontSize: 16,
    fontWeight: "500",
    color: T.text,
    lineHeight: 22,
  },
  optionLabelSelected: {
    fontWeight: "700",
  },
});
