<template>
  <div class="min-h-screen">
    <!-- Loading State -->
    <div v-if="loading" class="flex flex-col justify-center items-center min-h-[50vh]">
      <div class="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-[#DC2626] mb-4"></div>
      <p class="text-[#0F172A]/60 animate-pulse">جارٍ تحميل بيانات الكلان...</p>
    </div>
    <div v-else-if="error" class="text-center text-[#DC2626] font-bold my-10">
      حدث خطأ في تحميل بيانات الكلان. حاول مرة أخرى لاحقاً.
    </div>
    <!-- One container for the whole page -->
    <section v-if="clan" class="mx-auto box-content max-w-6xl space-y-10 px-3 py-8 md:px-6">
      <!-- البحث عن كلان بالتاج -->
      <form dir="rtl" class="card-game flex flex-col gap-3 p-4 sm:flex-row sm:items-center" @submit.prevent="searchClan">
        <input v-model="searchQuery" type="search" dir="ltr" placeholder="ابحث عن كلان بالتاج (مثال: #2PYCUY8RG)"
          aria-label="بحث عن كلان"
          class="flex-1 rounded-xl border-2 border-sky-line bg-[#f3f9ff] px-4 py-3 font-semibold text-ink placeholder:text-[#8aa3c2] focus:border-royal-500 focus:bg-white focus:outline-none" />
        <button type="submit" class="btn-gold px-8 py-3">🔍 بحث</button>
      </form>
      <!-- ✅ شريط الكلانات فوق -->
      <!-- صف واحد بسكرول بالعرض: الكروت على نفس حدود البحث، والسهمين برّه الكونتينر
           (على الشاشات الأصغر من xl مفيش مكان برّه، فبيركبوا على طرف الشريط ويختفوا لما يتقفلوا) -->
      <div dir="ltr" class="relative">
      <button type="button" aria-label="الكلانات السابقة" :disabled="!canPrev" @click="scrollStrip(-1)"
        class="btn-gold btn-icon absolute left-1 top-1/2 z-10 -translate-y-1/2 max-xl:disabled:invisible xl:left-auto xl:right-full xl:mr-4">
        <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
      </button>
      <button type="button" aria-label="الكلانات التالية" :disabled="!canNext" @click="scrollStrip(1)"
        class="btn-gold btn-icon absolute right-1 top-1/2 z-10 -translate-y-1/2 max-xl:disabled:invisible xl:right-auto xl:left-full xl:ml-4">
        <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6" /></svg>
      </button>
      <div ref="strip" class="scroll-hide -mx-3 flex snap-x snap-mandatory scroll-px-3 gap-4 overflow-x-auto px-3 py-3" @scroll.passive="updateArrows">
        <div v-for="c in topClans" :key="c.tag" :data-tag="c.tag" role="button" tabindex="0"
          class="w-[calc((100%-1rem)/2)] shrink-0 snap-start cursor-pointer flex flex-col items-center rounded-2xl border bg-white p-4 text-center shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md sm:w-[calc((100%-2rem)/3)] lg:w-[calc((100%-5rem)/6)]"
          :class="clan.tag === c.tag ? 'border-[#DC2626] ring-2 ring-[#DC2626]/20' : 'border-gray-200 hover:border-[#DC2626]/40'"
          @click="selectClan(c.tag)" @keydown.enter.self="selectClan(c.tag)" @keydown.space.self.prevent="selectClan(c.tag)">
          <img :src="clanSummaries[c.tag]?.badgeUrls?.medium || '/master.png'" alt="شعار الكلان"
            class="mb-3 h-16 w-16 object-contain" loading="lazy" />
          <h3 class="w-full truncate text-sm font-bold text-[#0F172A]" :title="clanSummaries[c.tag]?.name || c.name">
            {{ clanSummaries[c.tag]?.name || c.name }}
          </h3>
          <!-- الدوري -->
          <div class="mt-3 flex w-full items-center justify-center gap-1.5 border-t border-gray-100 pt-3">
            <template v-if="clanSummaries[c.tag]?.warLeague">
              <img :src="leagueIconUrl(clanSummaries[c.tag].warLeague)" alt="" class="h-7 w-7 object-contain"
                @error="(e) => (e.target.style.display = 'none')" />
              <span class="truncate text-xs font-semibold text-slate-500">{{ clanSummaries[c.tag].warLeague.name }}</span>
            </template>
            <span v-else class="h-4 w-24 animate-pulse rounded bg-gray-100"></span>
          </div>
          <!-- التاج واللينك: نسخ التاج، نسخ لينك الكلان، فتح الكلان في اللعبة -->
          <div class="mt-3 flex w-full flex-col items-center gap-2 border-t border-gray-100 pt-3">
            <button type="button" dir="ltr" data-tip="نسخ تاج الكلان" aria-label="نسخ تاج الكلان"
              @click.stop="copyText(c.tag, `${c.tag}:tag`, 'تم نسخ تاج الكلان')"
              class="tip inline-flex max-w-full items-center gap-1 rounded-lg border border-[#f1f1f4] bg-[#f9f9f9] px-2 py-1 font-mono text-xs font-semibold text-[#DC2626] transition-colors hover:border-[#DC2626]/30">
              <span class="truncate">{{ c.tag }}</span>
              <svg v-if="copiedKey !== `${c.tag}:tag`" class="h-3.5 w-3.5 shrink-0 text-[#99a1b7]" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h10" />
              </svg>
              <svg v-else class="h-3.5 w-3.5 shrink-0 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </button>
            <div class="flex items-center gap-2">
              <button type="button" data-tip="نسخ لينك الكلان" aria-label="نسخ لينك الكلان"
                @click.stop="copyText(clanLink(c.tag), `${c.tag}:link`, 'تم نسخ لينك الكلان')"
                class="tip flex h-8 w-8 items-center justify-center rounded-lg border border-[#f1f1f4] bg-[#f9f9f9] text-[#78829d] transition-colors hover:border-[#DC2626]/30 hover:text-[#DC2626]">
                <svg v-if="copiedKey !== `${c.tag}:link`" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                </svg>
                <svg v-else class="h-4 w-4 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </button>
              <a :href="clanLink(c.tag)" target="_blank" rel="noopener noreferrer" data-tip="افتح الكلان في اللعبة"
                aria-label="افتح الكلان في اللعبة" @click.stop
                class="tip flex h-8 w-8 items-center justify-center rounded-lg border border-[#f1f1f4] bg-[#f9f9f9] text-[#78829d] transition-colors hover:border-[#DC2626]/30 hover:text-[#DC2626]">
                <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="18" rx="3" />
                  <path d="M10 14L16 8" /><path d="M10 8h6v6" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>
      </div>
      <!-- القسم الرئيسي: شعار واسم الكلان -->
      <div dir="rtl" class="rounded-2xl border border-[#f1f1f4] bg-white text-[#1b1c31] shadow-sm">
        <div class="flex flex-col gap-6 p-6 md:flex-row md:items-center md:p-8">
          <!-- شعار الكلان -->
          <div class="flex h-28 w-28 shrink-0 items-center justify-center self-center rounded-2xl bg-[#f9f9f9] md:self-auto">
            <img :src="clan.badgeUrls.large" alt="شعار الكلان" class="h-24 w-24 object-contain" />
          </div>

          <!-- الاسم والتاج والوسوم -->
          <div class="min-w-0 flex-1 space-y-3 text-center md:text-start">
            <h1 class="break-words text-2xl font-extrabold md:text-3xl">{{ clan.name }}</h1>
            <div class="flex flex-wrap items-center justify-center gap-2 md:justify-start">
              <button type="button" dir="ltr" data-tip="نسخ تاج الكلان" aria-label="نسخ تاج الكلان" @click="copyTag"
                class="tip inline-flex items-center gap-1.5 rounded-lg border border-[#f1f1f4] bg-[#f9f9f9] px-2.5 py-1 font-mono text-sm font-semibold text-[#DC2626] transition-colors hover:border-[#DC2626]/30">
                {{ clan.tag }}
                <svg v-if="!tagCopied" class="h-3.5 w-3.5 text-[#99a1b7]" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h10" />
                </svg>
                <svg v-else class="h-3.5 w-3.5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </button>
              <span class="rounded-lg bg-[#f9f9f9] px-2.5 py-1 text-sm font-medium text-[#78829d]">
                مستوى {{ clan.clanLevel }}
              </span>
              <span v-if="clan.location" class="rounded-lg bg-[#f9f9f9] px-2.5 py-1 text-sm font-medium text-[#78829d]">
                {{ clan.location.name }}
              </span>
              <img v-for="label in clan.labels" :key="label.id" :src="label.iconUrls.small" :alt="label.name"
                :title="label.name" class="h-7 w-7" />
            </div>
          </div>

          <!-- الدوري -->
          <div v-if="clan.warLeague"
            class="flex shrink-0 items-center gap-3 self-center rounded-xl border border-[#f1f1f4] bg-[#f9f9f9] px-4 py-3 md:self-auto">
            <img :src="leagueIconUrl(clan.warLeague)" alt="" class="h-12 w-12 object-contain"
              @error="(e) => (e.target.style.display = 'none')" />
            <div>
              <p class="text-xs font-medium text-[#99a1b7]">دوري الحروب</p>
              <p class="text-sm font-bold">{{ clan.warLeague.name }}</p>
            </div>
          </div>
        </div>

        <!-- الوصف -->
        <div class="border-t border-[#f1f1f4] px-6 py-4 md:px-8">
          <p v-if="clan.description" class="whitespace-pre-wrap text-sm leading-relaxed text-[#4b5675]">
            {{ clan.description }}
          </p>
          <p v-else class="text-sm italic text-[#99a1b7]">لا يوجد وصف متوفر لهذا الكلان حاليًا.</p>
        </div>
      </div>
      <!-- معلومات الحروب -->
      <section v-if="clan">
        <div class="flex justify-between items-center flex-wrap gap-6">
          <div class="flex flex-wrap justify-start gap-4">
            <div
              class="flex flex-col items-center justify-center w-28 h-28 rounded-2xl text-white shadow-lg bg-green-600">
              <span class="text-4xl font-extrabold">{{ clan.warWinStreak }}</span>
              <span class="text-sm opacity-90 mt-1">انتصارات</span>
            </div>
            <div
              class="flex flex-col items-center justify-center w-28 h-28 rounded-2xl text-ink shadow-lg bg-gray-200">
              <span class="text-4xl font-extrabold">{{ clan.warTies }}</span>
              <span class="text-sm text-ink-soft mt-1">تعادلات</span>
            </div>
            <div
              class="flex flex-col items-center justify-center w-28 h-28 rounded-2xl text-white shadow-lg bg-red-600">
              <span class="text-4xl font-extrabold">{{ clan.warLosses }}</span>
              <span class="text-sm opacity-90 mt-1">خسائر</span>
            </div>
            <div class="flex flex-col items-center justify-center w-28 h-28 rounded-2xl text-white shadow-lg"
              :class="clan.isWarLogPublic ? 'bg-royal-600' : 'bg-gray-400'">
              <span class="text-2xl font-bold">{{ clan.isWarLogPublic ? '✔' : '✖' }}</span>
              <span class="text-sm opacity-90 mt-1">سجل عام</span>
            </div>
          </div>
          <div class="flex items-center justify-center gap-3 mb-8">
            <h2 class="text-3xl font-extrabold text-[#0F172A]">👥 أعضاء الكلان</h2>
            <span class="px-4 py-1 bg-[#DC2626] text-white text-lg font-bold rounded-full shadow-md">
              {{ clan.members }}/50
            </span>
          </div>
        </div>
      </section>
      <!-- Tabs Navigation -->
      <div class="flex justify-center gap-4 mb-4">
        <button @click="activeTab = 'members'" class="px-6 py-2 rounded-full font-bold transition-all duration-300"
          :class="activeTab === 'members'
            ? 'bg-[#DC2626] text-white shadow-lg scale-105'
            : 'bg-white text-[#0F172A] border border-gray-300 hover:border-[#DC2626] hover:text-[#DC2626]'">
          👥 الأعضاء
        </button>
        <button @click="activeTab = 'warlog'" class="px-6 py-2 rounded-full font-bold transition-all duration-300"
          :class="activeTab === 'warlog'
            ? 'bg-[#DC2626] text-white shadow-lg scale-105'
            : 'bg-white text-[#0F172A] border border-gray-300 hover:border-[#DC2626] hover:text-[#DC2626]'">
          ⚔️ سجل الحروب
        </button>
      </div>
      <!-- War Log Section -->
      <section v-if="activeTab === 'warlog'" class="animate-fade-in">
        <ClanWarLog :clanTag="clan.tag" />
      </section>
      <!-- أعضاء الكلان -->
      <section v-show="activeTab === 'members'" class="animate-fade-in">
        <!-- شريط التاونات -->
        <div class="flex flex-wrap gap-3 justify-center mb-8">
          <div v-for="(members, townLevel) in groupedMembers" :key="`top-${townLevel}`"
            class="flex items-center gap-2 bg-white px-3 py-2 rounded-xl shadow-sm border border-gray-200 hover:border-[#DC2626] hover:scale-105 transition-all">
            <img :src="getTownhallImage(townLevel)" :alt="`Town Hall Level ${townLevel}`"
              class="w-10 h-10 object-contain" />
            <span class="bg-[#DC2626] text-white px-2 py-0.5 rounded-lg text-sm font-bold">
              {{ members.length }}
            </span>
          </div>
        </div>
        <!-- قائمة الأعضاء -->
        <section v-if="groupedMembers" class="mb-8 space-y-10"
          style="display: flex; flex-direction: column-reverse;">
          <div v-for="(members, townLevel) in groupedMembers" :key="townLevel" class="space-y-4">
            <!-- عنوان التاون -->
            <div class="flex items-center gap-4">
              <img :src="getTownhallImage(townLevel)" :alt="`Town Hall Level ${townLevel}`"
                class="w-16 h-16 object-contain" />
              <h2 class="text-lg font-bold text-[#0F172A] flex items-center gap-2">
                <span
                  class="bg-[#0F172A] text-white px-4 py-1 rounded-full text-sm shadow-sm border-l-2 border-[#DC2626]">
                  👥 {{ members.length }} لاعب
                </span>
              </h2>
            </div>
            <!-- كروت الأعضاء -->
            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              <router-link v-for="member in members" :key="member.tag"
                :to="{ name: 'PlayerDetails', params: { tag: member.tag.replace('#', '') } }"
                class="block bg-white border border-gray-200 rounded-2xl shadow-sm p-5 hover:shadow-md hover:border-[#DC2626]/40 transition duration-300 transform hover:-translate-y-1 group">
                <div class="flex items-center gap-4 justify-between">
                  <div
                    class="rounded-xl overflow-hidden bg-gray-50 border-2 border-[#DC2626]/20 group-hover:border-[#DC2626]/60 transition-all p-1">
                    <img :src="getTownhallImage(member.townHallLevel)" :alt="`TH ${member.townHallLevel}`"
                      class="w-16 h-16 object-contain" />
                  </div>
                  <div class="flex flex-col items-end flex-grow">
                    <h3 class="font-extrabold text-xl text-[#0F172A] truncate" :title="member.name">
                      {{ member.name }}
                    </h3>
                    <div class="flex items-center gap-2 mt-1">
                      <span class="text-[#0F172A]/60 font-semibold text-base">🏆 {{ member.trophies }}</span>
                    </div>
                    <span class="font-mono text-sm text-[#DC2626] font-bold mt-1">{{ member.tag }}</span>
                  </div>
                </div>
              </router-link>
            </div>
          </div>
        </section>
      </section>
      <!-- معلومات عامة (كروت) -->
      <section class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6" v-if="clan">
        <InfoCard title="المستوى" :value="clan.clanLevel" />
        <InfoCard title="الأعضاء" :value="`${clan.members} / 50`" />
        <InfoCard title="النقاط" :value="clan.clanPoints" />
        <InfoCard title="عدد الانتصارات في الحروب" :value="clan.warWins" />
        <InfoCard title="دوري الحروب" :value="clan.warLeague?.name || 'غير متوفر'" />
        <InfoCard title="الموقع" :value="clan.location?.name || 'غير محدد'" />
      </section>
      <!-- قلعة الكلان -->
      <section v-if="clan.clanCapital">
        <h2 class="text-2xl font-bold mb-6 flex items-center gap-3 text-[#0F172A]">🏰 قلعة الكلان</h2>
        <p class="mb-6 font-medium text-[#0F172A]/60 text-center">
          مستوى القلعة:
          <span class="font-extrabold text-lg text-[#DC2626]">{{ clan.clanCapital.capitalHallLevel }}</span>
        </p>
        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
          <div v-for="district in clan.clanCapital.districts" :key="district.id"
            class="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col items-center text-center hover:border-[#DC2626]/40 hover:shadow-md transition">
            <h3 class="font-bold text-[#0F172A] mb-2">{{ district.name }}</h3>
            <p class="text-[#DC2626] font-semibold text-sm">المستوى: {{ district.districtHallLevel }}</p>
          </div>
        </div>
      </section>
    </section>
  </div>
</template>
<script setup>
import { getTownhallImage } from '../utils/townhall';
import { ref, onMounted, onUnmounted, computed, watch, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router';
import api from '../utils/axios';
import InfoCard from '../components/InfoCard.vue';
import ClanWarLog from '../components/ClanWarLog.vue';
import { leagueIconUrl } from '../utils/leagues';
import { useClanSummaries } from '../composables/useClanSummaries';
import { showToast } from '../composables/useToast';
const activeTab = ref('members');
const clan = ref(null);
const loading = ref(true);
const error = ref(false);
// The selected clan comes from the URL (/clan?tag=2PYCUY8RG); the header search sets it
const route = useRoute();
const router = useRouter();
const DEFAULT_TAG = '2PYCUY8RG';
// Last selected clan is remembered, so /clan without ?tag (header link) reopens it instead of the default
const LAST_TAG_KEY = 'clan.lastTag';
const currentTag = () => {
  let tag = route.query.tag;
  try {
    if (tag) localStorage.setItem(LAST_TAG_KEY, String(tag));
    else tag = localStorage.getItem(LAST_TAG_KEY);
  } catch { /* storage unavailable: fall back to the default */ }
  return `#${String(tag || DEFAULT_TAG).replace(/^#/, '').toUpperCase()}`;
};
const selectClan = (tag) => router.push({ name: 'Clan', query: { tag: tag.replace(/^#/, '') } });
// Search by tag (moved here from the header): the tag goes in the URL (/clan?tag=...)
const searchQuery = ref('');
const searchClan = () => {
  const tag = searchQuery.value.trim().replace(/^#/, '').toUpperCase();
  if (!tag) return;
  router.push({ name: 'Clan', query: { tag } });
  searchQuery.value = '';
};
watch(() => route.query.tag, () => {
  if (route.name !== 'Clan') return;
  activeTab.value = 'members';
  loadClan(currentTag());
});
// Copy to the clipboard (with a fallback for browsers without the Clipboard API)
const writeClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const el = Object.assign(document.createElement('textarea'), { value: text });
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    el.remove();
  }
};
const tagCopied = ref(false);
const copyTag = async () => {
  await writeClipboard(clan.value.tag);
  showToast('تم نسخ تاج الكلان');
  tagCopied.value = true;
  setTimeout(() => (tagCopied.value = false), 1500);
};
// Copy from the clan cards (tag or in-game link); copiedKey shows the check mark for 1.5s
const copiedKey = ref('');
const copyText = async (text, key, toast) => {
  await writeClipboard(text);
  showToast(toast);
  copiedKey.value = key;
  setTimeout(() => { if (copiedKey.value === key) copiedKey.value = ''; }, 1500);
};

// Badge, name and war league for the clan cards at the top
const clanSummaries = useClanSummaries();
onMounted(() => {
  loadClan(currentTag());
  window.addEventListener('resize', updateArrows);
});
onUnmounted(() => window.removeEventListener('resize', updateArrows));

// Clan cards strip: one row with horizontal scroll and prev/next arrows
const strip = ref(null);
const canPrev = ref(false);
const canNext = ref(false);
const updateArrows = () => {
  const el = strip.value;
  if (!el) return;
  canPrev.value = el.scrollLeft > 4;
  canNext.value = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
};
// Moves by one card (card width + the gap-4)
const scrollStrip = (dir) => {
  const card = strip.value?.firstElementChild;
  if (card) strip.value.scrollBy({ left: dir * (card.offsetWidth + 16), behavior: 'smooth' });
};
// Keeps the selected clan's card in view (e.g. opened from a link to a clan at the end)
const showActiveCard = () => {
  const el = strip.value;
  const card = clan.value && el?.querySelector(`[data-tag="${clan.value.tag}"]`);
  if (card) el.scrollTo({ left: card.offsetLeft - el.offsetLeft - (el.clientWidth - card.offsetWidth) / 2, behavior: 'smooth' });
  updateArrows();
};
watch(strip, (el) => el && nextTick(showActiveCard));
watch(() => clan.value?.tag, () => nextTick(showActiveCard));
const groupedMembers = computed(() => {
  if (!clan.value?.memberList) return {}
  // ترتيب تنازلي للتاون
  const sorted = [...clan.value.memberList].sort((a, b) => b.townHallLevel - a.townHallLevel)
  // تجميع الأعضاء حسب مستوى التاون
  return sorted.reduce((groups, member) => {
    if (!groups[member.townHallLevel]) {
      groups[member.townHallLevel] = []
    }
    groups[member.townHallLevel].push(member)
    return groups
  }, {})
})
const props = defineProps({
  clan: Object,
});
const sortedMembers = computed(() => {
  if (!clan.value?.memberList) return [];
  return [...clan.value.memberList].sort((a, b) => b.townHallLevel - a.townHallLevel);
});
// الكلانات الأربعة الثابتة
import { topClans, clanLink } from "../constants/clans";
const loadClan = async (tag) => {
  loading.value = true
  error.value = false
  try {
    // لاحظ encodeURIComponent(tag) عشان الـ # تتحول لـ %23
    const res = await api.get(
      `/api/clan/${encodeURIComponent(tag)}`
    )
    clan.value = res.data
  } catch (err) {
    error.value = true
  } finally {
    loading.value = false
  }
}
</script>
