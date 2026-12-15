<template>
  <section v-if="allowed" dir="rtl" class="min-h-[calc(100vh-4rem)] px-4 py-10">
    <div class="mx-auto max-w-md space-y-6">
      <header class="text-center">
        <h1 class="text-2xl font-extrabold text-[#0F172A]">مفتاح إيقاف Serein</h1>
        <p class="mt-1 text-sm text-slate-500">التغيير يوصل للموقع خلال دقيقة تقريبًا</p>
      </header>

      <!-- Layer 1: password (checked by the server, kept in memory only) -->
      <form v-if="!password" class="space-y-3 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
        @submit.prevent="login">
        <input v-model="passwordInput" type="password" autocomplete="current-password" dir="ltr" placeholder="الباسورد"
          class="w-full rounded-xl border border-gray-200 px-3 py-3 text-center outline-none focus:border-[#DC2626]" />
        <button type="submit" :disabled="busy || !passwordInput"
          class="w-full rounded-xl bg-[#0F172A] py-3 font-bold text-white hover:bg-slate-800 disabled:opacity-50">
          دخول
        </button>
        <p v-if="error" class="text-center text-sm font-semibold text-[#DC2626]">{{ error }}</p>
      </form>

      <template v-else>
        <!-- Target selector -->
        <div class="grid grid-cols-2 gap-1 rounded-xl border border-gray-200 bg-white p-1" role="tablist">
          <button v-for="t in targets" :key="t.key" type="button" role="tab" :aria-selected="selected === t.key"
            class="rounded-lg px-3 py-2.5 text-sm font-bold transition-colors"
            :class="selected === t.key ? 'bg-[#0F172A] text-white' : 'text-slate-600 hover:bg-gray-100'"
            @click="select(t.key)">
            {{ t.label }}
          </button>
        </div>

        <div class="rounded-2xl border bg-white p-6 text-center shadow-sm"
          :class="selected === 'live' ? 'border-red-200' : 'border-gray-200'">
          <p class="text-xs font-semibold text-slate-400">{{ current.hint }}</p>

          <div class="my-6">
            <p v-if="state === null" class="text-xl font-bold text-slate-400">…</p>
            <p v-else class="text-3xl font-extrabold" :class="state.active ? 'text-green-600' : 'text-[#DC2626]'">
              {{ state.active ? 'الموقع شغال' : 'الموقع متوقف' }}
            </p>
            <p v-if="state" class="mt-2 text-xs text-slate-400">
              {{ state.updated_at ? `آخر تغيير: ${new Date(state.updated_at).toLocaleString('ar-EG')}` : 'لم يتغير منذ التشغيل' }}
            </p>
          </div>

          <!-- Layer 2: this target's CONTROL_TOKEN, typed for every action, never saved -->
          <form class="space-y-3" @submit.prevent="toggle">
            <input v-model="tokenInput" type="password" autocomplete="off" dir="ltr"
              :placeholder="`توكن ${current.label}`"
              class="w-full rounded-xl border border-gray-200 px-3 py-3 text-center font-mono text-sm outline-none focus:border-[#DC2626]" />
            <button type="submit" :disabled="state === null || busy || !tokenInput.trim()"
              class="w-full rounded-xl py-4 text-xl font-extrabold text-white transition-colors disabled:cursor-not-allowed disabled:opacity-50"
              :class="state?.active === false ? 'bg-green-600 hover:bg-green-700' : 'bg-[#DC2626] hover:bg-red-700'">
              {{ state?.active === false ? 'تشغيل الموقع' : 'إيقاف الموقع' }}
            </button>
          </form>

          <div class="mt-4 flex justify-center gap-4 text-xs text-slate-400">
            <button type="button" class="hover:text-slate-600" @click="load">تحديث</button>
            <button type="button" class="hover:text-slate-600" @click="logout">خروج</button>
          </div>

          <p v-if="error" class="mt-4 text-sm font-semibold text-[#DC2626]">{{ error }}</p>
          <p v-if="done" class="mt-4 text-sm font-semibold text-green-600">{{ done }}</p>
        </div>
      </template>
    </div>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue';
import { confirmAction } from '../utils/alerts';
import { useRoute, useRouter } from 'vue-router';

// The page opens only at /p/<key>. Only the key's SHA-256 is in the bundle, so the link
// can't be recovered from the site's code. The server enforces the real protection:
// the password opens the page, and stopping/starting also needs that target's CONTROL_TOKEN.
const KEY_SHA256 = 'd8b92a9817ce21fd607bce1c1434684e4fd3333b72fffa011f0745f163109468';

// Two independent switches on the VPS (each with its own state and token).
// Vite (dev) and vercel.json (prod) forward these paths to the VPS over HTTPS.
const targets = [
  { key: 'local', label: 'لوكال (تجربة)', base: '/killswitch-test', hint: 'Serein اللي شغال على جهازك' },
  { key: 'live', label: 'الموقع الحقيقي', base: '/killswitch', hint: 'Serein الحقيقي على Hostinger' },
];

const route = useRoute();
const router = useRouter();

const allowed = ref(false);
const password = ref(''); // memory only: closing or reloading the page asks for it again
const passwordInput = ref('');
const tokenInput = ref('');
const selected = ref('local');
const current = computed(() => targets.find((t) => t.key === selected.value));
const state = ref(null);
const busy = ref(false);
const error = ref('');
const done = ref('');

const sha256 = async (text) => {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
};

const MESSAGES = {
  'bad password': 'الباسورد غلط',
  'bad token': 'التوكن غلط، الطلب اترفض',
  'too many attempts': 'محاولات غلط كتير، استنى ربع ساعة وجرب تاني',
};

// POST to /<target>/panel/<action> with the password; the token only for on/off.
const panel = async (target, action, pw, token) => {
  let res;
  try {
    res = await fetch(`${target.base}/panel/${action}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify({ password: pw }),
      cache: 'no-store',
    });
  } catch {
    throw new Error('تعذر الوصول لسيرفر الكيلر');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(MESSAGES[data.error] || `خطأ من السيرفر (${res.status})`);
  return data;
};

const login = async () => {
  busy.value = true;
  error.value = '';
  try {
    await panel(current.value, 'login', passwordInput.value);
    password.value = passwordInput.value;
    passwordInput.value = '';
    load();
  } catch (e) {
    error.value = e.message;
  } finally {
    busy.value = false;
  }
};

const logout = () => {
  password.value = '';
  tokenInput.value = '';
  state.value = null;
  error.value = '';
  done.value = '';
};

const load = async () => {
  if (!password.value) return;
  const key = selected.value;
  error.value = '';
  state.value = null;
  try {
    const data = await panel(current.value, 'status', password.value);
    if (key === selected.value) state.value = data;
  } catch (e) {
    if (key === selected.value) error.value = e.message;
  }
};

const toggle = async () => {
  const turnOff = state.value?.active !== false;
  if (turnOff && !(await confirmAction({ title: `متأكد إنك عايز توقف ${current.value.label}؟`, confirmText: 'إيقاف' }))) return;
  busy.value = true;
  error.value = '';
  done.value = '';
  try {
    state.value = await panel(current.value, turnOff ? 'off' : 'on', password.value, tokenInput.value.trim());
    done.value = turnOff ? 'اتوقف ✔ (هيسري خلال دقيقة)' : 'اشتغل ✔ (هيسري خلال دقيقة)';
  } catch (e) {
    error.value = e.message;
  } finally {
    tokenInput.value = ''; // never kept: type it again for the next action
    busy.value = false;
  }
};

const select = (key) => {
  selected.value = key;
  tokenInput.value = '';
  done.value = '';
  load();
};

(async () => {
  if ((await sha256(String(route.params.key || ''))) !== KEY_SHA256) {
    router.replace('/clan');
    return;
  }
  allowed.value = true;
  // An earlier version saved tokens in the browser; wipe them.
  try {
    ['serein_killswitch_token_local', 'serein_killswitch_token_live', 'serein_killswitch_target']
      .forEach((k) => localStorage.removeItem(k));
  } catch { /* storage blocked */ }
})();
</script>
