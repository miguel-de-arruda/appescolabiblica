import { router } from "expo-router";
import { collection, doc, getDoc, getDocs } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { colors } from "../../constants/theme";
import { useAuth } from "../../contexts/AuthContext";
import { db } from "../../firebaseConfig";

const roleLabels: Record<string, string> = {
  admin: "Administrador",
  lider: "Líder",
  professor: "Professor",
};

interface TurmaResumo {
  id: string;
  nome: string;
  cor: string;
  alunosCount: number;
}

function getDataHoje() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

export default function HomeScreen() {
  const { userData, logout } = useAuth();

  const [turmas, setTurmas] = useState<TurmaResumo[]>([]);
  const [totalAlunos, setTotalAlunos] = useState(0);
  const [presentesHoje, setPresentesHoje] = useState(0);
  const [ausentesHoje, setAusentesHoje] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const turmasSnap = await getDocs(collection(db, "turmas"));
      const lista: TurmaResumo[] = turmasSnap.docs.map((d) => ({
        id: d.id,
        nome: d.data().nome,
        cor: d.data().cor,
        alunosCount: d.data().alunosCount || 0,
      }));

      const somaAlunos = lista.reduce((soma, t) => soma + t.alunosCount, 0);

      const dataHoje = getDataHoje();
      let presentes = 0;
      let ausentes = 0;

      for (const turma of lista) {
        const chamadaDoc = await getDoc(doc(db, "turmas", turma.id, "chamadas", dataHoje));
        if (chamadaDoc.exists()) {
          const presencas = chamadaDoc.data().presencas || {};
          const valores = Object.values(presencas) as any[];
          presentes += valores.filter((v) => v.presente).length;
          ausentes += valores.filter((v) => !v.presente).length;
        }
      }

      setTurmas(lista);
      setTotalAlunos(somaAlunos);
      setPresentesHoje(presentes);
      setAusentesHoje(ausentes);
      setLoading(false);
    })();
  }, []);

  async function handleLogout() {
    Alert.alert("Sair", "Deseja realmente sair da sua conta?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Sair",
        style: "destructive",
        onPress: async () => {
          await logout();
          router.replace("/");
        },
      },
    ]);
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Olá, {userData?.name?.split(" ")[0] || "usuário"} 👋</Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleBadgeText}>
              {userData ? roleLabels[userData.role] : ""}
            </Text>
          </View>
        </View>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Text style={styles.logoutText}>Sair</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 30 }} />
      ) : (
        <>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={[styles.statValue, { color: colors.primary }]}>{turmas.length}</Text>
              <Text style={styles.statLabel}>TURMAS</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={[styles.statValue, { color: "#3b82f6" }]}>{totalAlunos}</Text>
              <Text style={styles.statLabel}>ALUNOS</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={[styles.statValue, { color: "#22c55e" }]}>{presentesHoje}</Text>
              <Text style={styles.statLabel}>PRESENTES{"\n"}HOJE</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={[styles.statValue, { color: "#ef4444" }]}>{ausentesHoje}</Text>
              <Text style={styles.statLabel}>AUSENTES HOJE</Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Turmas cadastradas</Text>
          {turmas.length === 0 ? (
            <Text style={styles.emptyText}>Nenhuma turma cadastrada ainda.</Text>
          ) : (
            turmas.map((turma) => (
              <View key={turma.id} style={[styles.turmaCard, { borderLeftColor: turma.cor || colors.primary }]}>
                <Text style={styles.turmaNome}>{turma.nome}</Text>
                <Text style={styles.turmaAlunos}>{turma.alunosCount} alunos</Text>
              </View>
            ))
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingTop: 60, paddingBottom: 40 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 },
  greeting: { fontSize: 22, fontWeight: "700", color: colors.textPrimary, marginBottom: 8 },
  roleBadge: { backgroundColor: colors.primary, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4, alignSelf: "flex-start" },
  roleBadgeText: { color: "#ffffff", fontSize: 12, fontWeight: "600" },
  logoutButton: { borderWidth: 1, borderColor: colors.border, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8 },
  logoutText: { color: colors.textSecondary, fontSize: 13, fontWeight: "600" },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginBottom: 28 },
  statCard: {
    width: "47%",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingVertical: 20,
    alignItems: "center",
  },
  statValue: { fontSize: 30, fontWeight: "800", marginBottom: 6 },
  statLabel: { fontSize: 11, fontWeight: "600", color: colors.textSecondary, textAlign: "center" },
  sectionTitle: { fontSize: 15, fontWeight: "700", color: colors.textPrimary, marginBottom: 12 },
  emptyText: { color: colors.textSecondary, fontSize: 14, textAlign: "center", marginTop: 10 },
  turmaCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 4,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  turmaNome: { fontSize: 14, fontWeight: "700", color: colors.textPrimary },
  turmaAlunos: { fontSize: 12, color: colors.textSecondary },
});