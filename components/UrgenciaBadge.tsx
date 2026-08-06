import { StyleSheet, Text, View } from "react-native";
import { Urgencia, coresUrgencia, labelsUrgencia } from "../constants/urgency";

interface UrgenciaBadgeProps {
  urgencia?: Urgencia;
}

export default function UrgenciaBadge({ urgencia }: UrgenciaBadgeProps) {
  const nivel = urgencia || "baixa";
  return (
    <View style={[styles.badge, { backgroundColor: coresUrgencia[nivel] }]}>
      <Text style={styles.text}>{labelsUrgencia[nivel]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  text: { fontSize: 10, fontWeight: "700", color: "#ffffff" },
});