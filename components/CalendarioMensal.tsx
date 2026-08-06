import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { colors } from "../constants/theme";
import { diasSemana, getDataISO, nomesMeses } from "../constants/date";
import { Urgencia, coresUrgencia } from "../constants/urgency";

interface CalendarioMensalProps {
  mes: number;
  ano: number;
  diaSelecionado: string;
  urgenciasPorDia: ReadonlyMap<string, Urgencia>;
  onMesAnterior: () => void;
  onProximoMes: () => void;
  onSelecionarDia: (dataISO: string) => void;
}

export default function CalendarioMensal({
  mes,
  ano,
  diaSelecionado,
  urgenciasPorDia,
  onMesAnterior,
  onProximoMes,
  onSelecionarDia,
}: CalendarioMensalProps) {
  const primeiroDiaSemana = new Date(ano, mes, 1).getDay();
  const diasNoMes = new Date(ano, mes + 1, 0).getDate();

  const celulas: (number | null)[] = [];
  for (let i = 0; i < primeiroDiaSemana; i++) celulas.push(null);
  for (let d = 1; d <= diasNoMes; d++) celulas.push(d);

  return (
    <View style={styles.calendarCard}>
      <View style={styles.monthNav}>
        <TouchableOpacity onPress={onMesAnterior}>
          <Text style={styles.navArrow}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.monthLabel}>
          {nomesMeses[mes]} {ano}
        </Text>
        <TouchableOpacity onPress={onProximoMes}>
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
          const dataISO = getDataISO(ano, mes, dia);
          const urgenciaDoDia = urgenciasPorDia.get(dataISO);
          const selecionado = dataISO === diaSelecionado;

          return (
            <TouchableOpacity
              key={dataISO}
              style={styles.dayCell}
              onPress={() => onSelecionarDia(dataISO)}
            >
              <View style={[styles.dayCircle, selecionado && styles.dayCircleSelecionado]}>
                <Text style={[styles.dayNumber, selecionado && styles.dayNumberSelecionado]}>
                  {dia}
                </Text>
              </View>
              {urgenciaDoDia && (
                <View
                  style={[styles.eventDot, { backgroundColor: coresUrgencia[urgenciaDoDia] }]}
                />
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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
});