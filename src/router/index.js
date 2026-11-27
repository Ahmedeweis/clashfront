import { createRouter, createWebHistory } from "vue-router";
import ClanView from '../views/ClanView.vue'
const routes = [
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
});
// Browser tab title: "<page> | Clash System"
router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} | Clash System` : 'Clash System';
});
export default router;