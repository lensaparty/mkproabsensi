import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { connectAuthEmulator, getAuth } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { connectFunctionsEmulator, getFunctions } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-functions.js';
import { connectFirestoreEmulator, getFirestore } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

const firebaseConfig = {
  apiKey: 'AIzaSyBx8AywSgdrc8y84i1922tIyg29_r4EZwk',
  authDomain: 'mkpro-absensi-online.firebaseapp.com',
  projectId: 'mkpro-absensi-online',
  storageBucket: 'mkpro-absensi-online.firebasestorage.app',
  messagingSenderId: '377101288692',
  appId: '1:377101288692:web:9e35c09cbcaf2766be0aa1',
  measurementId: 'G-SZYM9HMFX0'
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app, 'absensi-online');
const functionsClient = getFunctions(app, 'asia-southeast1');

const isLocalhost = ['localhost', '127.0.0.1'].includes(window.location.hostname);
if (isLocalhost) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8080);
  connectFunctionsEmulator(functionsClient, '127.0.0.1', 5003);
}

export { auth, db, functionsClient };
