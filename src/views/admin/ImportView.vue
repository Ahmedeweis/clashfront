<template>
  <section dir="rtl" class="mx-auto max-w-6xl space-y-5 px-3 py-8 md:px-6">
    <router-link to="/leagues" class="inline-flex items-center gap-1 text-sm font-bold text-ink-soft hover:text-royal-600">
      → سجل الدوريات
    </router-link>
    <div>
      <h1 class="title-game text-3xl">استيراد من Excel</h1>
      <p class="mt-1 text-sm font-semibold text-ink-soft">
        اختار الشيت، راجعه هنا، وبعدين استورده في الدوري. اللي بيتستورد بيتعدل ويتمسح عادي من صفحة الدوري.
      </p>
    </div>

    <!-- File picker -->
    <label class="drop card-game flex cursor-pointer flex-col items-center justify-center gap-2 p-8 text-center"
      :class="dragging ? 'is-drag' : ''"
      @dragover.prevent="dragging = true" @dragleave="dragging = false" @drop.prevent="onDrop">
      <input type="file" accept=".xlsx,.xls" class="hidden" @change="(e) => pickFile(e.target.files[0])" />
      <span class="text-lg font-extrabold">{{ fileName || 'اختار ملف Excel أو اسحبه هنا' }}</span>
      <span class="text-xs font-semibold text-ink-soft">دلوقتي: شيت إحصائيات الدوري (CWL_State / CWL Stats)</span>
    </label>
    <p v-if="parseError" class="text-center font-bold text-[#DC2626]">{{ parseError }}</p>

    <template v-if="sheet">
      <!-- Where it goes -->
      <div class="card-game space-y-4 p-4 md:p-5">
        <div class="flex flex-wrap items-center gap-2 text-sm font-bold">
          <span class="rounded-lg bg-sky-page px-2.5 py-1">شيت إحصائيات الدوري</span>
          <span class="text-ink-soft">{{ sheet.players.length }} لاعب · {{ sheet.wars }} حروب</span>
        </div>

        <div class="space-y-1.5">
          <span class="block text-xs font-bold text-ink-soft">الكلان</span>
          <div class="flex flex-wrap gap-2">
            <button v-for="c in leagueClans" :key="c.tag" type="button" @click="target.clan = c.tag"
              class="flex items-center gap-2 rounded-xl border-2 px-3 py-1.5 text-sm font-extrabold"
              :class="target.clan === c.tag ? 'text-white' : 'border-sky-line bg-white text-ink'"
              :style="target.clan === c.tag ? { background: clanColor(c.tag), borderColor: clanColor(c.tag) } : {}">
              <span v-if="target.clan !== c.tag" class="h-2.5 w-2.5 rounded-full" :style="{ background: clanColor(c.tag) }"></span>
              {{ c.name }}
            </button>
          </div>
        </div>

        <div class="flex flex-wrap items-end gap-3">
          <label class="space-y-1">
            <span class="block text-xs font-bold text-ink-soft">الشهر</span>
            <select v-model.number="target.month" class="input-game w-32">
              <option v-for="m in 12" :key="m" :value="m">{{ m }} - {{ MONTHS[m - 1] }}</option>
            </select>
          </label>
          <label class="space-y-1">
            <span class="block text-xs font-bold text-ink-soft">السنة</span>
            <input v-model.number="target.year" type="number" min="2012" max="2100" class="input-game w-28" />
          </label>
          <label class="space-y-1">
            <span class="block text-xs font-bold text-ink-soft">النوع</span>
            <select v-model.number="target.part" class="input-game w-44">
              <option :value="1">دوري الشهر</option>
              <option :value="2">دوري تاني نفس الشهر (II)</option>
            </select>
          </label>
          <p class="pb-2 text-sm font-semibold text-ink-soft">
            دوري <b class="text-ink">{{ label }}</b>
            <template v-if="existing">
              — موجود
              <template v-if="existingClan?.players">، و{{ clanName(target.clan) }} فيه {{ existingClan.players }} لاعب
                (اللي بنفس الاسم هتتحدث أرقامه، والباقي هيتضاف)</template>
            </template>
            <template v-else>— هيتعمل جديد</template>
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <button type="button" class="btn-gold" :disabled="!target.clan || busy" @click="doImport">
            {{ busy ? 'جارٍ الاستيراد…' : `استيراد ${sheet.players.length} لاعب في ${label}` }}
          </button>
          <span v-if="!target.clan" class="text-sm font-bold text-amber-700">اختار الكلان الأول</span>
          <p v-if="error" class="text-sm font-bold text-[#DC2626]">{{ error }}</p>
        </div>

        <div v-if="result" class="rounded-xl bg-green-50 p-3 text-sm font-bold text-green-800">
          اتستورد ✓ —
          {{ result.created_league ? `اتعمل دوري ${result.label} جديد، ` : '' }}
          اتضاف {{ result.added }} لاعب{{ result.updated ? `، واتحدثت أرقام ${result.updated}` : '' }}{{ result.linked ? `، و${result.linked} اتربطوا بتاجهم` : '' }}.
          <router-link :to="{ path: `/leagues/${result.league_id}`, query: { clan: target.clan } }" class="ms-1 text-royal-600 underline">افتح الدوري</router-link>
        </div>
      </div>

      <!-- Preview -->
      <div class="card-game overflow-x-auto p-0">
        <table class="sheet w-full min-w-[900px]">
          <thead>
            <tr>
              <th rowspan="2" class="w-10">#</th>
              <th rowspan="2" class="text-right">اللاعب</th>
              <th colspan="2">الهجوم</th>
              <th colspan="2">الدفاع</th>
              <th rowspan="2">النقاط</th>
              <th v-for="w in sheet.wars" :key="w" class="war-head">حرب {{ w }}</th>
            </tr>
            <tr>
              <th>نجوم</th><th>تدمير</th><th>نجوم</th><th>تدمير</th>
              <th v-for="w in sheet.wars" :key="`s${w}`" class="war-head text-[10px]">هجوم / دفاع</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in sheet.players" :key="p.name">
              <td class="text-center text-ink-soft">{{ p.rank }}</td>
              <td class="font-bold">{{ p.name }}</td>
              <td class="text-center font-bold">{{ p.atk_stars }}</td>
              <td class="text-center">{{ p.atk_pct }}%</td>
              <td class="text-center font-bold">{{ p.def_stars }}</td>
              <td class="text-center">{{ p.def_pct }}%</td>
              <td class="text-center font-black">{{ p.score }}</td>
              <td v-for="(w, i) in p.wars" :key="i" class="war">
                <HitCell :hit="w.atk" />
                <HitCell :hit="w.def" kind="def" />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
  </section>
</template>
<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import api from '../../utils/axios';
import { apiError } from '../../composables/useAdmin';
import { toast, toastError } from '../../utils/alerts';
import { clanName, clanColor, leagueClans, MONTHS } from './leagueHelpers';
import { leagueFromName, parseCwlStatsSheet, readWorkbook } from './importSheets';
import HitCell from './HitCell.vue';

const fileName = ref('');
const sheet = ref(null);
const parseError = ref('');
const dragging = ref(false);
const busy = ref(false);
const error = ref('');
const result = ref(null);
const leagues = ref([]);

const now = new Date();
const target = reactive({ clan: '', month: now.getMonth() + 1, year: now.getFullYear(), part: 1 });
const label = computed(() => `${target.month}${target.part === 2 ? 'II' : ''}-${target.year}`);
const existing = computed(() => leagues.value.find((l) => l.label === label.value));
const existingClan = computed(() => existing.value?.clans.find((c) => c.clan_tag === target.clan));

const loadLeagues = async () => {
  try {
    leagues.value = (await api.get('/api/admin/leagues')).data;
  } catch { /* only used for the "already exists" hint */ }
};
onMounted(loadLeagues);

// A clan's name in the file name ("Fiery Wars-Report-12-2025") picks the clan
const clanFromName = (name) => {
  const n = name.toLowerCase();
  return leagueClans.find((c) => [c.name, c.exportName, c.name.split(' ')[0]]
    .some((x) => x && x.length > 2 && n.includes(x.toLowerCase())))?.tag || '';
};

const pickFile = async (file) => {
  if (!file) return;
  fileName.value = file.name;
  sheet.value = null;
  result.value = null;
  error.value = '';
  parseError.value = '';
  try {
    const parsed = parseCwlStatsSheet(await readWorkbook(file));
    if (!parsed || !parsed.players.length) {
      parseError.value = 'الملف ده مش شيت إحصائيات دوري (لازم يكون فيه عمود Player Name وأعمدة War 1 Attack…)';
      return;
    }
    sheet.value = parsed;
    const guess = leagueFromName(file.name);
    if (guess) Object.assign(target, guess);
    const clan = clanFromName(file.name);
    if (clan) target.clan = clan;
  } catch {
    parseError.value = 'مقدرتش أقرا الملف';
  }
};
const onDrop = (e) => {
  dragging.value = false;
  pickFile(e.dataTransfer.files[0]);
};

const doImport = async () => {
  busy.value = true;
  error.value = '';
  result.value = null;
  try {
    const { data } = await api.post('/api/admin/import/cwl-stats', {
      year: target.year,
      month: target.month,
      part: target.part,
      clan_tag: target.clan,
      clan_name: clanName(target.clan),
      file_name: fileName.value,
      players: sheet.value.players,
    });
    result.value = data;
    toast(`اتستورد ${data.added + data.updated} لاعب في دوري ${data.label}`);
    loadLeagues();
  } catch (err) {
    error.value = apiError(err);
    toastError(error.value);
  } finally {
    busy.value = false;
  }
};
</script>
<style scoped>
.drop {
  border: 2px dashed var(--color-sky-line);
  transition: border-color 0.15s, background 0.15s;
}
.drop:hover,
.drop.is-drag {
  border-color: var(--color-royal-400);
  background: #f3f9ff;
}
.sheet {
  border-collapse: collapse;
  font-size: 0.88rem;
}
.sheet th {
  background: #f3f9ff;
  color: var(--color-ink-soft);
  font-size: 0.75rem;
  font-weight: 800;
  padding: 0.45rem;
  border: 1px solid var(--color-sky-line);
}
.sheet td {
  padding: 0.35rem 0.5rem;
  border: 1px solid var(--color-sky-line);
}
.sheet td.war {
  text-align: center;
  white-space: nowrap;
}
.sheet td.war > * + * {
  margin-inline-start: 0.2rem;
}
</style>
