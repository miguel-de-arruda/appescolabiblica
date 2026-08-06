import { router } from "expo-router";
import React from "react";
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { colors } from "../../../constants/theme";
import { useAuth } from "../../../contexts/AuthContext";

export default function HistoricoScreen() {
  const { userData } = useAuth();
  const isProfessor = userData?.role === "professor";

  function handleOpen(rota: string, label: string) {
    if (isProfessor) {
      Alert.alert(
        "Acesso restrito",
        "Você não tem permissão para essa área. Fale com um líder ou administrador."
      );
      return;
    }
    router.push(rota as any);
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Histórico</Text>
      <Text style={styles.subtitle}>Acompanhe frequência, desempenho e solicitações.</Text>

      <TouchableOpacity
        style={[styles.card, isProfessor && styles.cardBlocked]}
        onPress={() => handleOpen("/historico/frequencia-alunos", "Frequência de Alunos")}
      >
        <Text style={styles.cardIcon}>📊</Text>
        <View style={styles.cardTextWrap}>
          <Text style={[styles.cardTitle, isProfessor && styles.cardTextBlocked]}>
            Frequência de Alunos
          </Text>
          <Text style={styles.cardDesc}>Presença individual por turma e período</Text>
        </View>
        {isProfessor && <Text style={styles.lockIcon}>🔒</Text>}
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.card, isProfessor && styles.cardBlocked]}
        onPress={() => handleOpen("/historico/frequencia-turmas", "Frequência de Turmas")}
      >
        <Text style={styles.cardIcon}>🏫</Text>
        <View style={styles.cardTextWrap}>
          <Text style={[styles.cardTitle, isProfessor && styles.cardTextBlocked]}>
            Frequência de Turmas
          </Text>
          <Text style={styles.cardDesc}>Frequência geral e por dia de cada turma</Text>
        </View>
        {isProfessor && <Text style={styles.lockIcon}>🔒</Text>}
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.card, isProfessor && styles.cardBlocked]}
        onPress={() => handleOpen("/historico/lista-presencas", "Lista de Presenças")}
      >
        <Text style={styles.cardIcon}>📋</Text>
        <View style={styles.cardTextWrap}>
          <Text style={[styles.cardTitle, isProfessor && styles.cardTextBlocked]}>
            Lista de Presenças
          </Text>
          <Text style={styles.cardDesc}>Consulte quem esteve presente em cada chamada</Text>
        </View>
        {isProfessor && <Text style={styles.lockIcon}>🔒</Text>}
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.card, isProfessor && styles.cardBlocked]}
        onPress={() => handleOpen("/historico/pedidos", "Pedidos Enviados")}
      >
        <Text style={styles.cardIcon}>📨</Text>
        <View style={styles.cardTextWrap}>
          <Text style={[styles.cardTitle, isProfessor && styles.cardTextBlocked]}>
            Pedidos Enviados
          </Text>
          <Text style={styles.cardDesc}>Aprovar ou rejeitar novos professores</Text>
        </View>
        {isProfessor && <Text style={styles.lockIcon}>🔒</Text>}
      </TouchableOpacity>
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