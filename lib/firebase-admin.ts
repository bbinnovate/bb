import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

// Connects on the first request, not on import, so the site still builds without the key.
export function adminDB() {
  if (!getApps().length) {
    const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
    if (!raw) throw new Error('FIREBASE_SERVICE_ACCOUNT is missing');
    const a = JSON.parse(raw);
    initializeApp({ credential: cert({ projectId: a.project_id, clientEmail: a.client_email, privateKey: a.private_key.replace(/\\n/g, '\n') }) });
  }
  return getFirestore();
}
