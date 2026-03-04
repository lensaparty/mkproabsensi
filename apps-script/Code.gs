const FOLDER_ID = '1vgENJ3OWtBgbycU5IzZ49gGQS0z_eN2w';
const UPLOAD_TOKEN = 'absensi-online';
const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;
const RATE_LIMIT_SECONDS = 4;

function jsonOut(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents || '{}');

    if (!body.token || body.token !== UPLOAD_TOKEN) {
      return jsonOut({ success: false, message: 'Unauthorized token' });
    }

    if (!body.base64Data || !body.fileName) {
      return jsonOut({ success: false, message: 'Data upload tidak lengkap' });
    }
    if (!body.mimeType || String(body.mimeType).indexOf('image/') !== 0) {
      return jsonOut({ success: false, message: 'File harus image/*' });
    }

    const uid = String(body.uid || 'anon');
    const cacheKey = `absen_upload_${uid}`;
    const cache = CacheService.getScriptCache();
    if (cache.get(cacheKey)) {
      return jsonOut({ success: false, message: 'Terlalu cepat upload berulang. Coba lagi sebentar.' });
    }
    cache.put(cacheKey, '1', RATE_LIMIT_SECONDS);

    const folder = DriveApp.getFolderById(FOLDER_ID);
    const bytes = Utilities.base64Decode(body.base64Data);
    if (bytes.length > MAX_UPLOAD_BYTES) {
      return jsonOut({ success: false, message: 'Ukuran file terlalu besar (maks 2MB).' });
    }
    const blob = Utilities.newBlob(bytes, body.mimeType || 'image/jpeg', body.fileName);
    const file = folder.createFile(blob);

    // Opsi: share hanya link viewer. Untuk internal lebih aman pakai domain.
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

    return jsonOut({
      success: true,
      fileId: file.getId(),
      url: `https://drive.google.com/uc?export=view&id=${file.getId()}`
    });
  } catch (err) {
    return jsonOut({ success: false, message: String(err) });
  }

}

function testFolderAccess() {
  const folder = DriveApp.getFolderById(FOLDER_ID);
  Logger.log(folder.getName());
}
