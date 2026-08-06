import { Tabs } from "expo-router";
import { Text } from "react-native";
import { colors } from "../../constants/theme";

function TabIcon({ icon }: { icon: string }) {
  return <Text style={{ fontSize: 18 }}>{icon}</Text>;
}

export default function AppLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.tabBarActive,
        tabBarInactiveTintColor: colors.tabBarInactive,
        tabBarStyle: {
          backgroundColor: colors.tabBarBackground,
          borderTopColor: colors.tabBarBorder,
          height: 60,
          paddingBottom: 6,
          paddingTop: 6,
        },
        tabBarLabelStyle: { fontSize: 9, fontWeight: "600" },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: "Início", tabBarIcon: () => <TabIcon icon="🏠" /> }}
      />
      <Tabs.Screen
        name="turmas"
        options={{ title: "Turmas", tabBarIcon: () => <TabIcon icon="📋" /> }}
      />
      <Tabs.Screen
        name="alunos"
        options={{ title: "Alunos", tabBarIcon: () => <TabIcon icon="🧒" /> }}
      />
      <Tabs.Screen
        name="agenda"
        options={{ title: "Agenda", tabBarIcon: () => <TabIcon icon="📅" /> }}
      />
      <Tabs.Screen
        name="escala"
        options={{ title: "Escala", tabBarIcon: () => <TabIcon icon="👥" /> }}
      />
      <Tabs.Screen
        name="presenca"
        options={{ title: "Presença", tabBarIcon: () => <TabIcon icon="✅" /> }}
      />
      <Tabs.Screen
        name="historico"
        options={{ title: "Histórico", tabBarIcon: () => <TabIcon icon="📊" /> }}
      />
    </Tabs>
  );
}