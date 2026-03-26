import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDUmuquPRCweWy5lPaGN4dwa1mm0i6MdXM",
  authDomain: "nortex-5f40e.firebaseapp.com",
  projectId: "nortex-5f40e",
  storageBucket: "nortex-5f40e.firebasestorage.app",
  messagingSenderId: "780486584446",
  appId: "1:780486584446:web:e35814148ffc2ef8b9d02f",
  measurementId: "G-ZMFY54VJWG"
};

// Initialize Firebase (Singleton pattern to prevent re-initialization in Next.js)
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export { app, db, auth, googleProvider };
