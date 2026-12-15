<template>
  <!-- Floating black game bar over the sky: logo, links in the middle, gold store button.
       Same on every page (no page-specific parts), so it never shifts. -->
  <header class="sticky top-0 z-50 w-full px-3 pt-3 md:px-6">
    <div class="game-bar mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 rounded-lg bg-black px-3 md:h-16 md:px-5">
      <router-link to="/" class="flex shrink-0 items-center" @click="menuOpen = false">
        <img src="/logo-header.png" alt="Clash System" width="104" height="48" class="h-10 w-auto md:h-12" />
      </router-link>

      <!-- Desktop links -->
      <nav dir="rtl" class="hidden items-center gap-4 md:flex lg:gap-7">
        <router-link v-for="link in links" :key="link.to" :to="link.to" class="nav-link"
          :class="{ 'is-active': isActive(link) }">
          {{ link.label }}
        </router-link>
      </nav>

      <div class="flex items-center gap-2">
        <a :href="STORE_URL" target="_blank" rel="noopener noreferrer" class="btn-gold store-btn">
          <span class="hidden sm:inline">متجر Supercell</span>
          <span class="sm:hidden">المتجر</span>
        </a>
        <!-- Mobile menu button -->
        <button type="button" class="rounded-md p-1.5 text-white transition-colors hover:text-gold-300 md:hidden"
          :aria-expanded="menuOpen" aria-label="فتح القائمة" @click="menuOpen = !menuOpen">
          <svg v-if="!menuOpen" xmlns="http://www.w3.org/2000/svg" class="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
          <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>

    <!-- Mobile links -->
    <transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="-translate-y-2 opacity-0"
      leave-active-class="transition duration-150 ease-in"
      leave-to-class="-translate-y-2 opacity-0"
    >
      <nav v-if="menuOpen" dir="rtl" class="game-bar mx-auto mt-2 max-w-6xl space-y-1 rounded-lg bg-black p-2 md:hidden">
        <router-link v-for="link in links" :key="link.to" :to="link.to"
          class="nav-link block rounded-md px-4 py-3 hover:bg-white/10" :class="{ 'is-active': isActive(link) }"
          @click="menuOpen = false">
          {{ link.label }}
        </router-link>
      </nav>
    </transition>
  </header>
</template>
<script setup>
import { ref, watch, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { isAdmin } from '../composables/useAdmin'

const route = useRoute()
const router = useRouter()
const menuOpen = ref(false)

// Close the mobile menu on any navigation (including back/forward)
watch(() => route.fullPath, () => { menuOpen.value = false })

// Official Supercell Store (Clash of Clans, Arabic), opened in a new tab
const STORE_URL = 'https://store.supercell.com/ar/clashofclans'

// `match`: route prefixes that should also highlight the link (detail pages)
const publicLinks = [
  { to: '/clan', label: 'الكلان', match: ['/clan', '/player'] },
  { to: '/ClanCWL', label: 'الدوري', match: ['/ClanCWL', '/cwl'] },
  { to: '/all-clans', label: 'إدارة الدوري', match: ['/all-clans'] },
  { to: '/bases', label: 'تصاميم القواعد', match: ['/bases'] },
]
// Shown only after the admin logged in
const adminLinks = [
  { to: '/leagues', label: 'سجل الدوريات', match: ['/leagues'] },
  { to: '/bonuses', label: 'البونص', match: ['/bonuses'] },
]
const links = computed(() => (isAdmin.value ? [...publicLinks, ...adminLinks] : publicLinks))

// Logged out (here, in another tab or the session ended) while on an admin page: leave it
watch(isAdmin, (on) => { if (!on && route.meta.admin) router.replace('/clan') })

const isActive = (link) => link.match.some((p) => route.path === p || route.path.startsWith(`${p}/`))
</script>
<style scoped>
.game-bar {
  box-shadow: 0 10px 24px -12px rgba(0, 0, 0, 0.55);
}
/* White bold links; gold when hovered or active */
.nav-link {
  position: relative;
  color: #fff;
  font-size: 1.05rem;
  font-weight: 900;
  letter-spacing: 0.01em;
  transition: color 0.15s;
}
.nav-link:hover {
  color: var(--color-gold-300);
}
.nav-link.is-active {
  color: var(--color-gold-400);
}
@media (min-width: 768px) {
  .nav-link.is-active::after {
    content: '';
    position: absolute;
    inset-inline: 0;
    bottom: -6px;
    height: 3px;
    border-radius: 2px;
    background: var(--color-gold-400);
  }
}
/* Gold button sized for the bar, like the reference's call-to-action */
.store-btn {
  padding: 0.45rem 1rem;
  font-size: 0.95rem;
  font-weight: 900;
  border-radius: 0.45rem;
  white-space: nowrap;
}
@media (min-width: 768px) {
  .store-btn {
    padding: 0.55rem 1.4rem;
    font-size: 1.05rem;
  }
}
</style>
