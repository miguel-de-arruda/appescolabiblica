import { router, useLocalSearchParams } from "expo-router";
import { doc, getDoc } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { colors } from "../../../../constants/theme";
import { db } from "../../../../firebaseConfig";

interface Aluno {
  nomeCrianca: string;
  dataNascimento: string;
  responsavelNome: string;
  responsavelTelefone: string;
  observacoes: string;
}

interface Turma {
  nome: string;
}

export default function DetalheAlunoScreen() {
  const { turmaId, alunoId } = useLocalSearchParams<{ turmaId: string; alunoId: string }>();
  const [aluno, setAluno] = useState<Aluno | null>(null);
  const [turma, setTurma] = useState<Turma | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!turmaId || !alunoId) return;
    (async () => {
      const alunoDoc = await getDoc(doc(db, "turmas", turmaId, "alunos", alunoId));
      if (alunoDoc.exists()) {
        setAluno(alunoDoc.data() as Aluno);
      }
      const turmaDoc = await getDoc(doc(db, "turmas", turmaId));
      if (turmaDoc.exists()) {
        setTurma(turmaDoc.data() as Turma);
      }
      setLoading(false);
    })();
  }, [turmaId, alunoId]);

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

      <Text style={styles.title}>{aluno?.nomeCrianca}</Text>
      <Text style={styles.turmaLabel}>🏫 {turma?.nome}</Text>

      <View style={styles.infoCard}>
        <Text style={styles.infoLabel}>Data de nascimento</Text>
        <Text style={styles.infoValue}>{aluno?.dataNascimento || "Não informado"}</Text>
      </View>

      <Text style={styles.sectionLabel}>🎗️ Dados do Responsável</Text>

      <View style={styles.infoCard}>
        <Text style={styles.infoLabel}>Nome do responsável</Text>
        <Text style={styles.infoValue}>{aluno?.responsavelNome || "Não informado"}</Text>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoLabel}>Telefone</Text>
        <Text style={styles.infoValue}>{aluno?.responsavelTelefone || "Não informado"}</Text>
      </View>

      {!!aluno?.observacoes && (
        <View style={styles.infoCard}>
          <Text style={styles.infoLabel}>Observações</Text>
          <Text style={styles.infoValue}>{aluno.observacoes}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 20, paddingTop: 60 },
  centered: { justifyContent: "center", alignItems: "center" },
  backLink: { color: colors.primary, fontSize: 14, fontWeight: "600", marginBottom: 16 },
  title: { fontSize: 22, fontWeight: "700", color: colors.textPrimary, marginBottom: 4 },
  turmaLabel: { fontSize: 13, color: colors.textSecondary, marginBottom: 20 },
  sectionLabel: { fontSize: 14, fontWeight: "700", color: colors.textPrimary, marginTop: 12, marginBottom: 10 },
  infoCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  infoLabel: { fontSize: 11, fontWeight: "600", color: colors.textSecondary, marginBottom: 4 },
  infoValue: { fontSize: 15, color: colors.textPrimary },
});