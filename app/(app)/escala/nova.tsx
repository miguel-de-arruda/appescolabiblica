import { router } from "expo-router";
import { addDoc, collection, getDocs, orderBy, query, serverTimestamp } from "firebase/firestore";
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
import { colors } from "../../../constants/theme";
import { useAuth } from "../../../contexts/AuthContext";
import { db } from "../../../firebaseConfig";

interface Turma {
  id: string;
  nome: string;
}

type Urgencia = "baixa" | "media" | "alta";
type Funcao = "Professor" | "Auxiliar";

const urgenciaOpcoes: { key: Urgencia; label: string; cor: string }[] = [
  { key: "baixa", label: "Pouca urgência", cor: "#22c55e" },
  { key: "media", label: "Urgente", cor: "#facc15" },
  { key: "alta", label: "Muito urgente", cor: "#ef4444" },
];

const funcaoOpcoes: Funcao[] = ["Professor", "Auxiliar"];

function pad(n: string) {
  return n.padStart(2, "0");
}

export default function NovaEscalaScreen() {
  const { userData } = useAuth();

  const [professorNome, setProfessorNome] = useState("");
  const [turmaSelecionada, setTurmaSelecionada] = useState("");
  const [funcao, setFuncao] = useState<Funcao>("Professor");
  const [dia, setDia] = useState("");
  const [mes, setMes] = useState("");
  const [ano, setAno] = useState(String(new Date().getFullYear()));
  const [horarioInicio, setHorarioInicio] = useState("");
  const [horarioFim, setHorarioFim] = useState("");
  const [urgencia, setUrgencia] = useState<Urgencia>("baixa");
  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [carregandoTurmas, setCarregandoTurmas] = useState(true);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    (async () => {
      const q = query(collection(db, "turmas"), orderBy("nome"));
      const snapshot = await getDocs(q);
      const lista: Turma[] = snapshot.docs.map((d) => ({
        id: d.id,
        nome: d.data().nome,
      }));
      setTurmas(lista);
      setCarregandoTurmas(false);
    })();
  }, []);

  async function handleSalvar() {
    if (
      !professorNome.trim() ||
      !turmaSelecionada ||
      !dia.trim() ||
      !mes.trim() ||
      !ano.trim() ||
      !horarioInicio.trim()
    ) {
      Alert.alert("Atenção", "Preencha professor, turma, data completa e horário de início.");
      return;
    }

    const diaNum = parseInt(dia, 10);
    const mesNum = parseInt(mes, 10);
    if (diaNum < 1 || diaNum > 31 || mesNum < 1 || mesNum > 12) {
      Alert.alert("Atenção", "Dia ou mês inválido.");
      return;
    }

    const dataISO = `${ano}-${pad(mes)}-${pad(dia)}`;

    setSalvando(true);
    try {
      await addDoc(collection(db, "escalas"), {
        professorNome: professorNome.trim(),
        turma: turmaSelecionada,
        funcao,
        data: dataISO,
        horarioInicio: horarioInicio.trim(),
        horarioFim: horarioFim.trim(),
        urgencia,
        agendadoPor: userData?.name || "Desconhecido",
        createdAt: serverTimestamp(),
      });
      router.back();
    } catch (error: any) {
      Alert.alert("Erro ao salvar", error.message || "Tente novamente.");
    } finally {
      setSalvando(false);
    }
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

      <Text style={styles.title}>Nova Escala</Text>
      <Text style={styles.agendadoPor}>Agendado por: {userData?.name}</Text>

      <Text style={styles.label}>Nome do Professor *</Text>
      <TextInput
        style={styles.input}
        placeholder="Nome completo"
        placeholderTextColor={colors.textMuted}
        value={professorNome}
        onChangeText={setProfessorNome}
      />

      <Text style={styles.label}>Turma *</Text>
      {carregandoTurmas ? (
        <ActivityIndicator color={colors.primary} />
      ) : turmas.length === 0 ? (
        <Text style={styles.emptyText}>Nenhuma turma cadastrada ainda.</Text>
      ) : (
        <View style={styles.chipsRow}>
          {turmas.map((turma) => (
            <TouchableOpacity
              key={turma.id}
              style={[styles.chip, turmaSelecionada === turma.nome && styles.chipSelecionado]}
              onPress={() => setTurmaSelecionada(turma.nome)}
            >
              <Text
                style={[
                  styles.chipText,
                  turmaSelecionada === turma.nome && styles.chipTextSelecionado,
                ]}
              >
                {turma.nome}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <Text style={styles.label}>Função *</Text>
      <View style={styles.chipsRow}>
        {funcaoOpcoes.map((opcao) => (
          <TouchableOpacity
            key={opcao}
            style={[styles.chip, funcao === opcao && styles.chipSelecionado]}
            onPress={() => setFuncao(opcao)}
          >
            <Text style={[styles.chipText, funcao === opcao && styles.chipTextSelecionado]}>
              {opcao}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Data *</Text>
      <View style={styles.dataRow}>
        <TextInput
          style={[styles.input, styles.dataInputPequeno]}
          placeholder="Dia"
          placeholderTextColor={colors.textMuted}
          value={dia}
          onChangeText={setDia}
          keyboardType="number-pad"
          maxLength={2}
        />
        <TextInput
          style={[styles.input, styles.dataInputPequeno]}
          placeholder="Mês"
          placeholderTextColor={colors.textMuted}
          value={mes}
          onChangeText={setMes}
          keyboardType="number-pad"
          maxLength={2}
        />
        <TextInput
          style={[styles.input, styles.dataInputAno]}
          placeholder="Ano"
          placeholderTextColor={colors.textMuted}
          value={ano}
          onChangeText={setAno}
          keyboardType="number-pad"
          maxLength={4}
        />
      </View>

      <Text style={styles.label}>Horário *</Text>
      <View style={styles.horarioRow}>
        <TextInput
          style={[styles.input, styles.horarioInput]}
          placeholder="18:00"
          placeholderTextColor={colors.textMuted}
          value={horarioInicio}
          onChangeText={setHorarioInicio}
        />
        <Text style={styles.horarioSeparador}>-</Text>
        <TextInput
          style={[styles.input, styles.horarioInput]}
          placeholder="19:30"
          placeholderTextColor={colors.textMuted}
          value={horarioFim}
          onChangeText={setHorarioFim}
        />
      </View>

      <Text style={styles.label}>Nível de Urgência</Text>
      <View style={styles.urgenciaColuna}>
        {urgenciaOpcoes.map((opcao) => (
          <TouchableOpacity
            key={opcao.key}
            style={[
              styles.urgenciaChip,
              { borderColor: opcao.cor },
              urgencia === opcao.key && { backgroundColor: opcao.cor },
            ]}
            onPress={() => setUrgencia(opcao.key)}
          >
            <View style={[styles.urgenciaDot, { backgroundColor: opcao.cor }]} />
            <Text
              style={[
                styles.urgenciaText,
                urgencia === opcao.key && styles.urgenciaTextSelecionado,
              ]}
            >
              {opcao.label}
            </Text>
          </TouchableOpacity>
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
          <Text style={styles.saveButtonText}>SALVAR ESCALA</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingTop: 60 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  backLink: { color: colors.primary, fontSize: 14, fontWeight: "600" },
  saveLink: { color: colors.primary, fontSize: 14, fontWeight: "700" },
  title: { fontSize: 22, fontWeight: "700", color: colors.textPrimary, textAlign: "center", marginBottom: 4 },
  agendadoPor: { fontSize: 12, color: colors.textSecondary, textAlign: "center", marginBottom: 20 },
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
  emptyText: { color: colors.textSecondary, fontSize: 13 },
  chipsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  chipSelecionado: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 12, fontWeight: "600", color: colors.textSecondary },
  chipTextSelecionado: { color: "#ffffff" },
  dataRow: { flexDirection: "row", gap: 8 },
  dataInputPequeno: { flex: 1, textAlign: "center" },
  dataInputAno: { flex: 1.4, textAlign: "center" },
  horarioRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  horarioInput: { flex: 1 },
  horarioSeparador: { fontSize: 16, color: colors.textSecondary },
  urgenciaColuna: { gap: 8 },
  urgenciaChip: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 8,
  },
  urgenciaDot: { width: 10, height: 10, borderRadius: 5, marginRight: 10 },
  urgenciaText: { fontSize: 13, fontWeight: "600", color: colors.textPrimary },
  urgenciaTextSelecionado: { color: "#ffffff" },
  saveButton: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 28,
  },
  saveButtonText: { color: "#ffffff", fontSize: 15, fontWeight: "700" },
});