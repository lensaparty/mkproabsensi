import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc } from "firebase/firestore";
import { getAuth, connectAuthEmulator, createUserWithEmailAndPassword } from "firebase/auth";
import { connectFirestoreEmulator, serverTimestamp } from "firebase/firestore";

const app = initializeApp({ apiKey: "demo", authDomain: "demo", projectId: "mkpro-absensi-online" });
const auth = getAuth(app);
const db = getFirestore(app, "absensi-online");

connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
connectFirestoreEmulator(db, "127.0.0.1", 8080);

const email = "adminpusat@mail.co";
const password = "123456";

const cred = await createUserWithEmailAndPassword(auth, email, password);
await setDoc(doc(db, "users", cred.user.uid), {
  nama: "ADMIN PUSAT",
  email,
  role: "admin_hr",
  distrik: "LEMBUR UNITED",
  jenis_pekerjaan: "motor",
  no_hp: "0812",
  created_at: serverTimestamp(),
  updated_at: serverTimestamp()
});
console.log("OK admin lokal dibuat:", email, "password:", password, "uid:", cred.user.uid);
