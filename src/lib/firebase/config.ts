
// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getDatabase } from "firebase/database";

// Your web app's Firebase configuration
export const firebaseConfig = {
  apiKey: "AIzaSyB5qnLpkfnC7rKJ3jtKMp9cjpOSIDQuGkI",
  authDomain: "fiscal-flow-rv9c0.firebaseapp.com",
  projectId: "fiscal-flow-rv9c0",
  storageBucket: "fiscal-flow-rv9c0.firebasestorage.app",
  messagingSenderId: "288311671422",
  appId: "1:288311671422:web:94b131410428ff151ff62f"
};


// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);
const database = getDatabase(app);

export { app, auth, db, database };
