<template>
  <section dir="rtl" class="mx-auto max-w-6xl space-y-6 px-3 py-8 md:px-6">
    <!-- Title + actions -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="title-game text-3xl">سجل الدوريات</h1>
        <p class="mt-1 text-sm font-semibold text-ink-soft">كل دوري: مين لعب في كل كلان، وكام بونص، ومين أخده</p>
      </div>
      <div class="flex flex-wrap gap-2">
        <button type="button" class="btn-gold" @click="showForm = !showForm">＋ دوري جديد</button>
        <router-link to="/import" class="btn-blue">استيراد من Excel</router-link>
        <router-link to="/bonuses" class="btn-blue">لوحة البونص</router-link>
        <button type="button" class="rounded-xl border border-sky-line bg-white px-4 py-2 text-sm font-bold text-ink-soft hover:text-[#DC2626]"
          @click="adminLogout">خروج</button>
      </div>
    </div>

    <!-- New league -->
    <form v-if="showForm" class="card-game flex flex-wrap items-end gap-3 p-4" @submit.prevent="createLeague">
      <label class="space-y-1">
        <span class="block text-xs font-bold text-ink-soft">الشهر</span>
        <select v-model.number="form.month" class="input-game w-28">
          <option v-for="m in 12" :key="m" :value="m">{{ m }} - {{ MONTHS[m - 1] }}</option>
        </select>
      </label>
      <label class="space-y-1">
        <span class="block text-xs font-bold text-ink-soft">السنة</span>
        <input v-model.number="form.year" type="number" min="2012" max="2100" class="input-game w-28" />
      </label>
      <label class="space-y-1">
        <span class="block text-xs font-bold text-ink-soft">النوع</span>
        <select v-model.number="form.part" class="input-game w-40">
          <option :value="1">دوري الشهر</option>
          <option :value="2">دوري تاني نفس الشهر (II)</option>
        </select>
      </label>
      <button type="submit" class="btn-gold" :disabled="busy">إضافة {{ previewLabel }}</button>
      <p v-if="formError" class="w-full text-sm font-bold text-[#DC2626]">{{ formError }}</p>
    </form>

    <p v-if="loading" class="py-16 text-center font-semibold text-ink-soft">جارٍ التحميل…</p>
    <p v-else-if="error" class="py-16 text-center font-bold text-[#DC2626]">{{ error }}</p>
    <div v-else-if="!leagues.length" class="card-game p-10 text-center">
      <p class="text-lg font-bold">لسه مفيش دوريات متسجلة</p>
      <p class="mt-1 text-sm text-ink-soft">ابدأ بـ "دوري جديد" فوق</p>
    </div>

    <!-- Leagues grouped by year -->
    <div v-for="group in byYear" :key="group.year" class="space-y-3">
      <h2 class="text-xl font-extrabold text-ink">{{ group.year }}</h2>
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <router-link v-for="l in group.leagues" :key="l.id" :to="`/leagues/${l.id}`"
          class="card-game block p-4 transition-transform hover:-translate-y-0.5">
          <div class="mb-3 flex items-baseline justify-between gap-2">
            <h3 class="text-2xl font-black text-ink">{{ l.label }}</h3>
            <span class="text-sm font-bold text-ink-soft">{{ MONTHS[l.month - 1] }}{{ l.part > 1 ? ' (الدوري التاني)' : '' }}</span>
          </div>
          <ul v-if="l.clans.length" class="space-y-1.5">
            <li v-for="c in sortClans(l.clans)" :key="c.clan_tag" class="flex items-center justify-between gap-2 text-sm">
              <span class="flex min-w-0 items-center gap-2 font-bold">
                <span class="h-2.5 w-2.5 shrink-0 rounded-full" :style="{ background: clanColor(c.clan_tag) }"></span>
                <span class="truncate">{{ clanName(c.clan_tag, c.clan_name) }}</span>
              </span>
              <span class="shrink-0 text-xs font-semibold text-ink-soft">
                {{ c.players }} لاعب ·
                <span :class="c.bonus_slots && c.bonuses >= c.bonus_slots ? 'text-green-700' : ''">
                  بونص {{ c.bonuses }}{{ c.bonus_slots != null ? `/${c.bonus_slots}` : '' }}
                </span>
              </span>
            </li>
          </ul>
          <p v-else class="text-sm text-ink-soft">مفيش كلانات متسجلة لسه</p>
        </router-link>
      </div>
    </div>
  </section>
</template>
<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import api from '../../utils/axios';
import { adminLogout, apiError } from '../../composables/useAdmin';
import { clanName, clanColor, sortClans, MONTHS } from './leagueHelpers';

const router = useRouter();
const leagues = ref([]);
const loading = ref(true);
const error = ref('');

const now = new Date();
const showForm = ref(false);
const form = ref({ month: now.getMonth() + 1, year: now.getFullYear(), part: 1 });
const busy = ref(false);
const formError = ref('');
const previewLabel = computed(() => `${form.value.month}${form.value.part === 2 ? 'II' : ''}-${form.value.year}`);

const byYear = computed(() => {
  const years = {};
  for (const l of leagues.value) (years[l.year] ||= []).push(l);
  return Object.keys(years).sort((a, b) => b - a).map((year) => ({ year, leagues: years[year] }));
});

const load = async () => {
  loading.value = true;
  error.value = '';
  try {
    leagues.value = (await api.get('/api/admin/leagues')).data;
  } catch (err) {
    error.value = apiError(err);
  } finally {
    loading.value = false;
  }
};

const createLeague = async () => {
  busy.value = true;
  formError.value = '';
  try {
    const { data } = await api.post('/api/admin/leagues', form.value);
    router.push(`/leagues/${data.id}`);
  } catch (err) {
    formError.value = apiError(err);
  } finally {
    busy.value = false;
  }
};

onMounted(load);
</script>
