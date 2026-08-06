import { Href, router } from "expo-router";
import React from "react";
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { colors } from "../../../constants/theme";
import { useAuth } from "../../../contexts/AuthContext";

const opcoes: { rota: Href; icon: string; titulo: string; descricao: string }[] = [
  {
    rota: "/historico/frequencia-alunos",
    icon: "📊",
    titulo: "Frequência de Alunos",
    descricao: "Presença individual por turma e período",
  },
  {
    rota: "/historico/frequencia-turmas",
    icon: "🏫",
    titulo: "Frequência de Turmas",
    descricao: "Frequência geral e por dia de cada turma",
  },
  {
    rota: "/historico/lista-presencas",
    icon: "📋",
    titulo: "Lista de Presenças",
    descricao: "Consulte quem esteve presente em cada chamada",
  },
  {
    rota: "/historico/pedidos",
    icon: "📨",
    titulo: "Pedidos Enviados",
    descricao: "Aprovar ou rejeitar novos professores",
  },
];

export default function HistoricoScreen() {
  const { userData } = useAuth();
  const isProfessor = userData?.role === "professor";

  function handleOpen(rota: Href) {
    if (isProfessor) {
      Alert.alert(
        "Acesso restrito",
        "Você não tem permissão para essa área. Fale com um líder ou administrador."
      );
      return;
    }
    router.push(rota);
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Histórico</Text>
      <Text style={styles.subtitle}>Acompanhe frequência, desempenho e solicitações.</Text>

      {opcoes.map((opcao) => (
        <TouchableOpacity
          key={opcao.titulo}
          style={[styles.card, isProfessor && styles.cardBlocked]}
          onPress={() => handleOpen(opcao.rota)}
        >
          <Text style={styles.cardIcon}>{opcao.icon}</Text>
          <View style={styles.cardTextWrap}>
            <Text style={[styles.cardTitle, isProfessor && styles.cardTextBlocked]}>
              {opcao.titulo}
            </Text>
            <Text style={styles.cardDesc}>{opcao.descricao}</Text>
          </View>
          {isProfessor && <Text style={styles.lockIcon}>🔒</Text>}
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingTop: 60 },
  title: { fontSize: 24, fontWeight: "700", color: colors.textPrimary, marginBottom: 4 },
  subtitle: { fontSize: 13, color: colors.textSecondary, marginBottom: 24 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    position: "relative",
  },
  cardBlocked: { opacity: 0.5 },
  cardIcon: { fontSize: 28, marginRight: 14 },
  cardTextWrap: { flex: 1 },
  cardTitle: { color: colors.textPrimary, fontSize: 15, fontWeight: "700", marginBottom: 2 },
  cardTextBlocked: { color: colors.textMuted },
  cardDesc: { color: colors.textSecondary, fontSize: 12 },
  lockIcon: { fontSize: 14, marginLeft: 8 },
});