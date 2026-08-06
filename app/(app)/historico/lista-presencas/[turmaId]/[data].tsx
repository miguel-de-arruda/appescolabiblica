import { router, useLocalSearchParams } from "expo-router";
import { collection, doc, getDoc, getDocs } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { colors } from "../../../../../constants/theme";
import { formatarDataExibicao } from "../../../../../constants/date";
import { PresencaInfo, TurmaData } from "../../../../../constants/types";
import { db } from "../../../../../firebaseConfig";

interface AlunoStatus {
  id: string;
  nomeCrianca: string;
  presente: boolean;
  motivo?: string;
}

export default function DetalheChamadaScreen() {
  const { turmaId, data } = useLocalSearchParams<{ turmaId: string; data: string }>();
  const [turma, setTurma] = useState<Pick<TurmaData, "nome"> | null>(null);
  const [alunos, setAlunos] = useState<AlunoStatus[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!turmaId || !data) return;
    (async () => {
      const turmaDoc = await getDoc(doc(db, "turmas", turmaId));
      if (turmaDoc.exists()) {
        setTurma(turmaDoc.data() as Pick<TurmaData, "nome">);
      }

      const alunosSnap = await getDocs(collection(db, "turmas", turmaId, "alunos"));
      const nomesPorId: Record<string, string> = {};
      alunosSnap.docs.forEach((d) => {
        nomesPorId[d.id] = d.data().nomeCrianca;
      });

      const chamadaDoc = await getDoc(doc(db, "turmas", turmaId, "chamadas", data));
      if (chamadaDoc.exists()) {
        const presencas = (chamadaDoc.data().presencas || {}) as Record<string, PresencaInfo>;
        const lista: AlunoStatus[] = Object.entries(presencas).map(([alunoId, info]) => ({
          id: alunoId,
          nomeCrianca: nomesPorId[alunoId] || "Aluno",
          presente: info.presente,
          motivo: info.motivo,
        }));
        lista.sort((a, b) => a.nomeCrianca.localeCompare(b.nomeCrianca));
        setAlunos(lista);
      }

      setLoading(false);
    })();
  }, [turmaId, data]);

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  const presentes = alunos.filter((a) => a.presente);
  const faltosos = alunos.filter((a) => !a.presente);

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.backLink}>← Voltar</Text>
      </TouchableOpacity>
      <Text style={styles.title}>{turma?.nome}</Text>
      <Text style={styles.subtitle}>📅 {data ? formatarDataExibicao(data) : ""}</Text>

      <View style={styles.resumoRow}>
        <Text style={styles.resumoPresentes}>✅ {presentes.length} presentes</Text>
        <Text style={styles.resumoFaltosos}>❌ {faltosos.length} faltosos</Text>
      </View>

      <FlatList
        data={alunos}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 20 }}
        ListEmptyComponent={<Text style={styles.emptyText}>Nenhum registro encontrado.</Text>}
        renderItem={({ item }) => (
          <View
            style={[
              styles.alunoCard,
              item.presente ? styles.alunoCardPresente : styles.alunoCardFalta,
            ]}
          >
            <Text style={styles.alunoNome}>👤 {item.nomeCrianca}</Text>
            <Text style={item.presente ? styles.statusPresente : styles.statusFalta}>
              {item.presente ? "✅ Presente" : `❌ Falta${item.motivo ? ` • ${item.motivo}` : ""}`}
            </Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 20, paddingTop: 60 },
  centered: { justifyContent: "center", alignItems: "center" },
  backLink: { color: colors.primary, fontSize: 14, fontWeight: "600", marginBottom: 16 },
  title: { fontSize: 22, fontWeight: "700", color: colors.textPrimary, marginBottom: 2 },
  subtitle: { fontSize: 13, color: colors.textSecondary, marginBottom: 16 },
  resumoRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 16 },
  resumoPresentes: { fontSize: 13, fontWeight: "600", color: "#22c55e" },
  resumoFaltosos: { fontSize: 13, fontWeight: "600", color: "#ef4444" },
  emptyText: { color: colors.textSecondary, fontSize: 14, textAlign: "center", marginTop: 30 },
  alunoCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1.5,
  },
  alunoCardPresente: { backgroundColor: "#f0fdf4", borderColor: "#22c55e" },
  alunoCardFalta: { backgroundColor: "#fef2f2", borderColor: "#ef4444" },
  alunoNome: { fontSize: 14, fontWeight: "600", color: colors.textPrimary },
  statusPresente: { color: "#22c55e", fontSize: 12, fontWeight: "700" },
  statusFalta: { color: "#ef4444", fontSize: 12, fontWeight: "700" },
});