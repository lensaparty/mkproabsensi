import { initializeApp } from "firebase/app";
import {
  connectAuthEmulator,
  createUserWithEmailAndPassword,
  getAuth,
  signInWithEmailAndPassword
} from "firebase/auth";
import {
  connectFirestoreEmulator,
  doc,
  getFirestore,
  serverTimestamp,
  setDoc
} from "firebase/firestore";

const app = initializeApp({
  apiKey: "demo",
  authDomain: "demo",
  projectId: "mkpro-absensi-online"
});

const auth = getAuth(app);
const db = getFirestore(app, "absensi-online");

connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
connectFirestoreEmulator(db, "127.0.0.1", 8080);

const distrikList = [
  "LEMBUR UNITED",
  "GULA AREN",
  "PHOENIX",
  "INFERNO",
  "FAMOUS",
  "NORTH EMPIRE"
];

const users = [
  {
    nama: "ADMIN PUSAT",
    email: "adminpusat@mail.co",
    password: "123456",
    role: "admin_hr",
    distrik: "LEMBUR UNITED",
    jenis_pekerjaan: "motor",
    no_hp: "081200000001"
  },
  {
    nama: "MANAGER AREA",
    email: "manager@mail.co",
    password: "123456",
    role: "manager_cabang",
    distrik: "NORTH EMPIRE",
    jenis_pekerjaan: "motor",
    no_hp: "081200000002"
  },
  {
    nama: "KARYAWAN SATU",
    email: "karyawan1@mail.co",
    password: "123456",
    role: "karyawan",
    distrik: "LEMBUR UNITED",
    jenis_pekerjaan: "motor",
    no_hp: "081200000003"
  },
  {
    nama: "KARYAWAN DUA",
    email: "karyawan2@mail.co",
    password: "123456",
    role: "karyawan",
    distrik: "NORTH EMPIRE",
    jenis_pekerjaan: "mobil",
    no_hp: "081200000004"
  }
];

const defaultSchedules = [
  {
    scope: "distrik",
    target: "LEMBUR UNITED",
    jam_masuk: "08:00:00",
    jam_pulang: "17:00:00"
  },
  {
    scope: "distrik",
    target: "NORTH EMPIRE",
    jam_masuk: "08:30:00",
    jam_pulang: "17:30:00"
  }
];

async function upsertDistrik() {
  for (const namaDistrik of distrikList) {
    await setDoc(
      doc(db, "distrik", namaDistrik),
      {
        nama_distrik: namaDistrik,
        updated_at: serverTimestamp()
      },
      { merge: true }
    );
  }
}

async function ensureUserAccount(email, password) {
  try {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    return cred.user.uid;
  } catch (err) {
    if (err?.code !== "auth/email-already-in-use") throw err;
    const signed = await signInWithEmailAndPassword(auth, email, password);
    return signed.user.uid;
  }
}

async function upsertUsers() {
  const mapped = [];
  for (const item of users) {
    const uid = await ensureUserAccount(item.email, item.password);
    await setDoc(
      doc(db, "users", uid),
      {
        nama: item.nama,
        email: item.email,
        role: item.role,
        distrik: item.distrik,
        jenis_pekerjaan: item.jenis_pekerjaan,
        no_hp: item.no_hp,
        updated_at: serverTimestamp()
      },
      { merge: true }
    );
    mapped.push({ ...item, uid });
  }
  return mapped;
}

async function upsertSchedules() {
  for (const item of defaultSchedules) {
    const id = `${item.scope}__${item.target}`;
    await setDoc(
      doc(db, "work_schedules", id),
      {
        ...item,
        updated_by_uid: "seed-script",
        updated_at: serverTimestamp()
      },
      { merge: true }
    );
  }
}

async function run() {
  await upsertDistrik();
  const seededUsers = await upsertUsers();
  await upsertSchedules();
  console.log("SEED OK");
  console.table(
    seededUsers.map((u) => ({
      role: u.role,
      nama: u.nama,
      email: u.email,
      password: u.password,
      distrik: u.distrik,
      uid: u.uid
    }))
  );
}

run().catch((err) => {
  console.error("SEED FAILED:", err?.code || "", err?.message || err);
  process.exit(1);
});
