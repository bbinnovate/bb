// lib/auth.ts
import { auth, db } from "@/legacy/lib/firebase";
import {
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import {
  doc,
  getDoc,
} from "firebase/firestore";
import { deleteCookie } from "cookies-next";


// ---- Login ----
export async function login(email: string, password: string) {
  return await signInWithEmailAndPassword(auth, email, password);
}

// ---- Logout ----
export async function logout() {
  await signOut(auth);
  deleteCookie("firebase-auth");
}

// ---- Get user role ----
export async function getUserRole(uid: string) {
  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);
  return snap.exists() ? snap.data()?.role : null;
}
