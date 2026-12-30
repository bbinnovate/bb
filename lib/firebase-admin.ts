import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";

/** False on a computer without the key: the site then runs from the files in content/. */
export const connected = () =>
  !!(
    process.env.FIREBASE_SERVICE_ACCOUNT || process.env.FIRESTORE_EMULATOR_HOST
  );
// Connects on the first request, not on import, so the site still builds without the key.
function app() {
  const [ready] = getApps();
  if (ready) return ready;
  const storageBucket = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (raw) {
    const a = JSON.parse(raw);
    return initializeApp({
      credential: cert({
        projectId: a.project_id,
        clientEmail: a.client_email,
        privateKey: a.private_key.replace(/\\n/g, "\n"),
      }),
      storageBucket,
    });
  }
  if (process.env.FIRESTORE_EMULATOR_HOST)
    return initializeApp({
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      storageBucket,
    });
  throw new Error("FIREBASE_SERVICE_ACCOUNT is missing");
}
export const adminDB = () => getFirestore(app());
export const adminAuth = () => getAuth(app());
export const FILES = () =>
  process.env.FIREBASE_STORAGE_EMULATOR_HOST
    ? `http://${process.env.FIREBASE_STORAGE_EMULATOR_HOST}`
    : "https://firebasestorage.googleapis.com";
export const adminFiles = () => getStorage(app()).bucket();
