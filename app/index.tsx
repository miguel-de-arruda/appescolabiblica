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
import { loginColors } from "../constants/theme";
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
          placeholderTextColor={loginColors.muted}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <Text style={styles.label}>Senha</Text>
        <TextInput
          style={styles.input}
          placeholder="Sua senha"
          placeholderTextColor={loginColors.muted}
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
            <ActivityIndicator color={loginColors.text} />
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
    backgroundColor: loginColors.background,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: loginColors.text,
    textAlign: "center",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: loginColors.muted,
    textAlign: "center",
    marginBottom: 32,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: loginColors.label,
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
    borderColor: loginColors.border,
    backgroundColor: loginColors.surface,
    alignItems: "center",
  },
  roleButtonSelected: {
    backgroundColor: loginColors.primary,
    borderColor: loginColors.primary,
  },
  roleButtonText: {
    color: loginColors.muted,
    fontSize: 13,
    fontWeight: "600",
  },
  roleButtonTextSelected: {
    color: loginColors.text,
  },
  input: {
    backgroundColor: loginColors.surface,
    borderWidth: 1,
    borderColor: loginColors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: loginColors.text,
    fontSize: 15,
  },
  loginButton: {
    backgroundColor: loginColors.primary,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 24,
  },
  loginButtonText: {
    color: loginColors.text,
    fontSize: 16,
    fontWeight: "700",
  },
  registerLink: {
    color: loginColors.link,
    textAlign: "center",
    marginTop: 20,
    fontSize: 13,
  },
});