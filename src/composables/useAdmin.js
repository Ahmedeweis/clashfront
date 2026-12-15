// Admin login state, shared by the whole site. The token comes from POST /api/admin/login
// (password + secret answer, checked by the server) and is kept in localStorage until it expires.
// Every request to /api/admin carries it; a 401 from there means it is no longer valid: log out.
import { ref, computed } from 'vue';
import api from '../utils/axios';

const KEY = 'clashAdmin';

const readSession = () => {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null');
    return s?.token && s.expires > Date.now() ? s : null;
  } catch {
    return null;
  }
};

const session = ref(readSession());

export const isAdmin = computed(() => Boolean(session.value && session.value.expires > Date.now()));

export async function adminLogin(password, answer) {
  const { data } = await api.post('/api/admin/login', { password, answer });
  session.value = data;
  localStorage.setItem(KEY, JSON.stringify(data));
}

export function adminLogout() {
  session.value = null;
  localStorage.removeItem(KEY);
}

// Logging in or out in another tab applies here too
window.addEventListener('storage', (e) => {
  if (e.key === KEY) session.value = readSession();
});

const isAdminRequest = (url = '') => url.startsWith('/api/admin/') && !url.startsWith('/api/admin/login');

api.interceptors.request.use((config) => {
  if (isAdminRequest(config.url) && session.value) {
    config.headers.Authorization = `Bearer ${session.value.token}`;
  }
  return config;
});
api.interceptors.response.use(undefined, (err) => {
  if (err.response?.status === 401 && isAdminRequest(err.config?.url)) adminLogout();
  return Promise.reject(err);
});

// The server's error texts (English) shown in Arabic; each pattern matches the whole text
const ERRORS = [
  [/^Wrong password or answer$/, 'الباسورد أو الإجابة غلط'],
  [/^Too many attempts$/, 'محاولات كتير غلط، استنى ربع ساعة وجرّب تاني'],
  [/^Admin login is not configured$/, 'الدخول مش متفعّل على السيرفر'],
  [/^Not logged in$/, 'انتهت الجلسة، ادخل تاني'],
  [/^League (.+) already exists$/, 'الدوري $1 موجود قبل كده'],
  [/^This tag is already in this clan's list$/, 'الـ ID ده متسجل في الكلان ده في نفس الدوري'],
  [/^This player already has a bonus in this league$/, 'اللاعب ده واخد بونص في الدوري ده خلاص (بونص واحد بس في الدوري)'],
  [/^One bonus per player per league$/, 'بونص واحد بس للاعب في الدوري'],
  [/^.* not found$/i, 'مش موجود (ممكن يكون اتمسح)'],
  [/^Invalid player tag$/, 'تاج اللاعب غلط'],
  [/^Invalid clan tag$/, 'تاج الكلان غلط'],
  [/^Player name is required$/, 'اكتب اسم اللاعب'],
  [/^clan tag is required$/, 'اختار الكلان'],
  [/^The name "(.+)" is in the sheet twice$/, 'الاسم "$1" متكرر في الشيت'],
  [/^Send 1 to 60 players$/, 'عدد اللاعيبة لازم يكون من 1 لـ 60'],
];

/** The error the server sent back, in Arabic. */
export const apiError = (err, fallback = 'حصلت مشكلة، جرّب تاني') => {
  if (!err?.response) return 'السيرفر مش بيرد';
  const text = err.response.data?.error || '';
  const hit = ERRORS.find(([re]) => re.test(text));
  return hit ? text.replace(hit[0], hit[1]) : fallback;
};
