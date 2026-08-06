import { Stack } from "expo-router";
import { colors } from "../../../constants/theme";

export default function PresencaLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="[id]/index" />
      <Stack.Screen name="[id]/resumo" options={{ presentation: "modal" }} />
    </Stack>
  );
}