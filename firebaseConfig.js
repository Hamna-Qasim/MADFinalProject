// ─────────────────────────────────────────────────────────────
//  UrbanThread — firebaseConfig.js
// ─────────────────────────────────────────────────────────────
import { initializeApp } from "firebase/app";
import { initializeAuth, getReactNativePersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import AsyncStorage from "@react-native-async-storage/async-storage";

const firebaseConfig = {
  apiKey: "AIzaSyA_1IOTTohqutxy_ROmcs_FFJ_7pnx2FHc",
  authDomain: "madfinalproject-5cf96.firebaseapp.com",
  projectId: "madfinalproject-5cf96",
  storageBucket: "madfinalproject-5cf96.firebasestorage.app",
  messagingSenderId: "577423227871",
  appId: "1:577423227871:web:23181a935b8da8b9b5226a",
  measurementId: "G-HME2CMJQF8",
};

const app = initializeApp(firebaseConfig);

// ── Auth with AsyncStorage persistence (fixes the WARN) ──
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

export const db = getFirestore(app);

export default app;