import AsyncStorage from "@react-native-async-storage/async-storage";
import { getApp, getApps, initializeApp } from "firebase/app";
// @ts-ignore - getReactNativePersistence não é exportado nos tipos de `firebase/auth`
import { getReactNativePersistence, initializeAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBqI0oRxLBiUMzxyz_5bO-5KNl2EYzfDLg",
  authDomain: "appministerio-3ae9e.firebaseapp.com",
  projectId: "appministerio-3ae9e",
  storageBucket: "appministerio-3ae9e.firebasestorage.app",
  messagingSenderId: "663590446846",
  appId: "1:663590446846:web:c74d5d1815c5ad45d2a7af",
};

// Evita inicializar o Firebase mais de uma vez
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Autenticação com persistência (mantém o usuário logado mesmo fechando o app)
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

// Banco de dados Firestore
export const db = getFirestore(app);

export default app;