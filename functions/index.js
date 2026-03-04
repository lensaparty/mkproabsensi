const { onCall, HttpsError } = require('firebase-functions/v2/https');
const admin = require('firebase-admin');
const { getFirestore } = require('firebase-admin/firestore');

admin.initializeApp();

const db = getFirestore('absensi-online');

async function ensureAdminHr(context) {
  const uid = context.auth?.uid;
  if (!uid) {
    throw new HttpsError('unauthenticated', 'Harus login.');
  }
  const userDoc = await db.collection('users').doc(uid).get();
  const role = String(userDoc.data()?.role || '').toLowerCase();
  if (!userDoc.exists || (role !== 'admin_hr' && role !== 'admin')) {
    throw new HttpsError('permission-denied', 'Hanya admin HR.');
  }
  return uid;
}

exports.adminSetUserPassword = onCall(
  {
    region: 'asia-southeast1',
    cors: true
  },
  async (request) => {
    await ensureAdminHr(request);
    const targetUid = String(request.data?.targetUid || '').trim();
    const newPassword = String(request.data?.newPassword || '').trim();

    if (!targetUid) {
      throw new HttpsError('invalid-argument', 'targetUid wajib.');
    }
    if (newPassword.length < 6) {
      throw new HttpsError('invalid-argument', 'Password minimal 6 karakter.');
    }

    const targetDoc = await db.collection('users').doc(targetUid).get();
    const targetRole = String(targetDoc.data()?.role || '').toLowerCase();
    if (!targetDoc.exists) {
      throw new HttpsError('not-found', 'User target tidak ditemukan.');
    }
    if (!['karyawan', 'manager_cabang'].includes(targetRole)) {
      throw new HttpsError('permission-denied', 'Hanya untuk karyawan/manager.');
    }

    await admin.auth().updateUser(targetUid, { password: newPassword });

    await db.collection('audit_logs').add({
      actor_uid: request.auth.uid,
      actor_email: request.auth.token?.email || '',
      actor_role: 'admin_hr',
      action: 'user_password_set_by_admin',
      detail: `targetUid=${targetUid}; role=${targetRole}`,
      created_at: admin.firestore.FieldValue.serverTimestamp()
    });

    return { success: true, targetUid };
  }
);
