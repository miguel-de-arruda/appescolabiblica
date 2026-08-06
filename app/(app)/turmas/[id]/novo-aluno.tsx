import { router, useLocalSearchParams } from "expo-router";
import {
    addDoc,
    collection,
    doc,
    increment,
    serverTimestamp,
    updateDoc,
} from "firebase/firestore";
import React, { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { colors } from "../../../../constants/theme";
import { db } from "../../../../firebaseConfig";

export default function NovoAlunoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const [nomeCrianca, setNomeCrianca] = useState("");
  const [dataNascimento, setDataNascimento] = useState("");
  const [nomeResponsavel, setNomeResponsavel] = useState("");
  const [telefoneResponsavel, setTelefoneResponsavel] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [salvando, setSalvando] = useState(false);

  async function handleSalvar() {
    if (!nomeCrianca.trim() || !nomeResponsavel.trim() || !telefoneResponsavel.trim()) {
      Alert.alert("Atenção", "Preencha nome da criança, nome e telefone do responsável.");
      return;
    }
    if (!id) return;

    setSalvando(true);
    try {
      await addDoc(collection(db, "turmas", id, "alunos"), {
        nomeCrianca: nomeCrianca.trim(),
        dataNascimento: dataNascimento.trim(),
        responsavelNome: nomeResponsavel.trim(),
        responsavelTelefone: telefoneResponsavel.trim(),
        observacoes: observacoes.trim(),
        createdAt: serverTimestamp(),
      });

      await updateDoc(doc(db, "turmas", id), {
        alunosCount: increment(1),
      });

      router.back();
    } catch (error: any) {
      Alert.alert("Erro ao salvar", error.message || "Tente novamente.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backLink}>← Voltar</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleSalvar} disabled={salvando}>
            {salvando ? (
              <ActivityIndicator color={colors.primary} />
            ) : (
              <Text style={styles.saveLink}>Salvar</Text>
            )}
          </TouchableOpacity>
        </View>

        <Text style={styles.title}>Novo Aluno</Text>

        <Text style={styles.label}>Nome da criança *</Text>
        <TextInput
          style={styles.input}
          placeholder="Nome completo"
          placeholderTextColor={colors.textMuted}
          value={nomeCrianca}
          onChangeText={setNomeCrianca}
        />

        <Text style={styles.label}>Data de nascimento</Text>
        <TextInput
          style={styles.input}
          placeholder="DD/MM/AAAA"
          placeholderTextColor={colors.textMuted}
          value={dataNascimento}
          onChangeText={setDataNascimento}
        />

        <Text style={styles.sectionLabel}>🎗️ Dados do Responsável</Text>

        <Text style={styles.label}>Nome do responsável *</Text>
        <TextInput
          style={styles.input}
          placeholder="Nome completo"
          placeholderTextColor={colors.textMuted}
          value={nomeResponsavel}
          onChangeText={setNomeResponsavel}
        />

        <Text style={styles.label}>Telefone *</Text>
        <TextInput
          style={styles.input}
          placeholder="(XX) XXXXX-XXXX"
          placeholderTextColor={colors.textMuted}
          value={telefoneResponsavel}
          onChangeText={setTelefoneResponsavel}
          keyboardType="phone-pad"
        />

        <Text style={styles.label}>Observações</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Alergias, necessidades especiais..."
          placeholderTextColor={colors.textMuted}
          value={observacoes}
          onChangeText={setObservacoes}
          multiline
          numberOfLines={3}
        />

        <TouchableOpacity
          style={styles.saveButton}
          onPress={handleSalvar}
          disabled={salvando}
        >
          {salvando ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.saveButtonText}>SALVAR ALUNO</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingTop: 60 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  backLink: { color: colors.primary, fontSize: 14, fontWeight: "600" },
  saveLink: { color: colors.primary, fontSize: 14, fontWeight: "700" },
  title: { fontSize: 22, fontWeight: "700", color: colors.textPrimary, marginBottom: 8, textAlign: "center" },
  sectionLabel: { fontSize: 14, fontWeight: "700", color: colors.textPrimary, marginTop: 20, marginBottom: 4 },
  label: { fontSize: 13, fontWeight: "600", color: colors.textSecondary, marginBottom: 6, marginTop: 14 },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: colors.textPrimary,
    fontSize: 15,
  },
  textArea: { minHeight: 70, textAlignVertical: "top" },
  saveButton: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 28,
  },
  saveButtonText: { color: "#ffffff", fontSize: 15, fontWeight: "700" },
});