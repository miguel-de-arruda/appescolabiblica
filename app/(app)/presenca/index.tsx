import { router } from "expo-router";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { colors } from "../../../constants/theme";
import { db } from "../../../firebaseConfig";

interface Turma {
  id: string;
  nome: string;
  professorResponsavel: string;
  sala: string;
  horario: string;
  cor: string;
  alunosCount: number;
}

export default function PresencaListScreen() {
  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, "turmas"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const lista: Turma[] = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...(doc.data() as Omit<Turma, "id">),
        }));
        setTurmas(lista);
        setLoading(false);
      },
      () => setLoading(false)
    );
    return unsubscribe;
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Presença</Text>
      <Text style={styles.subtitle}>Selecione uma turma para fazer a chamada</Text>

      {!loading && turmas.length === 0 && (
        <Text style={styles.emptyText}>
          Nenhuma turma cadastrada ainda. Crie uma turma na aba Turmas primeiro.
        </Text>
      )}

      <FlatList
        data={turmas}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 20 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.card, { borderLeftColor: item.cor || colors.primary }]}
            onPress={() => router.push(`/presenca/${item.id}`)}
          >
            <Text style={styles.cardTitle}>{item.nome}</Text>
            <Text style={styles.cardSub}>👤 {item.professorResponsavel || "Sem professor"}</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{item.alunosCount || 0} alunos</Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 20, paddingTop: 60 },
  title: { fontSize: 24, fontWeight: "700", color: colors.textPrimary, marginBottom: 4 },
  subtitle: { fontSize: 13, color: colors.textSecondary, marginBottom: 20 },
  emptyText: { color: colors.textSecondary, fontSize: 14, textAlign: "center", marginTop: 40 },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 4,
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
  },
  cardTitle: { fontSize: 16, fontWeight: "700", color: colors.textPrimary, marginBottom: 4 },
  cardSub: { fontSize: 12, color: colors.textSecondary, marginBottom: 2 },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: colors.primaryLight,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginTop: 6,
  },
  badgeText: { fontSize: 11, fontWeight: "600", color: colors.primary },
});