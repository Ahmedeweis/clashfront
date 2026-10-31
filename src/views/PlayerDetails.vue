<template>
  <div v-if="loading" class="p-6 text-center bg-gray-50 min-h-screen flex flex-col justify-center items-center">
    <div class="animate-spin w-10 h-10 border-4 border-[#DC2626] border-t-transparent rounded-full mx-auto"></div>
    <p class="mt-4 text-[#0F172A]/60">Loading player data...</p>
  </div>
  <div v-else-if="error" class="text-[#DC2626] p-6 text-center">
    ❌ Failed to load player data. Please check the tag and try again.
  </div>
  <div v-else class="p-4 space-y-8 bg-gray-50">
    <!-- Player Header -->
    <div class="mx-auto max-w-6xl rounded-2xl border border-[#f1f1f4] bg-white text-[#1b1c31] shadow-sm">
      <div class="flex flex-col gap-6 p-6 md:flex-row md:items-center md:p-8">
        <!-- Town Hall -->
        <div class="flex h-28 w-28 shrink-0 items-center justify-center self-center rounded-2xl bg-[#f9f9f9] md:self-auto">
          <img :src="getTownhallImage(player?.townHallLevel)" :alt="`TH${player?.townHallLevel}`" class="h-24 w-24 object-contain" />
        </div>

        <!-- Name, tag, chips -->
        <div class="min-w-0 flex-1 space-y-3 text-center md:text-start">
          <h1 class="break-words text-2xl font-extrabold md:text-3xl">{{ player?.name }}</h1>
          <div class="flex flex-wrap items-center justify-center gap-2 md:justify-start">
            <button type="button" title="Copy tag" @click="copyTag"
              class="inline-flex items-center gap-1.5 rounded-lg border border-[#f1f1f4] bg-[#f9f9f9] px-2.5 py-1 font-mono text-sm font-semibold text-[#DC2626] transition-colors hover:border-[#DC2626]/30">
              {{ player?.tag }}
              <svg v-if="!tagCopied" class="h-3.5 w-3.5 text-[#99a1b7]" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h10" />
              </svg>
              <svg v-else class="h-3.5 w-3.5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </button>
            <span class="rounded-lg bg-[#f9f9f9] px-2.5 py-1 text-sm font-medium text-[#78829d]">Level {{ player?.expLevel }}</span>
            <span class="rounded-lg bg-[#f9f9f9] px-2.5 py-1 text-sm font-medium text-[#78829d]">TH {{ player?.townHallLevel }}</span>
            <span v-if="player?.role" class="rounded-lg bg-[#f9f9f9] px-2.5 py-1 text-sm font-medium text-[#78829d]">{{ roleLabel }}</span>
            <router-link v-if="player?.clan" :to="{ name: 'Clan', query: { tag: player.clan.tag.replace('#', '') } }"
              class="inline-flex items-center gap-1.5 rounded-lg bg-[#f9f9f9] px-2.5 py-1 text-sm font-semibold text-[#4b5675] transition-colors hover:text-[#DC2626]">
              <img :src="player.clan.badgeUrls.small" alt="" class="h-5 w-5 object-contain" />
              {{ player.clan.name }}
            </router-link>
          </div>
        </div>

        <!-- League -->
        <div v-if="player?.leagueTier"
          class="flex shrink-0 items-center gap-3 self-center rounded-xl border border-[#f1f1f4] bg-[#f9f9f9] px-4 py-3 md:self-auto">
          <img :src="player.leagueTier.iconUrls.small" alt="" class="h-12 w-12 object-contain" />
          <div>
            <p class="text-xs font-medium text-[#99a1b7]">League</p>
            <p class="text-sm font-bold">{{ player.leagueTier.name }}</p>
          </div>
        </div>
      </div>

      <!-- Stats -->
      <div class="grid grid-cols-2 border-t border-[#f1f1f4] sm:grid-cols-3 md:grid-cols-6">
        <div v-for="stat in headerStats" :key="stat.label" class="px-5 py-4 text-center">
          <p class="text-xs font-medium text-[#99a1b7]">{{ stat.label }}</p>
          <p class="mt-0.5 text-xl font-extrabold">{{ stat.value }}</p>
        </div>
      </div>
    </div>
    <!-- Heroes with Equipment -->
    <div v-if="player?.heroes && player?.heroes.length" ref="equipmentSection"
      class="bg-white p-8 space-y-10 rounded-3xl border border-gray-200 shadow-md overflow-hidden relative">
      <div dir="rtl" class="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4">
        <h2 class="text-2xl font-extrabold text-[#1b1c31]">
          معدات اللاعب <span class="text-[#DC2626]">{{ player?.name }}</span>
        </h2>
        <!-- Hidden in the screenshot itself -->
        <button type="button" data-no-capture @click="downloadEquipmentScreenshot" :disabled="capturing"
          class="inline-flex items-center gap-2 rounded-lg border border-[#f1f1f4] bg-white px-3 py-2 text-sm font-bold text-[#1b1c31] transition-colors hover:border-[#e1e3ea] hover:bg-[#f9f9f9]">
          <svg class="h-4 w-4 text-[#DC2626]" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 9a2 2 0 0 1 2-2h1.5l1.5-2h8l1.5 2H19a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9z" />
            <circle cx="12" cy="13" r="3.5" />
          </svg>
          {{ capturing ? 'جارٍ التصوير...' : 'سكرين شوت' }}
        </button>
      </div>
      <div class="flex flex-wrap justify-center w-full gap-4">
        <div
          v-for="hero in [...player?.heroes].sort((a, b) => b.level - a.level).filter(h => h.name !== 'Battle Machine' && h.name !== 'Battle Copter')"
          :key="hero.name"
          class="relative bg-gray-50 border border-gray-200 rounded-3xl p-6 flex flex-col items-center shadow-sm hover:shadow-md hover:border-[#DC2626]/30 hover:scale-105 transition-all duration-300 transform">
          <!-- Hero Level Badge -->
          <span
            class="absolute top-3 left-3 bg-[#DC2626] text-white text-sm font-bold px-3 py-1 rounded-full shadow-md">
            Lvl {{ hero.level }} / {{ hero.maxLevel }}
          </span>
          <!-- Hero Image -->
          <img :src="heroesData[hero.name] || 'https://via.placeholder.com/128/cccccc/999999?text=?'" :alt="hero.name"
            class="w-36 h-36 object-contain mb-5 rounded-xl shadow-md transition-transform duration-300 hover:scale-110" />
          <!-- Hero Name -->
          <span class="font-extrabold text-xl text-center mb-6 text-[#0F172A]">{{ hero.name }}</span>
          <!-- Hero Equipment -->
          <div v-if="equipmentGroupedByHero[hero.name]" class="grid grid-cols-4 gap-4 w-full">
            <div v-for="eq in [...equipmentGroupedByHero[hero.name]].sort((a, b) => b.level - a.level)" :key="eq.name"
              class="relative flex flex-col items-center rounded-2xl p-2 group cursor-pointer transition-all duration-300 shadow-lg transform hover:-translate-y-1 hover:shadow-blue-400"
              :style="{
                background: eq.level === 0
                  ? 'linear-gradient(135deg, #d1d5db 0%, #9ca3af 100%)' // رصاصي فاتح
                  : eq.maxLevel <= 18
                    ? `linear-gradient(135deg, #60a5fa ${eq.level / eq.maxLevel * 100}%, #1e3a8a 100%)`
                    : `linear-gradient(135deg, #c084fc ${eq.level / eq.maxLevel * 100}%, #7e22ce 100%)`
              }">
              <!-- Level Badge -->
              <span class="absolute bottom-2 left-1 text-white text-[10px] font-bold px-1 py-[1px] rounded-[5px] shadow"
                :class="eq.level === eq.maxLevel ? 'bg-yellow-500 text-black' : 'bg-black text-white'">
                {{ eq.level }}
              </span>
              <!-- Equipment Image -->
              <img :src="getHeroEquipmentImageUrl(eq.name) || defaultEquipmentImage" :alt="eq.name"
                @error="handleImageError"
                class="w-12 h-12 object-cover rounded transition-transform duration-300 group-hover:scale-125"
                :class="{ 'opacity-90 grayscale': eq.level === 0 }" />
              <!-- Overlay Name + Tooltip -->
              <div
                class="absolute inset-0 bg-black bg-opacity-60 text-white text-[10px] font-bold flex flex-col items-center justify-center text-center rounded opacity-0 group-hover:opacity-100 transition-all duration-300">
                <span>{{ eq.name }}</span>
                <span class="text-[9px] opacity-80">Lvl {{ eq.level }} / {{ eq.maxLevel }}</span>
                <span class="text-[8px] opacity-60">{{ eq.village === 'home' ? 'Home' : 'Builder Base' }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- Troops, spells, pets... (one block for every category) -->
    <div class="mx-auto max-w-6xl space-y-6">
      <!-- Export all -->
      <div dir="rtl" class="flex flex-wrap items-center justify-between gap-3">
        <h2 class="text-xl font-extrabold text-[#1b1c31]">جيش اللاعب</h2>
        <button type="button" @click="downloadUnitsPdf(unitSections.map((s) => s.key))" :disabled="!!exporting"
          class="unit-btn">
          <img src="/pdf.svg" alt="" class="h-5 w-5" />
          {{ exporting === 'all' ? 'جارٍ التجهيز...' : 'تحميل الكل PDF' }}
        </button>
      </div>

      <section v-for="section in unitSections" :key="section.key" :ref="(el) => (sectionRefs[section.key] = el)"
        class="rounded-2xl border border-[#f1f1f4] bg-white p-5 shadow-sm md:p-6">
        <div dir="rtl" class="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#f1f1f4] pb-4">
          <div>
            <h3 class="text-lg font-extrabold text-[#1b1c31]">
              {{ section.icon }} {{ section.title }}
              <span class="text-[#DC2626]">· {{ player?.name }}</span>
            </h3>
            <p class="mt-0.5 text-sm text-[#78829d]">
              <template v-if="section.key === 'super'">مستواها بيتبع مستوى الجندي الأساسي</template>
              <template v-else-if="section.remaining">باقي {{ section.remaining }} ترقية</template>
              <template v-else>✅ كله ماكس</template>
            </p>
          </div>
          <div data-no-capture class="flex gap-2">
            <button type="button" @click="downloadSectionPng(section)" :disabled="!!exporting" class="unit-btn">
              <svg class="h-4 w-4 text-[#DC2626]" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3 9a2 2 0 0 1 2-2h1.5l1.5-2h8l1.5 2H19a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9z" />
                <circle cx="12" cy="13" r="3.5" />
              </svg>
              صورة
            </button>
            <button type="button" @click="downloadUnitsPdf([section.key])" :disabled="!!exporting" class="unit-btn">
              <img src="/pdf.svg" alt="" class="h-4 w-4" />
              {{ exporting === section.key ? '...' : 'PDF' }}
            </button>
          </div>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10 gap-3">
          <div v-for="unit in section.items" :key="unit.name"
            class="group relative bg-gray-50 border border-gray-200 rounded-xl p-2 shadow-sm hover:shadow-md hover:border-[#DC2626]/40 transition-all duration-300 transform hover:-translate-y-1 hover:scale-105">
            <div v-if="unit.active" class="absolute -top-1 -right-1 z-10">
              <span class="bg-[#DC2626] text-white text-[8px] font-black px-1 py-0.5 rounded-full shadow-md animate-pulse">ACTIVE</span>
            </div>
            <div class="absolute top-1 left-1 z-10">
              <span class="text-[9px] font-bold px-1.5 py-0.5 rounded shadow-sm"
                :class="unit.isMax ? 'bg-yellow-400 text-black' : 'bg-[#0F172A] text-white'">
                {{ unit.levelText }}
              </span>
            </div>
            <div class="flex justify-center items-center h-14 mb-1">
              <img :src="unit.image" :alt="unit.name"
                class="w-12 h-12 object-contain transition-transform duration-300 group-hover:scale-125 drop-shadow-md"
                :class="{ 'opacity-50 grayscale': unit.level === 0 }" />
            </div>
            <h3 class="text-center text-[#0F172A] font-bold text-[10px] mb-1 truncate group-hover:text-[#DC2626] transition-colors">
              {{ unit.name }}</h3>
            <div v-if="unit.maxLevel" class="w-full bg-gray-200 rounded-full h-1 overflow-hidden">
              <div class="h-full rounded-full transition-all duration-500"
                :class="unit.isMax ? 'bg-yellow-400' : 'bg-[#DC2626]'"
                :style="{ width: `${(unit.level / unit.maxLevel) * 100}%` }"></div>
            </div>
          </div>
        </div>
      </section>
    </div>
    <!-- Clan Info -->
    <div v-if="player?.clan"
      class="bg-white p-6 rounded-3xl shadow-md border border-gray-200 overflow-hidden group hover:border-[#DC2626]/30 transition">
      <div class="flex flex-col md:flex-row items-center gap-6">
        <!-- Clan Badge -->
        <div class="relative">
          <img :src="player?.clan.badgeUrls.large" alt="Clan Badge"
            class="w-28 h-28 object-contain hover:scale-110 transition-transform duration-300" />
        </div>
        <!-- Clan Info -->
        <div class="flex-1 text-center md:text-left">
          <h2 class="text-3xl md:text-4xl font-black mb-2 text-[#0F172A] uppercase tracking-wider">
            🏰 <span class="text-[#DC2626]">{{ player?.clan.name }}</span>
          </h2>
          <p
            class="text-sm font-mono text-gray-500 mb-4 bg-gray-100 inline-block px-3 py-1 rounded-full border border-gray-200">
            {{ player?.clan.tag }}</p>
          <div>
            <span class="bg-[#DC2626] px-6 py-2 rounded-xl text-white font-black text-lg shadow-sm">
              LEVEL {{ player?.clan.clanLevel }}
            </span>
          </div>
        </div>
      </div>
    </div>
    <!-- Town Hall & Builder Base -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <!-- Home Base -->
      <div class="bg-white p-6 rounded-3xl shadow-md border border-gray-200 group hover:border-[#DC2626]/30 transition">
        <h2
          class="text-2xl font-black mb-6 text-center text-[#0F172A] uppercase tracking-widest border-b border-gray-100 pb-3">
          🏡 <span class="text-[#DC2626]">Home Base</span>
        </h2>
        <div class="space-y-4">
          <!-- Town Hall -->
          <div class="bg-gray-50 rounded-xl p-4 border border-gray-200">
            <p class="text-gray-500 text-sm mb-1">Town Hall</p>
            <div class="flex items-center justify-between">
              <span class="text-[#0F172A] font-black text-2xl">Level {{ player?.townHallLevel }}</span>
              <span class="text-[#DC2626] text-sm font-bold">⚙️ Weapon: {{ player?.townHallWeaponLevel }}</span>
            </div>
          </div>
          <!-- League -->
          <div v-if="player?.league" class="bg-gray-50 rounded-xl p-4 border border-gray-200 flex items-center gap-4">
            <img :src="player?.league.iconUrls?.medium" alt="League" class="w-16 h-16 drop-shadow-lg" />
            <div class="flex-1">
              <p class="text-gray-500 text-sm">League</p>
              <p class="text-[#0F172A] font-bold text-lg">{{ player?.league.name }}</p>
            </div>
          </div>
        </div>
      </div>
      <!-- Builder Base -->
      <div class="bg-white p-6 rounded-3xl shadow-md border border-gray-200 group hover:border-[#DC2626]/30 transition">
        <h2
          class="text-2xl font-black mb-6 text-center text-[#0F172A] uppercase tracking-widest border-b border-gray-100 pb-3">
          🛠️ <span class="text-[#DC2626]">Builder Base</span>
        </h2>
        <div class="space-y-4">
          <!-- Builder Hall -->
          <div class="bg-gray-50 rounded-xl p-4 border border-gray-200">
            <p class="text-gray-500 text-sm mb-1">Builder Hall</p>
            <span class="text-[#0F172A] font-black text-2xl">Level {{ player?.builderHallLevel }}</span>
          </div>
          <!-- Trophies -->
          <div class="bg-gray-50 rounded-xl p-4 border border-gray-200">
            <p class="text-gray-500 text-sm mb-2">Trophies</p>
            <div class="flex items-center justify-between">
              <span class="text-[#0F172A] font-bold text-xl">🏆 {{ player?.builderBaseTrophies }}</span>
              <span class="text-[#DC2626] text-sm font-bold">Best: {{ player?.bestBuilderBaseTrophies }}</span>
            </div>
          </div>
          <!-- League -->
          <div v-if="player?.builderBaseLeague" class="bg-gray-50 rounded-xl p-4 border border-gray-200">
            <p class="text-gray-500 text-sm mb-1">League</p>
            <p class="text-[#0F172A] font-bold">{{ player?.builderBaseLeague.name }}</p>
          </div>
        </div>
      </div>
    </div>
    <!-- Legend Statistics -->
    <div v-if="player?.legendStatistics"
      class="bg-white p-6 rounded-3xl shadow-md border border-gray-200 border-l-4 border-l-[#DC2626] group hover:shadow-lg transition">
      <h2
        class="text-2xl font-black mb-6 text-center text-[#0F172A] uppercase tracking-widest border-b border-gray-100 pb-3">
        👑 <span class="text-[#DC2626]">Legend Statistics</span>
      </h2>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <!-- Current Trophies -->
        <div class="bg-gray-50 rounded-xl p-5 border border-gray-200 text-center">
          <p class="text-gray-500 text-sm mb-2">Current</p>
          <p class="text-[#0F172A] font-black text-3xl">{{ player?.legendStatistics.legendTrophies }}</p>
          <p class="text-[#DC2626] text-xs mt-1 font-semibold">Trophies</p>
        </div>
        <!-- Best Season -->
        <div v-if="player?.legendStatistics.bestSeason"
          class="bg-gray-50 rounded-xl p-5 border border-gray-200 text-center">
          <p class="text-gray-500 text-sm mb-2">Best Season</p>
          <p class="text-[#0F172A] font-black text-2xl">Rank #{{ player?.legendStatistics.bestSeason.rank }}</p>
          <p class="text-[#DC2626] text-xs mt-1 font-semibold">{{ player?.legendStatistics.bestSeason.trophies }}
            Trophies</p>
        </div>
        <!-- Best Builder -->
        <div v-if="player?.legendStatistics.bestBuilderBaseSeason"
          class="bg-gray-50 rounded-xl p-5 border border-gray-200 text-center">
          <p class="text-gray-500 text-sm mb-2">Best Builder</p>
          <p class="text-[#0F172A] font-black text-2xl">Rank #{{ player?.legendStatistics.bestBuilderBaseSeason.rank }}
          </p>
          <p class="text-[#DC2626] text-xs mt-1 font-semibold">{{ player?.legendStatistics.bestBuilderBaseSeason.trophies
          }} Trophies</p>
        </div>
      </div>
    </div>
    <!-- Role & Achievements -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <!-- Profile -->
      <div class="bg-white p-6 rounded-3xl shadow-md border border-gray-200 group hover:border-[#DC2626]/30 transition">
        <h2
          class="text-2xl font-black mb-6 text-center text-[#0F172A] uppercase tracking-widest border-b border-gray-100 pb-3">
          👤 <span class="text-[#DC2626]">Profile</span>
        </h2>
        <div class="space-y-3">
          <div class="bg-gray-50 rounded-xl p-4 border border-gray-200 flex justify-between items-center">
            <span class="text-gray-500">Role</span>
            <span class="text-[#0F172A] font-bold capitalize">{{ player?.role }}</span>
          </div>
          <div class="bg-gray-50 rounded-xl p-4 border border-gray-200 flex justify-between items-center">
            <span class="text-gray-500">War Preference</span>
            <span class="text-[#0F172A] font-bold">{{ player?.warPreference === 'in' ? '⚔️ Fights' : '🛡️ Skips'
            }}</span>
          </div>
          <div class="bg-gray-50 rounded-xl p-4 border border-gray-200">
            <p class="text-gray-500 text-sm mb-2">Donations</p>
            <div class="flex justify-between items-center">
              <span class="text-[#0F172A] font-bold text-lg">↑ {{ player?.donations }}</span>
              <span class="text-[#DC2626] font-bold text-lg">↓ {{ player?.donationsReceived }}</span>
            </div>
          </div>
          <div class="bg-gray-50 rounded-xl p-4 border border-gray-200 flex justify-between items-center">
            <span class="text-gray-500">Clan Capital</span>
            <span class="text-[#DC2626] font-bold text-lg">{{ formatNumber(player?.clanCapitalContributions) }}</span>
          </div>
        </div>
      </div>
      <!-- Achievements -->
      <div class="bg-white p-6 rounded-3xl shadow-md border border-gray-200 group hover:border-[#DC2626]/30 transition">
        <h2
          class="text-2xl font-black mb-6 text-center text-[#0F172A] uppercase tracking-widest border-b border-gray-100 pb-3">
          🏆 <span class="text-[#DC2626]">Achievements</span>
        </h2>
        <div class="space-y-4">
          <div class="bg-gray-50 rounded-xl p-6 border border-gray-200 text-center">
            <p class="text-gray-500 text-sm mb-2">Total Achievements</p>
            <p class="text-[#0F172A] font-black text-5xl">{{ player?.achievements?.length }}</p>
          </div>
          <div class="bg-gray-50 rounded-xl p-6 border border-gray-200 text-center">
            <p class="text-gray-500 text-sm mb-2">Stars Earned</p>
            <p class="text-[#DC2626] font-black text-5xl">⭐ {{player?.achievements?.reduce((sum, a) => sum + a.stars, 0)
            }}</p>
          </div>
        </div>
      </div>
    </div>
  <!-- Labels -->
  <div v-if="player?.labels && player?.labels.length > 0"
    class="bg-white p-6 rounded-3xl shadow-md border border-gray-200">
    <h2 class="text-2xl font-black mb-6 text-center text-[#0F172A] border-b border-gray-100 pb-3">
      🏷️ <span class="text-[#DC2626]">Labels</span>
    </h2>
    <div class="flex flex-wrap justify-center gap-3">
      <div v-for="label in player?.labels" :key="label.id"
        class="group flex items-center gap-3 px-4 py-2 bg-gray-50 border border-gray-200 rounded-2xl hover:scale-110 hover:border-[#DC2626]/40 transition-all duration-300 hover:shadow-sm">
        <img :src="label.iconUrls.small" class="w-8 h-8 drop-shadow group-hover:rotate-12 transition-transform"
          :alt="label.name" />
        <span class="text-[#0F172A] font-bold text-sm">{{ label.name }}</span>
      </div>
    </div>
  </div>
  <!-- Player House -->
  <div v-if="player?.playerHouse" class="bg-white p-6 rounded-3xl shadow-md border border-gray-200">
    <h2 class="text-2xl font-black mb-6 text-center text-[#0F172A] border-b border-gray-100 pb-3">
      🏠 <span class="text-[#DC2626]">Player House</span>
    </h2>
    <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
      <div v-for="elem in player?.playerHouse.elements" :key="elem.type"
        class="bg-gray-50 rounded-xl p-4 border border-gray-200 flex flex-col items-center">
        <p class="text-gray-500 text-xs uppercase tracking-widest mb-1">{{ elem.type }}</p>
        <p class="text-[#0F172A] font-black text-xl">#{{ elem.id }}</p>
      </div>
    </div>
  </div>
  </div>
</template>
<script setup>
import { ref, onMounted, computed } from 'vue'
import { getHeroEquipmentImageUrl } from '../utils/heroEquipmentImages'
import { getTownhallImage } from '../utils/townhall'
import { toPng } from 'html-to-image'
import jsPDF from 'jspdf'
import { heroEquipmentByHero } from '../utils/heroEquipmentByHero'
import { heroesData } from '../utils/heroesData'
import { getTroopImageUrl } from "../utils/troopsImage";
import { getSpellImageUrl } from "../utils/SpellImage";
console.log(heroesData["Barbarian King"])
import { useRoute } from 'vue-router'
import axios from 'axios'
import { getPlayer } from '../utils/apiService'   // 👈 هنا نستدعيه من الـ service
const formatNumber = (num) => {
  if (num >= 1e6) return (num / 1e6).toFixed(1) + 'M'
  if (num >= 1e3) return (num / 1e3).toFixed(1) + 'K'
  return num
}
const route = useRoute()
const tag = route.params.tag   // 👈 ده اللي جايلك من الـ router
const player = ref(null)
const loading = ref(true)
const error = ref(false)
// Header: role label, stats row, copy tag
const ROLE_LABELS = { leader: 'Leader', coLeader: 'Co-Leader', admin: 'Elder', member: 'Member' }
const roleLabel = computed(() => ROLE_LABELS[player.value?.role] ?? player.value?.role)
const headerStats = computed(() => [
  { label: 'Trophies', value: player.value?.trophies ?? 0 },
  { label: 'Best Trophies', value: player.value?.bestTrophies ?? 0 },
  { label: 'War Stars', value: player.value?.warStars ?? 0 },
  { label: 'Attack Wins', value: player.value?.attackWins ?? 0 },
  { label: 'Donations', value: player.value?.donations ?? 0 },
  { label: 'Received', value: player.value?.donationsReceived ?? 0 },
])
// ---- Troops / spells / pets sections ----
// Super troops have no own upgrades: the API reports level 1, the real strength follows the base troop
const SUPER_BASE = {
  'Super Barbarian': 'Barbarian', 'Super Archer': 'Archer', 'Super Giant': 'Giant', 'Sneaky Goblin': 'Goblin',
  'Super Wall Breaker': 'Wall Breaker', 'Rocket Balloon': 'Balloon', 'Super Wizard': 'Wizard',
  'Super Dragon': 'Dragon', 'Inferno Dragon': 'Baby Dragon', 'Super Minion': 'Minion',
  'Super Valkyrie': 'Valkyrie', 'Super Witch': 'Witch', 'Ice Hound': 'Lava Hound', 'Super Bowler': 'Bowler',
  'Super Miner': 'Miner', 'Super Hog Rider': 'Hog Rider', 'Super Yeti': 'Yeti',
}
// Shown when a unit has no image in the project yet
const UNIT_PLACEHOLDER = '/unit-placeholder.svg'
const troopImage = (name) => getTroopImageUrl(name) || UNIT_PLACEHOLDER
const spellImage = (name) => getSpellImageUrl(name) || UNIT_PLACEHOLDER
const toUnit = (item, image) => ({
  name: item.name,
  level: item.level,
  maxLevel: item.maxLevel,
  levelText: `${item.level}/${item.maxLevel}`,
  isMax: item.level === item.maxLevel,
  image,
})
const unitSections = computed(() => {
  const troops = player.value?.troops ?? []
  const spells = player.value?.spells ?? []
  const byName = Object.fromEntries(troops.map((t) => [t.name, t]))
  const homeTroops = troops.filter((t) => t.village === 'home' && !isSuperTroop(t.name) && !isSiegeMachine(t.name) && !isHeroPet(t.name))

  const sections = [
    { key: 'home', icon: '⚔️', title: 'Home Village Troops', items: homeTroops.map((t) => toUnit(t, troopImage(t.name))) },
    { key: 'spells', icon: '🔮', title: 'Spells', items: spells.filter((s) => s.village === 'home').map((s) => toUnit(s, spellImage(s.name))) },
    {
      key: 'super', icon: '⭐', title: 'Super Troops',
      items: troops.filter((t) => isSuperTroop(t.name)).map((t) => {
        const base = byName[SUPER_BASE[t.name]]
        return {
          name: t.name,
          level: base?.level ?? 1,
          maxLevel: base?.maxLevel ?? 0,
          levelText: base ? `${base.level}/${base.maxLevel}` : '—',
          isMax: !!base && base.level === base.maxLevel,
          active: !!t.superTroopIsActive,
          image: troopImage(t.name),
        }
      }),
    },
    { key: 'siege', icon: '🏗️', title: 'Siege Machines', items: troops.filter((t) => isSiegeMachine(t.name)).map((t) => toUnit(t, troopImage(t.name))) },
    { key: 'pets', icon: '🐾', title: 'Hero Pets', items: troops.filter((t) => isHeroPet(t.name)).map((t) => toUnit(t, troopImage(t.name))) },
    { key: 'builder', icon: '🛠️', title: 'Builder Base Troops', items: troops.filter((t) => t.village === 'builderBase').map((t) => toUnit(t, troopImage(t.name))) },
    { key: 'builderSpells', icon: '🔮', title: 'Builder Base Spells', items: spells.filter((s) => s.village === 'builderBase').map((s) => toUnit(s, spellImage(s.name))) },
  ]
  return sections
    .filter((s) => s.items.length)
    .map((s) => ({
      ...s,
      remaining: s.key === 'super' ? 0 : s.items.reduce((sum, u) => sum + (u.maxLevel - u.level), 0),
    }))
})

// ---- Screenshots & PDF ----
const sectionRefs = {}
const exporting = ref(null)
const captureNode = (node) =>
  toPng(node, {
    pixelRatio: 2,
    backgroundColor: '#ffffff',
    // Transparent pixel for any image that fails to load, instead of aborting the capture
    imagePlaceholder: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
    filter: (el) => !el.dataset?.hasOwnProperty('noCapture'),
  })
const downloadDataUrl = (dataUrl, fileName) => {
  const link = document.createElement('a')
  link.download = fileName
  link.href = dataUrl
  link.click()
}
const downloadSectionPng = async (section) => {
  exporting.value = section.key
  try {
    downloadDataUrl(await captureNode(sectionRefs[section.key]), `${player.value.name}-${section.key}.png`)
  } catch (err) {
    console.error('Screenshot failed:', err)
  } finally {
    exporting.value = null
  }
}
const imageSize = (dataUrl) =>
  new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve({ width: img.width, height: img.height })
    img.src = dataUrl
  })
// One section per page, scaled to fit an A4 landscape page
const downloadUnitsPdf = async (keys) => {
  exporting.value = keys.length > 1 ? 'all' : keys[0]
  try {
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
    const pageW = doc.internal.pageSize.getWidth()
    const pageH = doc.internal.pageSize.getHeight()
    const margin = 8
    for (const [i, key] of keys.entries()) {
      const node = sectionRefs[key]
      if (!node) continue
      const dataUrl = await captureNode(node)
      const { width, height } = await imageSize(dataUrl)
      const scale = Math.min((pageW - margin * 2) / width, (pageH - margin * 2) / height)
      const w = width * scale
      const h = height * scale
      if (i > 0) doc.addPage()
      doc.addImage(dataUrl, 'PNG', (pageW - w) / 2, margin, w, h)
    }
    const suffix = keys.length > 1 ? 'army' : keys[0]
    doc.save(`${player.value.name}-${suffix}.pdf`)
  } catch (err) {
    console.error('PDF export failed:', err)
  } finally {
    exporting.value = null
  }
}
// Screenshot of the equipment section as a PNG download
const equipmentSection = ref(null)
const capturing = ref(false)
const downloadEquipmentScreenshot = async () => {
  if (!equipmentSection.value || capturing.value) return
  capturing.value = true
  try {
    downloadDataUrl(await captureNode(equipmentSection.value), `${player.value.name}-equipment.png`)
  } catch (err) {
    console.error('Screenshot failed:', err)
  } finally {
    capturing.value = false
  }
}
const tagCopied = ref(false)
const copyTag = async () => {
  await navigator.clipboard.writeText(player.value.tag)
  tagCopied.value = true
  setTimeout(() => (tagCopied.value = false), 1500)
}
onMounted(async () => {
  try {
    const res = await getPlayer(tag)   // 👈 بدل axios المباشر
    player.value = res.data
  } catch (err) {
    console.error('Error loading player:', err)
    error.value = true
  } finally {
    loading.value = false
  }
})
const props = defineProps({
  player: Object,
})
const defaultEquipmentImage = "data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100%25' height='100%25' viewBox='0 0 48 48'%3E%3Crect width='48' height='48' fill='%23374151' rx='8'/%3E%3Ctext x='50%25' y='50%25' font-family='sans-serif' font-size='24' fill='%239CA3AF' dy='.3em' text-anchor='middle'%3E?%3C/text%3E%3C/svg%3E";
const handleImageError = (event) => {
  event.target.src = defaultEquipmentImage
}
const getRemainingUpgrades = (items) => {
  if (!items) return 0;
  return items.reduce((sum, item) => sum + (item.maxLevel - item.level), 0);
};
// Categories classification
const isSuperTroop = (name) => {
  const superTroops = [
    "Super Barbarian", "Super Archer", "Super Giant", "Sneaky Goblin", "Super Wall Breaker",
    "Rocket Balloon", "Super Wizard", "Super Dragon", "Inferno Dragon", "Super Minion",
    "Super Valkyrie", "Super Witch", "Ice Hound", "Super Bowler", "Super Miner",
    "Super Hog Rider", "Super Yeti"
  ];
  return superTroops.includes(name);
};
const isSiegeMachine = (name) => {
  const siegeMachines = [
    "Wall Wrecker", "Battle Blimp", "Stone Slammer", "Siege Barracks",
    "Log Launcher", "Flame Flinger", "Battle Drill", "Troop Launcher", "Sky Wagon"
  ];
  return siegeMachines.includes(name);
};
// أضف هذا السطر هنا:
const siegeMachines = computed(() =>
  (player?.value?.troops ?? []).filter(t => isSiegeMachine(t.name))
);
const isHeroPet = (name) => {
  const heroPets = [
    "L.A.S.S.I", "Electro Owl", "Mighty Yak", "Unicorn", "Frosty", "Diggy",
    "Poison Lizard", "Phoenix", "Spirit Fox", "Angry Jelly", "Sneezy", "Greedy Raven"
  ];
  return heroPets.includes(name);
};
// تجهيز المعدات مقسمة حسب الأبطال
const equipmentGroupedByHero = computed(() => {
  if (!player?.value?.heroEquipment) return {}
  const result = {}
  for (const hero in heroEquipmentByHero) {
    // قائمة كل المعدات الخاصة بالبطل
    result[hero] = heroEquipmentByHero[hero].map(eqName => {
      // دور على العدة في بيانات اللاعب
      const found = player?.value.heroEquipment.find(e => e.name === eqName)
      if (found) {
        return found // لو موجودة، رجعها زي ما هي
      }
      // لو مش موجودة، رجع object افتراضي
      return {
        name: eqName,
        level: 0,
        maxLevel: 27,
        village: "home"
      }
    })
  }
  return result
})
// onMounted(async () => {
//   try {
//     const res = await axios.get(`/api/player/${tag}`)
//     player?.value = res.data
//     const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(res.data, null, 2))
//     const downloadAnchor = document.createElement("a")
//     downloadAnchor.setAttribute("href", dataStr)
//     downloadAnchor.setAttribute("download", "player?.json")
//     document.body.appendChild(downloadAnchor)
//     downloadAnchor.click()
//     downloadAnchor.remove()
//   } catch (err) {
//     console.error("Error loading player:", err)
//     error.value = true
//   } finally {
//     loading.value = false
//   }
// })
// --------------------------------------
// const equipments = ref([])
// const heroes = ref([])
// onMounted(async () => {
//   try {
//     const res = await axios.get(`/api/player/${tag}`)
//     heroes.value = res.data.heroes || []
//   } catch (err) {
//     console.error("Error fetching heroes:", err)
//     error.value = true
//   } finally {
//     loading.value = false
//   }
// })
// const imageError = (event) => {
//   event.target.src = "https://via.placeholder.com/64/cccccc/999999?text=?"
// }
</script>
<style scoped>
.animate-spin {
  animation: spin 1s linear infinite;
}
@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
@keyframes gradient-x {
  0%,
  100% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
}
.animate-gradient-x {
  background-size: 200% 200%;
  animation: gradient-x 8s ease infinite;
}
.unit-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.45rem 0.8rem;
  border-radius: 0.6rem;
  border: 1px solid #f1f1f4;
  background: #fff;
  font-size: 0.8rem;
  font-weight: 700;
  color: #1b1c31;
  transition: border-color 0.15s, background-color 0.15s;
}
.unit-btn:hover {
  border-color: #e1e3ea;
  background: #f9f9f9;
}
</style>