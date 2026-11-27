<template>
  <section v-if="allowed" dir="rtl" class="min-h-[calc(100vh-4rem)] bg-gray-50 px-4 py-10">
    <div class="mx-auto max-w-md space-y-6">
      <header class="text-center">
        <h1 class="text-2xl font-extrabold text-[#0F172A]">مفتاح إيقاف Serein</h1>
        <p class="mt-1 text-sm text-slate-500">التغيير يوصل للموقع خلال دقيقة تقريبًا</p>
      </header>

      <!-- Password (checked by the kill switch server; unlocks both targets) -->
      <form v-if="!loggedIn" class="space-y-3 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
        @submit.prevent="login">
        <input v-model="password" type="password" autocomplete="current-password" dir="ltr" placeholder="الباسورد"
          class="w-full rounded-xl border border-gray-200 px-3 py-3 text-center outline-none focus:border-[#DC2626]" />
        <button type="submit" :disabled="busy || !password"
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

          <button type="button" :disabled="state === null || busy"
            class="w-full rounded-xl py-4 text-xl font-extrabold text-white transition-colors disabled:cursor-wait disabled:opacity-50"
            :class="state?.active === false ? 'bg-green-600 hover:bg-green-700' : 'bg-[#DC2626] hover:bg-red-700'"
            @click="toggle">
            {{ state?.active === false ? 'تشغيل الموقع' : 'إيقاف الموقع' }}
          </button>

          <div class="mt-4 flex justify-center gap-4 text-xs text-slate-400">
            <button type="button" class="hover:text-slate-600" @click="load">تحديث</button>
            <button type="button" class="hover:text-slate-600" @click="logout">خروج من هذا الجهاز</button>
          </div>

          <p v-if="error" class="mt-4 text-sm font-semibold text-[#DC2626]">{{ error }}</p>
        </div>
      </template>
    </div>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

// The page opens only at /p/<key>. Only the key's SHA-256 is in the bundle, so the link
// can't be recovered from the site's code. Real protection is the password, checked server-side.
const KEY_SHA256 = 'd8b92a9817ce21fd607bce1c1434684e4fd3333b72fffa011f0745f163109468';

// Two independent switches on the VPS (each with its own state and tokens).
// Vite (dev) and vercel.json (prod) forward these paths to the VPS over HTTPS.
const targets = [
  { key: 'local', label: 'لوكال (تجربة)', base: '/killswitch-test', hint: 'Serein اللي شغال على جهازك' },
  { key: 'live', label: 'الموقع الحقيقي', base: '/killswitch', hint: 'Serein الحقيقي على Hostinger' },
];

const route = useRoute();
const router = useRouter();

const storage = {
  get: (k) => { try { return localStorage.getItem(k) || ''; } catch { return ''; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
  del: (k) => { try { localStorage.removeItem(k); } catch { /* private mode */ } },
};
const tokenKey = (key) => `serein_killswitch_token_${key}`;
const readTokens = () => Object.fromEntries(targets.map((t) => [t.key, storage.get(tokenKey(t.key))]));

const allowed = ref(false);
const tokens = ref(readTokens());
const loggedIn = computed(() => targets.every((t) => tokens.value[t.key]));
const selected = ref(storage.get('serein_killswitch_target') === 'live' ? 'live' : 'local');
const current = computed(() => targets.find((t) => t.key === selected.value));
const password = ref('');
const state = ref(null);
const busy = ref(false);
const error = ref('');

const sha256 = async (text) => {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
};

const post = (url, headers = {}, body) =>
  fetch(url, { method: 'POST', headers, body, cache: 'no-store' });

const errorText = (status) =>
  status === 401 ? 'الباسورد غلط'
    : status === 429 ? 'محاولات غلط كتير، استنى ربع ساعة وجرب تاني'
      : `خطأ من السيرفر (${status})`;

const login = async () => {
  busy.value = true;
  error.value = '';
  try {
    const body = JSON.stringify({ password: password.value });
    const results = await Promise.all(targets.map(async (t) => {
      const res = await post(`${t.base}/login`, { 'Content-Type': 'application/json' }, body);
      if (!res.ok) throw new Error(errorText(res.status));
      return [t.key, (await res.json()).token];
    }));
    results.forEach(([key, token]) => storage.set(tokenKey(key), token));
    tokens.value = readTokens();
    password.value = '';
    load();
  } catch (e) {
    error.value = e.message === 'Failed to fetch' ? 'تعذر الوصول لسيرفر الكيلر' : e.message;
  } finally {
    busy.value = false;
  }
};

const logout = () => {
  targets.forEach((t) => storage.del(tokenKey(t.key)));
  tokens.value = readTokens();
  state.value = null;
};

const call = async (path) => {
  const res = await post(`${current.value.base}/${path}`, { Authorization: `Bearer ${tokens.value[selected.value]}` });
  if (res.status === 401) {
    logout();
    throw new Error('انتهت الجلسة، ادخل بالباسورد تاني');
  }
  if (!res.ok) throw new Error(`خطأ من السيرفر (${res.status})`);
  return res.json();
};

const load = async () => {
  if (!loggedIn.value) return;
  const key = selected.value;
  error.value = '';
  state.value = null;
  try {
    const data = await call('status');
    if (key === selected.value) state.value = data;
  } catch (e) {
    if (key === selected.value) error.value = e.message === 'Failed to fetch' ? 'تعذر الوصول لسيرفر الكيلر' : e.message;
  }
};

const toggle = async () => {
  const turnOff = state.value?.active !== false;
  if (turnOff && !window.confirm(`متأكد إنك عايز توقف ${current.value.label}؟`)) return;
  busy.value = true;
  error.value = '';
  try {
    state.value = await call(turnOff ? 'off' : 'on');
  } catch (e) {
    error.value = e.message;
  } finally {
    busy.value = false;
  }
};

const select = (key) => {
  selected.value = key;
  storage.set('serein_killswitch_target', key);
  load();
};

(async () => {
  if ((await sha256(String(route.params.key || ''))) !== KEY_SHA256) {
    router.replace('/clan');
    return;
  }
  allowed.value = true;
  load();
})();
</script>
