import { router, useLocalSearchParams } from "expo-router";
import {
  collection,
  deleteDoc,
  doc,
  increment,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
} from "firebase/firestore";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { colors } from "../../../../constants/theme";
import { useAuth } from "../../../../contexts/AuthContext";
import { db } from "../../../../firebaseConfig";

interface Turma {
  nome: string;
  professorResponsavel: string;
  sala: string;
  horario: string;
  cor: string;
}

interface Aluno {
  id: string;
  nomeCrianca: string;
  responsavelTelefone: string;
}

export default function TurmaDetalheScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { userData } = useAuth();
  const isProfessor = userData?.role === "professor";

  const [turma, setTurma] = useState<Turma | null>(null);
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const unsubTurma = onSnapshot(doc(db, "turmas", id), (docSnap) => {
      if (docSnap.exists()) {
        setTurma(docSnap.data() as Turma);
      }
      setLoading(false);
    });

    const q = query(collection(db, "turmas", id, "alunos"), orderBy("nomeCrianca"));
    const unsubAlunos = onSnapshot(q, (snapshot) => {
      const lista: Aluno[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Aluno, "id">),
      }));
      setAlunos(lista);
    });

    return () => {
      unsubTurma();
      unsubAlunos();
    };
  }, [id]);

  function handleAddAluno() {
    if (isProfessor) {
      Alert.alert(
        "Acesso restrito",
        "Você não tem permissão para essa ação. Fale com um líder ou administrador."
      );
      return;
    }
    router.push(`/turmas/${id}/novo-aluno`);
  }

  function handleEditar() {
    if (isProfessor) {
      Alert.alert(
        "Acesso restrito",
        "Você não tem permissão para essa ação. Fale com um líder ou administrador."
      );
      return;
    }
    router.push(`/turmas/${id}/editar`);
  }

  function handleExcluirAluno(alunoId: string, nomeCrianca: string) {
    if (isProfessor) {
      Alert.alert(
        "Acesso restrito",
        "Você não tem permissão para essa ação. Fale com um líder ou administrador."
      );
      return;
    }
    Alert.alert("Remover aluno", `Deseja remover "${nomeCrianca}" desta turma?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Remover",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteDoc(doc(db, "turmas", id, "alunos", alunoId));
            await updateDoc(doc(db, "turmas", id), {
              alunosCount: increment(-1),
            });
          } catch (error: any) {
            Alert.alert("Erro", error.message || "Não foi possível remover.");
          }
        },
      },
    ]);
  }

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backLink}>← Voltar</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={handleEditar}>
          <Text style={styles.editLink}>{isProfessor ? "🔒 Editar" : "✏️ Editar"}</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.title}>{turma?.nome}</Text>
      <Text style={styles.subtitle}>
        📍 {turma?.sala || "Sem sala"} {turma?.horario ? `• 🕐 ${turma.horario}` : ""}
      </Text>
      {!!turma?.professorResponsavel && (
        <Text style={styles.professor}>👤 {turma.professorResponsavel}</Text>
      )}

      <View style={styles.alunosHeader}>
        <Text style={styles.alunosCount}>Alunos ({alunos.length})</Text>
        <TouchableOpacity onPress={handleAddAluno}>
          <Text style={styles.addLink}>{isProfessor ? "🔒 + Adicionar" : "+ Adicionar"}</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={alunos}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 20 }}
        ListEmptyComponent={<Text style={styles.emptyText}>Nenhum aluno cadastrado ainda.</Text>}
        renderItem={({ item }) => (
          <View style={styles.alunoCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.alunoNome}>👤 {item.nomeCrianca}</Text>
              {!!item.responsavelTelefone && (
                <Text style={styles.alunoTelefone}>📱 {item.responsavelTelefone}</Text>
              )}
            </View>
            <TouchableOpacity
              onPress={() => handleExcluirAluno(item.id, item.nomeCrianca)}
              style={styles.deleteButton}
            >
              <Text style={styles.deleteButtonText}>🗑️</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 20, paddingTop: 60 },
  centered: { justifyContent: "center", alignItems: "center" },
  topBar: { flexDirection: "row", justifyContent: "space-between", marginBottom: 16 },
  backLink: { color: colors.primary, fontSize: 14, fontWeight: "600" },
  editLink: { color: colors.primary, fontSize: 14, fontWeight: "600" },
  title: { fontSize: 22, fontWeight: "700", color: colors.textPrimary, marginBottom: 4 },
  subtitle: { fontSize: 13, color: colors.textSecondary, marginBottom: 2 },
  professor: { fontSize: 13, color: colors.textSecondary, marginBottom: 16 },
  alunosHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    marginTop: 8,
  },
  alunosCount: { fontSize: 15, fontWeight: "700", color: colors.textPrimary },
  addLink: { color: colors.primary, fontSize: 13, fontWeight: "700" },
  alunoCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  alunoNome: { fontSize: 14, fontWeight: "600", color: colors.textPrimary, marginBottom: 4 },
  alunoTelefone: { fontSize: 12, color: colors.textSecondary },
  deleteButton: { paddingHorizontal: 8, paddingVertical: 4 },
  deleteButtonText: { fontSize: 18 },
  emptyText: { color: colors.textSecondary, fontSize: 14, textAlign: "center", marginTop: 30 },
});