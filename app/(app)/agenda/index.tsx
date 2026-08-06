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

interface Evento {
  id: string;
  titulo: string;
  data: string;
  horarioInicio: string;
  horarioFim: string;
  descricao: string;
  agendadoPor: string;
  urgencia: Urgencia;
  turmasRelacionadas: string[];
}

export default function AgendaScreen() {
  const { userData } = useAuth();
  const isProfessor = userData?.role === "professor";

  const hoje = new Date();
  const [mesAtual, setMesAtual] = useState(hoje.getMonth());
  const [anoAtual, setAnoAtual] = useState(hoje.getFullYear());
  const [diaSelecionado, setDiaSelecionado] = useState(
    getDataISO(hoje.getFullYear(), hoje.getMonth(), hoje.getDate())
  );

  const [eventos, setEventos] = useState<Evento[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, "eventos"), orderBy("data"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const lista: Evento[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Evento, "id">),
      }));
      setEventos(lista);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const urgenciaPorDia = useMemo(() => {
    const mapa = new Map<string, Urgencia>();
    const prioridade: Record<Urgencia, number> = { alta: 3, media: 2, baixa: 1 };
    eventos.forEach((e) => {
      const atual = mapa.get(e.data);
      if (!atual || prioridade[e.urgencia] > prioridade[atual]) {
        mapa.set(e.data, e.urgencia || "baixa");
      }
    });
    return mapa;
  }, [eventos]);

  const eventosDoDia = eventos.filter((e) => e.data === diaSelecionado);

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

  function handleNovoEvento() {
    if (isProfessor) {
      Alert.alert(
        "Acesso restrito",
        "Você não tem permissão para essa ação. Fale com um líder ou administrador."
      );
      return;
    }
    router.push("/agenda/novo");
  }

  function handleExcluirEvento(eventoId: string, titulo: string) {
    if (isProfessor) {
      Alert.alert(
        "Acesso restrito",
        "Você não tem permissão para essa ação. Fale com um líder ou administrador."
      );
      return;
    }
    Alert.alert("Excluir evento", `Deseja excluir o evento "${titulo}"?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteDoc(doc(db, "eventos", eventoId));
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
        <Text style={styles.title}>Agenda</Text>
        <TouchableOpacity
          style={[styles.addButton, isProfessor && styles.addButtonBlocked]}
          onPress={handleNovoEvento}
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

      <Text style={styles.sectionTitle}>Eventos - {formatarDataPorExtenso(diaSelecionado)}</Text>

      {eventosDoDia.length === 0 ? (
        <Text style={styles.emptyText}>Nenhum evento neste dia.</Text>
      ) : (
        eventosDoDia.map((evento) => (
          <View
            key={evento.id}
            style={[
              styles.eventCard,
              { borderLeftColor: coresUrgencia[evento.urgencia || "baixa"] },
            ]}
          >
            <View style={styles.eventHeader}>
              <Text style={styles.eventTitulo}>{evento.titulo}</Text>
              <View style={styles.headerAcoes}>
                <UrgenciaBadge urgencia={evento.urgencia} />
                <TouchableOpacity
                  onPress={() => handleExcluirEvento(evento.id, evento.titulo)}
                  style={styles.deleteButton}
                >
                  <Text style={styles.deleteButtonText}>🗑️</Text>
                </TouchableOpacity>
              </View>
            </View>
            <Text style={styles.eventHorario}>
              🕐 {evento.horarioInicio}
              {evento.horarioFim ? ` - ${evento.horarioFim}` : ""}
            </Text>
            {!!evento.descricao && <Text style={styles.eventDescricao}>{evento.descricao}</Text>}
            {evento.turmasRelacionadas?.length > 0 && (
              <Text style={styles.eventTurmas}>
                🏫 {evento.turmasRelacionadas.join(", ")}
              </Text>
            )}
            <View style={styles.agendadoPorBadge}>
              <Text style={styles.agendadoPorText}>👤 Agendado por: {evento.agendadoPor}</Text>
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
  eventCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 4,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  eventHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 6,
  },
  eventTitulo: { fontSize: 15, fontWeight: "700", color: colors.textPrimary, flex: 1, marginRight: 8 },
  headerAcoes: { flexDirection: "row", alignItems: "center", gap: 6 },
  deleteButton: { paddingHorizontal: 4, paddingVertical: 2 },
  deleteButtonText: { fontSize: 16 },
  eventHorario: { fontSize: 12, color: colors.textSecondary, marginBottom: 6 },
  eventDescricao: { fontSize: 12, color: colors.textPrimary, marginBottom: 8 },
  eventTurmas: { fontSize: 11, color: colors.textSecondary, marginBottom: 8 },
  agendadoPorBadge: {
    backgroundColor: colors.primaryLight,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: "flex-start",
  },
  agendadoPorText: { fontSize: 11, color: colors.primary, fontWeight: "600" },
});