import { router } from "expo-router";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { colors } from "../../../constants/theme";
import { db } from "../../../firebaseConfig";

interface Turma {
  id: string;
  nome: string;
  cor: string;
}

interface Aluno {
  id: string;
  nomeCrianca: string;
}

interface AlunoFrequencia extends Aluno {
  totalChamadas: number;
  totalPresencas: number;
  percentual: number;
}

export default function FrequenciaAlunosScreen() {
  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [turmaSelecionada, setTurmaSelecionada] = useState<Turma | null>(null);
  const [alunosFrequencia, setAlunosFrequencia] = useState<AlunoFrequencia[]>([]);
  const [loading, setLoading] = useState(true);
  const [carregandoFrequencia, setCarregandoFrequencia] = useState(false);

  useEffect(() => {
    (async () => {
      const q = query(collection(db, "turmas"), orderBy("nome"));
      const snapshot = await getDocs(q);
      const lista: Turma[] = snapshot.docs.map((d) => ({
        id: d.id,
        nome: d.data().nome,
        cor: d.data().cor,
      }));
      setTurmas(lista);
      setLoading(false);
    })();
  }, []);

  async function selecionarTurma(turma: Turma) {
    setTurmaSelecionada(turma);
    setCarregandoFrequencia(true);

    const alunosSnap = await getDocs(
      query(collection(db, "turmas", turma.id, "alunos"), orderBy("nomeCrianca"))
    );
    const alunos: Aluno[] = alunosSnap.docs.map((d) => ({
      id: d.id,
      nomeCrianca: d.data().nomeCrianca,
    }));

    const chamadasSnap = await getDocs(collection(db, "turmas", turma.id, "chamadas"));
    const totalChamadas = chamadasSnap.size;

    const presencasPorAluno: Record<string, number> = {};
    alunos.forEach((a) => (presencasPorAluno[a.id] = 0));

    chamadasSnap.docs.forEach((chamadaDoc) => {
      const presencas = chamadaDoc.data().presencas || {};
      Object.entries(presencas).forEach(([alunoId, info]: [string, any]) => {
        if (info.presente && presencasPorAluno[alunoId] !== undefined) {
          presencasPorAluno[alunoId]++;
        }
      });
    });

    const resultado: AlunoFrequencia[] = alunos.map((a) => {
      const totalPresencas = presencasPorAluno[a.id] || 0;
      return {
        ...a,
        totalChamadas,
        totalPresencas,
        percentual: totalChamadas > 0 ? Math.round((totalPresencas / totalChamadas) * 100) : 0,
      };
    });

    setAlunosFrequencia(resultado);
    setCarregandoFrequencia(false);
  }

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  if (!turmaSelecionada) {
    return (
      <View style={styles.container}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backLink}>← Voltar</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Frequência de Alunos</Text>
        <Text style={styles.subtitle}>Selecione uma turma</Text>

        <FlatList
          data={turmas}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={<Text style={styles.emptyText}>Nenhuma turma cadastrada.</Text>}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.turmaCard, { borderLeftColor: item.cor || colors.primary }]}
              onPress={() => selecionarTurma(item)}
            >
              <Text style={styles.turmaNome}>{item.nome}</Text>
            </TouchableOpacity>
          )}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => setTurmaSelecionada(null)}>
        <Text style={styles.backLink}>← Trocar turma</Text>
      </TouchableOpacity>
      <Text style={styles.title}>{turmaSelecionada.nome}</Text>
      <Text style={styles.subtitle}>Frequência individual dos alunos</Text>

      {carregandoFrequencia ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 30 }} />
      ) : (
        <FlatList
          data={alunosFrequencia}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 20 }}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              Nenhuma chamada registrada ainda para esta turma.
            </Text>
          }
          renderItem={({ item }) => (
            <View style={styles.alunoCard}>
              <View style={styles.alunoHeader}>
                <Text style={styles.alunoNome}>👤 {item.nomeCrianca}</Text>
                <Text style={styles.alunoPercentual}>{item.percentual}%</Text>
              </View>
              <View style={styles.progressBarBg}>
                <View style={[styles.progressBarFill, { width: `${item.percentual}%` }]} />
              </View>
              <Text style={styles.chamadasLabel}>
                {item.totalPresencas} de {item.totalChamadas} chamadas
              </Text>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 20, paddingTop: 60 },
  centered: { justifyContent: "center", alignItems: "center" },
  backLink: { color: colors.primary, fontSize: 14, fontWeight: "600", marginBottom: 16 },
  title: { fontSize: 22, fontWeight: "700", color: colors.textPrimary, marginBottom: 4 },
  subtitle: { fontSize: 13, color: colors.textSecondary, marginBottom: 20 },
  emptyText: { color: colors.textSecondary, fontSize: 14, textAlign: "center", marginTop: 30 },
  turmaCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 4,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  turmaNome: { fontSize: 15, fontWeight: "700", color: colors.textPrimary },
  alunoCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  alunoHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  alunoNome: { fontSize: 14, fontWeight: "600", color: colors.textPrimary },
  alunoPercentual: { fontSize: 14, fontWeight: "700", color: colors.primary },
  progressBarBg: {
    height: 6,
    backgroundColor: colors.border,
    borderRadius: 3,
    overflow: "hidden",
    marginBottom: 8,
  },
  progressBarFill: { height: "100%", backgroundColor: colors.primary, borderRadius: 3 },
  chamadasLabel: { fontSize: 11, color: colors.textSecondary },
});