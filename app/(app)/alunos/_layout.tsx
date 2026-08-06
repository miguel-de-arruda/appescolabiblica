import { Stack } from "expo-router";
import { colors } from "../../../constants/theme";

export default function AlunosLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="[turmaId]/[alunoId]" options={{ presentation: "modal" }} />
    </Stack>
  );
}