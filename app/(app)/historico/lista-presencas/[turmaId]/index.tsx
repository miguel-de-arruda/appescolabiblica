import { router, useLocalSearchParams } from "expo-router";
import { collection, doc, getDoc, getDocs, orderBy, query } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { colors } from "../../../../../constants/theme";
import { formatarDataExibicao } from "../../../../../constants/date";
import { PresencaInfo, TurmaData } from "../../../../../constants/types";
import { db } from "../../../../../firebaseConfig";

interface DataChamada {
  data: string;
  totalPresentes: number;
  totalAlunos: number;
}

export default function DatasChamadaScreen() {
  const { turmaId } = useLocalSearchParams<{ turmaId: string }>();
  const [turma, setTurma] = useState<Pick<TurmaData, "nome"> | null>(null);
  const [datas, setDatas] = useState<DataChamada[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!turmaId) return;
    (async () => {
      const turmaDoc = await getDoc(doc(db, "turmas", turmaId));
      if (turmaDoc.exists()) {
        setTurma(turmaDoc.data() as Pick<TurmaData, "nome">);
      }

      const chamadasSnap = await getDocs(
        query(collection(db, "turmas", turmaId, "chamadas"), orderBy("data", "desc"))
      );

      const lista: DataChamada[] = chamadasSnap.docs.map((d) => {
        const presencas = (d.data().presencas || {}) as Record<string, PresencaInfo>;
        const valores = Object.values(presencas);
        return {
          data: d.data().data || d.id,
          totalPresentes: valores.filter((v) => v.presente).length,
          totalAlunos: valores.length,
        };
      });

      setDatas(lista);
      setLoading(false);
    })();
  }, [turmaId]);

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.backLink}>← Voltar</Text>
      </TouchableOpacity>
      <Text style={styles.title}>{turma?.nome}</Text>
      <Text style={styles.subtitle}>Selecione uma data</Text>

      <FlatList
        data={datas}
        keyExtractor={(item) => item.data}
        contentContainerStyle={{ paddingBottom: 20 }}
        ListEmptyComponent={<Text style={styles.emptyText}>Nenhuma chamada registrada ainda.</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.dataCard}
            onPress={() => router.push(`/historico/lista-presencas/${turmaId}/${item.data}`)}
          >
            <Text style={styles.dataTexto}>📅 {formatarDataExibicao(item.data)}</Text>
            <Text style={styles.dataResumo}>
              {item.totalPresentes} de {item.totalAlunos} presentes
            </Text>
          </TouchableOpacity>
        )}
      />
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
  dataCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  dataTexto: { fontSize: 15, fontWeight: "700", color: colors.textPrimary, marginBottom: 4 },
  dataResumo: { fontSize: 12, color: colors.textSecondary },
});