import { router } from "expo-router";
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
import { useAuth, UserRole } from "../contexts/AuthContext";

const roles: { key: UserRole; label: string }[] = [
  { key: "admin", label: "Administrador" },
  { key: "lider", label: "Líder" },
  { key: "professor", label: "Professor" },
];

export default function LoginScreen() {
  const { login } = useAuth();
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!selectedRole) {
      Alert.alert("Atenção", "Selecione um perfil para continuar.");
      return;
    }
    if (!email || !password) {
      Alert.alert("Atenção", "Preencha e-mail e senha.");
      return;
    }

    setLoading(true);
    try {
      await login(email.trim(), password, selectedRole);
      router.replace("/(app)");
    } catch (error: any) {
      Alert.alert("Erro ao entrar", error.message || "Verifique seus dados.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Escola Bíblica IBJI</Text>
        <Text style={styles.subtitle}>Entre com sua conta</Text>

        <Text style={styles.label}>Selecione seu perfil</Text>
        <View style={styles.roleContainer}>
          {roles.map((role) => (
            <TouchableOpacity
              key={role.key}
              style={[
                styles.roleButton,
                selectedRole === role.key && styles.roleButtonSelected,
              ]}
              onPress={() => setSelectedRole(role.key)}
            >
              <Text
                style={[
                  styles.roleButtonText,
                  selectedRole === role.key && styles.roleButtonTextSelected,
                ]}
              >
                {role.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>E-mail</Text>
        <TextInput
          style={styles.input}
          placeholder="seuemail@exemplo.com"
          placeholderTextColor="#8b9dc3"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <Text style={styles.label}>Senha</Text>
        <TextInput
          style={styles.input}
          placeholder="Sua senha"
          placeholderTextColor="#8b9dc3"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <TouchableOpacity
          style={styles.loginButton}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.loginButtonText}>Entrar</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.push("/register")}>
          <Text style={styles.registerLink}>
            Não tem conta? Cadastre-se
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0d1321",
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#ffffff",
    textAlign: "center",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: "#8b9dc3",
    textAlign: "center",
    marginBottom: 32,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#c3c9e0",
    marginBottom: 8,
    marginTop: 16,
  },
  roleContainer: {
    flexDirection: "row",
    gap: 8,
  },
  roleButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#2a3660",
    backgroundColor: "#161f38",
    alignItems: "center",
  },
  roleButtonSelected: {
    backgroundColor: "#5b6ee1",
    borderColor: "#5b6ee1",
  },
  roleButtonText: {
    color: "#8b9dc3",
    fontSize: 13,
    fontWeight: "600",
  },
  roleButtonTextSelected: {
    color: "#ffffff",
  },
  input: {
    backgroundColor: "#161f38",
    borderWidth: 1,
    borderColor: "#2a3660",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: "#ffffff",
    fontSize: 15,
  },
  loginButton: {
    backgroundColor: "#5b6ee1",
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 24,
  },
  loginButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
  },
  registerLink: {
    color: "#6d83ff",
    textAlign: "center",
    marginTop: 20,
    fontSize: 13,
  },
});