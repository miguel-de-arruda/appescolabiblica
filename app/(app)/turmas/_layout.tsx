import { Stack } from "expo-router";
import { colors } from "../../../constants/theme";

export default function TurmasLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="nova" options={{ presentation: "modal" }} />
      <Stack.Screen name="[id]/index" />
      <Stack.Screen name="[id]/editar" options={{ presentation: "modal" }} />
      <Stack.Screen name="[id]/novo-aluno" options={{ presentation: "modal" }} />
    </Stack>
  );
}