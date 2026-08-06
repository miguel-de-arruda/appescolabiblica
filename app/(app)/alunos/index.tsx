import { router } from "expo-router";
import { collectionGroup, doc, getDoc, getDocs, orderBy, query } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { colors } from "../../../constants/theme";
import { db } from "../../../firebaseConfig";

interface AlunoComTurma {
  id: string;
  nomeCrianca: string;
  turmaId: string;
  turmaNome: string;
  turmaCor: string;
}

export default function AlunosListScreen() {
  const [alunos, setAlunos] = useState<AlunoComTurma[]>([]);
  const [busca, setBusca] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const q = query(collectionGroup(db, "alunos"), orderBy("nomeCrianca"));
      const snapshot = await getDocs(q);

      const turmaNomesCache: Record<string, { nome: string; cor: string }> = {};

      const lista: AlunoComTurma[] = [];
      for (const docSnap of snapshot.docs) {
        const turmaId = docSnap.ref.parent.parent?.id || "";
        if (!turmaId) continue;

        if (!turmaNomesCache[turmaId]) {
          const turmaDoc = await getDoc(doc(db, "turmas", turmaId));
          turmaNomesCache[turmaId] = {
            nome: turmaDoc.exists() ? turmaDoc.data().nome : "Sem turma",
            cor: turmaDoc.exists() ? turmaDoc.data().cor : colors.primary,
          };
        }

        lista.push({
          id: docSnap.id,
          nomeCrianca: docSnap.data().nomeCrianca,
          turmaId,
          turmaNome: turmaNomesCache[turmaId].nome,
          turmaCor: turmaNomesCache[turmaId].cor,
        });
      }

      setAlunos(lista);
      setLoading(false);
    })();
  }, []);

  const alunosFiltrados = alunos.filter((a) =>
    a.nomeCrianca.toLowerCase().includes(busca.toLowerCase())
  );

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Alunos</Text>
      <Text style={styles.subtitle}>{alunos.length} alunos cadastrados</Text>

      <TextInput
        style={styles.search}
        placeholder="Buscar aluno..."
        placeholderTextColor={colors.textMuted}
        value={busca}
        onChangeText={setBusca}
      />

      <FlatList
        data={alunosFiltrados}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 20 }}
        ListEmptyComponent={<Text style={styles.emptyText}>Nenhum aluno encontrado.</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.card, { borderLeftColor: item.turmaCor || colors.primary }]}
            onPress={() => router.push(`/alunos/${item.turmaId}/${item.id}`)}
          >
            <Text style={styles.alunoNome}>👤 {item.nomeCrianca}</Text>
            <Text style={styles.turmaNome}>🏫 {item.turmaNome}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 20, paddingTop: 60 },
  centered: { justifyContent: "center", alignItems: "center" },
  title: { fontSize: 24, fontWeight: "700", color: colors.textPrimary, marginBottom: 4 },
  subtitle: { fontSize: 13, color: colors.textSecondary, marginBottom: 16 },
  search: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: colors.textPrimary,
    fontSize: 14,
    marginBottom: 16,
  },
  emptyText: { color: colors.textSecondary, fontSize: 14, textAlign: "center", marginTop: 40 },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 4,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  alunoNome: { fontSize: 15, fontWeight: "700", color: colors.textPrimary, marginBottom: 4 },
  turmaNome: { fontSize: 12, color: colors.textSecondary },
});