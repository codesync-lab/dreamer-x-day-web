/**
 * One-off: create or promote an admin in Firebase Auth + Firestore.
 *
 * Credentials are read from the environment. They used to be hardcoded here
 * (and were committed); never put them back in this file.
 *
 * Usage:
 *   DXD_ADMIN_EMAIL=... DXD_ADMIN_PASSWORD=... node scripts/create-admin.mjs
 */
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyDvdDIN7SP4llcTKY9zayM1qLORSDE8Zkw',
  authDomain: 'dreamerxday-7f9d9.firebaseapp.com',
  projectId: 'dreamerxday-7f9d9',
  storageBucket: 'dreamerxday-7f9d9.firebasestorage.app',
  messagingSenderId: '791974973408',
  appId: '1:791974973408:web:993343f885f7745cf12585',
  measurementId: 'G-EBDZM87NPE',
};

const EMAIL = process.env.DXD_ADMIN_EMAIL;
const PASSWORD = process.env.DXD_ADMIN_PASSWORD;

if (!EMAIL || !PASSWORD) {
  console.error(
    'Missing credentials. Run with:\n' +
      '  DXD_ADMIN_EMAIL=<email> DXD_ADMIN_PASSWORD=<password> node scripts/create-admin.mjs'
  );
  process.exit(1);
}

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

async function ensureUserDoc(uid, email) {
  const ref = doc(db, 'users', uid);
  const snap = await getDoc(ref);
  const adminFields = {
    uid,
    email,
    fullName: 'DxD Admin',
    isAdmin: true,
    isActive: true,
    points: snap.exists() ? (snap.data().points ?? 0) : 0,
  };

  if (!snap.exists()) {
    await setDoc(ref, {
      ...adminFields,
      createdAt: new Date().toISOString(),
    });
    console.log('Created Firestore users/' + uid + ' with isAdmin:true');
  } else if (snap.data()?.isAdmin !== true) {
    await updateDoc(ref, { isAdmin: true, isActive: true, fullName: snap.data()?.fullName || 'DxD Admin' });
    console.log('Updated users/' + uid + ' isAdmin:true');
  } else {
    console.log('users/' + uid + ' already isAdmin:true');
  }
}

async function main() {
  let uid;
  try {
    const cred = await createUserWithEmailAndPassword(auth, EMAIL, PASSWORD);
    uid = cred.user.uid;
    console.log('Created Auth user');
  } catch (err) {
    if (err?.code === 'auth/email-already-in-use') {
      console.log('Email already in use — signing in…');
      const cred = await signInWithEmailAndPassword(auth, EMAIL, PASSWORD);
      uid = cred.user.uid;
    } else {
      console.error('Auth failed:', err?.code || err?.message || err);
      process.exit(1);
    }
  }

  console.log('UID:', uid);
  console.log('Email:', EMAIL);

  try {
    await ensureUserDoc(uid, EMAIL);
    console.log('DONE — login at /dashboard with', EMAIL);
  } catch (err) {
    console.error('Firestore write failed (rules may block isAdmin):', err?.code || err?.message || err);
    console.error('Auth user exists. Set isAdmin:true manually on users/' + uid);
    process.exit(2);
  }
}

main();
