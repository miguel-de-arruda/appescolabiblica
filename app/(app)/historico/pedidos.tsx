import { router } from "expo-router";
import {
    collection,
    deleteDoc,
    doc,
    onSnapshot,
    query,
    updateDoc,
    where,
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
import { colors } from "../../../constants/theme";
import { db } from "../../../firebaseConfig";

interface Solicitacao {
  id: string;
  name: string;
  email: string;
  status: "pendente" | "aprovado";
}

export default function PedidosScreen() {
  const [pendentes, setPendentes] = useState<Solicitacao[]>([]);
  const [aprovados, setAprovados] = useState<Solicitacao[]>([]);
  const [loading, setLoading] = useState(true);
  const [processando, setProcessando] = useState<string | null>(null);

  useEffect(() => {
    const q = query(collection(db, "users"), where("role", "==", "professor"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const todos: Solicitacao[] = snapshot.docs.map((d) => ({
        id: d.id,
        name: d.data().name,
        email: d.data().email,
        status: d.data().status || "aprovado",
      }));
      setPendentes(todos.filter((s) => s.status === "pendente"));
      setAprovados(todos.filter((s) => s.status === "aprovado"));
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  async function handleAprovar(id: string, name: string) {
    setProcessando(id);
    try {
      await updateDoc(doc(db, "users", id), { status: "aprovado" });
      Alert.alert("Aprovado!", `${name} agora pode acessar o app como Professor.`);
    } catch (error: any) {
      Alert.alert("Erro", error.message || "Não foi possível aprovar.");
    } finally {
      setProcessando(null);
    }
  }

  function handleRejeitar(id: string, name: string) {
    Alert.alert(
      "Rejeitar cadastro",
      `Deseja rejeitar o cadastro de "${name}"? O cadastro será removido, mas o e-mail usado não poderá ser reutilizado por enquanto.`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Rejeitar",
          style: "destructive",
          onPress: async () => {
            setProcessando(id);
            try {
              await deleteDoc(doc(db, "users", id));
            } catch (error: any) {
              Alert.alert("Erro", error.message || "Não foi possível rejeitar.");
            } finally {
              setProcessando(null);
            }
          },
        },
      ]
    );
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
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.backLink}>← Voltar</Text>
      </TouchableOpacity>
      <Text style={styles.title}>Pedidos Enviados</Text>
      <Text style={styles.subtitle}>Aprove ou rejeite novos cadastros de professores</Text>

      <Text style={styles.sectionTitle}>Pendentes ({pendentes.length})</Text>
      {pendentes.length === 0 ? (
        <Text style={styles.emptyText}>Nenhuma solicitação pendente.</Text>
      ) : (
        <FlatList
          data={pendentes}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          renderItem={({ item }) => (
            <View style={styles.pendenteCard}>
              <View style={{ flex: 1 }}>
                <Text style={styles.nome}>{item.name}</Text>
                <Text style={styles.email}>{item.email}</Text>
              </View>
              {processando === item.id ? (
                <ActivityIndicator color={colors.primary} />
              ) : (
                <View style={styles.acoes}>
                  <TouchableOpacity
                    style={styles.aprovarButton}
                    onPress={() => handleAprovar(item.id, item.name)}
                  >
                    <Text style={styles.aprovarText}>✓ Aprovar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.rejeitarButton}
                    onPress={() => handleRejeitar(item.id, item.name)}
                  >
                    <Text style={styles.rejeitarText}>✗ Rejeitar</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}
        />
      )}

      <Text style={styles.sectionTitle}>Aprovados ({aprovados.length})</Text>
      <FlatList
        data={aprovados}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 20 }}
        ListEmptyComponent={<Text style={styles.emptyText}>Nenhum professor aprovado ainda.</Text>}
        renderItem={({ item }) => (
          <View style={styles.aprovadoCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.nome}>{item.name}</Text>
              <Text style={styles.email}>{item.email}</Text>
            </View>
            <View style={styles.badgeAprovado}>
              <Text style={styles.badgeAprovadoText}>Aprovado</Text>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 20, paddingTop: 60 },
  centered: { justifyContent: "center", alignItems: "center" },
  backLink: { color: colors.primary, fontSize: 14, fontWeight: "600", marginBottom: 16 },
  title: { fontSize: 22, fontWeight: "700", color: colors.textPrimary, marginBottom: 4 },
  subtitle: { fontSize: 13, color: colors.textSecondary, marginBottom: 20 },
  sectionTitle: { fontSize: 15, fontWeight: "700", color: colors.textPrimary, marginBottom: 12, marginTop: 8 },
  emptyText: { color: colors.textSecondary, fontSize: 13, marginBottom: 10 },
  pendenteCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fffbeb",
    borderWidth: 1,
    borderColor: "#fde68a",
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  nome: { fontSize: 14, fontWeight: "700", color: colors.textPrimary, marginBottom: 2 },
  email: { fontSize: 12, color: colors.textSecondary },
  acoes: { gap: 6 },
  aprovarButton: {
    backgroundColor: "#22c55e",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  aprovarText: { color: "#ffffff", fontSize: 12, fontWeight: "700" },
  rejeitarButton: {
    backgroundColor: "#fee2e2",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  rejeitarText: { color: "#ef4444", fontSize: 12, fontWeight: "700" },
  aprovadoCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  badgeAprovado: {
    backgroundColor: "#f0fdf4",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeAprovadoText: { color: "#22c55e", fontSize: 11, fontWeight: "700" },
});