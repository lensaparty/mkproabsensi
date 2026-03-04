# Apps Script Upload Endpoint (Google Drive)

## 1) Buat folder Drive
- Buat folder untuk foto absensi.
- Copy `FOLDER_ID` dari URL folder.

## 2) Buat Apps Script
- Buka [https://script.new](https://script.new)
- Paste isi `Code.gs` dari folder ini.
- Ganti:
  - `FOLDER_ID`
  - `UPLOAD_TOKEN`

## 3) Deploy Web App
- Deploy -> New deployment -> Web app
- Execute as: `Me`
- Who has access: `Anyone`
- Deploy, lalu copy URL `/exec`

## 4) Sinkron ke frontend
- Buka `public/js/drive-upload-config.js`
- Isi:
  - `APPS_SCRIPT_URL` = URL web app tadi
  - `UPLOAD_TOKEN` = token yang sama

## 5) Redeploy Firebase Hosting
```bash
npx firebase-tools deploy --only hosting
```
