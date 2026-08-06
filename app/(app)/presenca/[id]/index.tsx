import { router, useLocalSearchParams } from "expo-router";
import { collection, doc, getDoc, onSnapshot, orderBy, query, serverTimestamp, setDoc } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { colors } from "../../../../constants/theme";
import { db } from "../../../../firebaseConfig";

interface Turma {
  nome: string;
}

interface Aluno {
  id: string;
  nomeCrianca: string;
}

interface PresencaInfo {
  presente: boolean;
  motivo: string;
}

function getDataHoje() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function formatarDataExibicao(dataISO: string) {
  const [ano, mes, dia] = dataISO.split("-");
  return `${dia}/${mes}/${ano}`;
}

export default function ChamadaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const dataHoje = getDataHoje();

  const [turma, setTurma] = useState<Turma | null>(null);
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [presencas, setPresencas] = useState<Record<string, PresencaInfo>>({});
  const [loading, setLoading] = useState(true);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (!id) return;

    (async () => {
      const turmaDoc = await getDoc(doc(db, "turmas", id));
      if (turmaDoc.exists()) {
        setTurma(turmaDoc.data() as Turma);
      }
    })();

    const q = query(collection(db, "turmas", id, "alunos"), orderBy("nomeCrianca"));
    const unsubAlunos = onSnapshot(q, async (snapshot) => {
      const lista: Aluno[] = snapshot.docs.map((d) => ({
        id: d.id,
        nomeCrianca: d.data().nomeCrianca,
      }));
      setAlunos(lista);

      const chamadaDoc = await getDoc(doc(db, "turmas", id, "chamadas", dataHoje));
      if (chamadaDoc.exists()) {
        setPresencas(chamadaDoc.data().presencas || {});
      } else {
        const inicial: Record<string, PresencaInfo> = {};
        lista.forEach((a) => {
          inicial[a.id] = { presente: true, motivo: "" };
        });
        setPresencas(inicial);
      }
      setLoading(false);
    });

    return unsubAlunos;
  }, [id]);

  function toggleAluno(alunoId: string) {
    setPresencas((prev) => ({
      ...prev,
      [alunoId]: {
        presente: !prev[alunoId]?.presente,
        motivo: prev[alunoId]?.motivo || "",
      },
    }));
  }

  function setMotivo(alunoId: string, motivo: string) {
    setPresencas((prev) => ({
      ...prev,
      [alunoId]: { presente: false, motivo },
    }));
  }

  async function handleSalvar() {
    if (!id) return;
    setSalvando(true);
    try {
      await setDoc(doc(db, "turmas", id, "chamadas", dataHoje), {
        presencas,
        data: dataHoje,
        updatedAt: serverTimestamp(),
      });
      router.replace(`/presenca/${id}/resumo?data=${dataHoje}`);
    } catch (error: any) {
      Alert.alert("Erro ao salvar", error.message || "Tente novamente.");
    } finally {
      setSalvando(false);
    }
  }

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  const totalAlunos = alunos.length;
  const totalPresentes = Object.values(presencas).filter((p) => p.presente).length;
  const totalAusentes = totalAlunos - totalPresentes;
  const percentual = totalAlunos > 0 ? Math.round((totalPresentes / totalAlunos) * 100) : 0;

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.backLink}>← Voltar</Text>
      </TouchableOpacity>

      <Text style={styles.title}>{turma?.nome}</Text>
      <Text style={styles.data}>📅 {formatarDataExibicao(dataHoje)}</Text>

      <View style={styles.resumoBox}>
        <View style={styles.progressBarBg}>
          <View style={[styles.progressBarFill, { width: `${percentual}%` }]} />
        </View>
        <View style={styles.resumoRow}>
          <Text style={styles.resumoPresentes}>✅ {totalPresentes} presentes</Text>
          <Text style={styles.resumoAusentes}>❌ {totalAusentes} ausentes</Text>
          <Text style={styles.resumoPercentual}>{percentual}%</Text>
        </View>
      </View>

      <FlatList
        data={alunos}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 20 }}
        ListEmptyComponent={<Text style={styles.emptyText}>Nenhum aluno cadastrado nesta turma.</Text>}
        renderItem={({ item }) => {
          const info = presencas[item.id] || { presente: true, motivo: "" };
          return (
            <View style={styles.alunoCard}>
              <View style={styles.alunoRow}>
                <Text style={styles.alunoNome}>👤 {item.nomeCrianca}</Text>
                <Switch
                  value={info.presente}
                  onValueChange={() => toggleAluno(item.id)}
                  trackColor={{ false: "#fecaca", true: "#bbf7d0" }}
                  thumbColor={info.presente ? "#22c55e" : "#ef4444"}
                />
              </View>
              {!info.presente && (
                <TextInput
                  style={styles.motivoInput}
                  placeholder="Motivo (opcional): Doente, Viajou..."
                  placeholderTextColor={colors.textMuted}
                  value={info.motivo}
                  onChangeText={(text) => setMotivo(item.id, text)}
                />
              )}
            </View>
          );
        }}
      />

      {alunos.length > 0 && (
        <TouchableOpacity style={styles.saveButton} onPress={handleSalvar} disabled={salvando}>
          {salvando ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.saveButtonText}>SALVAR PRESENÇA</Text>
          )}
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 20, paddingTop: 60 },
  centered: { justifyContent: "center", alignItems: "center" },
  backLink: { color: colors.primary, fontSize: 14, fontWeight: "600", marginBottom: 16 },
  title: { fontSize: 22, fontWeight: "700", color: colors.textPrimary, marginBottom: 2 },
  data: { fontSize: 13, color: colors.textSecondary, marginBottom: 16 },
  resumoBox: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 14,
    marginBottom: 20,
  },
  progressBarBg: {
    height: 8,
    backgroundColor: colors.border,
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 10,
  },
  progressBarFill: { height: "100%", backgroundColor: "#22c55e", borderRadius: 4 },
  resumoRow: { flexDirection: "row", justifyContent: "space-between" },
  resumoPresentes: { fontSize: 12, fontWeight: "600", color: "#22c55e" },
  resumoAusentes: { fontSize: 12, fontWeight: "600", color: "#ef4444" },
  resumoPercentual: { fontSize: 12, fontWeight: "700", color: colors.textPrimary },
  emptyText: { color: colors.textSecondary, fontSize: 14, textAlign: "center", marginTop: 30 },
  alunoCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  alunoRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  alunoNome: { fontSize: 14, fontWeight: "600", color: colors.textPrimary },
  motivoInput: {
    marginTop: 10,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    color: colors.textPrimary,
  },
  saveButton: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 8,
  },
  saveButtonText: { color: "#ffffff", fontSize: 15, fontWeight: "700" },
});