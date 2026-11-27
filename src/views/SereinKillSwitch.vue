<template>
  <section dir="rtl" class="min-h-[calc(100vh-4rem)] bg-gray-50 px-4 py-10">
    <div class="mx-auto max-w-md space-y-6">
      <header class="text-center">
        <h1 class="text-2xl font-extrabold text-[#0F172A]">مفتاح إيقاف Serein</h1>
        <p class="mt-1 text-sm text-slate-500">التغيير يوصل للموقع خلال دقيقة تقريبًا</p>
      </header>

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
        :class="current.key === 'live' ? 'border-red-200' : 'border-gray-200'">
        <p class="text-xs font-semibold text-slate-400">{{ current.hint }}</p>

        <!-- Token entry (once per device, per target) -->
        <form v-if="!token" class="mt-5 space-y-3" @submit.prevent="saveToken">
          <input v-model="tokenInput" type="password" autocomplete="off" dir="ltr"
            :placeholder="`CONTROL_TOKEN (${current.label})`"
            class="w-full rounded-xl border border-gray-200 px-3 py-3 font-mono text-sm outline-none focus:border-[#DC2626]" />
          <button type="submit" class="w-full rounded-xl bg-[#0F172A] py-3 font-bold text-white hover:bg-slate-800">
            دخول
          </button>
        </form>

        <template v-else>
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
            <button type="button" class="hover:text-slate-600" @click="forget">خروج من هذا الجهاز</button>
          </div>
        </template>

        <p v-if="error" class="mt-4 text-sm font-semibold text-[#DC2626]">{{ error }}</p>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue';

// Two independent switches on the VPS (each with its own state and tokens).
// Vite (dev) and vercel.json (prod) forward these paths to the VPS over HTTPS.
const targets = [
  { key: 'local', label: 'لوكال (تجربة)', base: '/killswitch-test', hint: 'Serein اللي شغال على جهازك' },
  { key: 'live', label: 'الموقع الحقيقي', base: '/killswitch', hint: 'Serein الحقيقي على Hostinger' },
];

const storage = {
  get: (k) => { try { return localStorage.getItem(k) || ''; } catch { return ''; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
  del: (k) => { try { localStorage.removeItem(k); } catch { /* private mode */ } },
};
const tokenKey = (key) => `serein_killswitch_token_${key}`;

const selected = ref(storage.get('serein_killswitch_target') === 'live' ? 'live' : 'local');
const current = computed(() => targets.find((t) => t.key === selected.value));
const token = ref(storage.get(tokenKey(selected.value)));
const tokenInput = ref('');
const state = ref(null);
const busy = ref(false);
const error = ref('');

const call = async (path) => {
  const res = await fetch(`${current.value.base}/${path}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token.value}` },
    cache: 'no-store',
  });
  if (res.status === 401) {
    forget();
    throw new Error('التوكن غير صحيح');
  }
  if (!res.ok) throw new Error(`خطأ من السيرفر (${res.status})`);
  return res.json();
};

const load = async () => {
  if (!token.value) return;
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
  token.value = storage.get(tokenKey(key));
  error.value = '';
  load();
};

const saveToken = () => {
  const t = tokenInput.value.trim();
  if (!t) return;
  storage.set(tokenKey(selected.value), t);
  token.value = t;
  tokenInput.value = '';
  load();
};

const forget = () => {
  storage.del(tokenKey(selected.value));
  token.value = '';
  state.value = null;
};

load();
</script>
