import { router } from "expo-router";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { colors } from "../../../../constants/theme";
import { db } from "../../../../firebaseConfig";

interface Turma {
  id: string;
  nome: string;
  cor: string;
}

export default function ListaPresencasScreen() {
  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [loading, setLoading] = useState(true);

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
      <Text style={styles.title}>Lista de Presenças</Text>
      <Text style={styles.subtitle}>Selecione uma turma</Text>

      <FlatList
        data={turmas}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 20 }}
        ListEmptyComponent={<Text style={styles.emptyText}>Nenhuma turma cadastrada.</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.turmaCard, { borderLeftColor: item.cor || colors.primary }]}
            onPress={() => router.push(`/historico/lista-presencas/${item.id}`)}
          >
            <Text style={styles.turmaNome}>{item.nome}</Text>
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
});