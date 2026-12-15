<template>
  <section dir="rtl" class="mx-auto max-w-7xl space-y-5 px-3 py-8 md:px-6">
    <!-- Title + actions -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="title-game text-3xl">لوحة البونص</h1>
        <p class="mt-1 text-sm font-semibold text-ink-soft">كل صف لاعب، وكل عمود دوري. اضغط على الخانة عشان تدي أو تعدّل البونص</p>
      </div>
      <div class="flex flex-wrap gap-2">
        <button type="button" class="btn-gold" @click="addForm.open = !addForm.open">＋ إضافة بونص</button>
        <button type="button" class="btn-blue" :disabled="!rows.length" @click="exportExcel">تحميل Excel</button>
        <router-link to="/leagues" class="rounded-xl border border-sky-line bg-white px-4 py-2 text-sm font-bold text-ink-soft hover:text-royal-600">
          سجل الدوريات
        </router-link>
      </div>
    </div>

    <!-- Add a bonus (any player, any league) -->
    <form v-if="addForm.open" class="card-game flex flex-wrap items-end gap-3 p-4" @submit.prevent="submitAdd">
      <label class="space-y-1">
        <span class="block text-xs font-bold text-ink-soft">اسم اللاعب</span>
        <input v-model="addForm.name" required list="board-players" class="input-game w-52" @change="fillTagFromName" />
      </label>
      <label class="space-y-1">
        <span class="block text-xs font-bold text-ink-soft">التاج (اختياري)</span>
        <input v-model="addForm.tag" dir="ltr" placeholder="#TAG" class="input-game w-36 font-mono" />
      </label>
      <label class="space-y-1">
        <span class="block text-xs font-bold text-ink-soft">الدوري</span>
        <select v-model.number="addForm.leagueId" required class="input-game w-32">
          <option v-for="l in [...leagues].reverse()" :key="l.id" :value="l.id">{{ l.label }}</option>
        </select>
      </label>
      <label class="space-y-1">
        <span class="block text-xs font-bold text-ink-soft">الكلان</span>
        <select v-model="addForm.clanTag" required class="input-game w-40">
          <option v-for="c in leagueClans" :key="c.tag" :value="c.tag">{{ c.name }}</option>
        </select>
      </label>
      <button type="submit" class="btn-gold" :disabled="busy || !leagues.length">حفظ</button>
      <p v-if="!leagues.length" class="w-full text-sm font-bold text-amber-700">ضيف دوري الأول من سجل الدوريات</p>
      <datalist id="board-players">
        <option v-for="p in knownPlayers" :key="p.key" :value="p.name">{{ p.tag || '' }}</option>
      </datalist>
    </form>

    <!-- Filters -->
    <div class="card-game flex flex-wrap items-center gap-2 p-3">
      <button type="button" class="chip" :class="clanFilter === 'all' ? 'chip-on' : ''"
        :style="clanFilter === 'all' ? { background: 'var(--color-ink)' } : {}" @click="clanFilter = 'all'">
        كل اللاعيبة
      </button>
      <button v-for="c in leagueClans" :key="c.tag" type="button" class="chip"
        :class="clanFilter === c.tag ? 'chip-on' : ''" :style="clanFilter === c.tag ? { background: clanColor(c.tag) } : {}"
        @click="clanFilter = c.tag">
        <span v-if="clanFilter !== c.tag" class="h-2.5 w-2.5 rounded-full" :style="{ background: clanColor(c.tag) }"></span>
        {{ c.name }}
      </button>
      <input v-model="q" type="search" placeholder="بحث بالاسم أو التاج" class="input-game ms-auto w-56 py-1.5" />
      <label class="flex items-center gap-1.5 text-sm font-bold text-ink-soft">
        <input v-model="onlyWithBonus" type="checkbox" class="h-4 w-4" /> اللي أخدوا بونص بس
      </label>
    </div>

    <p v-if="loading" class="py-16 text-center font-semibold text-ink-soft">جارٍ التحميل…</p>
    <p v-else-if="error && !board" class="py-16 text-center font-bold text-[#DC2626]">{{ error }}</p>
    <div v-else-if="board && !leagues.length" class="card-game p-10 text-center">
      <p class="text-lg font-bold">لسه مفيش دوريات</p>
      <router-link to="/leagues" class="mt-3 inline-block font-bold text-royal-600">ابدأ من سجل الدوريات ←</router-link>
    </div>

    <!-- The sheet -->
    <div v-else-if="board" class="card-game overflow-hidden">
      <div class="max-h-[70vh] overflow-auto">
        <table class="sheet">
          <thead>
            <tr>
              <th rowspan="2" class="sticky-col sticky-head z-30 min-w-44 text-right">اللاعب ({{ rows.length }})</th>
              <th v-for="y in years" :key="y.year" :colspan="y.count" class="sticky-head">{{ y.year }}</th>
              <th rowspan="2" class="sticky-head min-w-16">الإجمالي</th>
            </tr>
            <tr>
              <th v-for="l in leagues" :key="l.id" class="sticky-head-2 min-w-12">
                <router-link :to="`/leagues/${l.id}`" class="hover:text-royal-600" :title="`دوري ${l.label}`">
                  {{ l.month }}{{ l.part === 2 ? 'II' : l.part === 3 ? 'III' : '' }}
                </router-link>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="!rows.length">
              <td :colspan="leagues.length + 2" class="py-10 text-center text-ink-soft">مفيش لاعيبة هنا</td>
            </tr>
            <tr v-for="r in rows" :key="r.key">
              <td class="sticky-col bg-white">
                <span class="font-bold">{{ r.name }}</span>
                <span v-if="!r.tag" class="ms-1 rounded bg-amber-100 px-1 text-[10px] font-bold text-amber-800" title="مش مربوط بتاج">؟</span>
              </td>
              <td v-for="l in leagues" :key="l.id" class="cell"
                :class="cellClass(r.cells[l.id])" :title="cellTitle(r, l)" @click="openCell(r, l)">
                {{ cellText(r.cells[l.id]) }}
              </td>
              <td class="text-center text-base font-black" :class="r.total ? 'text-green-700' : 'text-ink-soft'">{{ r.total }}</td>
            </tr>
          </tbody>
          <tfoot v-if="rows.length">
            <tr>
              <td class="sticky-col bg-[#f3f9ff] font-extrabold">بونص الدوري</td>
              <td v-for="l in leagues" :key="l.id" class="bg-[#f3f9ff] text-center text-xs font-bold"
                :class="slotsFor(l.id) != null && givenFor(l.id) > slotsFor(l.id) ? 'text-[#DC2626]' : 'text-ink-soft'">
                {{ givenFor(l.id) }}<template v-if="slotsFor(l.id) != null">/{{ slotsFor(l.id) }}</template>
              </td>
              <td class="bg-[#f3f9ff] text-center font-black">{{ rows.reduce((n, r) => n + r.total, 0) }}</td>
            </tr>
          </tfoot>
        </table>
      </div>
      <div class="flex flex-wrap gap-4 border-t border-sky-line px-4 py-2 text-xs font-semibold text-ink-soft">
        <span class="flex items-center gap-1.5"><span class="legend bg-green-500"></span> أخد بونص</span>
        <span class="flex items-center gap-1.5"><span class="legend bg-[#e8f2fd]"></span> لعب من غير بونص</span>
        <span class="flex items-center gap-1.5"><span class="legend border border-sky-line bg-white"></span> مالعبش</span>
      </div>
    </div>

    <!-- One cell: the bonuses of a player in a league -->
    <div v-if="cell" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" @click.self="cell = null">
      <div class="card-game w-full max-w-sm space-y-4 p-5">
        <div>
          <h2 class="text-lg font-extrabold">{{ cell.row.name }}</h2>
          <p class="text-sm font-semibold text-ink-soft">دوري {{ cell.league.label }}</p>
        </div>
        <ul v-if="cellBonuses.length" class="space-y-2">
          <li v-for="b in cellBonuses" :key="b.id" class="flex items-center justify-between gap-2 rounded-xl bg-sky-page px-3 py-2">
            <span class="flex items-center gap-2 font-bold">
              <span class="h-2.5 w-2.5 rounded-full" :style="{ background: clanColor(b.clan_tag) }"></span>{{ clanName(b.clan_tag) }}
            </span>
            <BonusControl :bonus="b" :busy="busy" @change="(x, n) => setCount(x, n)" />
          </li>
        </ul>
        <!-- One bonus per player per league: the give form only when he has none -->
        <p v-if="cellBonuses.length" class="text-xs font-semibold text-ink-soft">بونص واحد بس للاعب في الدوري</p>
        <div v-else class="flex flex-wrap items-end gap-2 border-t border-sky-line pt-4">
          <label class="flex-1 space-y-1">
            <span class="block text-xs font-bold text-ink-soft">إعطاء بونص في</span>
            <select v-model="cell.clanTag" class="input-game w-full">
              <option v-for="c in leagueClans" :key="c.tag" :value="c.tag">{{ c.name }}{{ cell.row.cells[cell.league.id]?.played.has(c.tag) ? ' (لعب فيه)' : '' }}</option>
            </select>
          </label>
          <button type="button" class="btn-gold" :disabled="busy" @click="give(cell.row, cell.league, cell.clanTag)">＋ بونص</button>
        </div>
        <button type="button" class="w-full text-sm font-bold text-ink-soft" @click="cell = null">قفل</button>
      </div>
    </div>
  </section>
</template>
<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import * as XLSX from 'xlsx';
import api from '../../utils/axios';
import { apiError } from '../../composables/useAdmin';
import { showToast } from '../../composables/useToast';
import { confirmDelete, toastError } from '../../utils/alerts';
import { clanName, clanColor, leagueClans, playerKey } from './leagueHelpers';
import BonusControl from './BonusControl.vue';

const board = ref(null);
const loading = ref(true);
const busy = ref(false);
const error = ref('');
const clanFilter = ref('all');
const q = ref('');
const onlyWithBonus = ref(false);

const load = async () => {
  try {
    board.value = (await api.get('/api/admin/bonuses/board')).data;
    error.value = '';
  } catch (err) {
    error.value = apiError(err);
  } finally {
    loading.value = false;
  }
};
onMounted(load);

const leagues = computed(() => board.value?.leagues || []);
const years = computed(() => {
  const out = [];
  for (const l of leagues.value) {
    const last = out[out.length - 1];
    if (last?.year === l.year) last.count++;
    else out.push({ year: l.year, count: 1 });
  }
  return out;
});
const inFilter = (clanTag) => clanFilter.value === 'all' || clanTag === clanFilter.value;

// Latest known name of each tagged player
const nameByTag = computed(() => Object.fromEntries((board.value?.players || []).map((p) => [p.tag, p.name])));

// Rows: every player who played or got a bonus (in the chosen clan), with one cell per league
const allRows = computed(() => {
  if (!board.value) return [];
  const map = new Map();
  const rowFor = (tag, name) => {
    const key = playerKey(tag, name);
    if (!map.has(key)) map.set(key, { key, tag, name: (tag && nameByTag.value[tag]) || name, cells: {}, total: 0 });
    return map.get(key);
  };
  const cellOf = (row, leagueId) => (row.cells[leagueId] ||= { count: 0, bonuses: [], played: new Set() });
  for (const s of board.value.selections) {
    if (inFilter(s.clan_tag)) cellOf(rowFor(s.player_tag, s.player_name), s.league_id).played.add(s.clan_tag);
  }
  for (const b of board.value.bonuses) {
    if (!inFilter(b.clan_tag)) continue;
    const row = rowFor(b.player_tag, b.player_name);
    const c = cellOf(row, b.league_id);
    c.count += b.count;
    c.bonuses.push(b);
    row.total += b.count;
  }
  return [...map.values()];
});
const rows = computed(() => {
  const needle = q.value.trim().toLowerCase();
  return allRows.value
    .filter((r) => (!onlyWithBonus.value || r.total > 0)
      && (!needle || r.name.toLowerCase().includes(needle) || (r.tag || '').toLowerCase().includes(needle)))
    .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
});
const knownPlayers = computed(() => allRows.value.map((r) => ({ key: r.key, name: r.name, tag: r.tag })));

const cellText = (c) => (c?.count ? '✓' : '');
const cellClass = (c) => (c?.count ? 'has-bonus' : c?.played.size ? 'played' : '');
const cellTitle = (r, l) => {
  const c = r.cells[l.id];
  const parts = [`${r.name} — دوري ${l.label}`];
  if (c?.played.size) parts.push(`لعب في: ${[...c.played].map((t) => clanName(t)).join('، ')}`);
  if (c?.count) parts.push(`بونص: ${c.count}`);
  return parts.join('\n');
};

// Footer: bonuses given and bonus count set, per league (for the chosen clan or all)
const givenFor = (leagueId) => (board.value?.bonuses || [])
  .filter((b) => b.league_id === leagueId && inFilter(b.clan_tag)).reduce((n, b) => n + b.count, 0);
const slotsFor = (leagueId) => {
  const list = (board.value?.slots || []).filter((s) => s.league_id === leagueId && inFilter(s.clan_tag) && s.bonus_slots != null);
  return list.length ? list.reduce((n, s) => n + s.bonus_slots, 0) : null;
};

// Wraps a change: busy, reload the board after, the server's error as a toast; resolves true when it worked
const run = async (fn, okText) => {
  busy.value = true;
  error.value = '';
  try {
    await fn();
    await load();
    if (okText) showToast(okText);
    return true;
  } catch (err) {
    toastError(apiError(err));
    return false;
  } finally {
    busy.value = false;
  }
};

const give = (row, league, clanTag) => run(async () => {
  // The clan's row in that league keeps its name (created the first time something is saved)
  if (!board.value.slots.some((s) => s.league_id === league.id && s.clan_tag === clanTag)) {
    await api.put(`/api/admin/leagues/${league.id}/clans/${encodeURIComponent(clanTag)}`, { clan_name: clanName(clanTag) });
  }
  await api.post('/api/admin/bonuses', { league_id: league.id, clan_tag: clanTag, player_tag: row.tag, player_name: row.name });
}, 'اتسجل البونص');
const setCount = async (b, count) => {
  if (count < 1 && !(await confirmDelete('حذف البونص؟', `بونص ${b.player_name}`))) return;
  if (count < 1) run(() => api.delete(`/api/admin/bonuses/${b.id}`), 'اتحذف البونص');
};

// Click on a cell: an empty cell whose clan is known gets the bonus straight away; otherwise the dialog opens
const cell = ref(null);
const cellBonuses = computed(() => {
  if (!cell.value || !board.value) return [];
  const { row, league } = cell.value;
  return board.value.bonuses.filter((b) => b.league_id === league.id && playerKey(b.player_tag, b.player_name) === row.key
    && inFilter(b.clan_tag));
});
const openCell = (row, league) => {
  if (busy.value) return;
  const c = row.cells[league.id];
  const played = [...(c?.played || [])];
  const guess = clanFilter.value !== 'all' ? clanFilter.value : played.length === 1 ? played[0] : null;
  if (!c?.count && guess) return give(row, league, guess);
  cell.value = { row, league, clanTag: guess || played[0] || leagueClans[0]?.tag };
};

// Add form: a bonus for any player, also one not on the board yet
const addForm = reactive({ open: false, name: '', tag: '', leagueId: null, clanTag: leagueClans[0]?.tag });
const fillTagFromName = () => {
  const hit = knownPlayers.value.find((p) => p.name === addForm.name && p.tag);
  if (hit && !addForm.tag) addForm.tag = hit.tag;
};
const submitAdd = () => {
  const league = leagues.value.find((l) => l.id === (addForm.leagueId || leagues.value[leagues.value.length - 1]?.id));
  if (!league || !addForm.name.trim()) return;
  give({ tag: addForm.tag.trim() || null, name: addForm.name.trim() }, league, addForm.clanTag)
    .then((ok) => { if (ok) Object.assign(addForm, { name: '', tag: '' }); });
};

// Excel, like the old sheet: player, then one column per league, then the total
const exportExcel = () => {
  const header = ['اللاعب', 'التاج', ...leagues.value.map((l) => l.label), 'الإجمالي'];
  const body = rows.value.map((r) => [r.name, r.tag || '', ...leagues.value.map((l) => r.cells[l.id]?.count || ''), r.total]);
  const ws = XLSX.utils.aoa_to_sheet([header, ...body]);
  ws['!cols'] = [{ wch: 24 }, { wch: 13 }, ...leagues.value.map(() => ({ wch: 8 })), { wch: 9 }];
  const wb = XLSX.utils.book_new();
  wb.Workbook = { Views: [{ RTL: true }] };
  const label = clanFilter.value === 'all' ? 'All' : (leagueClans.find((c) => c.tag === clanFilter.value)?.exportName || 'Clan');
  XLSX.utils.book_append_sheet(wb, ws, 'Bonus');
  XLSX.writeFile(wb, `Bonus_${label.replace(/[^\w-]+/g, '_')}_${new Date().toISOString().slice(0, 10)}.xlsx`);
};
</script>
<style scoped>
.sheet {
  border-collapse: separate;
  border-spacing: 0;
  font-size: 0.85rem;
}
.sheet th,
.sheet td {
  border-left: 1px solid var(--color-sky-line);
  border-bottom: 1px solid var(--color-sky-line);
  padding: 0.35rem 0.5rem;
  white-space: nowrap;
}
.sheet th {
  background: #f3f9ff;
  color: var(--color-ink-soft);
  font-weight: 800;
  text-align: center;
}
.sticky-head {
  position: sticky;
  top: 0;
  z-index: 20;
}
.sticky-head-2 {
  position: sticky;
  top: 2rem;
  z-index: 20;
}
.sticky-col {
  position: sticky;
  right: 0;
  z-index: 10;
  box-shadow: -1px 0 0 var(--color-sky-line);
}
thead .sticky-col {
  z-index: 30;
}
.cell {
  min-width: 2.75rem;
  cursor: pointer;
  text-align: center;
  font-weight: 900;
  transition: background-color 0.1s;
}
.cell:hover {
  outline: 2px solid var(--color-royal-400);
  outline-offset: -2px;
}
.cell.played {
  background: #e8f2fd;
}
.cell.has-bonus {
  background: #22c55e;
  color: #fff;
}
.chip {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  border-radius: 0.75rem;
  border: 2px solid var(--color-sky-line);
  background: #fff;
  padding: 0.35rem 0.75rem;
  font-size: 0.85rem;
  font-weight: 800;
}
.chip-on {
  border-color: transparent;
  color: #fff;
}
.legend {
  display: inline-block;
  height: 0.8rem;
  width: 0.8rem;
  border-radius: 0.2rem;
}
</style>
