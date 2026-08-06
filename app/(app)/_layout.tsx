import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import type { ComponentProps } from "react";
import { colors } from "../../constants/theme";

type IconName = ComponentProps<typeof Ionicons>["name"];

const tabIcons: Record<string, IconName> = {
  index: "home",
  turmas: "school",
  alunos: "people",
  agenda: "calendar",
  escala: "clipboard",
  presenca: "checkmark-circle",
  historico: "stats-chart",
};

function TabIcon({ name, color, size }: { name: string; color: string; size: number }) {
  return <Ionicons name={tabIcons[name] ?? "ellipse"} size={size} color={color} />;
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
        options={{
          title: "Início",
          tabBarIcon: ({ color, size }) => <TabIcon name="index" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="turmas"
        options={{
          title: "Turmas",
          tabBarIcon: ({ color, size }) => <TabIcon name="turmas" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="alunos"
        options={{
          title: "Alunos",
          tabBarIcon: ({ color, size }) => <TabIcon name="alunos" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="agenda"
        options={{
          title: "Agenda",
          tabBarIcon: ({ color, size }) => <TabIcon name="agenda" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="escala"
        options={{
          title: "Escala",
          tabBarIcon: ({ color, size }) => <TabIcon name="escala" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="presenca"
        options={{
          title: "Presença",
          tabBarIcon: ({ color, size }) => <TabIcon name="presenca" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="historico"
        options={{
          title: "Histórico",
          tabBarIcon: ({ color, size }) => <TabIcon name="historico" color={color} size={size} />,
        }}
      />
    </Tabs>
  );
}