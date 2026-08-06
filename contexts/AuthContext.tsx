import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  User,
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import React, { createContext, useContext, useEffect, useState } from "react";
import { auth, db } from "../firebaseConfig";

export type UserRole = "admin" | "lider" | "professor";
export type UserStatus = "pendente" | "aprovado";

interface UserData {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  status?: UserStatus;
}

interface AuthContextType {
  user: User | null;
  userData: UserData | null;
  loading: boolean;
  login: (email: string, password: string, selectedRole: UserRole) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        const userDoc = await getDoc(doc(db, "users", firebaseUser.uid));
        if (userDoc.exists()) {
          setUserData(userDoc.data() as UserData);
        }
      } else {
        setUserData(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  async function login(email: string, password: string, selectedRole: UserRole) {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    const userDoc = await getDoc(doc(db, "users", credential.user.uid));

    if (!userDoc.exists()) {
      await signOut(auth);
      throw new Error("Usuário não encontrado no sistema.");
    }

    const data = userDoc.data() as UserData;

    if (data.role !== selectedRole) {
      await signOut(auth);
      throw new Error(
        `Este perfil não corresponde ao seu cadastro. Você está registrado como ${data.role}.`
      );
    }

    if (data.status === "pendente") {
      await signOut(auth);
      throw new Error(
        "Seu cadastro ainda está aguardando aprovação de um líder ou administrador."
      );
    }

    setUserData(data);
  }

  async function register(name: string, email: string, password: string) {
    const credential = await createUserWithEmailAndPassword(auth, email, password);

    const newUserData: UserData = {
      uid: credential.user.uid,
      name,
      email,
      role: "professor",
      status: "pendente",
    };

    await setDoc(doc(db, "users", credential.user.uid), {
      ...newUserData,
      createdAt: serverTimestamp(),
    });

    await signOut(auth);
    setUserData(null);
  }

  async function logout() {
    await signOut(auth);
    setUserData(null);
  }

  return (
    <AuthContext.Provider value={{ user, userData, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth deve ser usado dentro de um AuthProvider");
  }
  return context;
}