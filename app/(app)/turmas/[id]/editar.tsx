import { router, useLocalSearchParams } from "expo-router";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { colors } from "../../../../constants/theme";
import { db } from "../../../../firebaseConfig";

const coresDisponiveis = [
  "#22c55e",
  "#2196f3",
  "#ffc107",
  "#ef4444",
  "#a855f7",
  "#1a1a2e",
];

export default function EditarTurmaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const [nome, setNome] = useState("");
  const [professor, setProfessor] = useState("");
  const [sala, setSala] = useState("");
  const [horario, setHorario] = useState("");
  const [corSelecionada, setCorSelecionada] = useState(coresDisponiveis[0]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (!id) return;
    (async () => {
      const docSnap = await getDoc(doc(db, "turmas", id));
      if (docSnap.exists()) {
        const data = docSnap.data();
        setNome(data.nome || "");
        setProfessor(data.professorResponsavel || "");
        setSala(data.sala || "");
        setHorario(data.horario || "");
        setCorSelecionada(data.cor || coresDisponiveis[0]);
      }
      setCarregando(false);
    })();
  }, [id]);

  async function handleSalvar() {
    if (!nome.trim()) {
      Alert.alert("Atenção", "O nome da turma é obrigatório.");
      return;
    }
    if (!id) return;

    setSalvando(true);
    try {
      await updateDoc(doc(db, "turmas", id), {
        nome: nome.trim(),
        professorResponsavel: professor.trim(),
        sala: sala.trim(),
        horario: horario.trim(),
        cor: corSelecionada,
      });
      router.back();
    } catch (error: any) {
      Alert.alert("Erro ao salvar", error.message || "Tente novamente.");
    } finally {
      setSalvando(false);
    }
  }

  if (carregando) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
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

      <Text style={styles.title}>Editar Turma</Text>

      <Text style={styles.label}>Nome da Turma *</Text>
      <TextInput
        style={styles.input}
        placeholder="Ex: Juniores"
        placeholderTextColor={colors.textMuted}
        value={nome}
        onChangeText={setNome}
      />

      <Text style={styles.label}>Professor Responsável</Text>
      <TextInput
        style={styles.input}
        placeholder="Nome do professor"
        placeholderTextColor={colors.textMuted}
        value={professor}
        onChangeText={setProfessor}
      />

      <Text style={styles.label}>Sala / Local</Text>
      <TextInput
        style={styles.input}
        placeholder="Ex: Sala 3"
        placeholderTextColor={colors.textMuted}
        value={sala}
        onChangeText={setSala}
      />

      <Text style={styles.label}>Horário</Text>
      <TextInput
        style={styles.input}
        placeholder="Ex: Sáb 18:00-19:30"
        placeholderTextColor={colors.textMuted}
        value={horario}
        onChangeText={setHorario}
      />

      <Text style={styles.label}>Cor da Turma</Text>
      <View style={styles.coresRow}>
        {coresDisponiveis.map((cor) => (
          <TouchableOpacity
            key={cor}
            style={[
              styles.corCircle,
              { backgroundColor: cor },
              corSelecionada === cor && styles.corSelecionada,
            ]}
            onPress={() => setCorSelecionada(cor)}
          />
        ))}
      </View>

      <TouchableOpacity
        style={styles.saveButton}
        onPress={handleSalvar}
        disabled={salvando}
      >
        {salvando ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.saveButtonText}>SALVAR ALTERAÇÕES</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  centered: { justifyContent: "center", alignItems: "center" },
  content: { padding: 20, paddingTop: 60 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  backLink: { color: colors.primary, fontSize: 14, fontWeight: "600" },
  saveLink: { color: colors.primary, fontSize: 14, fontWeight: "700" },
  title: { fontSize: 22, fontWeight: "700", color: colors.textPrimary, marginBottom: 20, textAlign: "center" },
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
  coresRow: { flexDirection: "row", gap: 12, marginTop: 4 },
  corCircle: { width: 36, height: 36, borderRadius: 18, borderWidth: 2, borderColor: "transparent" },
  corSelecionada: { borderColor: colors.textPrimary },
  saveButton: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 28,
  },
  saveButtonText: { color: "#ffffff", fontSize: 15, fontWeight: "700" },
});