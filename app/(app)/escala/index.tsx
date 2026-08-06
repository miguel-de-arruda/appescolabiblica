import { router } from "expo-router";
import { collection, deleteDoc, doc, onSnapshot, orderBy, query } from "firebase/firestore";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import CalendarioMensal from "../../../components/CalendarioMensal";
import UrgenciaBadge from "../../../components/UrgenciaBadge";
import { colors } from "../../../constants/theme";
import { getDataISO, formatarDataPorExtenso } from "../../../constants/date";
import { coresUrgencia, Urgencia } from "../../../constants/urgency";
import { useAuth } from "../../../contexts/AuthContext";
import { db } from "../../../firebaseConfig";

interface Escala {
  id: string;
  professorNome: string;
  turma: string;
  funcao: string;
  data: string;
  horarioInicio: string;
  horarioFim: string;
  urgencia: Urgencia;
  agendadoPor: string;
}

export default function EscalaScreen() {
  const { userData } = useAuth();
  const isProfessor = userData?.role === "professor";

  const hoje = new Date();
  const [mesAtual, setMesAtual] = useState(hoje.getMonth());
  const [anoAtual, setAnoAtual] = useState(hoje.getFullYear());
  const [diaSelecionado, setDiaSelecionado] = useState(
    getDataISO(hoje.getFullYear(), hoje.getMonth(), hoje.getDate())
  );

  const [escalas, setEscalas] = useState<Escala[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, "escalas"), orderBy("data"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const lista: Escala[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Escala, "id">),
      }));
      setEscalas(lista);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const urgenciaPorDia = useMemo(() => {
    const mapa = new Map<string, Urgencia>();
    const prioridade: Record<Urgencia, number> = { alta: 3, media: 2, baixa: 1 };
    escalas.forEach((e) => {
      const atual = mapa.get(e.data);
      if (!atual || prioridade[e.urgencia] > prioridade[atual]) {
        mapa.set(e.data, e.urgencia || "baixa");
      }
    });
    return mapa;
  }, [escalas]);

  const escalasDoDia = escalas.filter((e) => e.data === diaSelecionado);

  function irParaMesAnterior() {
    if (mesAtual === 0) {
      setMesAtual(11);
      setAnoAtual((a) => a - 1);
    } else {
      setMesAtual((m) => m - 1);
    }
  }

  function irParaProximoMes() {
    if (mesAtual === 11) {
      setMesAtual(0);
      setAnoAtual((a) => a + 1);
    } else {
      setMesAtual((m) => m + 1);
    }
  }

  function handleNovaEscala() {
    if (isProfessor) {
      Alert.alert(
        "Acesso restrito",
        "Você não tem permissão para essa ação. Fale com um líder ou administrador."
      );
      return;
    }
    router.push("/escala/nova");
  }

  function handleExcluirEscala(escalaId: string, professorNome: string) {
    if (isProfessor) {
      Alert.alert(
        "Acesso restrito",
        "Você não tem permissão para essa ação. Fale com um líder ou administrador."
      );
      return;
    }
    Alert.alert("Excluir escala", `Deseja excluir a escala de "${professorNome}"?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteDoc(doc(db, "escalas", escalaId));
          } catch (error: any) {
            Alert.alert("Erro", error.message || "Não foi possível excluir.");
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
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>Escala</Text>
        <TouchableOpacity
          style={[styles.addButton, isProfessor && styles.addButtonBlocked]}
          onPress={handleNovaEscala}
        >
          <Text style={styles.addButtonText}>{isProfessor ? "🔒" : "+"}</Text>
        </TouchableOpacity>
      </View>

      <CalendarioMensal
        mes={mesAtual}
        ano={anoAtual}
        diaSelecionado={diaSelecionado}
        urgenciasPorDia={urgenciaPorDia}
        onMesAnterior={irParaMesAnterior}
        onProximoMes={irParaProximoMes}
        onSelecionarDia={setDiaSelecionado}
      />

      <Text style={styles.sectionTitle}>Escalas - {formatarDataPorExtenso(diaSelecionado)}</Text>

      {escalasDoDia.length === 0 ? (
        <Text style={styles.emptyText}>Nenhuma escala neste dia.</Text>
      ) : (
        escalasDoDia.map((escala) => (
          <View
            key={escala.id}
            style={[
              styles.escalaCard,
              { borderLeftColor: coresUrgencia[escala.urgencia || "baixa"] },
            ]}
          >
            <View style={styles.escalaHeader}>
              <Text style={styles.escalaHorario}>
                🕐 {escala.horarioInicio}
                {escala.horarioFim ? ` - ${escala.horarioFim}` : ""}
              </Text>
              <View style={styles.headerAcoes}>
                <UrgenciaBadge urgencia={escala.urgencia} />
                <TouchableOpacity
                  onPress={() => handleExcluirEscala(escala.id, escala.professorNome)}
                  style={styles.deleteButton}
                >
                  <Text style={styles.deleteButtonText}>🗑️</Text>
                </TouchableOpacity>
              </View>
            </View>
            <Text style={styles.escalaProfessor}>👤 {escala.professorNome}</Text>
            <Text style={styles.escalaTurma}>🏫 {escala.turma}</Text>
            <View style={styles.funcaoBadge}>
              <Text style={styles.funcaoBadgeText}>💼 {escala.funcao}</Text>
            </View>
            <View style={styles.agendadoPorBadge}>
              <Text style={styles.agendadoPorText}>Agendado por: {escala.agendadoPor}</Text>
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  centered: { justifyContent: "center", alignItems: "center" },
  content: { padding: 20, paddingTop: 60, paddingBottom: 40 },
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
  sectionTitle: { fontSize: 13, fontWeight: "700", color: colors.textSecondary, marginBottom: 12 },
  emptyText: { color: colors.textSecondary, fontSize: 14, textAlign: "center", marginTop: 10 },
  escalaCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 4,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  escalaHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  escalaHorario: { fontSize: 14, fontWeight: "700", color: colors.textPrimary },
  headerAcoes: { flexDirection: "row", alignItems: "center", gap: 6 },
  deleteButton: { paddingHorizontal: 4, paddingVertical: 2 },
  deleteButtonText: { fontSize: 16 },
  escalaProfessor: { fontSize: 13, color: colors.textPrimary, marginBottom: 4, fontWeight: "600" },
  escalaTurma: { fontSize: 12, color: colors.textSecondary, marginBottom: 8 },
  funcaoBadge: {
    backgroundColor: colors.primaryLight,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: "flex-start",
    marginBottom: 8,
  },
  funcaoBadgeText: { fontSize: 11, color: colors.primary, fontWeight: "600" },
  agendadoPorBadge: { marginTop: 4 },
  agendadoPorText: { fontSize: 11, color: colors.textMuted },
});