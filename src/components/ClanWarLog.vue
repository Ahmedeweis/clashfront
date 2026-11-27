<template>
    <div dir="rtl" class="war-log rounded-2xl p-4 md:p-6">
        <h2 class="game-title mb-6 text-center text-3xl font-black">⚔️ سجل الحروب</h2>

        <div v-if="loading" class="flex justify-center p-8">
            <div class="h-12 w-12 animate-spin rounded-full border-4 border-[#e2cfa8] border-t-[#c9822b]"></div>
        </div>

        <div v-else-if="error === 'private'" class="game-panel flex flex-col items-center justify-center p-8 text-center">
            <div class="mb-3 text-5xl">🔒</div>
            <h3 class="mb-2 text-xl font-black text-[#b4321f]">سجل الحروب خاص</h3>
            <p class="text-[#7a5b3a]">قام هذا الكلان بإخفاء سجل حروبه ولا يمكن عرضه للعامة.</p>
        </div>

        <div v-else-if="error" class="game-panel p-4 text-center font-bold text-[#b4321f]">
            {{ error }}
        </div>

        <div v-else class="space-y-4">
            <div v-for="(war, index) in warLog" :key="index" class="war-card" :class="resultStyle(war.result).card">
                <!-- Top bar: result + date + size -->
                <div class="mb-3 flex items-center justify-between gap-2">
                    <span class="result-badge" :class="resultStyle(war.result).badge">
                        {{ resultStyle(war.result).label }}
                    </span>
                    <span class="text-xs font-bold text-[#7a5b3a]">
                        {{ formatDate(war.endTime) }} · {{ war.teamSize }} ضد {{ war.teamSize }}
                    </span>
                </div>

                <div class="grid grid-cols-[1fr_auto_1fr] items-center gap-3 md:gap-6">
                    <!-- Our clan -->
                    <div class="flex min-w-0 items-center gap-3">
                        <img :src="war.clan.badgeUrls?.small" alt="" class="h-12 w-12 shrink-0 object-contain drop-shadow md:h-16 md:w-16" />
                        <div class="min-w-0 flex-1">
                            <div class="truncate text-base font-black text-[#3f2b1d] md:text-lg">{{ war.clan.name }}</div>
                            <div dir="ltr" class="text-end font-mono text-[11px] text-[#9c7b56]">{{ war.clan.tag }}</div>
                            <div class="destruction mt-1.5"><span :style="{ width: `${war.clan.destructionPercentage ?? 0}%` }"></span></div>
                            <div class="mt-0.5 text-[11px] font-bold text-[#7a5b3a]">💥 {{ formatPct(war.clan.destructionPercentage) }}</div>
                        </div>
                    </div>

                    <!-- Stars -->
                    <div class="flex flex-col items-center">
                        <div class="flex items-center gap-2 md:gap-3">
                            <span class="stars">⭐ {{ war.clan.stars ?? 0 }}</span>
                            <span class="text-sm font-black text-[#b79b74]">-</span>
                            <span class="stars">{{ war.opponent?.stars ?? 0 }} ⭐</span>
                        </div>
                        <span class="mt-1 text-xs font-black text-[#b79b74]">ضد</span>
                    </div>

                    <!-- Opponent -->
                    <div class="flex min-w-0 items-center gap-3">
                        <div class="min-w-0 flex-1 text-end">
                            <div class="truncate text-base font-black text-[#3f2b1d] md:text-lg">{{ war.opponent?.name || 'دوري حروب الكلانات' }}</div>
                            <div dir="ltr" class="text-start font-mono text-[11px] text-[#9c7b56]">{{ war.opponent?.tag }}</div>
                            <div class="destruction enemy mt-1.5"><span :style="{ width: `${war.opponent?.destructionPercentage ?? 0}%` }"></span></div>
                            <div class="mt-0.5 text-[11px] font-bold text-[#7a5b3a]">💥 {{ formatPct(war.opponent?.destructionPercentage) }}</div>
                        </div>
                        <img v-if="war.opponent?.badgeUrls" :src="war.opponent.badgeUrls.small" alt="" class="h-12 w-12 shrink-0 object-contain drop-shadow md:h-16 md:w-16" />
                    </div>
                </div>
            </div>

            <div v-if="warLog.length === 0" class="game-panel py-8 text-center font-bold text-[#7a5b3a]">
                لا يوجد سجلات متاحة حاليا
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import { getClanWarLog } from '../utils/apiService';

const props = defineProps({
    clanTag: {
        type: String,
        required: true
    }
});

const warLog = ref([]);
const loading = ref(true);
const error = ref(null);

const fetchWarLog = async () => {
    if (!props.clanTag) return;

    loading.value = true;
    error.value = null;
    try {
        const response = await getClanWarLog(props.clanTag, { limit: 15 });
        // API response structure: { items: [...] } or just array if direct from my controller but standard api returns { items: [] }
        // My controller returns res.json(data), and data comes from fetchData which returns axios data.
        // Standard COC API returns { items: [...] }
        warLog.value = response.data.items || response.data;
    } catch (err) {
        console.error("Failed to fetch war log:", err);
        if (err.response && err.response.status === 403) {
            error.value = "private";
        } else {
            error.value = "فشل في جلب سجل الحروب";
        }
    } finally {
        loading.value = false;
    }
};

onMounted(() => {
    fetchWarLog();
});

watch(() => props.clanTag, () => {
    fetchWarLog();
});

const formatDate = (dateString) => {
    if (!dateString) return '';
    // COC API format: 20260125T141147.000Z
    // We need to parse this manually or use a library. 
    // Standard simple parsing:
    const year = dateString.substring(0, 4);
    const month = dateString.substring(4, 6);
    const day = dateString.substring(6, 8);
    return `${year}/${month}/${day}`;
};

const formatPct = (value) => `${(value ?? 0).toFixed(1)}%`;

// Card + badge colors per war result (CWL entries come with result = null)
const RESULT_STYLES = {
    win: { card: 'is-win', badge: 'badge-win', label: 'انتصار' },
    lose: { card: 'is-lose', badge: 'badge-lose', label: 'خسارة' },
    tie: { card: 'is-tie', badge: 'badge-tie', label: 'تعادل' },
};
const resultStyle = (result) => RESULT_STYLES[result] || { card: 'is-tie', badge: 'badge-tie', label: 'دوري' };
</script>

<style scoped>
/* Parchment panel, like the in-game war log */
.war-log {
    background: #f7ecd6;
    border: 3px solid #e2cfa8;
    box-shadow: inset 0 2px 0 #fff8ea, 0 4px 0 #d6bd8f;
}
.game-title {
    color: #fff;
    -webkit-text-stroke: 1.5px #3f2b1d;
    paint-order: stroke fill;
    text-shadow: 0 3px 0 #3f2b1d;
    letter-spacing: 0.5px;
}
.game-panel {
    background: #fffaf0;
    border: 2px solid #e8d7b4;
    border-radius: 1rem;
}

/* War cards: light tint per result + chunky 3D bottom edge */
.war-card {
    border-radius: 1rem;
    border: 2px solid;
    padding: 0.85rem 1rem;
    transition: transform 0.15s, box-shadow 0.15s;
}
.war-card:hover {
    transform: translateY(-2px);
}
.is-win {
    background: #eaf7dc;
    border-color: #a6d67f;
    box-shadow: 0 4px 0 #8cc265;
}
.is-lose {
    background: #fde7e1;
    border-color: #f0a898;
    box-shadow: 0 4px 0 #e0816d;
}
.is-tie {
    background: #f1f2f5;
    border-color: #c9ced8;
    box-shadow: 0 4px 0 #aab2c0;
}

/* Result badge, game-button style */
.result-badge {
    display: inline-block;
    padding: 0.2rem 0.9rem;
    border-radius: 0.6rem;
    font-size: 0.8rem;
    font-weight: 900;
    color: #fff;
    text-shadow: 0 1px 0 rgba(0, 0, 0, 0.35);
}
.badge-win {
    background: #5fb53a;
    box-shadow: 0 3px 0 #3d8a22;
}
.badge-lose {
    background: #e2533c;
    box-shadow: 0 3px 0 #a93522;
}
.badge-tie {
    background: #8a94a6;
    box-shadow: 0 3px 0 #626b7c;
}

.stars {
    font-size: 1.35rem;
    font-weight: 900;
    color: #3f2b1d;
    white-space: nowrap;
}

/* Destruction bar */
.destruction {
    height: 0.45rem;
    border-radius: 999px;
    background: rgba(63, 43, 29, 0.12);
    overflow: hidden;
}
.destruction span {
    display: block;
    height: 100%;
    border-radius: 999px;
    background: #f5b82e;
}
.destruction.enemy span {
    margin-inline-start: auto;
    background: #e2533c;
}
</style>
