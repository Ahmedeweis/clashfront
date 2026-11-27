<template>
  <header class="app-header sticky top-0 z-50 w-full bg-white/85 shadow-[0_6px_20px_-14px_rgba(23,74,150,0.45)] backdrop-blur-md">

    <div class="container mx-auto flex h-16 items-center justify-between gap-4 px-4">
      <!-- Logo + clan search (left side) -->
      <div class="flex min-w-0 items-center gap-4">
        <router-link to="/" class="group flex shrink-0 items-center gap-3" @click="menuOpen = false">
          <img
            src="/logo-header.png"
            alt="Clash System"
            width="104"
            height="48"
            class="h-12 w-auto transition-transform duration-200 group-hover:scale-105"
          />
        </router-link>

        <!-- Clan search (clan page only) -->
        <form v-if="showClanSearch" dir="rtl" class="dash-search hidden w-72 md:block" @submit.prevent="searchClan">
          <button type="submit" class="dash-search-icon" aria-label="بحث">
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </button>
          <input v-model="searchQuery" type="search" placeholder="ابحث عن كلان (مثال: #2PYCUY8RG)"
            aria-label="بحث عن كلان" class="dash-search-input" />
        </form>
      </div>

      <!-- Desktop navigation -->
      <nav class="hidden items-center gap-1 md:flex">
        <router-link
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          class="group relative flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-colors duration-200"
          :class="isActive(link) ? 'nav-active' : 'text-ink-soft hover:bg-[#e3f1ff] hover:text-ink'"
        >
          <component
            :is="link.icon"
            class="h-4 w-4 transition-colors duration-200"
            :class="isActive(link) ? 'text-gold-ink' : 'text-[#7d97b8] group-hover:text-royal-600'"
          />
          <span>{{ link.label }}</span>
        </router-link>
        <a :href="STORE_URL" target="_blank" rel="noopener noreferrer" class="btn-gold ms-2 !px-4 !py-1.5 text-sm">
          <IconBag class="h-4 w-4" />
          <span>متجر Supercell</span>
        </a>
      </nav>

      <!-- Mobile: store shortcut + menu button -->
      <a :href="STORE_URL" target="_blank" rel="noopener noreferrer" aria-label="متجر Supercell"
        class="btn-gold tip ms-auto !p-2 md:hidden" data-tip="متجر Supercell">
        <IconBag class="h-5 w-5" />
      </a>
      <button
        type="button"
        class="rounded-lg p-2 text-ink-soft transition-colors hover:bg-[#e3f1ff] hover:text-ink md:hidden"
        :aria-expanded="menuOpen"
        aria-label="فتح القائمة"
        @click="menuOpen = !menuOpen"
      >
        <svg v-if="!menuOpen" xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
        <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>

    <!-- Mobile clan search (clan page only) -->
    <div v-if="showClanSearch" class="px-4 pb-3 md:hidden">
      <form dir="rtl" class="dash-search w-full" @submit.prevent="searchClan">
        <button type="submit" class="dash-search-icon" aria-label="بحث">
          <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </button>
        <input v-model="searchQuery" type="search" placeholder="ابحث عن كلان (مثال: #2PYCUY8RG)"
          aria-label="بحث عن كلان" class="dash-search-input" />
      </form>
    </div>

    <!-- Mobile navigation -->
    <transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="-translate-y-2 opacity-0"
      leave-active-class="transition duration-150 ease-in"
      leave-to-class="-translate-y-2 opacity-0"
    >
      <nav v-if="menuOpen" class="space-y-1 border-t border-sky-line bg-white px-4 pb-4 pt-2 md:hidden">
        <router-link
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          class="flex items-center gap-3 rounded-xl px-4 py-3 text-base font-bold transition-colors"
          :class="isActive(link) ? 'nav-active' : 'text-ink-soft hover:bg-[#e3f1ff] hover:text-ink'"
          @click="menuOpen = false"
        >
          <component :is="link.icon" class="h-5 w-5" :class="isActive(link) ? 'text-gold-ink' : 'text-[#7d97b8]'" />
          <span>{{ link.label }}</span>
        </router-link>
        <a :href="STORE_URL" target="_blank" rel="noopener noreferrer" class="btn-gold mt-2 w-full !justify-start gap-3 !px-4 !py-3 text-base"
          @click="menuOpen = false">
          <IconBag class="h-5 w-5" />
          <span>متجر Supercell</span>
        </a>
      </nav>
    </transition>
  </header>
</template>
<script setup>
import { computed, h, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const menuOpen = ref(false)

// Close the mobile menu on any navigation (including back/forward)
watch(() => route.fullPath, () => { menuOpen.value = false })

// Clan search: shown on the clan page only; the tag goes in the URL (/clan?tag=...)
const showClanSearch = computed(() => route.name === 'Clan')
const searchQuery = ref('')
const searchClan = () => {
  const tag = searchQuery.value.trim().replace(/^#/, '').toUpperCase()
  if (!tag) return
  router.push({ name: 'Clan', query: { tag } })
  searchQuery.value = ''
}

// Simple Icon Components
const icon = (children) => () => h('svg', { xmlns: 'http://www.w3.org/2000/svg', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: '2', strokeLinecap: 'round', strokeLinejoin: 'round' }, children)

const IconClan = icon([
  h('path', { d: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2' }),
  h('circle', { cx: '9', cy: '7', r: '4' }),
  h('path', { d: 'M23 21v-2a4 4 0 0 0-3-3.87' }),
  h('path', { d: 'M16 3.13a4 4 0 0 1 0 7.75' })
])
const IconSwords = icon([
  h('polyline', { points: '14.5 17.5 3 6 3 3 6 3 17.5 14.5' }),
  h('line', { x1: '13', y1: '19', x2: '19', y2: '13' }),
  h('line', { x1: '16', y1: '16', x2: '20', y2: '20' }),
  h('line', { x1: '19', y1: '21', x2: '21', y2: '19' })
])
const IconShield = icon([
  h('path', { d: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z' })
])
const IconLayout = icon([
  h('rect', { x: '3', y: '3', width: '7', height: '7', rx: '1' }),
  h('rect', { x: '14', y: '3', width: '7', height: '7', rx: '1' }),
  h('rect', { x: '3', y: '14', width: '7', height: '7', rx: '1' }),
  h('rect', { x: '14', y: '14', width: '7', height: '7', rx: '1' })
])
// Official Supercell Store (Clash of Clans, Arabic), opened in a new tab
const STORE_URL = 'https://store.supercell.com/ar/clashofclans'
const IconBag = icon([
  h('path', { d: 'M6 7h12l1 13H5L6 7z' }),
  h('path', { d: 'M9 7V5a3 3 0 0 1 6 0v2' })
])

// `match`: route prefixes that should also highlight the link (detail pages)
const links = [
  { to: '/clan', label: 'الكلان', icon: IconClan, match: ['/clan', '/player'] },
  { to: '/ClanCWL', label: 'الدوري', icon: IconSwords, match: ['/ClanCWL', '/cwl'] },
  { to: '/all-clans', label: 'إدارة الدوري', icon: IconShield, match: ['/all-clans'] },
  { to: '/bases', label: 'تصاميم القواعد', icon: IconLayout, match: ['/bases'] },
]

const isActive = (link) => link.match.some((p) => route.path === p || route.path.startsWith(`${p}/`))
</script>
<style scoped>
/* Thin gold line under the header */
.app-header::after {
  content: '';
  position: absolute;
  inset-inline: 0;
  bottom: 0;
  height: 3px;
  background: linear-gradient(90deg, transparent, var(--color-gold-400) 15%, var(--color-gold-500) 50%, var(--color-gold-400) 85%, transparent);
}
/* Active tab: a small gold game button */
.nav-active {
  color: var(--color-gold-ink);
  background: linear-gradient(180deg, var(--color-gold-300), var(--color-gold-400));
  box-shadow: inset 0 0 0 1px rgba(154, 100, 16, 0.45), 0 2px 0 var(--color-gold-edge);
}
.dash-search {
  position: relative;
}
.dash-search-icon {
  position: absolute;
  inset-inline-start: 0.85rem;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  color: #99a1b7;
  transition: color 0.15s;
}
.dash-search-icon svg {
  width: 1rem;
  height: 1rem;
}
.dash-search:focus-within .dash-search-icon {
  color: var(--color-royal-600);
}
.dash-search-input {
  color: var(--color-ink);
  padding: 0.65rem 0.85rem;
  padding-inline-start: 2.5rem;
  background-color: #f3f9ff;
  border: 1px solid var(--color-sky-line);
  border-radius: 0.5rem;
  outline: none;
  width: 100%;
  font-size: 0.85rem;
  font-weight: 500;
  transition: border-color 0.15s, background-color 0.15s, box-shadow 0.15s;
}
.dash-search-input::placeholder {
  color: #99a1b7;
}
.dash-search-input:hover {
  border-color: #b9d6f3;
}
.dash-search-input:focus {
  background-color: #fff;
  border-color: rgba(31, 99, 196, 0.5);
  box-shadow: 0 0 0 3px rgba(47, 127, 224, 0.15);
}
</style>
