import { router } from "expo-router";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import {
    Alert,
    FlatList,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { colors } from "../../../constants/theme";
import { useAuth } from "../../../contexts/AuthContext";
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

export default function TurmasListScreen() {
  const { userData } = useAuth();
  const isProfessor = userData?.role === "professor";

  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [busca, setBusca] = useState("");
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
      (error) => {
        console.error(error);
        setLoading(false);
      }
    );
    return unsubscribe;
  }, []);

  function handleAdd() {
    if (isProfessor) {
      Alert.alert(
        "Acesso restrito",
        "Você não tem permissão para essa ação. Fale com um líder ou administrador."
      );
      return;
    }
    router.push("/turmas/nova");
  }

  const turmasFiltradas = turmas.filter((t) =>
    t.nome.toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Turmas</Text>
        <TouchableOpacity
          style={[styles.addButton, isProfessor && styles.addButtonBlocked]}
          onPress={handleAdd}
        >
          <Text style={styles.addButtonText}>{isProfessor ? "🔒" : "+"}</Text>
        </TouchableOpacity>
      </View>

      <TextInput
        style={styles.search}
        placeholder="Buscar turma..."
        placeholderTextColor={colors.textMuted}
        value={busca}
        onChangeText={setBusca}
      />

      {!loading && turmasFiltradas.length === 0 && (
        <Text style={styles.emptyText}>Nenhuma turma cadastrada ainda.</Text>
      )}

      <FlatList
        data={turmasFiltradas}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 20 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.card, { borderLeftColor: item.cor || colors.primary }]}
            onPress={() => router.push(`/turmas/${item.id}`)}
          >
            <Text style={styles.cardTitle}>{item.nome}</Text>
            <Text style={styles.cardSub}>👤 {item.professorResponsavel || "Sem professor"}</Text>
            <Text style={styles.cardSub}>
              📍 {item.sala || "Sem sala"} {item.horario ? `• 🕐 ${item.horario}` : ""}
            </Text>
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
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  title: { fontSize: 24, fontWeight: "700", color: colors.textPrimary },
  addButton: {
    backgroundColor: colors.primary,
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  addButtonBlocked: { backgroundColor: colors.border },
  addButtonText: { color: "#ffffff", fontSize: 20, fontWeight: "700" },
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