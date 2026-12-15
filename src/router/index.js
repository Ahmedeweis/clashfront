import { createRouter, createWebHistory } from "vue-router";
import ClanView from '../views/ClanView.vue'
import { isAdmin } from '../composables/useAdmin';

// Hidden admin login page: its path comes from VITE_ADMIN_PATH (.env.local / Vercel env), so the
// link is only known to whoever has it. The real check is the password + answer on the server.
const ADMIN_PATH = String(import.meta.env.VITE_ADMIN_PATH || '').replace(/^\/+|\/+$/g, '');

const routes = [
  ...(ADMIN_PATH ? [{
    path: `/${ADMIN_PATH}`,
    name: 'AdminLogin', meta: { title: 'Clash System' },
    component: () => import('../views/admin/AdminLogin.vue'),
  }] : []),
  // Admin pages: only after logging in (otherwise they go to the home page)
  {
    path: '/leagues',
    name: 'Leagues', meta: { title: 'سجل الدوريات', admin: true },
    component: () => import('../views/admin/LeaguesView.vue'),
  },
  {
    path: '/leagues/:id',
    name: 'LeagueDetail', meta: { title: 'سجل الدوري', admin: true },
    component: () => import('../views/admin/LeagueDetail.vue'),
  },
  {
    path: '/import',
    name: 'Import', meta: { title: 'استيراد', admin: true },
    component: () => import('../views/admin/ImportView.vue'),
  },
  {
    path: '/bonuses',
    name: 'Bonuses', meta: { title: 'البونص', admin: true },
    component: () => import('../views/admin/BonusBoard.vue'),
  },
  {
    path: '/clan',
    name: 'Clan', meta: { title: 'الكلان' },
    component: ClanView
  },
  {
    path: '/player/:tag',
    name: 'PlayerDetails', meta: { title: 'اللاعب' },
    component: () => import('../views/PlayerDetails.vue'),
  },
  {
    path: '/ClanCWL',
    name: 'ClanCWL', meta: { title: 'دوري حروب الكلانات' },
    component: () => import('../views/ClanCWL.vue'),
  },
  {
    path: '/cwl/war/:warTag',
    name: 'CWLWarDetails', meta: { title: 'تفاصيل الحرب' },
    component: () => import('../views/CWLWarDetails.vue')
  },
  {
    path: '/clan/:clanTag/stats',
    name: 'ClanMembersStats', meta: { title: 'إحصائيات الأعضاء' },
    component: () => import('../views/ClanMembersStats.vue')
  },
  {
    path: "/all-clans",
    name: "AllClans", meta: { title: 'إدارة الدوري' },
    component: () => import("../views/AllClans.vue"),
  },
  {
    path: "/clan/:clanTag/war-log",
    name: "ClanWarLog", meta: { title: 'سجل الحروب' },
    component: () => import("../views/ClanWarLog.vue"),
    props: true
  },
  {
    path: "/bases",
    name: "BaseSites", meta: { title: 'تصاميم القواعد' },
    component: () => import("../views/BaseSites.vue"),
  },
  {
    // Private page: only opens with the secret key in the link (see the view)
    path: "/p/:key",
    name: "SereinKillSwitch", meta: { title: 'Clash System' },
    component: () => import("../views/SereinKillSwitch.vue"),
  },
  {
    path: '/',
    redirect: '/clan'
  },

]
const router = createRouter({
  history: createWebHistory(),
  routes,
  // New page opens at the top (not at the old page's scroll); back/forward restores the position
  scrollBehavior(to, from, savedPosition) {
    // Back/forward: wait (up to 4s) until the page has loaded enough content to scroll back to
    if (savedPosition) return new Promise((resolve) => {
      const start = Date.now();
      const tick = () => {
        const tallEnough = document.documentElement.scrollHeight >= savedPosition.top + window.innerHeight;
        if (tallEnough || Date.now() - start > 4000) resolve(savedPosition);
        else requestAnimationFrame(tick);
      };
      tick();
    });
    if (to.path === from.path) return false; // same page, only ?query changed (e.g. clan cards)
    return { top: 0 };
  },
});
router.beforeEach((to) => {
  if (to.meta.admin && !isAdmin.value) return '/clan';
});
// After a new deploy, an open tab still asks for the old page files (gone): the click did nothing.
// Load the target page fresh instead (once, so a real failure cannot loop).
router.onError((err, to) => {
  if (!/dynamically imported module|Importing a module script failed|Failed to fetch/i.test(err?.message || '')) return;
  if (sessionStorage.getItem('chunkReload') === to.fullPath) return;
  sessionStorage.setItem('chunkReload', to.fullPath);
  window.location.assign(to.fullPath);
});
router.afterEach(() => sessionStorage.removeItem('chunkReload'));
// Browser tab title: "<page> | Clash System"
router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} | Clash System` : 'Clash System';
});
export default router;