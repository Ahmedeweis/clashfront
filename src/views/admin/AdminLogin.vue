<template>
  <section dir="rtl" class="px-4 py-12">
    <div class="mx-auto max-w-md">
      <!-- Already logged in -->
      <div v-if="isAdmin" class="card-game space-y-5 p-8 text-center">
        <h1 class="title-game text-2xl">انت داخل ✅</h1>
        <div class="flex flex-wrap justify-center gap-3">
          <router-link to="/leagues" class="btn-blue">سجل الدوريات</router-link>
          <router-link to="/bonuses" class="btn-gold">البونص</router-link>
        </div>
        <button type="button" class="text-sm font-semibold text-ink-soft hover:text-[#DC2626]" @click="adminLogout">
          تسجيل خروج
        </button>
      </div>

      <form v-else class="card-game space-y-5 p-8" @submit.prevent="submit">
        <h1 class="title-game text-center text-2xl">دخول الإدارة</h1>
        <p v-if="enabled === false" class="rounded-xl bg-red-50 p-3 text-center text-sm font-semibold text-[#DC2626]">
          الدخول مش متفعّل على السيرفر
        </p>
        <label class="block space-y-1.5">
          <span class="text-sm font-bold text-ink-soft">الباسورد</span>
          <input v-model="password" type="password" autocomplete="current-password" dir="ltr" required
            class="w-full rounded-xl border-2 border-sky-line bg-[#f3f9ff] px-4 py-3 text-center font-semibold focus:border-royal-500 focus:bg-white focus:outline-none" />
        </label>
        <label class="block space-y-1.5">
          <span class="text-sm font-bold text-ink-soft">{{ question || 'السؤال السري' }}</span>
          <input v-model="answer" type="password" autocomplete="off" dir="auto" required
            class="w-full rounded-xl border-2 border-sky-line bg-[#f3f9ff] px-4 py-3 text-center font-semibold focus:border-royal-500 focus:bg-white focus:outline-none" />
        </label>
        <button type="submit" class="btn-gold w-full py-3 text-lg" :disabled="busy || !password || !answer">
          {{ busy ? 'جارٍ الدخول…' : 'دخول' }}
        </button>
        <p v-if="error" class="text-center text-sm font-bold text-[#DC2626]" role="alert">{{ error }}</p>
      </form>
    </div>
  </section>
</template>
<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import api from '../../utils/axios';
import { isAdmin, adminLogin, adminLogout, apiError } from '../../composables/useAdmin';

const router = useRouter();
const password = ref('');
const answer = ref('');
const question = ref('');
const enabled = ref(null);
const busy = ref(false);
const error = ref('');

onMounted(async () => {
  try {
    const { data } = await api.get('/api/admin/question');
    enabled.value = data.enabled;
    question.value = data.question;
  } catch {
    enabled.value = null;
  }
});

const submit = async () => {
  busy.value = true;
  error.value = '';
  try {
    await adminLogin(password.value, answer.value);
    router.push('/leagues');
  } catch (err) {
    error.value = apiError(err);
  } finally {
    busy.value = false;
    password.value = '';
    answer.value = '';
  }
};
</script>
