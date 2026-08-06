import { router } from "expo-router";
import {
    collection,
    doc,
    getDoc,
    getDocs,
    orderBy,
    query
} from "firebase/firestore";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    ScrollView,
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
  alunosCount: number;
}

interface TurmaFrequencia extends Turma {
  percentual: number;
  totalChamadas: number;
}

interface PresencaPorDia {
  turmaId: string;
  turmaNome: string;
  cor: string;
  presentes: number;
  totalAlunos: number;
}

function formatarDataExibicao(dataISO: string) {
  const [ano, mes, dia] = dataISO.split("-");
  return `${dia}/${mes}/${ano}`;
}

export default function FrequenciaTurmasScreen() {
  const [turmasFrequencia, setTurmasFrequencia] = useState<TurmaFrequencia[]>([]);
  const [datasDisponiveis, setDatasDisponiveis] = useState<string[]>([]);
  const [dataSelecionada, setDataSelecionada] = useState<string | null>(null);
  const [presencasDoDia, setPresencasDoDia] = useState<PresencaPorDia[]>([]);
  const [loading, setLoading] = useState(true);
  const [carregandoDia, setCarregandoDia] = useState(false);

  useEffect(() => {
    (async () => {
      const turmasSnap = await getDocs(query(collection(db, "turmas"), orderBy("nome")));
      const turmas: Turma[] = turmasSnap.docs.map((d) => ({
        id: d.id,
        nome: d.data().nome,
        cor: d.data().cor,
        alunosCount: d.data().alunosCount || 0,
      }));

      const resultado: TurmaFrequencia[] = [];
      const datasSet = new Set<string>();

      for (const turma of turmas) {
        const chamadasSnap = await getDocs(collection(db, "turmas", turma.id, "chamadas"));
        const totalChamadas = chamadasSnap.size;
        let somaPresentes = 0;
        let somaTotal = 0;

        chamadasSnap.docs.forEach((chamadaDoc) => {
          const presencas = chamadaDoc.data().presencas || {};
          const dataChamada = chamadaDoc.data().data || chamadaDoc.id;
          datasSet.add(dataChamada);

          const valores = Object.values(presencas) as any[];
          somaTotal += valores.length;
          somaPresentes += valores.filter((v) => v.presente).length;
        });

        resultado.push({
          ...turma,
          totalChamadas,
          percentual: somaTotal > 0 ? Math.round((somaPresentes / somaTotal) * 100) : 0,
        });
      }

      resultado.sort((a, b) => b.percentual - a.percentual);
      setTurmasFrequencia(resultado);
      setDatasDisponiveis(Array.from(datasSet).sort().reverse());
      setLoading(false);
    })();
  }, []);

  async function selecionarDia(dataISO: string) {
    setDataSelecionada(dataISO);
    setCarregandoDia(true);

    const resultado: PresencaPorDia[] = [];
    for (const turma of turmasFrequencia) {
      const chamadaDoc = await getDoc(doc(db, "turmas", turma.id, "chamadas", dataISO));
      if (chamadaDoc.exists()) {
        const presencas = chamadaDoc.data().presencas || {};
        const valores = Object.values(presencas) as any[];
        resultado.push({
          turmaId: turma.id,
          turmaNome: turma.nome,
          cor: turma.cor,
          presentes: valores.filter((v) => v.presente).length,
          totalAlunos: valores.length,
        });
      }
    }
    setPresencasDoDia(resultado);
    setCarregandoDia(false);
  }

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  const turmaMaisAtiva = turmasFrequencia.find((t) => t.totalChamadas > 0);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.backLink}>← Voltar</Text>
      </TouchableOpacity>
      <Text style={styles.title}>Frequência de Turmas</Text>
      <Text style={styles.subtitle}>Visão geral e por dia específico</Text>

      {turmaMaisAtiva && (
        <View style={styles.destaqueBox}>
          <Text style={styles.destaqueLabel}>🏆 Turma mais ativa</Text>
          <Text style={styles.destaqueNome}>{turmaMaisAtiva.nome}</Text>
          <Text style={styles.destaquePercentual}>{turmaMaisAtiva.percentual}% de frequência</Text>
        </View>
      )}

      <Text style={styles.sectionTitle}>Frequência geral por turma</Text>
      {turmasFrequencia.map((turma) => (
        <View key={turma.id} style={styles.turmaCard}>
          <View style={styles.turmaHeader}>
            <Text style={styles.turmaNome}>{turma.nome}</Text>
            <Text style={styles.turmaPercentual}>{turma.percentual}%</Text>
          </View>
          <View style={styles.progressBarBg}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${turma.percentual}%`, backgroundColor: turma.cor || colors.primary },
              ]}
            />
          </View>
          <Text style={styles.turmaChamadas}>{turma.totalChamadas} chamadas registradas</Text>
        </View>
      ))}

      <Text style={styles.sectionTitle}>Consultar dia específico</Text>
      {datasDisponiveis.length === 0 ? (
        <Text style={styles.emptyText}>Nenhuma chamada registrada ainda.</Text>
      ) : (
        <FlatList
          data={datasDisponiveis}
          keyExtractor={(item) => item}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8, paddingBottom: 8 }}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.dataChip, dataSelecionada === item && styles.dataChipSelecionada]}
              onPress={() => selecionarDia(item)}
            >
              <Text
                style={[
                  styles.dataChipText,
                  dataSelecionada === item && styles.dataChipTextSelecionada,
                ]}
              >
                {formatarDataExibicao(item)}
              </Text>
            </TouchableOpacity>
          )}
        />
      )}

      {carregandoDia ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 20 }} />
      ) : (
        dataSelecionada && (
          <View style={{ marginTop: 16 }}>
            {presencasDoDia.length === 0 ? (
              <Text style={styles.emptyText}>Nenhuma turma teve chamada neste dia.</Text>
            ) : (
              presencasDoDia.map((p) => (
                <View key={p.turmaId} style={[styles.diaCard, { borderLeftColor: p.cor || colors.primary }]}>
                  <Text style={styles.diaTurmaNome}>{p.turmaNome}</Text>
                  <Text style={styles.diaResumo}>
                    {p.presentes} de {p.totalAlunos} alunos presentes
                  </Text>
                </View>
              ))
            )}
          </View>
        )
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  centered: { justifyContent: "center", alignItems: "center" },
  content: { padding: 20, paddingTop: 60, paddingBottom: 40 },
  backLink: { color: colors.primary, fontSize: 14, fontWeight: "600", marginBottom: 16 },
  title: { fontSize: 22, fontWeight: "700", color: colors.textPrimary, marginBottom: 4 },
  subtitle: { fontSize: 13, color: colors.textSecondary, marginBottom: 20 },
  destaqueBox: {
    backgroundColor: colors.primaryLight,
    borderRadius: 14,
    padding: 16,
    marginBottom: 24,
    alignItems: "center",
  },
  destaqueLabel: { fontSize: 12, color: colors.primary, fontWeight: "600", marginBottom: 4 },
  destaqueNome: { fontSize: 18, fontWeight: "700", color: colors.textPrimary, marginBottom: 2 },
  destaquePercentual: { fontSize: 13, color: colors.textSecondary },
  sectionTitle: { fontSize: 15, fontWeight: "700", color: colors.textPrimary, marginBottom: 12, marginTop: 8 },
  turmaCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  turmaHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  turmaNome: { fontSize: 14, fontWeight: "600", color: colors.textPrimary },
  turmaPercentual: { fontSize: 14, fontWeight: "700", color: colors.textPrimary },
  progressBarBg: {
    height: 8,
    backgroundColor: colors.border,
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 6,
  },
  progressBarFill: { height: "100%", borderRadius: 4 },
  turmaChamadas: { fontSize: 11, color: colors.textSecondary },
  emptyText: { color: colors.textSecondary, fontSize: 13, textAlign: "center", marginTop: 10 },
  dataChip: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  dataChipSelecionada: { backgroundColor: colors.primary, borderColor: colors.primary },
  dataChipText: { fontSize: 12, fontWeight: "600", color: colors.textSecondary },
  dataChipTextSelecionada: { color: "#ffffff" },
  diaCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 4,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  diaTurmaNome: { fontSize: 14, fontWeight: "700", color: colors.textPrimary, marginBottom: 2 },
  diaResumo: { fontSize: 12, color: colors.textSecondary },
});