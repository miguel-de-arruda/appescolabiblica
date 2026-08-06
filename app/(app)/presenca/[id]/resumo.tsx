import { router, useLocalSearchParams } from "expo-router";
import { collection, doc, getDoc, getDocs } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { colors } from "../../../../constants/theme";
import { db } from "../../../../firebaseConfig";

interface Turma {
  nome: string;
}

interface AlunoResumo {
  id: string;
  nomeCrianca: string;
  motivo: string;
}

function formatarDataExibicao(dataISO: string) {
  const [ano, mes, dia] = dataISO.split("-");
  return `${dia}/${mes}/${ano}`;
}

export default function ResumoChamadaScreen() {
  const { id, data } = useLocalSearchParams<{ id: string; data: string }>();

  const [turma, setTurma] = useState<Turma | null>(null);
  const [ausentes, setAusentes] = useState<AlunoResumo[]>([]);
  const [totalPresentes, setTotalPresentes] = useState(0);
  const [totalAlunos, setTotalAlunos] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id || !data) return;

    (async () => {
      const turmaDoc = await getDoc(doc(db, "turmas", id));
      if (turmaDoc.exists()) {
        setTurma(turmaDoc.data() as Turma);
      }

      const chamadaDoc = await getDoc(doc(db, "turmas", id, "chamadas", data));
      const alunosSnap = await getDocs(collection(db, "turmas", id, "alunos"));

      const nomesPorId: Record<string, string> = {};
      alunosSnap.docs.forEach((d) => {
        nomesPorId[d.id] = d.data().nomeCrianca;
      });

      setTotalAlunos(alunosSnap.size);

      if (chamadaDoc.exists()) {
        const presencas = chamadaDoc.data().presencas || {};
        const listaAusentes: AlunoResumo[] = [];
        let presentesCount = 0;

        Object.entries(presencas).forEach(([alunoId, info]: [string, any]) => {
          if (info.presente) {
            presentesCount++;
          } else {
            listaAusentes.push({
              id: alunoId,
              nomeCrianca: nomesPorId[alunoId] || "Aluno",
              motivo: info.motivo || "",
            });
          }
        });

        setTotalPresentes(presentesCount);
        setAusentes(listaAusentes);
      }

      setLoading(false);
    })();
  }, [id, data]);

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  const percentual = totalAlunos > 0 ? Math.round((totalPresentes / totalAlunos) * 100) : 0;

  return (
    <View style={styles.container}>
      <View style={styles.iconWrap}>
        <Text style={styles.iconCheck}>✅</Text>
      </View>
      <Text style={styles.title}>Presença Registrada!</Text>
      <Text style={styles.subtitle}>
        {turma?.nome} • {data ? formatarDataExibicao(data) : ""}
      </Text>

      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statValuePresente}>{totalPresentes}</Text>
          <Text style={styles.statLabel}>Presentes</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statValueAusente}>{ausentes.length}</Text>
          <Text style={styles.statLabel}>Ausentes</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statValuePercentual}>{percentual}%</Text>
          <Text style={styles.statLabel}>Frequência</Text>
        </View>
      </View>

      {ausentes.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Ausentes do dia</Text>
          <FlatList
            data={ausentes}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ paddingBottom: 20 }}
            renderItem={({ item }) => (
              <View style={styles.ausenteCard}>
                <Text style={styles.ausenteNome}>👤 {item.nomeCrianca}</Text>
                {!!item.motivo && <Text style={styles.ausenteMotivo}>{item.motivo}</Text>}
              </View>
            )}
          />
        </>
      )}

      <TouchableOpacity style={styles.voltarButton} onPress={() => router.replace("/presenca")}>
        <Text style={styles.voltarButtonText}>VOLTAR ÀS TURMAS</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 20, paddingTop: 60 },
  centered: { justifyContent: "center", alignItems: "center" },
  iconWrap: { alignItems: "center", marginBottom: 12 },
  iconCheck: { fontSize: 48 },
  title: { fontSize: 22, fontWeight: "700", color: colors.textPrimary, textAlign: "center", marginBottom: 4 },
  subtitle: { fontSize: 13, color: colors.textSecondary, textAlign: "center", marginBottom: 24 },
  statsRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 24, gap: 10 },
  statBox: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
  },
  statValuePresente: { fontSize: 22, fontWeight: "700", color: "#22c55e" },
  statValueAusente: { fontSize: 22, fontWeight: "700", color: "#ef4444" },
  statValuePercentual: { fontSize: 22, fontWeight: "700", color: colors.primary },
  statLabel: { fontSize: 11, color: colors.textSecondary, marginTop: 4 },
  sectionTitle: { fontSize: 14, fontWeight: "700", color: colors.textPrimary, marginBottom: 10 },
  ausenteCard: {
    backgroundColor: "#fef2f2",
    borderWidth: 1,
    borderColor: "#fecaca",
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
  },
  ausenteNome: { fontSize: 13, fontWeight: "600", color: colors.textPrimary, marginBottom: 2 },
  ausenteMotivo: { fontSize: 12, color: "#ef4444" },
  voltarButton: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: "auto",
  },
  voltarButtonText: { color: "#ffffff", fontSize: 15, fontWeight: "700" },
});