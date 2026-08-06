import { Stack } from "expo-router";
import { colors } from "../../../constants/theme";

export default function HistoricoLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="frequencia-alunos" />
      <Stack.Screen name="frequencia-turmas" />
      <Stack.Screen name="pedidos" />
      <Stack.Screen name="lista-presencas/index" />
      <Stack.Screen name="lista-presencas/[turmaId]/index" />
      <Stack.Screen name="lista-presencas/[turmaId]/[data]" />
    </Stack>
  );
}