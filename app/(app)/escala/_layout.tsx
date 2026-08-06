import { Stack } from "expo-router";
import { colors } from "../../../constants/theme";

export default function EscalaLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="nova" options={{ presentation: "modal" }} />
    </Stack>
  );
}