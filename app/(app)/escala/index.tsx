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
import { colors } from "../../../constants/theme";
import { useAuth } from "../../../contexts/AuthContext";
import { db } from "../../../firebaseConfig";

type Urgencia = "baixa" | "media" | "alta";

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

const nomesMeses = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];
const diasSemana = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

const coresUrgencia: Record<Urgencia, string> = {
  baixa: "#22c55e",
  media: "#facc15",
  alta: "#ef4444",
};

const labelsUrgencia: Record<Urgencia, string> = {
  baixa: "Pouca urgência",
  media: "Urgente",
  alta: "Muito urgente",
};

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function dataParaISO(ano: number, mes: number, dia: number) {
  return `${ano}-${pad(mes + 1)}-${pad(dia)}`;
}

export default function EscalaScreen() {
  const { userData } = useAuth();
  const isProfessor = userData?.role === "professor";

  const hoje = new Date();
  const [mesAtual, setMesAtual] = useState(hoje.getMonth());
  const [anoAtual, setAnoAtual] = useState(hoje.getFullYear());
  const [diaSelecionado, setDiaSelecionado] = useState(
    dataParaISO(hoje.getFullYear(), hoje.getMonth(), hoje.getDate())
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

  const primeiroDiaSemana = new Date(anoAtual, mesAtual, 1).getDay();
  const diasNoMes = new Date(anoAtual, mesAtual + 1, 0).getDate();

  const celulas: (number | null)[] = [];
  for (let i = 0; i < primeiroDiaSemana; i++) celulas.push(null);
  for (let d = 1; d <= diasNoMes; d++) celulas.push(d);

  const [, mesSel, diaSel] = diaSelecionado.split("-").map(Number);
  const dataFormatada = `${diaSel} de ${nomesMeses[mesSel - 1]}`;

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

      <View style={styles.calendarCard}>
        <View style={styles.monthNav}>
          <TouchableOpacity onPress={irParaMesAnterior}>
            <Text style={styles.navArrow}>‹</Text>
          </TouchableOpacity>
          <Text style={styles.monthLabel}>
            {nomesMeses[mesAtual]} {anoAtual}
          </Text>
          <TouchableOpacity onPress={irParaProximoMes}>
            <Text style={styles.navArrow}>›</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.weekRow}>
          {diasSemana.map((d) => (
            <Text key={d} style={styles.weekDayLabel}>
              {d}
            </Text>
          ))}
        </View>

        <View style={styles.daysGrid}>
          {celulas.map((dia, index) => {
            if (dia === null) {
              return <View key={`vazio-${index}`} style={styles.dayCell} />;
            }
            const dataISO = dataParaISO(anoAtual, mesAtual, dia);
            const urgenciaDoDia = urgenciaPorDia.get(dataISO);
            const selecionado = dataISO === diaSelecionado;

            return (
              <TouchableOpacity
                key={dataISO}
                style={styles.dayCell}
                onPress={() => setDiaSelecionado(dataISO)}
              >
                <View style={[styles.dayCircle, selecionado && styles.dayCircleSelecionado]}>
                  <Text style={[styles.dayNumber, selecionado && styles.dayNumberSelecionado]}>
                    {dia}
                  </Text>
                </View>
                {urgenciaDoDia && (
                  <View
                    style={[
                      styles.eventDot,
                      { backgroundColor: coresUrgencia[urgenciaDoDia] },
                    ]}
                  />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <Text style={styles.sectionTitle}>Escalas - {dataFormatada}</Text>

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
                <View
                  style={[
                    styles.urgenciaBadge,
                    { backgroundColor: coresUrgencia[escala.urgencia || "baixa"] },
                  ]}
                >
                  <Text style={styles.urgenciaBadgeText}>
                    {labelsUrgencia[escala.urgencia || "baixa"]}
                  </Text>
                </View>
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
  calendarCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
  },
  monthNav: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  navArrow: { fontSize: 24, color: colors.primary, fontWeight: "700", paddingHorizontal: 12 },
  monthLabel: { fontSize: 16, fontWeight: "700", color: colors.textPrimary },
  weekRow: { flexDirection: "row", marginBottom: 6 },
  weekDayLabel: {
    flex: 1,
    textAlign: "center",
    fontSize: 11,
    fontWeight: "600",
    color: colors.textMuted,
  },
  daysGrid: { flexDirection: "row", flexWrap: "wrap" },
  dayCell: {
    width: "14.28%",
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  dayCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  dayCircleSelecionado: { backgroundColor: colors.primary },
  dayNumber: { fontSize: 13, color: colors.textPrimary },
  dayNumberSelecionado: { color: "#ffffff", fontWeight: "700" },
  eventDot: {
    position: "absolute",
    bottom: 2,
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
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
  urgenciaBadge: { borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  urgenciaBadgeText: { fontSize: 10, fontWeight: "700", color: "#ffffff" },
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