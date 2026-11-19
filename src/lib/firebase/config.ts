import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  type Firestore,
} from "firebase/firestore";
import { getDatabase } from "firebase/database";

// Firebase web configuration
export const firebaseConfig = {
  apiKey: "AIzaSyB5qnLpkfnC7rKJ3jtKMp9cjpOSIDQuGkI",
  authDomain: "fiscal-flow-rv9c0.firebaseapp.com",
  projectId: "fiscal-flow-rv9c0",
  storageBucket: "fiscal-flow-rv9c0.firebasestorage.app",
  messagingSenderId: "288311671422",
  appId: "1:288311671422:web:94b131410428ff151ff62f",
};

// Initialize Firebase app singleton
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);

// Enable multi-tab persistent IndexedDB offline cache on the client
// so Android PWA/TWA users get full offline reads and queued offline writes.
let db: Firestore;
if (typeof window !== "undefined") {
  try {
    db = initializeFirestore(app, {
      localCache: persistentLocalCache({
        tabManager: persistentMultipleTabManager(),
      }),
    });
  } catch {
    // Firestore was already initialized (e.g., during fast refresh)
    db = getFirestore(app);
  }
} else {
  db = getFirestore(app);
}

const database = getDatabase(app);

export { app, auth, db, database };
