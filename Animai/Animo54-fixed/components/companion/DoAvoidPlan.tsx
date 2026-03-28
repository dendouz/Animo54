import { StyleSheet, Text, View, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ONBOARDING_THEME as T } from "@/components/onboarding/onboardingTheme";

export function DoAvoidPlan(props: {
  doList: string[];
  avoidList: string[];
  calmPlan: string[];
}) {
  const { doList, avoidList, calmPlan } = props;

  return (
    <View style={styles.wrap}>
      <Block
        title="À faire maintenant"
        icon="checkmark-circle-outline"
        tint={T.mintDark}
        soft={T.mintSoft}
        lines={doList}
      />
      <Block
        title="À éviter"
        icon="close-circle-outline"
        tint="#B45309"
        soft="#FFF7ED"
        lines={avoidList}
      />
      <Block
        title="Mini-plan calme"
        icon="leaf-outline"
        tint="#2563EB"
        soft="#EEF4FF"
        lines={calmPlan}
      />
    </View>
  );
}

function Block(props: {
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  tint: string;
  soft: string;
  lines: string[];
}) {
  return (
    <View style={styles.card}>
      <View style={[styles.head, { backgroundColor: props.soft }]}>
        <Ionicons name={props.icon} size={20} color={props.tint} />
        <Text style={[styles.headTitle, { color: props.tint }]}>{props.title}</Text>
      </View>
      <View style={styles.body}>
        {props.lines.map((line, i) => (
          <View key={i} style={styles.row}>
            <View style={[styles.dot, { backgroundColor: props.tint }]} />
            <Text style={styles.line}>{line}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 14,
  },
  card: {
    borderRadius: T.radiusLg,
    borderWidth: 1,
    borderColor: T.border,
    backgroundColor: T.backgroundElevated,
    overflow: "hidden",
    ...Platform.select({
      ios: {
        shadowColor: T.shadow,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 1,
        shadowRadius: 10,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  head: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  headTitle: {
    fontSize: 15,
    fontWeight: "800",
    flex: 1,
  },
  body: {
    paddingHorizontal: 14,
    paddingBottom: 14,
    paddingTop: 4,
    gap: 10,
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 8,
    opacity: 0.85,
  },
  line: {
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
    color: T.text,
    lineHeight: 22,
  },
});
