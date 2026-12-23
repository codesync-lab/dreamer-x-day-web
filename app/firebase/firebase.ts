import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyDvdDIN7SP4llcTKY9zayM1qLORSDE8Zkw",
  authDomain: "dreamerxday-7f9d9.firebaseapp.com",
  projectId: "dreamerxday-7f9d9",
  storageBucket: "dreamerxday-7f9d9.firebasestorage.app",
  messagingSenderId: "791974973408",
  appId: "1:791974973408:web:993343f885f7745cf12585",
  measurementId: "G-EBDZM87NPE"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { auth, db, app,storage };