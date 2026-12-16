<template>
  <div class="min-h-screen p-4 md:p-8">
    <div class="mx-auto max-w-6xl">
      <!-- Header -->
      <div class="mb-8 text-center">
        <h1 class="title-game mb-2 text-4xl md:text-5xl">⚔️ دوري حروب العشائر ⚔️</h1>
        <div class="mx-auto h-1 w-24 rounded-full bg-gradient-to-r from-gold-300 via-gold-500 to-gold-300"></div>
      </div>

      <!-- Quick select: our clans, then the other clans of the group -->
      <div class="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        <button
          v-for="clan in topClans"
          :key="clan.tag"
          @click="selectClan(clan.tag)"
          class="group flex items-center gap-3 rounded-xl border-2 bg-white p-3 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
          :class="sameTag(clan.tag, clanTag) ? 'border-gold-500 ring-2 ring-gold-300' : 'border-sky-line hover:border-royal-400'"
        >
          <img v-if="clanSummaries[clan.tag]?.badgeUrls" :src="clanSummaries[clan.tag].badgeUrls.medium" :alt="clan.name" class="h-10 w-10 shrink-0 object-contain transition-transform group-hover:scale-110" />
          <span v-else class="h-10 w-10 shrink-0 animate-pulse rounded-lg bg-[#e3f1ff]"></span>
          <div class="overflow-hidden text-right">
            <h3 class="truncate text-sm font-bold text-ink">{{ clan.name }}</h3>
            <p dir="ltr" class="truncate text-end text-xs text-ink-soft">{{ clan.tag }}</p>
          </div>
        </button>
        <button
          v-for="clan in groupClans"
          :key="clan.tag"
          @click="selectClan(clan.tag)"
          class="group flex items-center gap-3 rounded-xl border-2 border-dashed border-[#b9d6f3] bg-[#f3f9ff] p-3 transition-all hover:-translate-y-0.5 hover:border-royal-400 hover:bg-white hover:shadow-md"
        >
          <img :src="clan.badgeUrls?.medium || clan.badgeUrls?.small" alt="شعار الكلان" class="h-10 w-10 shrink-0 transition-transform group-hover:scale-110" />
          <div class="overflow-hidden text-right">
            <h3 class="truncate text-sm font-bold text-ink">{{ clan.name }}</h3>
            <p dir="ltr" class="truncate text-end text-xs text-ink-soft">{{ clan.tag }}</p>
          </div>
        </button>
      </div>

      <!-- Clan tag input -->
      <div class="card-game mb-8 p-4 md:p-5">
        <div class="flex flex-col gap-3 md:flex-row">
          <input
            v-model="clanTag"
            dir="ltr"
            placeholder="أدخل رمز القبيلة (مثال: #QL92PVUC)"
            class="flex-1 rounded-xl border-2 border-sky-line bg-[#f3f9ff] px-4 py-3 text-lg font-bold text-ink placeholder:text-[#8aa3c2] focus:border-royal-500 focus:bg-white focus:outline-none"
          />
          <button @click="fetchCWL" :disabled="loading" class="btn-gold px-8 py-3 text-lg">
            {{ loading ? '⏳ جاري التحميل...' : '🔍 بحث' }}
          </button>
        </div>
      </div>

      <!-- Error -->
      <div v-if="error" class="mb-8 rounded-xl border-2 border-red-200 bg-red-50 p-4 text-center text-lg font-bold text-red-700">
        ❌ {{ error }}
      </div>

      <!-- CWL data -->
      <div v-if="cwlData && selectedClan" class="space-y-10">

        <!-- Group standings -->
        <div class="standings mx-auto max-w-4xl overflow-hidden rounded-2xl border-[3px] border-gold-400 bg-white">
          <div class="bg-gradient-to-b from-royal-400 to-royal-600 px-4 py-3 text-center">
            <h2 class="standings-title text-2xl font-black tracking-wide text-white">المجموعة</h2>
          </div>
          <div class="border-y-2 border-gold-edge/40 bg-gradient-to-b from-gold-300 to-gold-400 py-1.5 text-center">
            <h3 class="text-lg font-black text-gold-ink">الدوري</h3>
          </div>

          <!-- Table header -->
          <div class="flex items-center border-b border-sky-line bg-[#eef6ff] px-2 py-2 text-sm font-bold text-ink-soft md:px-6">
            <div class="w-12 text-center">الموقع</div>
            <div class="flex-1 pr-4 text-right">القبيلة</div>
            <div class="w-24 text-center">النجوم</div>
            <div class="w-24 text-center">الدمار %</div>
            <div class="hidden w-16 text-center md:block">التفاصيل</div>
          </div>

          <!-- Rows -->
          <div class="divide-y divide-sky-line">
            <div v-for="(clan, index) in clanStandings" :key="clan.tag"
              class="group relative flex cursor-pointer items-center px-2 py-2 transition-colors duration-200 md:px-4"
              :class="clan.tag === clanTag ? 'bg-[#fff4cc] hover:bg-[#ffefb8]' : 'bg-white hover:bg-[#f3f9ff]'"
              @click="selectClan(clan.tag)"
            >
              <!-- Rank -->
              <div class="flex w-12 items-center justify-center">
                <div class="relative">
                  <span class="relative z-10 text-2xl font-black text-ink">{{ index + 1 }}.</span>
                  <span v-if="index < 1" class="absolute -left-3 top-1 text-lg font-bold text-green-600">▲</span>
                  <span v-if="index > 5" class="absolute -left-3 top-1 rotate-180 transform text-lg font-bold text-red-600">▲</span>
                </div>
              </div>

              <!-- Clan -->
              <div class="flex min-w-0 flex-1 items-center gap-3 pr-2">
                <div class="relative">
                  <img :src="clan.badgeUrls.small" class="h-10 w-10 transform transition-transform duration-200 group-hover:scale-110">
                  <div class="absolute -bottom-1 -right-1 rounded border border-white bg-royal-600 px-1 text-[9px] font-bold text-white">{{ clan.clanLevel }}</div>
                </div>
                <span class="truncate text-lg font-black text-ink">{{ clan.name }}</span>
              </div>

              <!-- Stars -->
              <div class="flex w-24 items-center justify-center">
                <div class="flex min-w-[70px] items-center justify-center gap-1 rounded-lg border border-gold-500/40 bg-gold-300/40 px-3 py-1">
                  <span class="text-lg font-black text-ink">{{ clan.stars }}</span>
                  <span class="text-lg text-gold-500">★</span>
                </div>
              </div>

              <!-- Destruction -->
              <div class="flex w-24 items-center justify-center text-lg font-black text-ink">
                {{ clan.destruction.toFixed(0) }}
              </div>

              <!-- Stats link -->
              <div class="hidden w-16 items-center justify-center md:flex">
                <router-link
                  :to="`/clan/${encodeURIComponent(clan.tag)}/stats`"
                  class="btn-blue !rounded-lg !p-1.5"
                  title="إحصائيات الأعضاء"
                  @click.stop
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </router-link>
              </div>
            </div>
          </div>
        </div>

        <!-- Selected clan -->
        <div class="card-game p-6">
          <div class="flex items-center gap-6">
            <img :src="selectedClan.badgeUrls.large" alt="شعار الكلان" class="h-24 w-24 rounded-full border-4 border-gold-400 bg-white shadow-md" />
            <div>
              <h2 class="title-game mb-1 text-3xl">{{ selectedClan.name }}</h2>
              <p dir="ltr" class="text-end text-lg font-semibold text-royal-600">{{ selectedClan.tag }}</p>
              <p class="mt-1 text-sm text-ink-soft">عدد الأعضاء: {{ selectedClan.members.length }}</p>
            </div>
          </div>
        </div>

        <!-- Rounds -->
        <div class="card-game p-6">
          <h3 class="title-game mb-6 flex items-center justify-center gap-3 text-center text-3xl">
            <span>🎯</span> جولات الحرب <span>🎯</span>
          </h3>

          <div class="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div
              v-for="(round, index) in cwlData.rounds"
              :key="index"
              class="rounded-xl border border-sky-line bg-[#f7fbff] p-5"
            >
              <div class="mb-4 text-center">
                <h4 class="mb-1 text-2xl font-black text-ink">⚔️ الجولة {{ index + 1 }}</h4>
                <div dir="ltr" class="mb-2 select-all text-xs font-bold text-ink-soft" title="ID الجولة">
                  ID: {{ cwlData.season ? `${cwlData.season}-R${index + 1}` : `R${index + 1}` }}
                </div>
                <div class="mx-auto h-1 w-16 rounded-full bg-gold-400"></div>
              </div>

              <div class="space-y-3">
                <div v-for="warTag in round.warTags.filter(tag => tag !== '#0')" :key="warTag">
                  <router-link
                    :to="`/cwl/war/${encodeURIComponent(warTag)}`"
                    class="block rounded-lg border border-sky-line bg-white p-4 transition-all hover:-translate-y-0.5 hover:border-royal-400 hover:shadow-md"
                  >
                    <div v-if="warDetails[warTag]" class="space-y-2">
                      <!-- Clan vs opponent -->
                      <div class="flex items-center justify-between gap-2">
                        <div class="flex min-w-0 flex-1 items-center gap-2">
                          <img :src="warDetails[warTag].clan.badgeUrls.small" alt="شعار الكلان" class="h-8 w-8 rounded-full border-2 border-royal-400" />
                          <span class="truncate text-sm font-bold text-ink">{{ warDetails[warTag].clan.name }}</span>
                        </div>
                        <div class="flex shrink-0 flex-col items-center px-2">
                          <span class="text-lg font-black text-gold-500">ضد</span>
                          <span dir="ltr" class="select-all whitespace-nowrap text-[10px] font-bold text-ink-soft" title="ID الحرب">{{ warTag }}</span>
                        </div>
                        <div class="flex min-w-0 flex-1 items-center justify-end gap-2">
                          <span class="truncate text-sm font-bold text-ink">{{ warDetails[warTag].opponent.name }}</span>
                          <img :src="warDetails[warTag].opponent.badgeUrls.small" alt="شعار الخصم" class="h-8 w-8 rounded-full border-2 border-red-400" />
                        </div>
                      </div>

                      <!-- Score -->
                      <div class="mt-2 rounded-lg border border-sky-line bg-[#eef6ff] p-3">
                        <div class="flex items-center justify-between">
                          <div class="flex w-1/2 flex-col items-center border-r border-sky-line pr-2">
                            <div class="mb-1 flex items-center gap-1">
                              <span class="text-xl">⭐</span>
                              <span class="text-2xl font-black text-ink">{{ warDetails[warTag].clan.stars }}</span>
                            </div>
                            <div class="flex w-full items-center justify-between text-xs font-bold">
                              <span class="text-royal-600" title="نسبة التدمير">💥 {{ warDetails[warTag].clan.destructionPercentage.toFixed(1) }}%</span>
                              <span class="text-ink-soft" title="عدد الهجمات">⚔️ {{ warDetails[warTag].clan.attacks || 0 }}</span>
                            </div>
                          </div>
                          <div class="flex w-1/2 flex-col items-center pl-2">
                            <div class="mb-1 flex items-center gap-1">
                              <span class="text-2xl font-black text-ink">{{ warDetails[warTag].opponent.stars }}</span>
                              <span class="text-xl">⭐</span>
                            </div>
                            <div class="flex w-full items-center justify-between text-xs font-bold">
                              <span class="text-ink-soft" title="عدد الهجمات">⚔️ {{ warDetails[warTag].opponent.attacks || 0 }}</span>
                              <span class="text-red-600" title="نسبة التدمير">💥 {{ warDetails[warTag].opponent.destructionPercentage.toFixed(1) }}%</span>
                            </div>
                          </div>
                        </div>
                        <div class="mt-2 flex h-1.5 overflow-hidden rounded-full bg-sky-line">
                          <div class="h-full bg-royal-500" :style="{ width: `${warDetails[warTag].clan.destructionPercentage}%` }"></div>
                          <div class="ml-auto h-full bg-red-500" :style="{ width: `${warDetails[warTag].opponent.destructionPercentage}%` }"></div>
                        </div>
                      </div>
                    </div>
                    <div v-else dir="ltr" class="text-center text-sm text-ink-soft">🗡️ {{ warTag }}</div>
                  </router-link>
                </div>
                <div v-if="round.warTags.filter(tag => tag !== '#0').length === 0" class="py-4 text-center text-ink-soft">
                  لا توجد حروب في هذه الجولة
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Loading -->
      <div v-if="loading && !cwlData" class="py-20 text-center">
        <div class="inline-block h-16 w-16 animate-spin rounded-full border-b-4 border-t-4 border-royal-500"></div>
        <p class="mt-4 text-xl font-bold text-ink">جاري تحميل البيانات...</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { topClans } from "../constants/clans";
import { useClanSummaries } from "../composables/useClanSummaries";
import { peekGroup, peekWar, fetchGroup, fetchWar, warTagsOf } from "../composables/cwlCache";

const clanSummaries = useClanSummaries();
const route = useRoute();
const router = useRouter();

// The chosen clan is kept in the URL (/ClanCWL?tag=QL92PVUC) and in the browser, so it
// survives opening a war and coming back, or reopening the site later.
const STORAGE_KEY = "clancwl_tag";
const normalizeTag = (t) => `#${String(t || "").trim().replace(/^#/, "").toUpperCase()}`;
const sameTag = (a, b) => normalizeTag(a) === normalizeTag(b);
const savedTag = () => {
  try { return localStorage.getItem(STORAGE_KEY) || ""; } catch { return ""; }
};
const rememberTag = (tag) => {
  try { localStorage.setItem(STORAGE_KEY, tag); } catch { /* storage blocked */ }
  const q = tag.replace(/^#/, "");
  if (route.query.tag !== q) router.replace({ query: { ...route.query, tag: q } });
};

const clanTag = ref(normalizeTag(route.query.tag || savedTag() || topClans[0].tag));
const cwlData = ref(null);
const warDetails = ref({});
const loading = ref(false);
const error = ref("");

const selectClan = (tag) => {
  clanTag.value = tag;
  fetchCWL();
};

// البحث عن القبيلة الصحيحة من الـ CWL group
const selectedClan = computed(() => {
  if (!cwlData.value) return null;

  // البحث عن القبيلة بالتاج
  const clan = cwlData.value.clans.find(c =>
    c.tag.replace('#', '').toLowerCase() === clanTag.value.replace('#', '').toLowerCase()
  );

  // لو ملقاش، يرجع أول قبيلة
  return clan || cwlData.value.clans[0];
});

const groupClans = computed(() => {
  if (!cwlData.value || !cwlData.value.clans) return [];
  return cwlData.value.clans.filter(c =>
    c.tag.replace('#', '').toLowerCase() !== clanTag.value.replace('#', '').toLowerCase()
  );
});

const fetchCWL = async () => {
  if (!clanTag.value || clanTag.value === "#") return;
  clanTag.value = normalizeTag(clanTag.value);
  rememberTag(clanTag.value);
  const tag = clanTag.value;
  const id = ++requestId;
  error.value = "";

  // Show what we already have right away (coming back from a war = no reload)
  const cached = peekGroup(tag);
  if (cached) {
    cwlData.value = cached;
    warDetails.value = cachedWars(cached);
    loading.value = false;
  } else {
    cwlData.value = null;
    warDetails.value = {};
    loading.value = true;
  }

  // Then fetch only what is missing or stale (ended wars are never fetched twice)
  try {
    const group = await fetchGroup(tag);
    if (id !== requestId) return; // another clan was chosen meanwhile
    cwlData.value = group;

    const results = await Promise.all(warTagsOf(group).map((warTag) =>
      fetchWar(warTag)
        .then((data) => [warTag, data])
        .catch((err) => {
          console.error(`Error fetching war ${warTag}:`, err);
          return [warTag, peekWar(warTag) || null];
        })
    ));
    if (id !== requestId) return;
    warDetails.value = Object.fromEntries(results.filter(([, data]) => data));
  } catch (err) {
    if (id === requestId && !cached) {
      error.value = err.response?.data?.error || "فشل في تحميل بيانات دوري الحروب";
    }
  } finally {
    if (id === requestId) loading.value = false;
  }
};
let requestId = 0;
const cachedWars = (group) =>
  Object.fromEntries(warTagsOf(group).map((t) => [t, peekWar(t)]).filter(([, d]) => d));

// Computed Logic for Standings
const clanStandings = computed(() => {
  if (!cwlData.value || !cwlData.value.clans) return [];

  const standings = cwlData.value.clans.map(clan => {
    let stars = 0;
    let destruction = 0;

    // Iterate over all loaded wars
    Object.values(warDetails.value).forEach(war => {
      const isWarEnded = war.state === 'warEnded';

      // Helper to calculate total destruction from members' attacks
      const calculateTotalDestruction = (members) => {
        const total = members.reduce((total, member) => {
          const attacksDestruction = member.attacks
            ? member.attacks.reduce((sum, attack) => {
                console.log(`Member ${member.name}: +${attack.destructionPercentage}%`);
                return sum + attack.destructionPercentage;
            }, 0)
            : 0;
          return total + attacksDestruction;
        }, 0);
        console.log(`Total destruction for clan: ${total}%`);
        return total;
      };

      // Check if clan participated as 'clan'
      if (war.clan.tag === clan.tag) {
        stars += war.clan.stars;
        destruction += calculateTotalDestruction(war.clan.members);
        if (isWarEnded && war.clan.stars > war.opponent.stars) {
          stars += 10;
        }
      }
      // Check if clan participated as 'opponent'
      else if (war.opponent.tag === clan.tag) {
        stars += war.opponent.stars;
        destruction += calculateTotalDestruction(war.opponent.members);
        if (isWarEnded && war.opponent.stars > war.clan.stars) {
          stars += 10;
        }
      }
    });

    return {
      ...clan,
      stars,
      destruction
    };
  });

  // Sort: Stars DESC, then Destruction DESC
  return standings.sort((a, b) => {
    if (b.stars !== a.stars) return b.stars - a.stars;
    return b.destruction - a.destruction;
  });
});

// جلب البيانات عند تحميل الصفحة
fetchCWL();
</script>

<style scoped>
/* Group standings: gold frame with a 3D bottom edge, like the game boards */
.standings {
  box-shadow: 0 5px 0 var(--color-gold-edge), 0 16px 32px -16px rgba(23, 74, 150, 0.45);
}
.standings-title {
  text-shadow: 0 2px 0 var(--color-royal-edge);
}
@keyframes shimmer {
  0% { transform: translateX(-150%) skewX(12deg); }
  50% { transform: translateX(150%) skewX(12deg); }
  100% { transform: translateX(150%) skewX(12deg); }
}
.animate-shimmer {
  animation: shimmer 2.5s infinite;
}
</style>