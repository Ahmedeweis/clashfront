<template>
  <section dir="rtl" class="min-h-screen px-4 py-8 text-[#1b1c31] md:px-8">
    <div class="mx-auto max-w-7xl space-y-8">
      <!-- العنوان + التصدير -->
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-extrabold">إدارة الدوري</h1>
          <p class="mt-1 text-sm text-[#78829d]">وزّع اللاعبين على الكلانات وصدّر القوائم</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <button @click="downloadPDF" class="btn-light">
            <img src="/pdf.svg" alt="" class="h-5 w-5" /> تحميل PDF
          </button>
          <button @click="downloadExcel" class="btn-light">
            <img src="/excel.svg" alt="" class="h-5 w-5" /> تحميل Excel
          </button>
        </div>
      </div>
      <!-- اختيار اللون (الكلان المستهدف) -->
      <div class="panel p-4">
        <p class="mb-3 text-sm font-semibold text-[#78829d]">اختار الكلان، وبعدين اضغط على اللاعبين علشان تضيفهم له</p>
        <div class="flex flex-wrap items-center gap-2">
          <button v-for="opt in colorOptions" :key="opt.color" type="button" @click="selectedColor = opt.color"
            class="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-bold text-white transition-all"
            :class="[opt.bg, selectedColor === opt.color ? `ring-2 ring-offset-2 ${opt.ring}` : 'opacity-75 hover:opacity-100']">
            {{ opt.label }}
            <span class="rounded-md bg-white/25 px-1.5 text-xs">{{ selectedPlayers[opt.color]?.length || 0 }}</span>
          </button>
          <button type="button" @click="clearColors"
            class="mr-auto rounded-lg border border-[#f1f1f4] bg-white px-3 py-2 text-sm font-semibold text-[#78829d] transition-colors hover:border-red-200 hover:text-[#DC2626]">
            🧹 مسح التوزيع
          </button>
        </div>
      </div>
      <!-- جداول الكلانات -->
      <!-- Masonry: كل عمود بيتملي لوحده، فالكلان القصير ما يسيبش مساحة فاضية تحته -->
      <div class="grid items-start gap-6 md:grid-cols-2 xl:grid-cols-3">
        <div v-for="(col, i) in clanColumns" :key="i" class="flex flex-col gap-6">
        <div v-for="c in col" :key="c.tag" class="panel p-4">
          <h2 class="mb-3 text-center text-lg font-extrabold">{{ c.name }}</h2>
          <button v-if="selectedColor" @click="selectAllClanMembers(c.tag)"
            class="mb-3 w-full rounded-lg px-3 py-2 text-sm font-bold text-white transition-colors"
            :class="colorOptionMap[selectedColor].bg">
            ✅ اختيار الكل لـ {{ colorOptionMap[selectedColor].label }}
          </button>
          <table class="w-full text-sm">
            <thead>
              <tr class="border-b border-[#f1f1f4] text-xs text-[#99a1b7]">
                <th class="px-2 py-2 text-start font-semibold">#</th>
                <th class="px-2 py-2 text-start font-semibold">الاسم</th>
                <th class="px-2 py-2 text-start font-semibold">#</th>
                <th class="px-2 py-2 text-start font-semibold">الاسم</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(pair, rowIndex) in chunkMembers(getMembersByClan(c.tag))" :key="rowIndex"
                class="border-b border-[#f9f9f9] last:border-0">
                <template v-for="col in [0, 1]" :key="col">
                  <td class="px-2 py-1.5 text-xs text-[#99a1b7]">{{ pair[col] ? rowIndex * 2 + col + 1 : '' }}</td>
                  <td v-if="pair[col]" @click="assignColor(pair[col].tag)"
                    class="cursor-pointer rounded-md px-2 py-1.5 transition-colors"
                    :class="playerColors[pair[col].tag] ? colorClasses[playerColors[pair[col].tag]] : 'hover:bg-[#f9f9f9]'">
                    <div class="flex items-center gap-2">
                      <img :src="getTownhallImage(pair[col].townHallLevel)" alt="" class="h-6 w-6 object-contain" />
                      <span class="truncate font-medium">{{ pair[col].name }}</span>
                    </div>
                  </td>
                  <td v-else></td>
                </template>
              </tr>
            </tbody>
          </table>
        </div>
        </div>
      </div>
      <!-- جميع الأعضاء -->
      <div class="space-y-5">
        <div class="flex items-center justify-between">
          <h2 class="text-xl font-extrabold">👥 جميع الأعضاء</h2>
          <span class="rounded-lg bg-white px-3 py-1 text-sm font-bold text-[#78829d] shadow-sm">{{ allMembers.length }} لاعب</span>
        </div>
        <div v-if="loadingAll" class="panel flex min-h-[200px] items-center justify-center">
          <p class="animate-pulse text-[#78829d]">جارٍ تحميل جميع الأعضاء...</p>
        </div>
        <div v-else-if="errorAll" class="panel p-6 text-center font-bold text-[#DC2626]">
          ⚠️ حدث خطأ أثناء تحميل البيانات
        </div>
        <template v-else>
          <!-- إحصائيات التاون -->
          <div class="flex flex-wrap justify-center gap-3">
            <div v-for="stat in townhallStats" :key="stat.level" class="panel flex items-center gap-2 px-3 py-2">
              <img :src="getTownhallImage(stat.level)" :alt="`TH${stat.level}`" class="h-10 w-10 object-contain" />
              <div class="leading-tight">
                <p class="text-[11px] font-semibold text-[#99a1b7]">تاون {{ stat.level }}</p>
                <p class="text-base font-extrabold">{{ stat.count }}</p>
              </div>
            </div>
          </div>
          <!-- كروت الأعضاء -->
          <div class="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            <router-link v-for="m in sortedMembers" :key="m.tag"
              :to="{ name: 'PlayerDetails', params: { tag: m.tag.replace('#', '') } }"
              class="panel group flex items-center gap-3 p-3 transition-all hover:-translate-y-0.5 hover:border-[#DC2626]/30 hover:shadow-md">
              <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#f9f9f9]">
                <img :src="getTownhallImage(m.townHallLevel)" alt="" class="h-10 w-10 object-contain" />
              </div>
              <div class="min-w-0 flex-1">
                <h4 class="truncate font-bold group-hover:text-[#DC2626]">{{ m.name }}</h4>
                <p class="truncate text-xs text-[#78829d]">{{ m.clan?.name }}</p>
                <div class="mt-0.5 flex items-center justify-between gap-2 text-xs">
                  <span class="font-semibold text-[#4b5675]">🏆 {{ m.trophies }}</span>
                  <span dir="ltr" class="font-mono text-[#99a1b7]">{{ m.tag }}</span>
                </div>
              </div>
            </router-link>
          </div>
        </template>
      </div>
      <!-- معرفات اللاعبين -->
      <!-- <div class="panel p-5 md:p-6">
        <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 class="text-xl font-extrabold">🆔 معرفات اللاعبين</h2>
          <button @click="downloadPlayerIDsPDF" class="btn-light">
            <img src="/pdf.svg" alt="" class="h-5 w-5" /> تحميل تاجات اللاعبين PDF
          </button>
        </div>
        <div class="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          <div v-for="m in sortedMembers" :key="m.tag"
            class="flex items-center justify-between gap-3 rounded-xl border border-[#f1f1f4] bg-[#f9f9f9] p-3">
            <div class="flex min-w-0 flex-1 items-center gap-3">
              <img :src="getTownhallImage(m.townHallLevel)" alt="" class="h-8 w-8 shrink-0 object-contain" />
              <div class="min-w-0 flex-1">
                <p class="truncate font-bold">{{ m.name }}</p>
                <p class="truncate text-xs text-[#78829d]">{{ m.clan?.name }}</p>
                <p v-if="getOwnerWithWhatsappForPlayer(m.tag)" class="mt-0.5 font-mono text-xs text-green-600">
                  {{ getOwnerWithWhatsappForPlayer(m.tag) }}
                </p>
              </div>
            </div>
            <p dir="ltr" class="shrink-0 font-mono text-sm font-bold text-[#DC2626]">{{ m.tag }}</p>
          </div>
        </div>
        <div class="mt-5 flex flex-wrap justify-center gap-3">
          <div class="rounded-xl border border-[#f1f1f4] bg-[#f9f9f9] px-6 py-3 text-center">
            <p class="text-2xl font-extrabold">{{ allMembers.length }}</p>
            <p class="text-xs font-semibold text-[#78829d]">إجمالي اللاعبين</p>
          </div>
          <div class="rounded-xl border border-[#f1f1f4] bg-[#f9f9f9] px-6 py-3 text-center">
            <p class="text-2xl font-extrabold">{{ topClans.length }}</p>
            <p class="text-xs font-semibold text-[#78829d]">عدد الكلانات</p>
          </div>
        </div>
      </div> -->
    </div>
  </section>
</template>
<script setup>
import { cwlClans } from '../constants/clans';
import { confirmDelete, toast } from '../utils/alerts';
import { getTownhallImage } from '../utils/townhall';
import { ref, computed, onMounted, onUnmounted } from "vue"
import jsPDF from "jspdf"
import autoTable from "jspdf-autotable"
import "../assets/fonts/Cairo-Regular-normal"  // ملف الخط اللي طلعته من المحول
import axios from "axios"
import * as XLSX from "xlsx"
import whatsappDataJson from '../data/playersWhatsapp.json'
const whatsappData = ref([...whatsappDataJson])
const getOwnerData = (playerTag) => {
  for (const owner of whatsappData.value) {
    if (owner.villages) {
      for (const village of owner.villages) {
        if (village.villageId === playerTag) {
          return owner
        }
      }
    }
  }
  return null
}
const getOwnerName = (playerTag) => {
  const owner = getOwnerData(playerTag)
  return owner ? owner.ownerName : ""
}
const getWhatsapp = (playerTag) => {
  const owner = getOwnerData(playerTag)
  return owner ? owner.whatsapp : ""
}
const getOwnerWithWhatsappForPlayer = (playerTag) => {
  const owner = getOwnerData(playerTag)
  return owner ? `${owner.ownerName} | ${owner.whatsapp}` : ""
}
// ✅ دالة تحميل Excel
const downloadExcel = () => {
  // إنشاء workbook جديد
  const wb = XLSX.utils.book_new()
  // ترتيب الألوان
  const groups = cwlClans.map((c) => ({ key: c.cwl, label: c.exportName }))
  let allData = []
  groups.forEach(g => {
    const players = selectedPlayers.value[g.key] || []
    if (players.length > 0) {
      players.forEach((m, i) => {
        allData.push({
          "Category": g.label,
          "No": i + 1,
          "Name": m.name,
          "TH": m.townHallLevel,
          "Owner Name": getOwnerName(m.tag),
          "WhatsApp": getWhatsapp(m.tag)
        })
      })
    }
  })
  // تحويل البيانات إلى sheet
  const ws = XLSX.utils.json_to_sheet(allData)
  // ضبط عرض الأعمدة
  const wscols = [
    { wch: 25 }, // Category
    { wch: 5 },  // No
    { wch: 20 }, // Name
    { wch: 5 },  // TH
    { wch: 20 }, // Owner Name
    { wch: 15 }  // WhatsApp
  ]
  ws['!cols'] = wscols
  XLSX.utils.book_append_sheet(wb, ws, "Selected Players")
  // حفظ الملف
  XLSX.writeFile(wb, 'selected-players.xlsx')
}
// ✅ دالة تحميل PDF
const downloadPDF = () => {
  const doc = new jsPDF()
  // ── تاريخ الملف (شهر وسنة)
  const now = new Date()
  const month = now.getMonth() + 1   // 1-12
  const year = now.getFullYear()
  const fileName = `selected-players-${month}-${year}.pdf`
  // عنوان رئيسي
  doc.setFont("Cairo-VariableFont_slnt,wght")
  doc.setFontSize(18)
  doc.text("📋  Choosen Players", 105, 15, { align: "center" })
  // التاريخ داخل الـ PDF (شهر / سنة)
  doc.setFontSize(11)
  doc.setTextColor(100, 100, 100)
  doc.text(`${month} / ${year}`, 105, 22, { align: "center" })
  doc.setTextColor(0, 0, 0)
  let finalY = 32
  const groups = cwlClans.map((c) => ({ key: c.cwl, label: c.exportName, tag: c.tag, color: c.rgb }))
  groups.forEach(g => {
    const players = selectedPlayers.value[g.key] || []
    if (players.length > 0) {
      const linkUrl = `https://link.clashofclans.com/ar?action=OpenClanProfile&tag=${g.tag.replace('#', '')}`
      // عنوان المجموعة
      doc.setFontSize(14)
      doc.setTextColor(g.color[0], g.color[1], g.color[2])
      doc.text(g.label, 14, finalY)
      // رابط لاسم الكلان
      const labelWidth = doc.getTextWidth(g.label)
      doc.link(14, finalY - 4, labelWidth, 5, { url: linkUrl })
      // إضافة الـ tag تحت الاسم
      doc.setFontSize(10)
      doc.setTextColor(100, 100, 100)
      doc.text(g.tag, 14, finalY + 5)
      // رابط للـ tag
      const tagWidth = doc.getTextWidth(g.tag)
      doc.link(14, finalY + 1.5, tagWidth, 4, { url: linkUrl })
      doc.setTextColor(0, 0, 0)
      // جدول مع عمود TH + كولوم منفصل للـ tag
      const tableData = players.map((m, i) => [
        i + 1,
        m.townHallLevel,
        m.name,
        getOwnerName(m.tag),
        m.tag,              // كولوم Village Tag منفصل
        getWhatsapp(m.tag)
      ])
      autoTable(doc, {
        head: [["No", "TH", "Name", "Owner Name", "Village Tag", "WhatsApp"]],
        body: tableData,
        startY: finalY + 10,
        theme: "grid",
        styles: { font: "Cairo-VariableFont_slnt,wght", fontStyle: "normal", halign: "right" },
        headStyles: { fillColor: g.color, halign: "right", textColor: [255, 255, 255] },
        columnStyles: {
          0: { cellWidth: 10 },   // No
          1: { cellWidth: 10 },   // TH
          2: { cellWidth: 40 },   // Name
          3: { cellWidth: 38 },   // Owner Name
          4: { cellWidth: 30, textColor: [100, 100, 100], fontSize: 8 },   // Village Tag
          5: { cellWidth: 38 }    // WhatsApp
        },
        didDrawCell: (data) => {
          if (data.section === 'body') {
            // رابط الواتساب - كولوم 5
            if (data.column.index === 5) {
              const phoneNumber = data.cell.raw
              if (phoneNumber) {
                const cleanNumber = String(phoneNumber).replace(/[^0-9]/g, '')
                const url = `https://wa.me/${cleanNumber}`
                doc.link(data.cell.x, data.cell.y, data.cell.width, data.cell.height, { url: url })
              }
            }
          }
        }
      })
      finalY = doc.lastAutoTable.finalY + 15
    }
  })
  doc.save(fileName)
}
const chunkMembers = (members) => {
  const result = []
  for (let i = 0; i < members.length; i += 2) {
    result.push([members[i], members[i + 1]])
  }
  return result
}
const topClans = cwlClans
const allMembers = ref([])
const loadingAll = ref(false)
const errorAll = ref(false)
// ✅ إحصائيات التاون
const townhallStats = computed(() => {
  const stats = {}
  for (const m of allMembers.value) {
    stats[m.townHallLevel] = (stats[m.townHallLevel] || 0) + 1
  }
  return Object.entries(stats)
    .map(([level, count]) => ({ level, count }))
    .sort((a, b) => b.level - a.level)
})
// ✅ ترتيب الأعضاء
const sortedMembers = computed(() => {
  return [...allMembers.value].sort((a, b) => b.townHallLevel - a.townHallLevel)
})
// ✅ تحميل جميع الكلانات مع كاش
// Members of all clans, cached in the browser. Any saved copy shows right away (no loading
// screen); when it is older than 2 minutes it is refreshed in the background. While the page is
// open it also refreshes itself every 2 minutes (only while the tab is visible) and as soon as
// the tab is shown again, so players who join or leave show up without reloading the page.
// The clans are fetched in parallel (the backend caches the Clash of Clans API for ~1 minute).
const MEMBERS_CACHE_KEY = "allMembersCache"
const MEMBERS_FRESH_MS = 2 * 60 * 1000
const MEMBERS_POLL_MS = 2 * 60 * 1000
const readMembersCache = () => {
  try { return JSON.parse(localStorage.getItem(MEMBERS_CACHE_KEY) || "null") } catch { return null }
}
let membersRequest = null // the running refresh, so two refreshes never overlap
const loadAllClans = async ({ force = false } = {}) => {
  if (membersRequest) return membersRequest
  errorAll.value = false
  const cached = readMembersCache()
  if (cached?.data?.length) {
    if (!allMembers.value.length) allMembers.value = cached.data
    if (!force && Date.now() - cached.timestamp < MEMBERS_FRESH_MS) return
  } else if (!allMembers.value.length) {
    loadingAll.value = true
  }
  membersRequest = fetchAllClans().finally(() => { membersRequest = null })
  return membersRequest
}
const fetchAllClans = async () => {
  try {
    const clans = await Promise.all(
      topClans.map((c) => axios.get(`/api/clan/${encodeURIComponent(c.tag)}`).then((res) => res.data))
    )
    const all = clans.flatMap((clan) =>
      clan.memberList.map((m) => ({ ...m, clan: { name: clan.name, tag: clan.tag } }))
    )
    allMembers.value = all
    try {
      localStorage.setItem(MEMBERS_CACHE_KEY, JSON.stringify({ data: all, timestamp: Date.now() }))
    } catch { /* storage full or blocked */ }
  } catch (err) {
    console.error(err)
    // Keep showing the saved copy if there is one
    if (!allMembers.value.length) errorAll.value = true
  } finally {
    loadingAll.value = false
  }
}
const getMembersByClan = (clanTag) => {
  return [...allMembers.value]
    .filter((m) => m.clan?.tag === clanTag)
    .sort((a, b) => b.townHallLevel - a.townHallLevel)
}
// Auto refresh: every 2 minutes while the tab is visible, and right away when it is shown again
const refreshIfVisible = () => { if (!document.hidden) loadAllClans({ force: true }) }
let pollTimer = null
onMounted(() => {
  loadAllClans()
  window.addEventListener("resize", updateColumnCount)
  document.addEventListener("visibilitychange", refreshIfVisible)
  pollTimer = setInterval(refreshIfVisible, MEMBERS_POLL_MS)
})
onUnmounted(() => {
  window.removeEventListener("resize", updateColumnCount)
  document.removeEventListener("visibilitychange", refreshIfVisible)
  clearInterval(pollTimer)
})
// Clan tables as masonry: same column count as the old grid (1 / md:2 / xl:3). Each clan, in
// order, goes to the shortest column so far (height ≈ its table rows), so the first row keeps the
// clans' order and a short table gets the next clan right under it instead of empty space.
const columnCount = () => (window.innerWidth >= 1280 ? 3 : window.innerWidth >= 768 ? 2 : 1)
const colCount = ref(columnCount())
const updateColumnCount = () => { colCount.value = columnCount() }
// Tables order on this page only: these first (Fiery, EGY, درع العراق, then Super under them),
// the other clans after them in their usual order
const TABLES_FIRST = ["#2PYCUY8RG", "#2LGV2CLQ2", "#QL92PVUC", "#2QGU09G0R"]
const rank = (c) => (TABLES_FIRST.includes(c.tag) ? TABLES_FIRST.indexOf(c.tag) : TABLES_FIRST.length)
const tablesClans = [...topClans].sort((a, b) => rank(a) - rank(b))
const clanColumns = computed(() => {
  const cols = Array.from({ length: colCount.value }, () => ({ clans: [], height: 0 }))
  for (const c of tablesClans) {
    const target = cols.reduce((min, col) => (col.height < min.height ? col : min))
    target.clans.push(c)
    target.height += 4 + Math.ceil(getMembersByClan(c.tag).length / 2) // 4 ≈ title + header rows
  }
  return cols.map((col) => col.clans)
})
// اللون النشط حالياً
const selectedColor = ref(null)
// ألوان اللاعبين (مفتاح = tag)
const playerColors = ref({})
// تعليم اللاعب بلون الكلان اللي اتوزع عليه (من constants/clans.js، فأي كلان جديد ياخد لونه لوحده)
const colorClasses = Object.fromEntries(cwlClans.map((c) => [c.cwl, c.tint]))
// أزرار اختيار اللون: كل لون = كلان مستهدف
const colorOptions = cwlClans.map((c) => ({ color: c.cwl, label: c.name, bg: c.bg, ring: c.ring }))
const colorOptionMap = Object.fromEntries(colorOptions.map((o) => [o.color, o]))
// مسح كل التوزيع
const clearColors = async () => {
  if (!Object.values(playerColors.value).some(Boolean)) return
  if (!(await confirmDelete('مسح توزيع كل اللاعبين؟', 'كل الألوان اللي اخترتها هتتشال'))) return
  playerColors.value = {}
  toast('اتمسح التوزيع')
}
// تعيين اللون للاعب
const assignColor = (tag) => {
  if (playerColors.value[tag] === selectedColor.value) {
    // لو اللاعب واخد نفس اللون اللي مختار → امسحه
    playerColors.value[tag] = null
  } else if (selectedColor.value) {
    // لو لون جديد → حط اللون
    playerColors.value[tag] = selectedColor.value
  }
}
// اختيار جميع أعضاء الكلان باللون المحدد
const selectAllClanMembers = (clanTag) => {
  if (!selectedColor.value) return
  const members = getMembersByClan(clanTag)
  members.forEach(member => {
    playerColors.value[member.tag] = selectedColor.value
  })
}
// computed لاعبين مختارين فقط
// نفس الـ computed
const selectedPlayers = computed(() => {
  // نجيب كل اللاعبين اللي ليهم لون (وليس null)
  const filtered = allMembers.value.filter(m => playerColors.value[m.tag] && playerColors.value[m.tag] !== null)
  // نجمعهم جروبات حسب اللون
  const grouped = {}
  filtered.forEach(m => {
    const color = playerColors.value[m.tag]
    if (!grouped[color]) grouped[color] = []
    grouped[color].push(m)
  })
  // نرتب كل جروب داخلياً
  Object.keys(grouped).forEach(color => {
    grouped[color].sort((a, b) => b.townHallLevel - a.townHallLevel)
  })
  return grouped
})
</script>
<style scoped>
.panel {
  background: #fff;
  border: 1px solid #f1f1f4;
  border-radius: 1rem;
  box-shadow: 0 1px 2px rgba(16, 24, 40, 0.04);
}
.btn-light {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.55rem 1rem;
  border-radius: 0.6rem;
  border: 1px solid #f1f1f4;
  background: #fff;
  font-size: 0.85rem;
  font-weight: 700;
  color: #1b1c31;
  transition: border-color 0.15s, background-color 0.15s;
}
.btn-light:hover {
  border-color: #e1e3ea;
  background: #f9f9f9;
}
</style>
