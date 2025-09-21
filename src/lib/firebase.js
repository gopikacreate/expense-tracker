// lib/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
   apiKey: "AIzaSyCDKFea4FD--tUuDi3wXyosn8R2xzVoFSo",
  authDomain: "expense-tracker-5a253.firebaseapp.com",
  projectId: "expense-tracker-5a253",
  storageBucket: "expense-tracker-5a253.firebasestorage.app",
  messagingSenderId: "638574408948",
  appId: "1:638574408948:web:6688ec33c894be4ce41aa1"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();
export const db = getFirestore(app);
