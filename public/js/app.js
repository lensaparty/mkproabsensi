import {
  EmailAuthProvider,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged,
  updatePassword
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { httpsCallable } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-functions.js';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  addDoc,
  collection,
  serverTimestamp,
  query,
  where,
  orderBy,
  limit,
  getDocs
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { auth, db, functionsClient } from './firebase-config.js';
import { APPS_SCRIPT_URL, UPLOAD_TOKEN } from './drive-upload-config.js';

const ROLE = {
  ADMIN_HR: 'admin_hr',
  MANAGER_CABANG: 'manager_cabang',
  KARYAWAN: 'karyawan'
};

const DISTRIK_LIST = ['LEMBUR UNITED', 'GULA AREN', 'PHOENIX', 'INFERNO', 'FAMOUS', 'NORTH EMPIRE'];

const MAX_ACCURACY_M = 50;
const MAX_SELFIE_SIZE_BYTES = 2 * 1024 * 1024;
const DEFAULT_WORK_SCHEDULE = {
  jam_masuk: '08:00:00',
  jam_pulang: '17:00:00'
};
const DEFAULT_OFFICE = {
  lat: -6.8041466,
  lon: 107.1136896,
  radius: 100
};
const STORAGE_KEYS = {
  office: 'absensi_office_setting'
};
const APP_SESSION_VERSION = 'force-reauth-v2';
const SESSION_VERSION_KEY = 'absensi_session_version';
const FLASH_MESSAGE_KEY = 'absensi_flash_message';
const FORCED_LOGOUT_DAY_KEY = 'absensi_forced_logout_day';
const ENABLE_GLOBAL_SESSION_RESET = false;

const el = {
  loginSection: document.getElementById('loginSection'),
  appSection: document.getElementById('appSection'),
  loginForm: document.getElementById('loginForm'),
  registerForm: document.getElementById('registerForm'),
  email: document.getElementById('email'),
  password: document.getElementById('password'),
  toggleLoginPasswordBtn: document.getElementById('toggleLoginPasswordBtn'),
  forgotPasswordBtn: document.getElementById('forgotPasswordBtn'),
  openRegisterFromLoginBtn: document.getElementById('openRegisterFromLoginBtn'),
  backToLoginBtn: document.getElementById('backToLoginBtn'),
  regNama: document.getElementById('regNama'),
  regNoHp: document.getElementById('regNoHp'),
  regEmail: document.getElementById('regEmail'),
  regPassword: document.getElementById('regPassword'),
  toggleRegisterPasswordBtn: document.getElementById('toggleRegisterPasswordBtn'),
  regDistrik: document.getElementById('regDistrik'),
  regJenisPekerjaan: document.getElementById('regJenisPekerjaan'),
  loginMessage: document.getElementById('loginMessage'),
  logoutBtn: document.getElementById('logoutBtn'),
  logoutBtnAdmin: document.getElementById('logoutBtnAdmin'),
  logoutBtnAdminSidebar: document.getElementById('logoutBtnAdminSidebar'),
  appHeader: document.getElementById('appHeader'),
  userInfo: document.getElementById('userInfo'),

  employeePanel: document.getElementById('employeePanel'),
  employeeGreetingName: document.getElementById('employeeGreetingName'),
  employeeGreetingSub: document.getElementById('employeeGreetingSub'),
  todayStatusBadge: document.getElementById('todayStatusBadge'),
  todayDateLabel: document.getElementById('todayDateLabel'),
  activeScheduleInfo: document.getElementById('activeScheduleInfo'),
  todayMasukTime: document.getElementById('todayMasukTime'),
  todayPulangTime: document.getElementById('todayPulangTime'),
  attendancePercentRing: document.getElementById('attendancePercentRing'),
  attendancePercentText: document.getElementById('attendancePercentText'),
  statHadir: document.getElementById('statHadir'),
  statField: document.getElementById('statField'),
  statTanpaKet: document.getElementById('statTanpaKet'),
  statHariLewat: document.getElementById('statHariLewat'),
  calendarPrevBtn: document.getElementById('calendarPrevBtn'),
  calendarNextBtn: document.getElementById('calendarNextBtn'),
  calendarMonthLabel: document.getElementById('calendarMonthLabel'),
  attendanceCalendarGrid: document.getElementById('attendanceCalendarGrid'),
  employeeHomeView: document.getElementById('employeeHomeView'),
  employeeHistoryView: document.getElementById('employeeHistoryView'),
  employeeProfileView: document.getElementById('employeeProfileView'),
  employeeRouteView: document.getElementById('employeeRouteView'),
  employeeNavHome: document.getElementById('employeeNavHome'),
  employeeNavHistory: document.getElementById('employeeNavHistory'),
  employeeNavProfile: document.getElementById('employeeNavProfile'),
  employeeNavRoute: document.getElementById('employeeNavRoute'),
  managerPanel: document.getElementById('managerPanel'),
  adminHrPanel: document.getElementById('adminHrPanel'),
  adminHelloName: document.getElementById('adminHelloName'),
  adminHelloRole: document.getElementById('adminHelloRole'),
  adminHeaderName: document.getElementById('adminHeaderName'),
  adminHeaderRole: document.getElementById('adminHeaderRole'),

  startCameraBtn: document.getElementById('startCameraBtn'),
  captureBtn: document.getElementById('captureBtn'),
  absenMasukBtn: document.getElementById('absenMasukBtn'),
  absenPulangBtn: document.getElementById('absenPulangBtn'),
  keteranganField: document.getElementById('keteranganField'),
  video: document.getElementById('video'),
  canvas: document.getElementById('canvas'),
  preview: document.getElementById('preview'),
  gpsInfo: document.getElementById('gpsInfo'),
  employeeMessage: document.getElementById('employeeMessage'),
  employeeProfileForm: document.getElementById('employeeProfileForm'),
  employeePasswordForm: document.getElementById('employeePasswordForm'),
  profileNama: document.getElementById('profileNama'),
  profileNoHp: document.getElementById('profileNoHp'),
  profileEmail: document.getElementById('profileEmail'),
  profileDistrik: document.getElementById('profileDistrik'),
  profileJenisPekerjaan: document.getElementById('profileJenisPekerjaan'),
  profileMessage: document.getElementById('profileMessage'),
  profileCurrentPassword: document.getElementById('profileCurrentPassword'),
  profileNewPassword: document.getElementById('profileNewPassword'),
  profileConfirmPassword: document.getElementById('profileConfirmPassword'),
  profilePasswordMessage: document.getElementById('profilePasswordMessage'),
  myAttendanceList: document.getElementById('myAttendanceList'),

  managerDateFilter: document.getElementById('managerDateFilter'),
  managerMonthFilter: document.getElementById('managerMonthFilter'),
  managerFilterBtn: document.getElementById('managerFilterBtn'),
  managerResetBtn: document.getElementById('managerResetBtn'),
  managerExportAttendanceBtn: document.getElementById('managerExportAttendanceBtn'),
  managerExportRekapBtn: document.getElementById('managerExportRekapBtn'),
  managerMessage: document.getElementById('managerMessage'),
  managerAttendanceTable: document.getElementById('managerAttendanceTable'),

  adminHrTabs: document.getElementById('adminHrTabs'),
  adminHrQuickTabs: document.getElementById('adminHrQuickTabs'),
  summaryCards: document.getElementById('summaryCards'),
  ringkasCalendarMonthLabel: document.getElementById('ringkasCalendarMonthLabel'),
  ringkasCalendarGrid: document.getElementById('ringkasCalendarGrid'),
  ringkasScheduleList: document.getElementById('ringkasScheduleList'),
  ringkasAttendanceRate: document.getElementById('ringkasAttendanceRate'),
  ringkasHeatmap: document.getElementById('ringkasHeatmap'),
  ringkasPerfValue: document.getElementById('ringkasPerfValue'),
  ringkasTasks: document.getElementById('ringkasTasks'),
  ringkasEmployeeAttendanceTable: document.getElementById('ringkasEmployeeAttendanceTable'),
  adminCalendarMonthLabel: document.getElementById('adminCalendarMonthLabel'),
  adminCalendarGrid: document.getElementById('adminCalendarGrid'),
  adminScheduleList: document.getElementById('adminScheduleList'),
  adminCalendarInsights: document.getElementById('adminCalendarInsights'),
  adminPerformanceMetrics: document.getElementById('adminPerformanceMetrics'),
  adminPerformanceBreakdown: document.getElementById('adminPerformanceBreakdown'),
  adminRecentActivities: document.getElementById('adminRecentActivities'),
  adminDateFilter: document.getElementById('adminDateFilter'),
  adminMonthFilter: document.getElementById('adminMonthFilter'),
  adminFilterBtn: document.getElementById('adminFilterBtn'),
  adminResetBtn: document.getElementById('adminResetBtn'),
  adminExportAttendanceBtn: document.getElementById('adminExportAttendanceBtn'),
  adminExportCabangBtn: document.getElementById('adminExportCabangBtn'),
  adminMessage: document.getElementById('adminMessage'),
  adminAttendanceTable: document.getElementById('adminAttendanceTable'),

  reloadUsersBtn: document.getElementById('reloadUsersBtn'),
  distrikForm: document.getElementById('distrikForm'),
  distrikNama: document.getElementById('distrikNama'),
  hapusDistrikBtn: document.getElementById('hapusDistrikBtn'),
  distrikMessage: document.getElementById('distrikMessage'),
  usersTable: document.getElementById('usersTable'),
  usersMessage: document.getElementById('usersMessage'),

  cabangForm: document.getElementById('cabangForm'),
  cabangNama: document.getElementById('cabangNama'),
  cabangLat: document.getElementById('cabangLat'),
  cabangLon: document.getElementById('cabangLon'),
  cabangRadius: document.getElementById('cabangRadius'),
  cabangTable: document.getElementById('cabangTable'),
  cabangMessage: document.getElementById('cabangMessage'),

  routeExcelFile: document.getElementById('routeExcelFile'),
  routeImportBtn: document.getElementById('routeImportBtn'),
  routeOpenMapsBtn: document.getElementById('routeOpenMapsBtn'),
  routeTable: document.getElementById('routeTable'),
  routeMessage: document.getElementById('routeMessage'),
  employeeRouteExcelFile: document.getElementById('employeeRouteExcelFile'),
  employeeRouteImportBtn: document.getElementById('employeeRouteImportBtn'),
  employeeRouteOpenMapsBtn: document.getElementById('employeeRouteOpenMapsBtn'),
  employeeRouteTable: document.getElementById('employeeRouteTable'),
  employeeRouteMessage: document.getElementById('employeeRouteMessage'),

  reloadCutiBtn: document.getElementById('reloadCutiBtn'),
  cutiTable: document.getElementById('cutiTable'),
  cutiMessage: document.getElementById('cutiMessage'),

  payrollMonth: document.getElementById('payrollMonth'),
  generatePayrollBtn: document.getElementById('generatePayrollBtn'),
  reloadPayrollBtn: document.getElementById('reloadPayrollBtn'),
  exportPayrollBtn: document.getElementById('exportPayrollBtn'),
  exportMonthlyRecapBtn: document.getElementById('exportMonthlyRecapBtn'),
  payrollTable: document.getElementById('payrollTable'),
  payrollMessage: document.getElementById('payrollMessage'),

  reloadAuditBtn: document.getElementById('reloadAuditBtn'),
  auditTable: document.getElementById('auditTable'),
  auditMessage: document.getElementById('auditMessage'),

  settingForm: document.getElementById('settingForm'),
  settingOfficeLat: document.getElementById('settingOfficeLat'),
  settingOfficeLon: document.getElementById('settingOfficeLon'),
  settingOfficeRadius: document.getElementById('settingOfficeRadius'),
  downloadBackupBtn: document.getElementById('downloadBackupBtn'),
  settingMessage: document.getElementById('settingMessage'),

  scheduleDistrikForm: document.getElementById('scheduleDistrikForm'),
  scheduleDistrikTarget: document.getElementById('scheduleDistrikTarget'),
  scheduleDistrikMasuk: document.getElementById('scheduleDistrikMasuk'),
  scheduleDistrikPulang: document.getElementById('scheduleDistrikPulang'),
  scheduleUserForm: document.getElementById('scheduleUserForm'),
  scheduleUserTarget: document.getElementById('scheduleUserTarget'),
  scheduleUserMasuk: document.getElementById('scheduleUserMasuk'),
  scheduleUserPulang: document.getElementById('scheduleUserPulang'),
  scheduleTable: document.getElementById('scheduleTable'),
  scheduleMessage: document.getElementById('scheduleMessage')
};

let stream = null;
let selfieBlob = null;
let currentUserProfile = null;
let currentRole = null;
let isSubmittingAttendance = false;
let officeSetting = loadOfficeSetting();
let adminAttendanceRows = [];
let managerAttendanceRows = [];
let payrollRowsCache = [];
let currentCalendarMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
const holidayCache = new Map();
let distrikOptionsCache = [...DISTRIK_LIST];
let managedUsersCache = [];
let routePointsCache = [];

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/service-worker.js').then((registration) => {
      const activateWaitingWorker = (worker) => {
        if (worker) worker.postMessage({ type: 'SKIP_WAITING' });
      };

      navigator.serviceWorker.addEventListener('controllerchange', () => {
        window.location.reload();
      }, { once: true });

      if (registration.waiting) activateWaitingWorker(registration.waiting);

      registration.addEventListener('updatefound', () => {
        const newWorker = registration.installing;
        if (!newWorker) return;
        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            activateWaitingWorker(newWorker);
          }
        });
      });

      registration.update().catch(() => {});
    }).catch(() => {});
  });
}

function setText(target, text, type = 'normal') {
  if (!target) return;
  target.className = 'text-sm mt-1';
  if (type === 'error') target.classList.add('text-red-600');
  if (type === 'success') target.classList.add('text-emerald-600');
  if (type === 'info') target.classList.add('text-slate-600');
  target.textContent = text;
}

function showAttendancePopup(message) {
  window.alert(message);
}

function setFlashMessage(message) {
  try {
    sessionStorage.setItem(FLASH_MESSAGE_KEY, String(message || ''));
  } catch (_err) {}
}

function consumeFlashMessage() {
  try {
    const message = sessionStorage.getItem(FLASH_MESSAGE_KEY);
    if (!message) return '';
    sessionStorage.removeItem(FLASH_MESSAGE_KEY);
    return message;
  } catch (_err) {
    return '';
  }
}

async function forceLogoutForReauth(message = 'Sesi diperbarui. Silakan login ulang.') {
  try {
    if (localStorage.getItem(FORCED_LOGOUT_DAY_KEY) === formatDate()) {
      return false;
    }
    localStorage.setItem(FORCED_LOGOUT_DAY_KEY, formatDate());
  } catch (_err) {}
  setFlashMessage(message);
  try {
    await signOut(auth);
  } catch (_err) {}
  return true;
}

function shouldForceSessionReset() {
  if (!ENABLE_GLOBAL_SESSION_RESET) return false;
  try {
    return localStorage.getItem(SESSION_VERSION_KEY) !== `${APP_SESSION_VERSION}:${formatDate()}`;
  } catch (_err) {
    return false;
  }
}

function markSessionVersionApplied() {
  try {
    localStorage.setItem(SESSION_VERSION_KEY, `${APP_SESSION_VERSION}:${formatDate()}`);
  } catch (_err) {}
}

function humanizeError(err, fallback = 'Terjadi kesalahan.') {
  const code = String(err?.code || '');
  const message = String(err?.message || '');
  if (code.includes('permission-denied') || /insufficient permissions/i.test(message)) {
    return 'Izin akses ditolak. Coba muat ulang. Jika tetap gagal, hubungi admin.';
  }
  if (code.includes('unauthenticated')) {
    return 'Sesi login habis. Silakan login ulang.';
  }
  if (code.includes('not-found')) {
    return 'Data tidak ditemukan.';
  }
  return message || fallback;
}

async function runWithFreshToken(action) {
  try {
    return await action();
  } catch (err) {
    const code = String(err?.code || '');
    const message = String(err?.message || '');
    const needRetry = code.includes('permission-denied') || /insufficient permissions/i.test(message);
    if (!needRetry || !auth.currentUser) throw err;
    await auth.currentUser.getIdToken(true);
    try {
      return await action();
    } catch (retryErr) {
      throw retryErr;
    }
  }
}

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));
}

function normalizeRole(role) {
  if (role === 'admin') return ROLE.ADMIN_HR;
  if (role === 'manager') return ROLE.MANAGER_CABANG;
  if (Object.values(ROLE).includes(role)) return role;
  return ROLE.KARYAWAN;
}

function formatDate(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

function formatTime(date = new Date()) {
  return date.toLocaleTimeString('id-ID', { hour12: false });
}

function normalizeDistrik(value) {
  return String(value || '').trim().toUpperCase().replace(/\s+/g, ' ');
}

function normalizeHeader(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[\s_\-./]+/g, '');
}

function toNumberCoordinate(value) {
  if (typeof value === 'number') return value;
  const str = String(value || '').trim().replace(',', '.');
  if (!str) return Number.NaN;
  return Number(str);
}

function normalizeClock(value, fallback) {
  const raw = String(value || '').trim();
  if (/^\d{2}:\d{2}:\d{2}$/.test(raw)) return raw;
  if (/^\d{2}:\d{2}$/.test(raw)) return `${raw}:00`;
  return fallback;
}

function toRadians(deg) {
  return (deg * Math.PI) / 180;
}

function haversineDistance(lat1, lon1, lat2, lon2) {
  const earthRadiusMeters = 6371000;
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusMeters * c;
}

function findKeyByAlias(row, aliases) {
  const entries = Object.keys(row || {}).map((key) => ({ key, norm: normalizeHeader(key) }));
  const aliasSet = new Set(aliases.map((a) => normalizeHeader(a)));
  const matched = entries.find((entry) => aliasSet.has(entry.norm));
  return matched ? matched.key : null;
}

function nearestNeighborSort(points, origin) {
  const remaining = [...points];
  const sorted = [];
  let current = { lat: origin.lat, lon: origin.lon };
  while (remaining.length) {
    let bestIdx = 0;
    let bestDistance = Number.POSITIVE_INFINITY;
    for (let i = 0; i < remaining.length; i += 1) {
      const p = remaining[i];
      const dist = haversineDistance(current.lat, current.lon, p.latitude, p.longitude);
      if (dist < bestDistance) {
        bestDistance = dist;
        bestIdx = i;
      }
    }
    const [next] = remaining.splice(bestIdx, 1);
    sorted.push(next);
    current = { lat: next.latitude, lon: next.longitude };
  }
  return sorted;
}

function buildGoogleMapsRouteUrl(points, origin = officeSetting) {
  if (!points.length) return '';
  if (points.length === 1) {
    return `https://www.google.com/maps/search/?api=1&query=${points[0].latitude},${points[0].longitude}`;
  }
  const destination = points[points.length - 1];
  const waypoints = points.slice(0, -1).map((p) => `${p.latitude},${p.longitude}`).join('|');
  const params = new URLSearchParams({
    api: '1',
    origin: `${origin.lat},${origin.lon}`,
    destination: `${destination.latitude},${destination.longitude}`,
    travelmode: 'driving'
  });
  if (waypoints) params.set('waypoints', waypoints);
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

function renderRouteTable(points, targetEl = el.routeTable, compact = false) {
  if (!targetEl) return;
  if (!points.length) {
    targetEl.innerHTML = `<tr><td colspan="${compact ? 5 : 7}" class="py-3 text-slate-500">Belum ada data rute.</td></tr>`;
    return;
  }
  if (compact) {
    targetEl.innerHTML = points.map((p, idx) => `
      <tr class="border-b">
        <td class="py-2 pr-4">${idx + 1}</td>
        <td class="py-2 pr-4">${esc(p.nama || `Titik ${idx + 1}`)}</td>
        <td class="py-2 pr-4">${esc(p.latitude.toFixed(6))}</td>
        <td class="py-2 pr-4">${esc(p.longitude.toFixed(6))}</td>
        <td class="py-2 pr-4">
          <a class="text-emerald-700 underline" target="_blank" href="https://maps.google.com/?q=${p.latitude},${p.longitude}">Maps</a>
        </td>
      </tr>
    `).join('');
    return;
  }
  targetEl.innerHTML = points.map((p, idx) => `
    <tr class="border-b">
      <td class="py-2 pr-4">${idx + 1}</td>
      <td class="py-2 pr-4">${esc(p.nama || `Titik ${idx + 1}`)}</td>
      <td class="py-2 pr-4">${esc(p.tanggal || '-')}</td>
      <td class="py-2 pr-4">${esc(p.jam || '-')}</td>
      <td class="py-2 pr-4">${esc(p.latitude.toFixed(6))}</td>
      <td class="py-2 pr-4">${esc(p.longitude.toFixed(6))}</td>
      <td class="py-2 pr-4">
        <a class="text-emerald-700 underline" target="_blank" href="https://maps.google.com/?q=${p.latitude},${p.longitude}">Maps</a>
      </td>
    </tr>
  `).join('');
}

async function parseRouteFile(file) {
  if (!file) throw new Error('Pilih file Excel dulu.');
  const buffer = await file.arrayBuffer();
  const workbook = window.XLSX.read(buffer, { type: 'array' });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) throw new Error('Sheet tidak ditemukan.');
  const rawRows = window.XLSX.utils.sheet_to_json(workbook.Sheets[firstSheetName], { defval: '' });
  if (!rawRows.length) throw new Error('Data sheet kosong.');

  const sample = rawRows[0];
  const latKey = findKeyByAlias(sample, ['lat', 'latitude', 'koordinatlat', 'lintang', 'y']);
  const lonKey = findKeyByAlias(sample, ['lon', 'lng', 'long', 'longitude', 'koordinatlon', 'bujur', 'x']);
  const nameKey = findKeyByAlias(sample, ['nama', 'name', 'lokasi', 'tujuan', 'outlet', 'customer']);
  const dateKey = findKeyByAlias(sample, ['tanggal', 'date', 'tgl']);
  const timeKey = findKeyByAlias(sample, ['jam', 'time', 'waktu']);
  const seqKey = findKeyByAlias(sample, ['urutan', 'seq', 'order', 'no', 'nourut']);

  if (!latKey || !lonKey) {
    throw new Error('Kolom latitude/longitude tidak ketemu. Gunakan header seperti: lat, lon.');
  }

  const parsed = rawRows
    .map((row) => {
      const latitude = toNumberCoordinate(row[latKey]);
      const longitude = toNumberCoordinate(row[lonKey]);
      return {
        nama: nameKey ? String(row[nameKey] || '').trim() : '',
        tanggal: dateKey ? String(row[dateKey] || '').trim() : '',
        jam: timeKey ? String(row[timeKey] || '').trim() : '',
        urutanRaw: seqKey ? Number(row[seqKey]) : Number.NaN,
        latitude,
        longitude
      };
    })
    .filter((item) => Number.isFinite(item.latitude) && Number.isFinite(item.longitude));

  if (!parsed.length) throw new Error('Tidak ada titik koordinat valid di file.');

  const hasSequence = parsed.some((p) => Number.isFinite(p.urutanRaw));
  const points = hasSequence
    ? [...parsed].sort((a, b) => (Number.isFinite(a.urutanRaw) ? a.urutanRaw : 999999) - (Number.isFinite(b.urutanRaw) ? b.urutanRaw : 999999))
    : nearestNeighborSort(parsed, { lat: officeSetting.lat, lon: officeSetting.lon });
  return { points, hasSequence };
}

async function importRouteFromExcel(fileInputEl, messageTarget, tableTarget, compact = false) {
  const file = fileInputEl?.files?.[0];
  const result = await parseRouteFile(file);
  routePointsCache = result.points;
  renderRouteTable(routePointsCache, tableTarget, compact);
  setText(messageTarget, `Import berhasil: ${routePointsCache.length} titik. ${result.hasSequence ? 'Urutan pakai kolom urutan.' : 'Urutan otomatis (nearest route).'}`, 'success');
  await logAudit('route_import', `points=${routePointsCache.length}; actor=${currentRole || 'unknown'}`);
}

function getMonthStartEnd(month) {
  const [y, m] = month.split('-').map((n) => Number(n));
  const start = new Date(y, m - 1, 1);
  const end = new Date(y, m, 0);
  return { start, end };
}

function loadOfficeSetting() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.office);
    if (!raw) return { ...DEFAULT_OFFICE };
    const parsed = JSON.parse(raw);
    return {
      lat: Number(parsed.lat) || DEFAULT_OFFICE.lat,
      lon: Number(parsed.lon) || DEFAULT_OFFICE.lon,
      radius: Number(parsed.radius) || DEFAULT_OFFICE.radius
    };
  } catch (_err) {
    return { ...DEFAULT_OFFICE };
  }
}

function saveOfficeSetting(newSetting) {
  officeSetting = {
    lat: Number(newSetting.lat),
    lon: Number(newSetting.lon),
    radius: Number(newSetting.radius)
  };
  localStorage.setItem(STORAGE_KEYS.office, JSON.stringify(officeSetting));
}

function exportExcel(fileName, rows) {
  if (!rows.length) {
    throw new Error('Tidak ada data untuk diexport.');
  }
  const worksheet = window.XLSX.utils.json_to_sheet(rows);
  const workbook = window.XLSX.utils.book_new();
  window.XLSX.utils.book_append_sheet(workbook, worksheet, 'Data');
  window.XLSX.writeFile(workbook, fileName);
}

function downloadJson(fileName, payload) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

async function logAudit(action, detail = '') {
  if (!auth.currentUser) return;
  try {
    await addDoc(collection(db, 'audit_logs'), {
      actor_uid: auth.currentUser.uid,
      actor_email: auth.currentUser.email || '',
      actor_role: currentRole || '',
      action,
      detail,
      created_at: serverTimestamp()
    });
  } catch (_err) {
    // intentionally ignore audit failure
  }
}

async function loadUserProfile(uid) {
  const refDoc = doc(db, 'users', uid);
  const snap = await getDoc(refDoc);
  if (snap.exists()) {
    const data = snap.data();
    return { ...data, role: normalizeRole(data.role) };
  }

  const currentEmail = String(auth.currentUser?.email || '').trim().toLowerCase();
  if (!currentEmail) {
    throw new Error('Profil user tidak ditemukan di Firestore.');
  }

  const fallbackQuery = query(
    collection(db, 'users'),
    where('email', '==', currentEmail),
    limit(1)
  );
  const fallbackSnap = await getDocs(fallbackQuery);
  if (fallbackSnap.empty) {
    throw new Error('Profil user tidak ditemukan di Firestore.');
  }

  const fallbackData = fallbackSnap.docs[0].data() || {};
  const normalizedRole = normalizeRole(fallbackData.role);

  if (normalizedRole === ROLE.KARYAWAN) {
    try {
      await setDoc(refDoc, {
        nama: String(fallbackData.nama || auth.currentUser?.displayName || currentEmail.split('@')[0] || '').trim(),
        no_hp: String(fallbackData.no_hp || '').trim(),
        email: currentEmail,
        distrik: normalizeDistrik(fallbackData.distrik || ''),
        jenis_pekerjaan: String(fallbackData.jenis_pekerjaan || 'motor').toLowerCase(),
        role: ROLE.KARYAWAN,
        updated_at: serverTimestamp()
      }, { merge: true });
    } catch (_err) {
      // Jika gagal self-heal, tetap pakai data fallback agar user tetap bisa lanjut.
    }
  }

  return { ...fallbackData, email: currentEmail, role: normalizedRole };
}

async function startCamera() {
  if (stream) return;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: false
    });
    el.video.srcObject = stream;
    setText(el.employeeMessage, 'Kamera aktif.', 'info');
  } catch (_err) {
    setText(el.employeeMessage, 'Akses kamera ditolak.', 'error');
  }
}

function captureSelfie() {
  if (!stream) {
    setText(el.employeeMessage, 'Aktifkan kamera dulu.', 'error');
    return;
  }

  const width = el.video.videoWidth || 640;
  const height = el.video.videoHeight || 480;
  el.canvas.width = width;
  el.canvas.height = height;
  const ctx = el.canvas.getContext('2d');
  ctx.drawImage(el.video, 0, 0, width, height);

  el.canvas.toBlob((blob) => {
    if (!blob) {
      setText(el.employeeMessage, 'Gagal ambil selfie.', 'error');
      return;
    }
    selfieBlob = blob;
    el.preview.src = URL.createObjectURL(blob);
    el.preview.classList.remove('hidden');
    setText(el.employeeMessage, 'Selfie siap.', 'success');
  }, 'image/jpeg', 0.9);
}

function getCurrentPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation tidak didukung browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => resolve(position),
      (error) => reject(new Error(error.message || 'Gagal mengambil GPS.')),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
    );
  });
}

function loadImageFromBlob(blob) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const blobUrl = URL.createObjectURL(blob);
    img.onload = () => {
      URL.revokeObjectURL(blobUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(blobUrl);
      reject(new Error('Gagal membaca gambar selfie.'));
    };
    img.src = blobUrl;
  });
}

async function addSelfieWatermark(sourceBlob, meta) {
  const image = await loadImageFromBlob(sourceBlob);
  const maxWidth = 960;
  const scale = Math.min(1, maxWidth / image.width);
  const width = Math.max(1, Math.round(image.width * scale));
  const height = Math.max(1, Math.round(image.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(image, 0, 0, width, height);

  const nowText = new Date().toLocaleString('id-ID');
  const lines = [
    `LAT: ${Number(meta.latitude).toFixed(6)} | LON: ${Number(meta.longitude).toFixed(6)}`,
    `ACC: ${Number(meta.accuracy).toFixed(2)}m | ${String(meta.lokasiType || '').toUpperCase()}`,
    `${nowText}`
  ];

  const fontSize = Math.max(12, Math.round(width * 0.018));
  const lineHeight = Math.round(fontSize * 1.35);
  const pad = Math.max(8, Math.round(width * 0.02));
  const boxHeight = pad * 2 + lineHeight * lines.length;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.58)';
  ctx.fillRect(0, height - boxHeight, width, boxHeight);
  ctx.fillStyle = '#ffffff';
  ctx.font = `${fontSize}px sans-serif`;
  ctx.textBaseline = 'top';

  lines.forEach((line, i) => {
    ctx.fillText(line, pad, height - boxHeight + pad + i * lineHeight);
  });

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) return reject(new Error('Gagal membuat watermark selfie.'));
      return resolve(blob);
    }, 'image/jpeg', 0.8);
  });
}

async function uploadSelfie(uid, type, meta = null) {
  if (!selfieBlob) throw new Error('Ambil selfie dulu.');
  let blobToUpload = selfieBlob;
  if (meta) {
    try {
      blobToUpload = await addSelfieWatermark(selfieBlob, meta);
    } catch (_err) {
      blobToUpload = selfieBlob;
    }
  }
  if (blobToUpload.size > MAX_SELFIE_SIZE_BYTES) {
    throw new Error('Ukuran selfie terlalu besar. Maksimum 2MB.');
  }

  const base64Data = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = String(reader.result || '');
      const raw = result.includes(',') ? result.split(',')[1] : '';
      if (!raw) return reject(new Error('Gagal encode foto.'));
      return resolve(raw);
    };
    reader.onerror = () => reject(new Error('Gagal membaca file foto.'));
    reader.readAsDataURL(blobToUpload);
  });

  const filename = `${uid}_${Date.now()}_${type}.jpg`;
  let lastError = null;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const res = await fetch(APPS_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ token: UPLOAD_TOKEN, fileName: filename, mimeType: 'image/jpeg', base64Data, uid })
      });
      const json = await res.json();
      if (!json.success || !json.url) throw new Error(json.message || 'Upload ke Google Drive gagal.');
      return json.url;
    } catch (err) {
      lastError = err;
      const delay = 500 * attempt;
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  throw new Error(lastError?.message || 'Upload foto gagal setelah retry.');
}

async function getTodayAttendanceState(uid, tanggal) {
  const qy = query(
    collection(db, 'attendance'),
    where('user_id', '==', uid),
    where('tanggal', '==', tanggal),
    limit(10)
  );
  const snap = await getDocs(qy);
  const docs = snap.docs.map((d) => d.data());
  return {
    hasMasuk: docs.some((d) => d.type === 'MASUK'),
    hasPulang: docs.some((d) => d.type === 'PULANG')
  };
}

async function getEffectiveWorkSchedule(userId, distrik) {
  const userScheduleRef = doc(db, 'work_schedules', `user__${userId}`);
  const distrikKey = normalizeDistrik(distrik);
  const distrikScheduleRef = doc(db, 'work_schedules', `distrik__${distrikKey}`);

  const [userSnap, distrikSnap] = await Promise.all([
    getDoc(userScheduleRef),
    getDoc(distrikScheduleRef)
  ]);

  if (userSnap.exists()) {
    const data = userSnap.data() || {};
    return {
      scope: 'user',
      target: userId,
      jam_masuk: normalizeClock(data.jam_masuk, DEFAULT_WORK_SCHEDULE.jam_masuk),
      jam_pulang: normalizeClock(data.jam_pulang, DEFAULT_WORK_SCHEDULE.jam_pulang)
    };
  }

  if (distrikSnap.exists()) {
    const data = distrikSnap.data() || {};
    return {
      scope: 'distrik',
      target: distrikKey,
      jam_masuk: normalizeClock(data.jam_masuk, DEFAULT_WORK_SCHEDULE.jam_masuk),
      jam_pulang: normalizeClock(data.jam_pulang, DEFAULT_WORK_SCHEDULE.jam_pulang)
    };
  }

  return {
    scope: 'default',
    target: 'default',
    jam_masuk: DEFAULT_WORK_SCHEDULE.jam_masuk,
    jam_pulang: DEFAULT_WORK_SCHEDULE.jam_pulang
  };
}

async function submitAttendance(type) {
  try {
    if (!currentUserProfile || currentRole !== ROLE.KARYAWAN) return;
    if (isSubmittingAttendance) return;
    isSubmittingAttendance = true;
    setText(el.employeeMessage, 'Memproses absensi...', 'info');

    const pos = await getCurrentPosition();
    const { latitude, longitude, accuracy } = pos.coords;
    el.gpsInfo.textContent = `GPS: lat ${latitude.toFixed(6)}, lon ${longitude.toFixed(6)}, acc ${accuracy.toFixed(2)}m`;

    const distance = haversineDistance(latitude, longitude, officeSetting.lat, officeSetting.lon);
    const lokasiType = distance <= officeSetting.radius ? 'office' : 'field';
    const keterangan = (el.keteranganField.value || '').trim();

    const now = new Date();
    const tanggal = formatDate(now);
    const jamNow = formatTime(now);
    await auth.currentUser.getIdToken(true);
    const schedule = {
      scope: 'default',
      target: 'default',
      jam_masuk: DEFAULT_WORK_SCHEDULE.jam_masuk,
      jam_pulang: DEFAULT_WORK_SCHEDULE.jam_pulang
    };

    const fotoUrl = await uploadSelfie(auth.currentUser.uid, type, {
      latitude,
      longitude,
      accuracy,
      lokasiType
    });
    const status = type === 'MASUK'
      ? (jamNow > schedule.jam_masuk ? 'TERLAMBAT' : 'HADIR')
      : (jamNow < schedule.jam_pulang ? 'PULANG_CEPAT' : 'PULANG');

    const attendancePayload = {
      user_id: auth.currentUser.uid,
      nama: currentUserProfile.nama || auth.currentUser.email,
      distrik: currentUserProfile.distrik || '',
      tanggal,
      jam: jamNow,
      type,
      latitude,
      longitude,
      accuracy,
      lokasi_type: lokasiType,
      keterangan: lokasiType === 'field' ? keterangan : '',
      foto_url: fotoUrl,
      status,
      schedule_scope: schedule.scope,
      schedule_target: schedule.target,
      schedule_jam_masuk: schedule.jam_masuk,
      schedule_jam_pulang: schedule.jam_pulang,
      created_at: serverTimestamp()
    };

    await runWithFreshToken(() => addDoc(collection(db, 'attendance'), attendancePayload));

    try {
      await runWithFreshToken(() => logAudit('attendance_submit', `${type} - ${tanggal}`));
    } catch (_err) {
      // Audit log tidak boleh menggagalkan absensi utama.
    }
    const successMessage = `Absen ${type} berhasil (${status}).`;
    setText(el.employeeMessage, successMessage, 'success');
    showAttendancePopup(successMessage);
    selfieBlob = null;
    if (el.gpsInfo) {
      el.gpsInfo.textContent = `GPS: lat ${latitude.toFixed(6)}, lon ${longitude.toFixed(6)}, acc ${accuracy.toFixed(2)}m`;
    }
  } catch (err) {
    setText(el.employeeMessage, humanizeError(err, 'Gagal kirim absensi.'), 'error');
  } finally {
    isSubmittingAttendance = false;
  }
}

function attendanceRow(record) {
  const maps = `https://maps.google.com/?q=${record.latitude},${record.longitude}`;
  return `
    <tr class="border-b align-top">
      <td class="py-2 pr-4">${esc(record.nama)}</td>
      <td class="py-2 pr-4">${esc(record.distrik || '-')}</td>
      <td class="py-2 pr-4">${esc(record.tanggal)}</td>
      <td class="py-2 pr-4">${esc(record.jam)}</td>
      <td class="py-2 pr-4">${esc(record.type)}</td>
      <td class="py-2 pr-4">${esc(record.status)}</td>
      <td class="py-2 pr-4">${esc(record.lokasi_type)}${record.keterangan ? ` (${esc(record.keterangan)})` : ''}</td>
      <td class="py-2 pr-4"><a class="text-sky-600 underline" href="${record.foto_url}" target="_blank">Foto</a></td>
      <td class="py-2 pr-4"><a class="text-emerald-700 underline" href="${maps}" target="_blank">Maps</a></td>
    </tr>
  `;
}

function scheduleSourceLabel(scope) {
  if (scope === 'user') return 'user';
  if (scope === 'distrik') return 'distrik';
  return 'default';
}

async function loadAllUsersMap() {
  const snap = await getDocs(collection(db, 'users'));
  const map = new Map();
  snap.docs.forEach((d) => {
    map.set(d.id, d.data());
  });
  return map;
}

async function loadDistrikOptions() {
  const set = new Set(DISTRIK_LIST.map((d) => normalizeDistrik(d)).filter(Boolean));
  try {
    const distrikSnap = await getDocs(collection(db, 'distrik'));
    distrikSnap.docs.forEach((docSnap) => {
      const value = normalizeDistrik(docSnap.data()?.nama_distrik || docSnap.id);
      if (value) set.add(value);
    });
  } catch (_err) {
    // ignore
  }
  try {
    const cabangSnap = await getDocs(collection(db, 'cabang'));
    cabangSnap.docs.forEach((docSnap) => {
      const value = normalizeDistrik(docSnap.data()?.nama_cabang || docSnap.id);
      if (value) set.add(value);
    });
  } catch (_err) {
    // ignore
  }
  distrikOptionsCache = Array.from(set.values()).sort();
  renderDistrikSelectOptions();
  return distrikOptionsCache;
}

function renderDistrikSelectOptions() {
  if (!el.regDistrik) return;
  const currentValue = el.regDistrik.value;
  const optionsHtml = ['<option value="">Pilih Distrik</option>']
    .concat(distrikOptionsCache.map((name) => `<option value="${name}">${name}</option>`))
    .join('');
  el.regDistrik.innerHTML = optionsHtml;
  if (currentValue && distrikOptionsCache.includes(normalizeDistrik(currentValue))) {
    el.regDistrik.value = normalizeDistrik(currentValue);
  }
}

async function loadMyAttendance() {
  const qy = query(collection(db, 'attendance'), where('user_id', '==', auth.currentUser.uid), orderBy('created_at', 'desc'), limit(20));
  const snap = await getDocs(qy);
  if (snap.empty) {
    el.myAttendanceList.innerHTML = '<p class="text-slate-500">Belum ada data absensi.</p>';
    return;
  }
  el.myAttendanceList.innerHTML = snap.docs.map((d) => {
    const r = d.data();
    return `
      <div class="rounded-lg border p-2">
        <p><b>${esc(r.tanggal)}</b> ${esc(r.jam)} - ${esc(r.type)}</p>
        <p>Status: ${esc(r.status)} | Lokasi: ${esc(r.lokasi_type)}</p>
      </div>
    `;
  }).join('');
}

async function loadAttendanceByDate(dateValue) {
  if (dateValue) {
    const qy = query(collection(db, 'attendance'), where('tanggal', '==', dateValue), orderBy('created_at', 'desc'));
    const snap = await getDocs(qy);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }
  const qy = query(collection(db, 'attendance'), orderBy('created_at', 'desc'), limit(1500));
  const snap = await getDocs(qy);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

function renderAttendanceTable(target, rows) {
  if (!rows.length) {
    target.innerHTML = '<tr><td colspan="9" class="py-3 text-slate-500">Tidak ada data.</td></tr>';
    return;
  }
  target.innerHTML = rows.map(attendanceRow).join('');
}

function renderSummaryCards(rows) {
  const today = formatDate();
  const todayRows = rows.filter((r) => r.tanggal === today);
  const masuk = todayRows.filter((r) => r.type === 'MASUK').length;
  const pulang = todayRows.filter((r) => r.type === 'PULANG').length;
  const fieldCount = todayRows.filter((r) => r.lokasi_type === 'field').length;
  const officeCount = todayRows.filter((r) => r.lokasi_type === 'office').length;
  const cards = [
    { title: 'Total Employees', value: new Set(rows.map((r) => r.user_id).filter(Boolean)).size, note: 'Employees', strip: "You're part of a growing team!" },
    { title: 'Attendance', value: `${Math.round(((masuk + pulang) / Math.max(todayRows.length || 1, 1)) * 50) || 0}%`, note: 'Present · On-time, Late arrival', strip: 'Your attendance this month is looking solid' },
    { title: 'Leave Requests', value: rows.filter((r) => String(r.status || '').toUpperCase().includes('CUTI')).length, note: 'Approved / Pending', strip: "You've submitted leave requests this month" },
    { title: 'Job Applicants', value: `+${Math.min(99, (todayRows.length * 3) + 12)}%`, note: 'Compared to last month', strip: 'Your team has new applicants' }
  ];

  el.summaryCards.innerHTML = cards.map((c) => `
    <div class="rounded-2xl border border-slate-200 overflow-hidden bg-white">
      <div class="px-4 py-3">
        <div class="flex items-start justify-between gap-2">
          <p class="text-sm text-slate-500">${esc(c.title)}</p>
          <span class="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] text-slate-400">•••</span>
        </div>
        <p class="text-[42px] leading-none font-bold text-slate-900 mt-2">${esc(c.value)}</p>
        <p class="text-xs text-slate-400 mt-1">${esc(c.note)}</p>
      </div>
      <div class="px-4 py-2 text-[11px] text-emerald-700 bg-emerald-50 border-t border-emerald-100">${esc(c.strip)}</div>
    </div>
  `).join('');
}

function renderRingkasWidgets(rows) {
  const monthDate = new Date();
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}`;
  const monthRows = rows.filter((r) => String(r.tanggal || '').startsWith(monthPrefix));
  const counts = new Map();
  monthRows.forEach((r) => {
    const day = Number(String(r.tanggal || '').slice(8, 10));
    if (!day) return;
    counts.set(day, (counts.get(day) || 0) + 1);
  });

  if (el.ringkasCalendarMonthLabel) {
    el.ringkasCalendarMonthLabel.textContent = monthDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  }

  if (el.ringkasCalendarGrid) {
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDay; i += 1) cells.push('<div class="h-9 rounded-lg"></div>');
    for (let day = 1; day <= daysInMonth; day += 1) {
      const cnt = counts.get(day) || 0;
      const active = cnt > 0;
      cells.push(`<div class="h-9 rounded-full border text-xs font-semibold flex items-center justify-center ${active ? 'bg-emerald-500 border-emerald-500 text-white' : 'bg-white border-slate-200 text-slate-500'}">${day}</div>`);
    }
    el.ringkasCalendarGrid.innerHTML = cells.join('');
  }

  if (el.ringkasScheduleList) {
    const list = rows.slice(0, 3);
    el.ringkasScheduleList.innerHTML = list.length
      ? list.map((r) => `
        <div class="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2">
          <p class="text-[11px] text-emerald-600 uppercase tracking-[0.16em]">${esc(r.type || '-')}</p>
          <p class="text-sm font-semibold text-slate-900">${esc(r.nama || '-')}</p>
          <p class="text-xs text-slate-500">${esc(r.jam || '-')} • ${esc(r.tanggal || '-')}</p>
        </div>
      `).join('')
      : '<div class="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-xs text-slate-500">Belum ada jadwal.</div>';
  }

  const hadirLike = monthRows.filter((r) => ['HADIR', 'TERLAMBAT', 'PULANG', 'PULANG_CEPAT'].includes(String(r.status || '').toUpperCase())).length;
  const attendanceRate = monthRows.length ? Math.round((hadirLike / monthRows.length) * 100) : 0;
  if (el.ringkasAttendanceRate) el.ringkasAttendanceRate.textContent = `${attendanceRate}%`;
  if (el.ringkasPerfValue) el.ringkasPerfValue.textContent = `${Math.max(attendanceRate, 70)}%`;

  if (el.ringkasHeatmap) {
    const cells = Array.from({ length: 30 }, (_v, i) => {
      const day = i + 1;
      const cnt = counts.get(day) || 0;
      const tone = cnt === 0 ? 'bg-slate-100' : cnt <= 1 ? 'bg-emerald-200' : cnt <= 2 ? 'bg-emerald-400' : 'bg-emerald-700';
      return `<div class="h-4 rounded ${tone}"></div>`;
    });
    el.ringkasHeatmap.innerHTML = cells.join('');
  }

  if (el.ringkasTasks) {
    const taskRows = [
      { name: 'Review cabang mingguan', label: 'Operations' },
      { name: 'Validasi payroll bulan ini', label: 'Payroll' },
      { name: 'Cek approval cuti pending', label: 'Leave' }
    ];
    el.ringkasTasks.innerHTML = taskRows.map((t) => `
      <div class="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2">
        <p class="text-sm text-slate-800">${esc(t.name)}</p>
        <p class="text-[11px] text-emerald-700 mt-1">${esc(t.label)}</p>
      </div>
    `).join('');
  }

  if (el.ringkasEmployeeAttendanceTable) {
    const list = rows.slice(0, 8);
    el.ringkasEmployeeAttendanceTable.innerHTML = list.length
      ? list.map((r) => `
        <tr class="border-b border-slate-100">
          <td class="py-2 pr-3 text-slate-800">${esc(r.nama || '-')}</td>
          <td class="py-2 pr-3 text-slate-500">${esc(r.distrik || '-')}</td>
          <td class="py-2 pr-3 text-slate-500">${esc(r.tanggal || '-')}</td>
          <td class="py-2 pr-3 text-slate-500">${esc(r.type === 'MASUK' ? (r.jam || '-') : '-')}</td>
          <td class="py-2 pr-3 text-slate-500">${esc(r.type === 'PULANG' ? (r.jam || '-') : '-')}</td>
          <td class="py-2 pr-3"><span class="rounded-full px-2 py-0.5 text-xs ${String(r.status || '').toUpperCase().includes('HADIR') ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}">${esc(r.status || '-')}</span></td>
        </tr>
      `).join('')
      : '<tr><td colspan="6" class="py-3 text-slate-500">Belum ada data attendance.</td></tr>';
  }
}


function renderAdminCalendar(rows) {
  if (!el.adminCalendarGrid || !el.adminCalendarMonthLabel) return;
  const monthDate = new Date();
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  el.adminCalendarMonthLabel.textContent = monthDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}`;
  const counts = new Map();
  rows.forEach((row) => {
    const tanggal = String(row.tanggal || '');
    if (!tanggal.startsWith(monthPrefix)) return;
    const day = Number(tanggal.slice(8, 10));
    counts.set(day, (counts.get(day) || 0) + 1);
  });

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < firstDay; i += 1) {
    cells.push('<div class="h-14 rounded-2xl"></div>');
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    const count = counts.get(day) || 0;
    const isActive = count > 0;
    const tone = isActive ? 'bg-emerald-500 text-white shadow-sm' : 'bg-white text-slate-400 border border-slate-200';
    const badge = isActive ? `<span class="text-[10px] opacity-90">${count} log</span>` : '<span class="text-[10px] opacity-0">0</span>';
    cells.push(`
      <div class="h-14 rounded-2xl ${tone} flex flex-col items-center justify-center">
        <span class="text-sm font-semibold">${day}</span>
        ${badge}
      </div>
    `);
  }
  el.adminCalendarGrid.innerHTML = cells.join('');

  if (el.adminScheduleList) {
    const scheduleRows = rows.slice(0, 3);
    if (!scheduleRows.length) {
      el.adminScheduleList.innerHTML = '<div class="rounded-2xl bg-slate-50 border border-slate-100 px-4 py-3 text-slate-500">Belum ada aktivitas terbaru.</div>';
    } else {
      el.adminScheduleList.innerHTML = scheduleRows.map((row) => `
        <div class="rounded-2xl bg-slate-50 border border-slate-100 px-4 py-3">
          <p class="text-xs uppercase tracking-[0.2em] text-emerald-600 font-semibold">${esc(row.type || '-')}</p>
          <p class="font-semibold text-slate-900 mt-1">${esc(row.nama || '-')}</p>
          <p class="text-xs text-slate-500 mt-1">${esc(row.tanggal || '-')} • ${esc(row.jam || '-')} • ${esc(row.status || '-')}</p>
        </div>
      `).join('');
    }
  }

  if (el.adminCalendarInsights) {
    const totalMonth = rows.filter((row) => String(row.tanggal || '').startsWith(monthPrefix)).length;
    const fieldCount = rows.filter((row) => String(row.tanggal || '').startsWith(monthPrefix) && row.lokasi_type === 'field').length;
    const officeCount = rows.filter((row) => String(row.tanggal || '').startsWith(monthPrefix) && row.lokasi_type === 'office').length;
    el.adminCalendarInsights.innerHTML = [
      { label: 'Monthly Logs', value: totalMonth },
      { label: 'Field Visits', value: fieldCount },
      { label: 'Office Logs', value: officeCount },
      { label: 'Active Days', value: counts.size }
    ].map((item) => `
      <div class="rounded-2xl bg-slate-50 border border-slate-100 px-4 py-4">
        <p class="text-xs uppercase tracking-[0.2em] text-slate-400">${esc(item.label)}</p>
        <p class="text-2xl font-bold text-slate-900 mt-2">${esc(item.value)}</p>
      </div>
    `).join('');
  }
}

function renderAdminPerformance(rows) {
  const uniqueUsers = new Set(rows.map((row) => row.user_id).filter(Boolean)).size;
  const hadirCount = rows.filter((row) => row.status === 'HADIR').length;
  const lateCount = rows.filter((row) => row.status === 'TERLAMBAT').length;
  const earlyCount = rows.filter((row) => row.status === 'PULANG_CEPAT').length;
  const fieldCount = rows.filter((row) => row.lokasi_type === 'field').length;
  const totalRows = rows.length || 1;
  const attendanceRate = Math.round(((hadirCount + lateCount) / totalRows) * 100);
  const fieldRate = Math.round((fieldCount / totalRows) * 100);

  if (el.adminPerformanceMetrics) {
    const cards = [
      { label: 'Attendance Rate', value: `${attendanceRate}%`, note: 'Rasio check-in terhadap total log', tone: 'text-emerald-600' },
      { label: 'Active Employees', value: uniqueUsers, note: 'User unik dalam data aktif', tone: 'text-slate-900' },
      { label: 'Late Arrival', value: lateCount, note: 'Status TERLAMBAT tercatat', tone: 'text-amber-500' },
      { label: 'Field Intensity', value: `${fieldRate}%`, note: 'Porsi aktivitas lapangan', tone: 'text-cyan-500' }
    ];
    el.adminPerformanceMetrics.innerHTML = cards.map((card) => `
      <div class="rounded-3xl border border-slate-100 bg-slate-50 px-5 py-4">
        <p class="text-xs uppercase tracking-[0.2em] text-slate-400">${esc(card.label)}</p>
        <p class="text-3xl font-bold mt-2 ${card.tone}">${esc(card.value)}</p>
        <p class="text-sm text-slate-500 mt-2">${esc(card.note)}</p>
      </div>
    `).join('');
  }

  if (el.adminPerformanceBreakdown) {
    const bars = [
      { label: 'Hadir', value: hadirCount, pct: Math.round((hadirCount / totalRows) * 100), color: 'bg-emerald-500' },
      { label: 'Terlambat', value: lateCount, pct: Math.round((lateCount / totalRows) * 100), color: 'bg-amber-400' },
      { label: 'Pulang Cepat', value: earlyCount, pct: Math.round((earlyCount / totalRows) * 100), color: 'bg-rose-400' },
      { label: 'Field', value: fieldCount, pct: fieldRate, color: 'bg-cyan-500' }
    ];
    el.adminPerformanceBreakdown.innerHTML = bars.map((bar) => `
      <div>
        <div class="flex items-center justify-between text-sm mb-1">
          <span class="font-medium text-slate-700">${esc(bar.label)}</span>
          <span class="text-slate-500">${esc(bar.value)} • ${esc(bar.pct)}%</span>
        </div>
        <div class="h-3 rounded-full bg-slate-100 overflow-hidden">
          <div class="h-full ${bar.color}" style="width:${bar.pct}%;"></div>
        </div>
      </div>
    `).join('');
  }

  if (el.adminRecentActivities) {
    const items = rows.slice(0, 6);
    if (!items.length) {
      el.adminRecentActivities.innerHTML = '<div class="rounded-2xl bg-slate-50 border border-slate-100 px-4 py-3 text-slate-500">Belum ada aktivitas terbaru.</div>';
    } else {
      el.adminRecentActivities.innerHTML = items.map((row) => `
        <div class="rounded-2xl bg-slate-50 border border-slate-100 px-4 py-3">
          <div class="flex items-center justify-between gap-3">
            <div>
              <p class="font-semibold text-slate-900">${esc(row.nama || '-')}</p>
              <p class="text-xs text-slate-500 mt-1">${esc(row.tanggal || '-')} • ${esc(row.jam || '-')}</p>
            </div>
            <span class="rounded-full px-3 py-1 text-xs font-medium ${row.status === 'HADIR' ? 'bg-emerald-100 text-emerald-700' : row.status === 'TERLAMBAT' ? 'bg-amber-100 text-amber-700' : 'bg-slate-200 text-slate-700'}">${esc(row.status || '-')}</span>
          </div>
        </div>
      `).join('');
    }
  }
}

async function loadAdminAttendance() {
  const dateValue = el.adminDateFilter.value;
  const monthValue = el.adminMonthFilter.value;
  let rows = await loadAttendanceByDate(dateValue);

  if (monthValue) rows = rows.filter((r) => String(r.tanggal || '').startsWith(monthValue));

  const usersMap = await loadAllUsersMap();
  rows = rows.map((r) => ({ ...r, distrik: r.distrik || usersMap.get(r.user_id)?.distrik || '' }));

  adminAttendanceRows = rows;
  setText(el.adminMessage, `${rows.length} data ditemukan.`, 'info');
  renderAttendanceTable(el.adminAttendanceTable, rows);
  renderSummaryCards(rows);
  renderRingkasWidgets(rows);
  renderAdminCalendar(rows);
  renderAdminPerformance(rows);
}

async function loadManagerAttendance() {
  const dateValue = el.managerDateFilter.value;
  const monthValue = el.managerMonthFilter.value;
  let rows = await loadAttendanceByDate(dateValue);
  const usersMap = await loadAllUsersMap();

  rows = rows.map((r) => {
    const distrik = normalizeDistrik(r.distrik || usersMap.get(r.user_id)?.distrik || '');
    return { ...r, distrik };
  });
  if (monthValue) rows = rows.filter((r) => String(r.tanggal || '').startsWith(monthValue));

  managerAttendanceRows = rows;
  setText(el.managerMessage, `${rows.length} data absensi semua distrik ditemukan.`, 'info');
  renderAttendanceTable(el.managerAttendanceTable, rows);
}

async function loadUsersManagement() {
  await loadDistrikOptions();
  const snap = await getDocs(collection(db, 'users'));
  const rows = snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => String(a.nama || a.email || '').localeCompare(String(b.nama || b.email || ''), 'id'));
  managedUsersCache = rows;

  if (!rows.length) {
    el.usersTable.innerHTML = '<div class="rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3 text-slate-500">Tidak ada user.</div>';
    return;
  }

  el.usersTable.innerHTML = rows.map((u) => {
    const role = normalizeRole(u.role);
    const distrikOptions = distrikOptionsCache
      .map((d) => `<option value="${d}" ${normalizeDistrik(u.distrik) === d ? 'selected' : ''}>${d}</option>`)
      .join('');
    return `
      <div class="rounded-3xl border border-slate-100 bg-white shadow-sm p-4">
        <div class="grid gap-3 lg:grid-cols-2">
          <label class="text-xs text-slate-500">
            Nama
            <input data-id="${u.id}" data-type="nama" class="mt-1 rounded-xl border border-slate-200 px-3 py-2 w-full bg-white text-sm" value="${esc(u.nama || '')}" />
          </label>
          <label class="text-xs text-slate-500">
            No HP
            <input data-id="${u.id}" data-type="no_hp" class="mt-1 rounded-xl border border-slate-200 px-3 py-2 w-full bg-white text-sm" value="${esc(u.no_hp || '')}" />
          </label>
          <label class="text-xs text-slate-500 lg:col-span-2">
            Email
            <input data-id="${u.id}" data-type="email" class="mt-1 rounded-xl border border-slate-200 px-3 py-2 w-full bg-slate-100 text-sm" value="${esc(u.email || '')}" readonly />
          </label>
          <label class="text-xs text-slate-500">
            Distrik
            <select data-id="${u.id}" data-type="distrik" class="mt-1 rounded-xl border border-slate-200 px-3 py-2 w-full bg-white text-sm">
              ${distrikOptions}
            </select>
          </label>
          <label class="text-xs text-slate-500">
            Pekerjaan
            <select data-id="${u.id}" data-type="jenis_pekerjaan" class="mt-1 rounded-xl border border-slate-200 px-3 py-2 w-full bg-white text-sm">
              <option value="motor" ${String(u.jenis_pekerjaan || '').toLowerCase() === 'motor' ? 'selected' : ''}>motor</option>
              <option value="mobil" ${String(u.jenis_pekerjaan || '').toLowerCase() === 'mobil' ? 'selected' : ''}>mobil</option>
            </select>
          </label>
          <label class="text-xs text-slate-500 lg:col-span-2">
            Role
            <select data-id="${u.id}" data-type="role" class="mt-1 rounded-xl border border-slate-200 px-3 py-2 w-full bg-white text-sm">
              <option value="karyawan" ${role === 'karyawan' ? 'selected' : ''}>karyawan</option>
              <option value="manager_cabang" ${role === 'manager_cabang' ? 'selected' : ''}>manager_cabang</option>
              <option value="admin_hr" ${role === 'admin_hr' ? 'selected' : ''}>admin_hr</option>
            </select>
          </label>
        </div>
        <div class="grid gap-2 sm:grid-cols-3 mt-4">
          <button data-save-user="${u.id}" class="rounded-xl bg-sky-600 text-white px-3 py-2 text-xs font-medium">Simpan</button>
          <button data-delete-user="${u.id}" class="rounded-xl bg-red-600 text-white px-3 py-2 text-xs font-medium">Hapus</button>
          <button data-reset-user="${u.id}" class="rounded-xl bg-amber-600 text-white px-3 py-2 text-xs font-medium">Set Password</button>
        </div>
      </div>
    `;
  }).join('');
  setText(el.usersMessage, `${rows.length} user loaded.`, 'info');
  renderScheduleTargetOptions();
}

function renderScheduleTargetOptions() {
  if (el.scheduleDistrikTarget) {
    const distrikOptions = ['<option value="">Pilih Distrik</option>']
      .concat(distrikOptionsCache.map((d) => `<option value="${d}">${d}</option>`))
      .join('');
    el.scheduleDistrikTarget.innerHTML = distrikOptions;
  }

  if (el.scheduleUserTarget) {
    const users = managedUsersCache
      .filter((u) => normalizeRole(u.role) === ROLE.KARYAWAN)
      .sort((a, b) => String(a.nama || '').localeCompare(String(b.nama || ''), 'id'));
    const userOptions = ['<option value="">Pilih Karyawan</option>']
      .concat(users.map((u) => `<option value="${u.id}">${esc(u.nama || u.email || u.id)} (${esc(u.email || '-')})</option>`))
      .join('');
    el.scheduleUserTarget.innerHTML = userOptions;
  }
}

function scheduleDocId(scope, target) {
  return `${scope}__${target}`;
}

function normalizeTimeToSeconds(timeValue) {
  const raw = String(timeValue || '').trim();
  if (!raw) return '';
  if (/^\d{2}:\d{2}$/.test(raw)) return `${raw}:00`;
  if (/^\d{2}:\d{2}:\d{2}$/.test(raw)) return raw;
  return '';
}

async function saveWorkSchedule(scope, target, jamMasukInput, jamPulangInput) {
  const jamMasuk = normalizeTimeToSeconds(jamMasukInput);
  const jamPulang = normalizeTimeToSeconds(jamPulangInput);
  if (!scope || !target || !jamMasuk || !jamPulang) {
    throw new Error('Data jadwal belum lengkap.');
  }
  if (jamMasuk >= jamPulang) {
    throw new Error('Jam masuk harus lebih kecil dari jam pulang.');
  }

  const payload = {
    scope,
    target,
    jam_masuk: jamMasuk,
    jam_pulang: jamPulang,
    updated_at: serverTimestamp(),
    updated_by_uid: auth.currentUser?.uid || ''
  };
  await runWithFreshToken(() => setDoc(doc(db, 'work_schedules', scheduleDocId(scope, target)), payload, { merge: true }));
}

async function loadWorkSchedules() {
  const snap = await getDocs(collection(db, 'work_schedules'));
  const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => String(a.scope || '').localeCompare(String(b.scope || '')) || String(a.target || '').localeCompare(String(b.target || '')));

  if (!el.scheduleTable) return;
  if (!rows.length) {
    el.scheduleTable.innerHTML = '<tr><td colspan="5" class="py-3 text-slate-500">Belum ada jadwal kerja.</td></tr>';
    return;
  }

  const usersMap = new Map(managedUsersCache.map((u) => [u.id, u]));
  el.scheduleTable.innerHTML = rows.map((r) => {
    const targetLabel = r.scope === 'user'
      ? `${usersMap.get(r.target)?.nama || '-'} (${usersMap.get(r.target)?.email || r.target})`
      : r.target;
    return `
      <tr class="border-b">
        <td class="py-2 pr-4">${esc(r.scope || '-')}</td>
        <td class="py-2 pr-4">${esc(targetLabel)}</td>
        <td class="py-2 pr-4">${esc(r.jam_masuk || '-')}</td>
        <td class="py-2 pr-4">${esc(r.jam_pulang || '-')}</td>
        <td class="py-2 pr-4">
          <button data-delete-schedule="${esc(r.id)}" class="rounded bg-red-600 text-white px-2 py-1 text-xs">Hapus</button>
        </td>
      </tr>
    `;
  }).join('');
}

async function refreshScheduleManagement() {
  await loadDistrikOptions();
  const usersSnap = await getDocs(collection(db, 'users'));
  managedUsersCache = usersSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
  renderScheduleTargetOptions();
  await loadWorkSchedules();
}

async function deleteWorkSchedule(docId) {
  if (!docId) return;
  if (!window.confirm('Yakin hapus jadwal kerja ini?')) return;
  await runWithFreshToken(() => deleteDoc(doc(db, 'work_schedules', docId)));
  await logAudit('work_schedule_delete', docId);
  await loadWorkSchedules();
  setText(el.scheduleMessage, 'Jadwal kerja dihapus.', 'success');
}

async function saveManagedUser(uid) {
  const roleSelect = el.usersTable.querySelector(`select[data-id="${uid}"][data-type="role"]`);
  const distrikSelect = el.usersTable.querySelector(`select[data-id="${uid}"][data-type="distrik"]`);
  const namaInput = el.usersTable.querySelector(`input[data-id="${uid}"][data-type="nama"]`);
  const noHpInput = el.usersTable.querySelector(`input[data-id="${uid}"][data-type="no_hp"]`);
  const jenisPekerjaanSelect = el.usersTable.querySelector(`select[data-id="${uid}"][data-type="jenis_pekerjaan"]`);
  if (!roleSelect || !distrikSelect || !namaInput || !noHpInput || !jenisPekerjaanSelect) return;
  await runWithFreshToken(() => updateDoc(doc(db, 'users', uid), {
    nama: namaInput.value.trim(),
    no_hp: noHpInput.value.trim(),
    role: roleSelect.value,
    distrik: normalizeDistrik(distrikSelect.value),
    jenis_pekerjaan: String(jenisPekerjaanSelect.value || '').toLowerCase(),
    updated_at: serverTimestamp()
  }));
  await logAudit('user_update', `uid=${uid}; role=${roleSelect.value}; distrik=${distrikSelect.value}`);
  setText(el.usersMessage, 'Data user diperbarui.', 'success');
}

async function deleteManagedUser(uid) {
  if (!uid) return;
  if (auth.currentUser?.uid === uid) {
    setText(el.usersMessage, 'Akun yang sedang login tidak bisa dihapus.', 'error');
    return;
  }
  if (!window.confirm('Yakin hapus user ini?')) return;
  await runWithFreshToken(() => deleteDoc(doc(db, 'users', uid)));
  await logAudit('user_delete', `uid=${uid}`);
  await loadUsersManagement();
  setText(el.usersMessage, 'User berhasil dihapus.', 'success');
}

async function sendManagedUserReset(uid) {
  const emailInput = el.usersTable.querySelector(`input[data-id="${uid}"][data-type="email"]`);
  const roleSelect = el.usersTable.querySelector(`select[data-id="${uid}"][data-type="role"]`);
  const email = String(emailInput?.value || '').trim();
  const role = normalizeRole(String(roleSelect?.value || ''));
  if (!email) throw new Error('Email user tidak ditemukan.');
  if (![ROLE.KARYAWAN, ROLE.MANAGER_CABANG].includes(role)) {
    throw new Error('Reset password hanya untuk role karyawan/manager.');
  }
  const newPassword = window.prompt(`Set password sementara untuk ${email} (min 6 karakter):`, '123456');
  if (!newPassword) return;
  if (String(newPassword).trim().length < 6) {
    throw new Error('Password minimal 6 karakter.');
  }

  try {
    const setPasswordCallable = httpsCallable(functionsClient, 'adminSetUserPassword');
    await setPasswordCallable({ targetUid: uid, newPassword: String(newPassword).trim() });
    setText(el.usersMessage, `Password ${email} berhasil diganti admin.`, 'success');
  } catch (err) {
    await sendPasswordResetEmail(auth, email);
    await logAudit('user_password_reset_email', `uid=${uid}; email=${email}; fallback=true; code=${String(err?.code || 'unknown')}`);
    setText(el.usersMessage, `Password langsung tidak tersedia. Email reset dikirim ke ${email}.`, 'success');
  }
}

async function saveEmployeePassword(event) {
  event.preventDefault();
  if (!auth.currentUser || !currentUserProfile) return;

  const currentPassword = String(el.profileCurrentPassword?.value || '');
  const newPassword = String(el.profileNewPassword?.value || '');
  const confirmPassword = String(el.profileConfirmPassword?.value || '');

  if (!currentPassword || !newPassword || !confirmPassword) {
    setText(el.profilePasswordMessage, 'Semua field password wajib diisi.', 'error');
    return;
  }
  if (newPassword.length < 6) {
    setText(el.profilePasswordMessage, 'Password baru minimal 6 karakter.', 'error');
    return;
  }
  if (newPassword !== confirmPassword) {
    setText(el.profilePasswordMessage, 'Konfirmasi password baru tidak cocok.', 'error');
    return;
  }

  const email = auth.currentUser.email;
  if (!email) {
    setText(el.profilePasswordMessage, 'Email akun tidak ditemukan.', 'error');
    return;
  }

  setText(el.profilePasswordMessage, 'Memproses ubah password...', 'info');
  const credential = EmailAuthProvider.credential(email, currentPassword);
  await reauthenticateWithCredential(auth.currentUser, credential);
  await updatePassword(auth.currentUser, newPassword);
  await logAudit('self_password_change', `uid=${auth.currentUser.uid}`);
  el.employeePasswordForm?.reset();
  setText(el.profilePasswordMessage, 'Password berhasil diubah.', 'success');
}

async function saveDistrik(event) {
  event.preventDefault();
  const namaDistrik = normalizeDistrik(el.distrikNama.value);
  if (!namaDistrik) {
    setText(el.distrikMessage, 'Nama distrik wajib diisi.', 'error');
    return;
  }
  await runWithFreshToken(() => setDoc(doc(db, 'distrik', namaDistrik), {
    nama_distrik: namaDistrik,
    updated_at: serverTimestamp()
  }));
  await loadDistrikOptions();
  el.distrikForm.reset();
  setText(el.distrikMessage, `Distrik ${namaDistrik} berhasil disimpan.`, 'success');
  await logAudit('distrik_upsert', namaDistrik);
}

async function deleteDistrik() {
  const namaDistrik = normalizeDistrik(el.distrikNama.value);
  if (!namaDistrik) {
    setText(el.distrikMessage, 'Isi nama distrik yang mau dihapus.', 'error');
    return;
  }
  const linkedUsers = await getDocs(query(collection(db, 'users'), where('distrik', '==', namaDistrik), limit(1)));
  if (!linkedUsers.empty) {
    setText(el.distrikMessage, 'Distrik masih dipakai user. Pindahkan user dulu.', 'error');
    return;
  }
  if (!window.confirm(`Yakin hapus distrik ${namaDistrik}?`)) return;
  await runWithFreshToken(() => deleteDoc(doc(db, 'distrik', namaDistrik)));
  await logAudit('distrik_delete', namaDistrik);
  await loadDistrikOptions();
  renderScheduleTargetOptions();
  el.distrikForm.reset();
  setText(el.distrikMessage, `Distrik ${namaDistrik} berhasil dihapus.`, 'success');
}

async function loadCabang() {
  const snap = await getDocs(collection(db, 'cabang'));
  const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  if (!rows.length) {
    el.cabangTable.innerHTML = '<tr><td colspan="5" class="py-3 text-slate-500">Belum ada cabang.</td></tr>';
    return;
  }
  el.cabangTable.innerHTML = rows.map((c) => `
    <tr class="border-b">
      <td class="py-2 pr-4">${esc(c.nama_cabang)}</td>
      <td class="py-2 pr-4">${esc(c.latitude)}</td>
      <td class="py-2 pr-4">${esc(c.longitude)}</td>
      <td class="py-2 pr-4">${esc(c.radius)}</td>
      <td class="py-2 pr-4">
        <button data-edit-cabang="${esc(c.id)}" class="rounded bg-slate-700 text-white px-2 py-1 text-xs">Edit</button>
        <button data-delete-cabang="${esc(c.id)}" class="rounded bg-red-600 text-white px-2 py-1 text-xs ml-1">Hapus</button>
      </td>
    </tr>
  `).join('');
}

async function saveCabang(event) {
  event.preventDefault();
  const nama_cabang = el.cabangNama.value.trim();
  const latitude = Number(el.cabangLat.value);
  const longitude = Number(el.cabangLon.value);
  const radius = Number(el.cabangRadius.value);
  if (!nama_cabang || Number.isNaN(latitude) || Number.isNaN(longitude) || Number.isNaN(radius)) {
    setText(el.cabangMessage, 'Data cabang belum lengkap.', 'error');
    return;
  }

  await runWithFreshToken(() => setDoc(doc(db, 'cabang', nama_cabang), { nama_cabang, latitude, longitude, radius, updated_at: serverTimestamp() }));
  await logAudit('cabang_upsert', nama_cabang);
  setText(el.cabangMessage, 'Cabang disimpan.', 'success');
  el.cabangForm.reset();
  await loadDistrikOptions();
  renderScheduleTargetOptions();
  await loadCabang();
}

async function deleteCabang(cabangId) {
  if (!cabangId) return;
  if (!window.confirm(`Yakin hapus cabang ${cabangId}?`)) return;
  await runWithFreshToken(() => deleteDoc(doc(db, 'cabang', cabangId)));
  await logAudit('cabang_delete', cabangId);
  await loadCabang();
  setText(el.cabangMessage, 'Cabang berhasil dihapus.', 'success');
}

async function loadCuti() {
  const snap = await getDocs(collection(db, 'cuti'));
  const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  if (!rows.length) {
    el.cutiTable.innerHTML = '<tr><td colspan="7" class="py-3 text-slate-500">Belum ada data cuti.</td></tr>';
    return;
  }
  el.cutiTable.innerHTML = rows.map((c) => `
    <tr class="border-b align-top">
      <td class="py-2 pr-4">${esc(c.nama || c.user_id)}</td>
      <td class="py-2 pr-4">${esc(c.jenis_cuti || '-')}</td>
      <td class="py-2 pr-4">${esc(c.tanggal_mulai || '-')}</td>
      <td class="py-2 pr-4">${esc(c.tanggal_selesai || '-')}</td>
      <td class="py-2 pr-4">${esc(c.alasan || '-')}</td>
      <td class="py-2 pr-4">${esc(c.status || 'Pending')}</td>
      <td class="py-2 pr-4">
        <button data-cuti-action="approved" data-cuti-id="${c.id}" class="rounded bg-emerald-600 text-white px-2 py-1 text-xs">Approve</button>
        <button data-cuti-action="rejected" data-cuti-id="${c.id}" class="rounded bg-red-600 text-white px-2 py-1 text-xs">Reject</button>
      </td>
    </tr>
  `).join('');
  setText(el.cutiMessage, `${rows.length} data cuti loaded.`, 'info');
}

async function updateCutiStatus(id, status) {
  await updateDoc(doc(db, 'cuti', id), {
    status,
    approved_by: auth.currentUser.uid,
    updated_at: serverTimestamp()
  });
  await logAudit('cuti_update', `${id} => ${status}`);
  await loadCuti();
}

function summarizeMonthlyByCabang(rows) {
  const map = new Map();
  rows.forEach((r) => {
    const key = r.distrik || 'UNKNOWN';
    if (!map.has(key)) map.set(key, { distrik: key, total_absensi: 0, masuk: 0, pulang: 0, field: 0, office: 0 });
    const item = map.get(key);
    item.total_absensi += 1;
    if (r.type === 'MASUK') item.masuk += 1;
    if (r.type === 'PULANG') item.pulang += 1;
    if (r.lokasi_type === 'field') item.field += 1;
    if (r.lokasi_type === 'office') item.office += 1;
  });
  return Array.from(map.values());
}

async function generatePayroll() {
  const month = el.payrollMonth.value || formatDate().slice(0, 7);
  const attendanceRows = await loadAttendanceByDate('');
  const usersSnap = await getDocs(collection(db, 'users'));
  const users = usersSnap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((u) => normalizeRole(u.role) === ROLE.KARYAWAN);

  const targetRows = attendanceRows.filter((r) => String(r.tanggal || '').startsWith(month));

  for (const user of users) {
    const myRows = targetRows.filter((r) => r.user_id === user.id);
    const hadir = myRows.filter((r) => r.type === 'MASUK').length;
    const terlambat = myRows.filter((r) => {
      if (r.type !== 'MASUK') return false;
      const targetMasuk = normalizeClock(r.schedule_jam_masuk, DEFAULT_WORK_SCHEDULE.jam_masuk);
      return String(r.jam || '') > targetMasuk || String(r.status || '').toUpperCase() === 'TERLAMBAT';
    }).length;
    const alpha = Math.max(0, 26 - hadir);
    const lembur = 0;
    const gajiPokok = Number(user.gaji_pokok || 0);
    const potongan = alpha * 50000 + terlambat * 10000;
    const totalGaji = gajiPokok - potongan;

    await setDoc(doc(db, 'payroll', `${user.id}_${month}`), {
      user_id: user.id,
      nama: user.nama || user.email || user.id,
      distrik: user.distrik || '',
      bulan: month,
      total_hadir: hadir,
      terlambat,
      alpha,
      lembur,
      gaji_pokok: gajiPokok,
      potongan,
      total_gaji: totalGaji,
      updated_at: serverTimestamp()
    });
  }

  await logAudit('payroll_generate', month);
  setText(el.payrollMessage, `Payroll ${month} berhasil digenerate.`, 'success');
  await loadPayroll();
}

async function loadPayroll() {
  const month = el.payrollMonth.value || formatDate().slice(0, 7);
  const snap = await getDocs(collection(db, 'payroll'));
  const rows = snap.docs.map((d) => d.data()).filter((r) => r.bulan === month);
  payrollRowsCache = rows;

  if (!rows.length) {
    el.payrollTable.innerHTML = '<tr><td colspan="9" class="py-3 text-slate-500">Belum ada payroll bulan ini.</td></tr>';
    return;
  }

  el.payrollTable.innerHTML = rows.map((r) => `
    <tr class="border-b">
      <td class="py-2 pr-4">${esc(r.nama)}</td>
      <td class="py-2 pr-4">${esc(r.bulan)}</td>
      <td class="py-2 pr-4">${esc(r.total_hadir)}</td>
      <td class="py-2 pr-4">${esc(r.terlambat)}</td>
      <td class="py-2 pr-4">${esc(r.alpha)}</td>
      <td class="py-2 pr-4">${esc(r.lembur)}</td>
      <td class="py-2 pr-4">${esc(r.gaji_pokok)}</td>
      <td class="py-2 pr-4">${esc(r.potongan)}</td>
      <td class="py-2 pr-4">${esc(r.total_gaji)}</td>
    </tr>
  `).join('');
  setText(el.payrollMessage, `${rows.length} payroll loaded.`, 'info');
}

async function loadAuditLog() {
  const qy = query(collection(db, 'audit_logs'), orderBy('created_at', 'desc'), limit(200));
  const snap = await getDocs(qy);
  const rows = snap.docs.map((d) => d.data());
  if (!rows.length) {
    el.auditTable.innerHTML = '<tr><td colspan="5" class="py-3 text-slate-500">Belum ada audit log.</td></tr>';
    return;
  }
  el.auditTable.innerHTML = rows.map((r) => `
    <tr class="border-b">
      <td class="py-2 pr-4">${esc(r.created_at?.toDate?.()?.toLocaleString('id-ID') || '-')}</td>
      <td class="py-2 pr-4">${esc(r.actor_email || r.actor_uid)}</td>
      <td class="py-2 pr-4">${esc(r.actor_role || '-')}</td>
      <td class="py-2 pr-4">${esc(r.action || '-')}</td>
      <td class="py-2 pr-4">${esc(r.detail || '-')}</td>
    </tr>
  `).join('');
  setText(el.auditMessage, `${rows.length} log loaded.`, 'info');
}

async function buildBackupSnapshot() {
  const collections = ['users', 'attendance', 'cuti', 'payroll', 'cabang', 'distrik', 'work_schedules', 'audit_logs'];
  const backup = {
    created_at: new Date().toISOString(),
    project: 'mkpro-absensi-online',
    data: {}
  };
  for (const name of collections) {
    try {
      const snap = await getDocs(collection(db, name));
      backup.data[name] = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    } catch (_err) {
      backup.data[name] = [];
    }
  }
  return backup;
}

function setPanelVisibility({ employee = false, manager = false, adminHr = false }) {
  el.employeePanel.classList.toggle('hidden', !employee);
  el.managerPanel.classList.toggle('hidden', !manager);
  el.adminHrPanel.classList.toggle('hidden', !adminHr);
}

function activateAdminTab(tabName) {
  const tabs = document.querySelectorAll('.hr-tab');
  const tabContents = document.querySelectorAll('.admin-tab');

  tabs.forEach((tab) => {
    const isActive = tab.dataset.tab === tabName;
    tab.classList.toggle('active', isActive);
  });

  tabContents.forEach((section) => {
    section.classList.toggle('hidden', section.id !== `tab-${tabName}`);
  });

  if (tabName === 'karyawan') loadUsersManagement().catch((e) => setText(el.usersMessage, humanizeError(e), 'error'));
  if (tabName === 'cabang') loadCabang().catch((e) => setText(el.cabangMessage, humanizeError(e), 'error'));
  if (tabName === 'tracking') renderRouteTable(routePointsCache, el.routeTable, false);
  if (tabName === 'cuti') loadCuti().catch((e) => setText(el.cutiMessage, humanizeError(e), 'error'));
  if (tabName === 'payroll') loadPayroll().catch((e) => setText(el.payrollMessage, humanizeError(e), 'error'));
  if (tabName === 'audit') loadAuditLog().catch((e) => setText(el.auditMessage, humanizeError(e), 'error'));
  if (tabName === 'pengaturan') refreshScheduleManagement().catch((e) => setText(el.scheduleMessage, humanizeError(e), 'error'));
}

function togglePasswordVisibility(inputEl, triggerBtn) {
  if (!inputEl || !triggerBtn) return;
  const show = inputEl.type === 'password';
  inputEl.type = show ? 'text' : 'password';
  triggerBtn.textContent = show ? 'Hide' : 'Show';
}

function switchAuthForm(mode) {
  const loginMode = mode === 'login';
  el.loginForm.classList.toggle('hidden', !loginMode);
  el.registerForm.classList.toggle('hidden', loginMode);
}

async function requestResetPassword() {
  const email = el.email.value.trim();
  if (!email) {
    setText(el.loginMessage, 'Isi email dulu untuk reset password.', 'error');
    return;
  }
  await sendPasswordResetEmail(auth, email);
  setText(el.loginMessage, 'Link reset password sudah dikirim ke email.', 'success');
}

function fillEmployeeProfileForm() {
  if (!currentUserProfile || !el.employeeProfileForm) return;
  el.profileNama.value = currentUserProfile.nama || '';
  el.profileNoHp.value = currentUserProfile.no_hp || '';
  el.profileEmail.value = currentUserProfile.email || auth.currentUser?.email || '';
  el.profileDistrik.value = currentUserProfile.distrik || '';
  el.profileJenisPekerjaan.value = currentUserProfile.jenis_pekerjaan || '';
}

async function saveEmployeeProfile(event) {
  event.preventDefault();
  if (!auth.currentUser || !currentUserProfile) return;
  const nama = el.profileNama.value.trim();
  const noHp = el.profileNoHp.value.trim();
  if (!nama || !noHp) {
    setText(el.profileMessage, 'Nama dan no hp wajib diisi.', 'error');
    return;
  }

  await updateDoc(doc(db, 'users', auth.currentUser.uid), {
    nama,
    no_hp: noHp,
    distrik: currentUserProfile.distrik || '',
    jenis_pekerjaan: currentUserProfile.jenis_pekerjaan || '',
    email: currentUserProfile.email || auth.currentUser.email || '',
    role: currentUserProfile.role || ROLE.KARYAWAN,
    updated_at: serverTimestamp()
  });
  currentUserProfile.nama = nama;
  currentUserProfile.no_hp = noHp;
  if (el.userInfo) el.userInfo.textContent = `${currentUserProfile.nama || auth.currentUser.email} (${currentUserProfile.role})`;
  setText(el.profileMessage, 'Profile berhasil diperbarui.', 'success');
  await logAudit('employee_profile_update', auth.currentUser.uid);
}

function setEmployeeNavActive(targetView) {
  const config = [
    { btn: el.employeeNavHome, view: 'home' },
    { btn: el.employeeNavHistory, view: 'history' },
    { btn: el.employeeNavProfile, view: 'profile' },
    { btn: el.employeeNavRoute, view: 'route' }
  ];
  config.forEach(({ btn, view }) => {
    if (!btn) return;
    const active = view === targetView;
    btn.classList.toggle('bg-sky-600', active);
    btn.classList.toggle('text-white', active);
    btn.classList.toggle('border', !active);
    btn.classList.toggle('border-slate-200', !active);
  });
}

function switchEmployeeView(view) {
  if (el.employeeHomeView) el.employeeHomeView.classList.toggle('hidden', view !== 'home');
  if (el.employeeHistoryView) el.employeeHistoryView.classList.toggle('hidden', view !== 'history');
  if (el.employeeProfileView) el.employeeProfileView.classList.toggle('hidden', view !== 'profile');
  if (el.employeeRouteView) el.employeeRouteView.classList.toggle('hidden', view !== 'route');
  setEmployeeNavActive(view);
}

async function loadTodaySummary() {
  if (!auth.currentUser) return;
  const today = formatDate();
  if (el.todayDateLabel) {
    el.todayDateLabel.textContent = new Date().toLocaleDateString('id-ID', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  }

  const qy = query(
    collection(db, 'attendance'),
    where('user_id', '==', auth.currentUser.uid),
    where('tanggal', '==', today),
    limit(10)
  );
  let rows = [];
  try {
    const snap = await runWithFreshToken(() => getDocs(qy));
    rows = snap.docs.map((d) => d.data());
  } catch (_err) {
    rows = [];
  }
  let schedule = { ...DEFAULT_WORK_SCHEDULE, scope: 'default' };
  try {
    schedule = await runWithFreshToken(() => getEffectiveWorkSchedule(auth.currentUser.uid, currentUserProfile?.distrik || ''));
  } catch (_err) {
    schedule = { ...DEFAULT_WORK_SCHEDULE, scope: 'default' };
  }
  if (el.activeScheduleInfo) {
    const label = scheduleSourceLabel(schedule.scope);
    el.activeScheduleInfo.textContent = `Jadwal aktif: ${schedule.jam_masuk} - ${schedule.jam_pulang} (${label})`;
  }
  const masuk = rows.find((r) => r.type === 'MASUK');
  const pulang = rows.find((r) => r.type === 'PULANG');

  if (el.todayMasukTime) el.todayMasukTime.textContent = masuk?.jam || '--:--:--';
  if (el.todayPulangTime) el.todayPulangTime.textContent = pulang?.jam || '--:--:--';

  if (!el.todayStatusBadge) return;
  if (!masuk && !pulang) {
    el.todayStatusBadge.className = 'text-xs px-3 py-1 rounded-full bg-slate-100 text-slate-600';
    el.todayStatusBadge.textContent = 'Belum Absen';
    return;
  }
  if (masuk && !pulang) {
    el.todayStatusBadge.className = 'text-xs px-3 py-1 rounded-full bg-emerald-100 text-emerald-700';
    el.todayStatusBadge.textContent = 'Sudah Masuk';
    return;
  }
  el.todayStatusBadge.className = 'text-xs px-3 py-1 rounded-full bg-sky-100 text-sky-700';
  el.todayStatusBadge.textContent = 'Lengkap';
}

async function loadEmployeeAttendanceRows(limitRows = 500) {
  if (!auth.currentUser) return [];
  const qy = query(
    collection(db, 'attendance'),
    where('user_id', '==', auth.currentUser.uid),
    orderBy('created_at', 'desc'),
    limit(limitRows)
  );
  const snap = await runWithFreshToken(() => getDocs(qy));
  return snap.docs.map((d) => d.data());
}

async function loadEmployeeCutiRows(limitRows = 120) {
  if (!auth.currentUser) return [];
  const qy = query(
    collection(db, 'cuti'),
    where('user_id', '==', auth.currentUser.uid),
    orderBy('updated_at', 'desc'),
    limit(limitRows)
  );
  const snap = await runWithFreshToken(() => getDocs(qy));
  return snap.docs.map((d) => d.data());
}

function isWeekend(dateObj) {
  const day = dateObj.getDay();
  return day === 0;
}

function toDateKey(dateObj) {
  return dateObj.toISOString().slice(0, 10);
}

function buildAttendanceMap(rows) {
  const map = new Map();
  rows.forEach((row) => {
    const key = row.tanggal;
    if (!key) return;
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(row);
  });
  return map;
}

function expandCutiToDateMap(cutiRows) {
  const map = new Map();
  cutiRows
    .filter((row) => String(row.status || '').toLowerCase() === 'approved')
    .forEach((row) => {
      const start = row.tanggal_mulai ? new Date(row.tanggal_mulai) : null;
      const end = row.tanggal_selesai ? new Date(row.tanggal_selesai) : null;
      if (!start || Number.isNaN(start.getTime()) || !end || Number.isNaN(end.getTime())) return;
      const curr = new Date(start.getFullYear(), start.getMonth(), start.getDate());
      const last = new Date(end.getFullYear(), end.getMonth(), end.getDate());
      while (curr <= last) {
        map.set(toDateKey(curr), String(row.jenis_cuti || '').toLowerCase());
        curr.setDate(curr.getDate() + 1);
      }
    });
  return map;
}

function classifyDayStatus(dateObj, attendanceMap, cutiDateMap, holidayDateSet) {
  const key = toDateKey(dateObj);
  const todayKey = formatDate();
  const inFuture = key > todayKey;
  const cutiType = cutiDateMap.get(key);
  const rows = attendanceMap.get(key) || [];
  const masuk = rows.find((r) => r.type === 'MASUK');
  const pulang = rows.find((r) => r.type === 'PULANG');

  if (cutiType) {
    if (cutiType.includes('sakit')) return 'sakit';
    return 'izin';
  }
  if (masuk) {
    if (masuk.lokasi_type === 'field') return 'dinas_luar';
    const masukTarget = normalizeClock(masuk.schedule_jam_masuk, DEFAULT_WORK_SCHEDULE.jam_masuk);
    const pulangTarget = normalizeClock((pulang && pulang.schedule_jam_pulang) || masuk.schedule_jam_pulang, DEFAULT_WORK_SCHEDULE.jam_pulang);
    const late = String(masuk.jam || '') > masukTarget || String(masuk.status || '').toUpperCase() === 'TERLAMBAT';
    const early = pulang && (String(pulang.jam || '') < pulangTarget || String(pulang.status || '').toUpperCase() === 'PULANG_CEPAT');
    if (late || early) return 'terlambat';
    return 'tepat_waktu';
  }
  if (holidayDateSet && holidayDateSet.has(key)) return 'libur';
  if (isWeekend(dateObj)) return 'libur';
  if (key === todayKey) return 'hari_ini';
  if (inFuture) return 'future';
  return 'tanpa_keterangan';
}

function renderEmployeeStats(monthDate, attendanceRows, cutiRows, holidayDateSet) {
  const attendanceMap = buildAttendanceMap(attendanceRows);
  const cutiMap = expandCutiToDateMap(cutiRows);
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const now = new Date();
  const lastDay = new Date(year, month + 1, 0).getDate();
  const maxDay = now.getFullYear() === year && now.getMonth() === month ? now.getDate() : lastDay;

  let workdaysElapsed = 0;
  let hadir = 0;
  let field = 0;
  let tanpaKet = 0;

  for (let day = 1; day <= maxDay; day += 1) {
    const dateObj = new Date(year, month, day);
    const status = classifyDayStatus(dateObj, attendanceMap, cutiMap, holidayDateSet);
    if (!isWeekend(dateObj)) workdaysElapsed += 1;
    if (status === 'tepat_waktu' || status === 'terlambat' || status === 'dinas_luar') hadir += 1;
    if (status === 'dinas_luar') field += 1;
    if (status === 'tanpa_keterangan') tanpaKet += 1;
  }

  const percent = workdaysElapsed > 0 ? Math.round((hadir / workdaysElapsed) * 100) : 0;
  const deg = Math.round((percent / 100) * 360);
  if (el.attendancePercentRing) {
    el.attendancePercentRing.style.background = `conic-gradient(#22d3ee ${deg}deg, #1e293b ${deg}deg)`;
  }
  if (el.attendancePercentText) el.attendancePercentText.textContent = `${percent}%`;
  if (el.statHadir) el.statHadir.textContent = String(hadir);
  if (el.statField) el.statField.textContent = String(field);
  if (el.statTanpaKet) el.statTanpaKet.textContent = String(tanpaKet);
  if (el.statHariLewat) el.statHariLewat.textContent = String(workdaysElapsed);
}

function dayCellClass(status) {
  const base = 'w-10 h-10 rounded-full flex items-center justify-center text-sm mx-auto';
  if (status === 'tepat_waktu') return `${base} border border-emerald-500 text-emerald-700 bg-emerald-50`;
  if (status === 'terlambat') return `${base} border border-amber-400 text-amber-700 bg-amber-50`;
  if (status === 'dinas_luar') return `${base} border border-cyan-400 text-cyan-700 bg-cyan-50`;
  if (status === 'izin') return `${base} border border-orange-400 text-orange-700 bg-orange-50`;
  if (status === 'sakit') return `${base} border border-purple-500 text-purple-700 bg-purple-50`;
  if (status === 'tanpa_keterangan') return `${base} border border-red-500 text-red-700 bg-white`;
  if (status === 'libur') return `${base} border border-slate-400 text-slate-500 bg-white`;
  if (status === 'hari_ini') return `${base} bg-emerald-300 text-emerald-900 font-semibold`;
  return `${base} text-slate-300`;
}

function renderAttendanceCalendar(monthDate, attendanceRows, cutiRows, holidayDateSet) {
  const attendanceMap = buildAttendanceMap(attendanceRows);
  const cutiMap = expandCutiToDateMap(cutiRows);
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const first = new Date(year, month, 1);
  const firstDayIdx = first.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  if (el.calendarMonthLabel) {
    el.calendarMonthLabel.textContent = monthDate.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  }
  if (!el.attendanceCalendarGrid) return;

  const cells = [];
  for (let i = 0; i < firstDayIdx; i += 1) {
    cells.push('<div></div>');
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    const dateObj = new Date(year, month, day);
    const status = classifyDayStatus(dateObj, attendanceMap, cutiMap, holidayDateSet);
    cells.push(`<div class="${dayCellClass(status)}">${day}</div>`);
  }
  el.attendanceCalendarGrid.innerHTML = cells.join('');
}

async function fetchIndonesianHolidaySet(year) {
  if (holidayCache.has(year)) return holidayCache.get(year);
  try {
    const res = await fetch(`https://date.nager.at/api/v3/PublicHolidays/${year}/ID`);
    if (!res.ok) throw new Error('failed');
    const json = await res.json();
    const set = new Set(
      Array.isArray(json)
        ? json
            .map((item) => String(item?.date || '').trim())
            .filter((date) => /^\d{4}-\d{2}-\d{2}$/.test(date))
        : []
    );
    holidayCache.set(year, set);
    return set;
  } catch (_err) {
    const empty = new Set();
    holidayCache.set(year, empty);
    return empty;
  }
}

async function loadEmployeeInsights() {
  let attendanceRows = [];
  let cutiRows = [];
  let holidayDateSet = new Set();
  try {
    attendanceRows = await loadEmployeeAttendanceRows();
  } catch (_err) {
    attendanceRows = [];
  }
  try {
    cutiRows = await loadEmployeeCutiRows();
  } catch (_err) {
    cutiRows = [];
  }
  holidayDateSet = await fetchIndonesianHolidaySet(currentCalendarMonth.getFullYear());
  renderEmployeeStats(currentCalendarMonth, attendanceRows, cutiRows, holidayDateSet);
  renderAttendanceCalendar(currentCalendarMonth, attendanceRows, cutiRows, holidayDateSet);
}

function bindEvents() {
  el.openRegisterFromLoginBtn?.addEventListener('click', () => switchAuthForm('register'));
  el.backToLoginBtn?.addEventListener('click', () => switchAuthForm('login'));
  el.toggleLoginPasswordBtn?.addEventListener('click', () => togglePasswordVisibility(el.password, el.toggleLoginPasswordBtn));
  el.toggleRegisterPasswordBtn?.addEventListener('click', () => togglePasswordVisibility(el.regPassword, el.toggleRegisterPasswordBtn));
  el.forgotPasswordBtn?.addEventListener('click', () => requestResetPassword().catch((err) => setText(el.loginMessage, err.message || 'Gagal kirim reset password.', 'error')));

  el.loginForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    setText(el.loginMessage, 'Memproses login...', 'info');
    try {
      await signInWithEmailAndPassword(auth, el.email.value.trim(), el.password.value);
      setText(el.loginMessage, 'Login berhasil.', 'success');
    } catch (err) {
      setText(el.loginMessage, err.message || 'Login gagal.', 'error');
    }
  });

  el.registerForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    setText(el.loginMessage, 'Memproses pendaftaran...', 'info');
    try {
      const nama = el.regNama.value.trim();
      const noHp = el.regNoHp.value.trim();
      const email = el.regEmail.value.trim();
      const password = el.regPassword.value;
      const distrik = el.regDistrik.value;
      const jenisPekerjaan = el.regJenisPekerjaan.value;

      if (!nama || !noHp || !email || !distrik || !jenisPekerjaan) {
        throw new Error('Data pendaftaran belum lengkap.');
      }

      const credential = await createUserWithEmailAndPassword(auth, email, password);
      await setDoc(doc(db, 'users', credential.user.uid), {
        nama,
        no_hp: noHp,
        email,
        distrik: normalizeDistrik(distrik),
        jenis_pekerjaan: jenisPekerjaan,
        role: ROLE.KARYAWAN,
        created_at: serverTimestamp(),
        updated_at: serverTimestamp()
      });
      setText(el.loginMessage, 'Pendaftaran berhasil. Akun karyawan langsung aktif.', 'success');
      await logAudit('register_karyawan', email);
      el.registerForm.reset();
    } catch (err) {
      setText(el.loginMessage, err.message || 'Pendaftaran gagal.', 'error');
    }
  });

  el.logoutBtn?.addEventListener('click', async () => {
    await signOut(auth);
  });
  el.logoutBtnAdmin?.addEventListener('click', async () => {
    await signOut(auth);
  });
  el.logoutBtnAdminSidebar?.addEventListener('click', async () => {
    await signOut(auth);
  });

  el.startCameraBtn?.addEventListener('click', startCamera);
  el.captureBtn?.addEventListener('click', captureSelfie);
  el.absenMasukBtn?.addEventListener('click', () => submitAttendance('MASUK'));
  el.absenPulangBtn?.addEventListener('click', () => submitAttendance('PULANG'));
  el.employeeProfileForm?.addEventListener('submit', (event) => saveEmployeeProfile(event).catch((err) => setText(el.profileMessage, err.message || 'Gagal update profile.', 'error')));
  el.employeePasswordForm?.addEventListener('submit', (event) => saveEmployeePassword(event).catch((err) => setText(el.profilePasswordMessage, humanizeError(err, 'Gagal ubah password.'), 'error')));
  el.employeeNavHome?.addEventListener('click', () => switchEmployeeView('home'));
  el.employeeNavHistory?.addEventListener('click', () => switchEmployeeView('history'));
  el.employeeNavProfile?.addEventListener('click', () => switchEmployeeView('profile'));
  el.employeeNavRoute?.addEventListener('click', () => switchEmployeeView('route'));
  el.calendarPrevBtn?.addEventListener('click', () => {
    currentCalendarMonth = new Date(currentCalendarMonth.getFullYear(), currentCalendarMonth.getMonth() - 1, 1);
    loadEmployeeInsights().catch((err) => setText(el.employeeMessage, err.message || 'Gagal load kalender.', 'error'));
  });
  el.calendarNextBtn?.addEventListener('click', () => {
    currentCalendarMonth = new Date(currentCalendarMonth.getFullYear(), currentCalendarMonth.getMonth() + 1, 1);
    loadEmployeeInsights().catch((err) => setText(el.employeeMessage, err.message || 'Gagal load kalender.', 'error'));
  });

  el.adminFilterBtn?.addEventListener('click', () => loadAdminAttendance().catch((e) => setText(el.adminMessage, e.message, 'error')));
  el.adminResetBtn?.addEventListener('click', async () => {
    el.adminDateFilter.value = '';
    el.adminMonthFilter.value = '';
    await loadAdminAttendance();
  });

  el.managerFilterBtn?.addEventListener('click', () => loadManagerAttendance().catch((e) => setText(el.managerMessage, e.message, 'error')));
  el.managerResetBtn?.addEventListener('click', async () => {
    el.managerDateFilter.value = '';
    el.managerMonthFilter.value = '';
    await loadManagerAttendance();
  });

  el.adminExportAttendanceBtn?.addEventListener('click', () => {
    try {
      const rows = adminAttendanceRows.map((r) => ({
        nama: r.nama,
        distrik: r.distrik,
        tanggal: r.tanggal,
        jam: r.jam,
        type: r.type,
        status: r.status,
        lokasi_type: r.lokasi_type,
        keterangan: r.keterangan || '',
        latitude: r.latitude,
        longitude: r.longitude,
        accuracy: r.accuracy
      }));
      exportExcel(`absensi-admin-${Date.now()}.xlsx`, rows);
    } catch (err) {
      setText(el.adminMessage, err.message, 'error');
    }
  });

  el.adminExportCabangBtn?.addEventListener('click', () => {
    try {
      const month = el.adminMonthFilter.value || formatDate().slice(0, 7);
      const rows = adminAttendanceRows.filter((r) => String(r.tanggal || '').startsWith(month));
      exportExcel(`rekap-cabang-${month}.xlsx`, summarizeMonthlyByCabang(rows));
    } catch (err) {
      setText(el.adminMessage, err.message, 'error');
    }
  });

  el.managerExportAttendanceBtn?.addEventListener('click', () => {
    try {
      exportExcel(`absensi-cabang-${Date.now()}.xlsx`, managerAttendanceRows.map((r) => ({
        nama: r.nama,
        distrik: r.distrik,
        tanggal: r.tanggal,
        jam: r.jam,
        type: r.type,
        status: r.status,
        lokasi_type: r.lokasi_type,
        keterangan: r.keterangan || '',
        latitude: r.latitude,
        longitude: r.longitude
      })));
    } catch (err) {
      setText(el.managerMessage, err.message, 'error');
    }
  });

  el.managerExportRekapBtn?.addEventListener('click', () => {
    try {
      const month = el.managerMonthFilter.value || formatDate().slice(0, 7);
      const rows = managerAttendanceRows.filter((r) => String(r.tanggal || '').startsWith(month));
      exportExcel(`rekap-bulanan-cabang-${month}.xlsx`, summarizeMonthlyByCabang(rows));
    } catch (err) {
      setText(el.managerMessage, err.message, 'error');
    }
  });

  el.reloadUsersBtn?.addEventListener('click', () => loadUsersManagement().catch((e) => setText(el.usersMessage, humanizeError(e), 'error')));
  el.distrikForm?.addEventListener('submit', (event) => saveDistrik(event).catch((err) => setText(el.distrikMessage, humanizeError(err, 'Gagal simpan distrik.'), 'error')));
  el.hapusDistrikBtn?.addEventListener('click', () => deleteDistrik().catch((err) => setText(el.distrikMessage, humanizeError(err, 'Gagal hapus distrik.'), 'error')));
  el.usersTable?.addEventListener('click', async (event) => {
    const saveBtn = event.target.closest('[data-save-user]');
    const delBtn = event.target.closest('[data-delete-user]');
    const resetBtn = event.target.closest('[data-reset-user]');
    try {
      if (saveBtn) {
        await saveManagedUser(saveBtn.dataset.saveUser);
        return;
      }
      if (delBtn) {
        await deleteManagedUser(delBtn.dataset.deleteUser);
        return;
      }
      if (resetBtn) {
        await sendManagedUserReset(resetBtn.dataset.resetUser);
      }
    } catch (err) {
      setText(el.usersMessage, humanizeError(err, 'Gagal update users.'), 'error');
    }
  });

  el.cabangForm?.addEventListener('submit', (e) => saveCabang(e).catch((err) => setText(el.cabangMessage, humanizeError(err, 'Gagal simpan cabang.'), 'error')));
  el.cabangTable?.addEventListener('click', async (event) => {
    const editBtn = event.target.closest('[data-edit-cabang]');
    const delBtn = event.target.closest('[data-delete-cabang]');
    try {
      if (editBtn) {
        const row = editBtn.closest('tr');
        if (!row) return;
        const tds = row.querySelectorAll('td');
        el.cabangNama.value = tds[0]?.textContent?.trim() || '';
        el.cabangLat.value = tds[1]?.textContent?.trim() || '';
        el.cabangLon.value = tds[2]?.textContent?.trim() || '';
        el.cabangRadius.value = tds[3]?.textContent?.trim() || '';
        el.cabangNama.focus();
        setText(el.cabangMessage, 'Data cabang dimuat ke form, lalu klik Simpan Cabang.', 'info');
        return;
      }
      if (delBtn) {
        await deleteCabang(delBtn.dataset.deleteCabang);
      }
    } catch (err) {
      setText(el.cabangMessage, humanizeError(err, 'Gagal proses cabang.'), 'error');
    }
  });

  el.routeImportBtn?.addEventListener('click', async () => {
    try {
      await importRouteFromExcel(el.routeExcelFile, el.routeMessage, el.routeTable, false);
    } catch (err) {
      setText(el.routeMessage, humanizeError(err, 'Gagal import rute.'), 'error');
    }
  });

  el.routeOpenMapsBtn?.addEventListener('click', () => {
    const url = buildGoogleMapsRouteUrl(routePointsCache);
    if (!url) {
      setText(el.routeMessage, 'Belum ada rute. Import file dulu.', 'error');
      return;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  });

  el.employeeRouteImportBtn?.addEventListener('click', async () => {
    try {
      await importRouteFromExcel(el.employeeRouteExcelFile, el.employeeRouteMessage, el.employeeRouteTable, true);
    } catch (err) {
      setText(el.employeeRouteMessage, humanizeError(err, 'Gagal import rute.'), 'error');
    }
  });

  el.employeeRouteOpenMapsBtn?.addEventListener('click', () => {
    const url = buildGoogleMapsRouteUrl(routePointsCache);
    if (!url) {
      setText(el.employeeRouteMessage, 'Belum ada rute. Import file dulu.', 'error');
      return;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  });

  el.reloadCutiBtn?.addEventListener('click', () => loadCuti().catch((e) => setText(el.cutiMessage, humanizeError(e), 'error')));
  el.cutiTable?.addEventListener('click', async (event) => {
    const btn = event.target.closest('[data-cuti-id]');
    if (!btn) return;
    try {
      await updateCutiStatus(btn.dataset.cutiId, btn.dataset.cutiAction === 'approved' ? 'Approved' : 'Rejected');
    } catch (err) {
      setText(el.cutiMessage, humanizeError(err), 'error');
    }
  });

  el.generatePayrollBtn?.addEventListener('click', () => generatePayroll().catch((e) => setText(el.payrollMessage, humanizeError(e), 'error')));
  el.reloadPayrollBtn?.addEventListener('click', () => loadPayroll().catch((e) => setText(el.payrollMessage, humanizeError(e), 'error')));

  el.exportPayrollBtn?.addEventListener('click', () => {
    try {
      exportExcel(`payroll-${el.payrollMonth.value || formatDate().slice(0, 7)}.xlsx`, payrollRowsCache);
    } catch (err) {
      setText(el.payrollMessage, err.message, 'error');
    }
  });

  el.exportMonthlyRecapBtn?.addEventListener('click', async () => {
    try {
      const month = el.payrollMonth.value || formatDate().slice(0, 7);
      const rows = await loadAttendanceByDate('');
      const target = rows.filter((r) => String(r.tanggal || '').startsWith(month));
      exportExcel(`rekap-bulanan-${month}.xlsx`, summarizeMonthlyByCabang(target));
    } catch (err) {
      setText(el.payrollMessage, err.message, 'error');
    }
  });

  el.reloadAuditBtn?.addEventListener('click', () => loadAuditLog().catch((e) => setText(el.auditMessage, humanizeError(e), 'error')));

  el.settingForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
      saveOfficeSetting({
        lat: el.settingOfficeLat.value,
        lon: el.settingOfficeLon.value,
        radius: el.settingOfficeRadius.value
      });
      await logAudit('setting_office_update', JSON.stringify(officeSetting));
      setText(el.settingMessage, 'Pengaturan kantor tersimpan.', 'success');
    } catch (err) {
      setText(el.settingMessage, err.message, 'error');
    }
  });

  el.scheduleDistrikForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
      const target = normalizeDistrik(el.scheduleDistrikTarget?.value || '');
      await saveWorkSchedule('distrik', target, el.scheduleDistrikMasuk?.value, el.scheduleDistrikPulang?.value);
      await logAudit('work_schedule_upsert', `distrik=${target}`);
      setText(el.scheduleMessage, `Jadwal distrik ${target} tersimpan.`, 'success');
      el.scheduleDistrikForm.reset();
      await loadWorkSchedules();
    } catch (err) {
      setText(el.scheduleMessage, humanizeError(err, 'Gagal simpan jadwal distrik.'), 'error');
    }
  });

  el.scheduleUserForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
      const target = String(el.scheduleUserTarget?.value || '').trim();
      await saveWorkSchedule('user', target, el.scheduleUserMasuk?.value, el.scheduleUserPulang?.value);
      await logAudit('work_schedule_upsert', `user=${target}`);
      setText(el.scheduleMessage, 'Jadwal user tersimpan.', 'success');
      el.scheduleUserForm.reset();
      await loadWorkSchedules();
    } catch (err) {
      setText(el.scheduleMessage, humanizeError(err, 'Gagal simpan jadwal user.'), 'error');
    }
  });

  el.scheduleTable?.addEventListener('click', async (event) => {
    const delBtn = event.target.closest('[data-delete-schedule]');
    if (!delBtn) return;
    try {
      await deleteWorkSchedule(delBtn.dataset.deleteSchedule);
    } catch (err) {
      setText(el.scheduleMessage, humanizeError(err, 'Gagal hapus jadwal.'), 'error');
    }
  });

  el.downloadBackupBtn?.addEventListener('click', async () => {
    try {
      const snapshot = await buildBackupSnapshot();
      downloadJson(`backup-absensi-${Date.now()}.json`, snapshot);
      setText(el.settingMessage, 'Backup JSON berhasil diunduh.', 'success');
      await logAudit('backup_download', 'admin download backup json');
    } catch (err) {
      setText(el.settingMessage, err.message || 'Backup gagal.', 'error');
    }
  });

  el.adminHrTabs?.addEventListener('click', (event) => {
    const button = event.target.closest('.hr-tab');
    if (!button) return;
    activateAdminTab(button.dataset.tab);
  });

  el.adminHrQuickTabs?.addEventListener('click', (event) => {
    const button = event.target.closest('[data-tab]');
    if (!button) return;
    activateAdminTab(button.dataset.tab);
  });
}

function fillSettingForm() {
  if (!el.settingOfficeLat || !el.settingOfficeLon || !el.settingOfficeRadius) return;
  el.settingOfficeLat.value = officeSetting.lat;
  el.settingOfficeLon.value = officeSetting.lon;
  el.settingOfficeRadius.value = officeSetting.radius;
}

bindEvents();
switchAuthForm('login');
fillSettingForm();
loadDistrikOptions().catch(() => {});

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    currentUserProfile = null;
    currentRole = null;
    if (shouldForceSessionReset()) {
      markSessionVersionApplied();
    }
    el.loginSection.classList.remove('hidden');
    el.appSection.classList.add('hidden');
    if (el.appHeader) el.appHeader.classList.remove('hidden');
    setPanelVisibility({ employee: false, manager: false, adminHr: false });
    const flashMessage = consumeFlashMessage();
    if (flashMessage) {
      setText(el.loginMessage, flashMessage, 'info');
    }
    return;
  }

  if (shouldForceSessionReset()) {
    markSessionVersionApplied();
    await forceLogoutForReauth('Sistem diperbarui. Silakan login ulang sekali.');
    return;
  }

  try {
    const profile = await loadUserProfile(user.uid);
    currentUserProfile = profile;
    currentRole = profile.role;

    el.loginSection.classList.add('hidden');
    el.appSection.classList.remove('hidden');
    if (el.appHeader) el.appHeader.classList.toggle('hidden', profile.role === ROLE.ADMIN_HR);
    el.userInfo.textContent = `${profile.nama || user.email} (${profile.role})`;
    if (el.adminHelloName) el.adminHelloName.textContent = (profile.nama || user.email || 'Admin Pusat').toUpperCase();
    if (el.adminHelloRole) el.adminHelloRole.textContent = profile.role || 'admin_hr';
    if (el.adminHeaderName) el.adminHeaderName.textContent = profile.nama || user.email || 'Admin Pusat';
    if (el.adminHeaderRole) el.adminHeaderRole.textContent = profile.role === ROLE.ADMIN_HR ? 'Admin HR' : (profile.role || 'User');

    if (currentRole === ROLE.ADMIN_HR) {
      setPanelVisibility({ employee: false, manager: false, adminHr: true });
      activateAdminTab('ringkas');
      try {
        await loadAdminAttendance();
      } catch (err) {
        setText(el.loginMessage, err.message || 'Gagal load data admin.', 'error');
      }
      return;
    }

    if (currentRole === ROLE.MANAGER_CABANG) {
      setPanelVisibility({ employee: false, manager: true, adminHr: false });
      try {
        await loadManagerAttendance();
      } catch (err) {
        setText(el.loginMessage, err.message || 'Gagal load data manager.', 'error');
      }
      return;
    }

    setPanelVisibility({ employee: true, manager: false, adminHr: false });
    if (el.employeeGreetingName) el.employeeGreetingName.textContent = (profile.nama || user.email || 'Karyawan').toUpperCase();
    if (el.employeeGreetingSub) el.employeeGreetingSub.textContent = `${profile.distrik || '-'} • ${profile.jenis_pekerjaan || '-'}`;
    switchEmployeeView('home');
    fillEmployeeProfileForm();
    currentCalendarMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const loadResults = await Promise.allSettled([
      loadTodaySummary(),
      loadEmployeeInsights(),
      loadMyAttendance()
    ]);
    if (loadResults.some((result) => result.status === 'rejected')) {
      setText(el.employeeMessage, 'Sebagian data belum bisa dimuat. Coba reload bila perlu.', 'info');
    }
  } catch (err) {
    setText(el.loginMessage, err.message || 'Gagal load profil user (cek rules users).', 'error');
  }
});
