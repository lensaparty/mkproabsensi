# Absensi Karyawan Firebase (Enterprise Lite)

Aplikasi absensi karyawan berbasis web dengan:
- Firebase Authentication (Email/Password)
- Firestore Database
- Firebase Hosting
- Google Drive (upload foto via Apps Script Web App)
- HTML + Tailwind CSS
- PWA (manifest + service worker)
- Export Excel (SheetJS)

## Fitur Utama
- Login role: `admin_hr`, `manager_cabang`, `karyawan`
- Self-register karyawan (nama, no hp, email, distrik, jenis pekerjaan)
- Absen MASUK/PULANG + GPS + selfie kamera
- Admin HR:
  - Data absensi + filter tanggal/bulan
  - Manajemen karyawan
  - Manajemen cabang
  - Approval cuti
  - Generate payroll bulanan
  - Export Excel absensi, payroll, rekap cabang
  - Audit log
- Manager Cabang:
  - Monitoring absensi distrik/cabang
  - Export Excel absensi cabang
  - Export Excel rekap bulanan cabang

## Struktur Project
```text
firebase-absensi/
├── firebase.json
├── firestore.rules
├── storage.rules
├── README.md
├── apps-script/
│   ├── Code.gs
│   └── README.md
└── public/
    ├── index.html
    ├── manifest.json
    ├── service-worker.js
    ├── icons/
    └── js/
        ├── app.js
        ├── firebase-config.js
        ├── firebase-config.example.js
        ├── drive-upload-config.js
        └── drive-upload-config.example.js
```

## Setup
1. Buat project Firebase.
2. Aktifkan Authentication -> Email/Password.
3. Aktifkan Firestore Database.
4. Isi `public/js/firebase-config.js` dengan config Firebase Web App.
5. Setup Apps Script upload Drive sesuai `apps-script/README.md`.
6. Isi `public/js/drive-upload-config.js`:
   - `APPS_SCRIPT_URL`
   - `UPLOAD_TOKEN`

## Deploy
```bash
cd firebase-absensi
npx firebase-tools login
npx firebase-tools use <project-id>
npx firebase-tools deploy --only firestore:rules,hosting
```

## Data User Firestore
Collection: `users`
Document ID: `UID` dari Firebase Auth.

Contoh `admin_hr`:
```json
{
  "nama": "Admin HR",
  "no_hp": "08123456789",
  "email": "admin@mail.co",
  "distrik": "LEMBUR UNITED",
  "jenis_pekerjaan": "mobil",
  "role": "admin_hr"
}
```

Contoh `manager_cabang`:
```json
{
  "nama": "Manager A",
  "no_hp": "08111111111",
  "email": "manager@mail.co",
  "distrik": "LEMBUR UNITED",
  "jenis_pekerjaan": "mobil",
  "role": "manager_cabang"
}
```

Contoh `karyawan` (auto dari form register):
```json
{
  "nama": "Karyawan A",
  "no_hp": "08222222222",
  "email": "karyawan@mail.co",
  "distrik": "GULA AREN",
  "jenis_pekerjaan": "motor",
  "role": "karyawan"
}
```
