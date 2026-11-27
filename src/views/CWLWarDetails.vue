<template>
  <div class="min-h-screen px-4 py-8">
    <div class="mx-auto max-w-7xl">
      <!-- Loading State -->
      <div v-if="loading" class="text-center py-20">
        <div class="inline-block animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-royal-500"></div>
        <p class="text-ink text-xl mt-4 font-bold">⏳ جاري تحميل تفاصيل الحرب...</p>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="max-w-2xl mx-auto">
        <div class="rounded-xl border-2 border-red-200 bg-red-50 p-8 text-center">
          <p class="text-red-700 text-2xl font-bold mb-4">❌ {{ errorMessage || 'حدث خطأ أثناء تحميل بيانات الحرب' }}</p>
          <button @click="$router.back()"
            class="btn-blue px-6 py-3">
            ← العودة
          </button>
        </div>
      </div>

      <!-- War Data -->
      <div v-else-if="war" class="space-y-6">
        <!-- Header -->
        <!-- <div
          class="bg-gradient-to-r from-yellow-600 to-orange-600 rounded-2xl p-6 shadow-2xl border-4 border-yellow-400">
          <div class="text-center">
            <h1 class="text-3xl md:text-4xl font-black text-white mb-3"
              style="text-shadow: 3px 3px 6px rgba(0,0,0,0.8)">
              🛡️ {{ war.clan.name }} <span class="text-yellow-200">ضد</span> {{ war.opponent.name }} ⚔️
            </h1>
            <div class="flex flex-wrap justify-center gap-4 text-white text-sm md:text-base">
              <span class="bg-black bg-opacity-30 px-4 py-2 rounded-full">📅 {{ formatTime(war.startTime) }}</span>
              <span class="bg-black bg-opacity-30 px-4 py-2 rounded-full">🔚 {{ formatTime(war.endTime) }}</span>
              <span class="bg-black bg-opacity-30 px-4 py-2 rounded-full font-bold">
                🔁 {{ warStateLabel(war.state) }}
              </span>
            </div>
          </div>
        </div> -->


        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div
            class="card-game border-t-4 !border-t-royal-500 p-6 transition-transform hover:-translate-y-0.5">
            <div class="flex items-center gap-4 mb-4">
              <div class="relative">
                <img :src="war.clan.badgeUrls.large" alt="شعار الكلان"
                  class="w-20 h-20 rounded-full border-4 border-gold-400 bg-white shadow-md" />
                <span
                  class="absolute -bottom-2 -right-2 bg-royal-600 text-white text-xs font-bold px-2 py-1 rounded-full border-2 border-white">مستوى {{
                    war.clan.clanLevel }}</span>
              </div>
              <div>
                <h2 class="text-2xl font-black text-ink">{{ war.clan.name }}</h2>
                <p dir="ltr" class="text-end text-sm text-royal-600 font-mono mt-1">{{ war.clan.tag }}</p>
              </div>
            </div>
            <div class="space-y-3">
              <div class="bg-[#eef6ff] rounded-lg p-4">
                <p class="text-ink-soft text-sm mb-1">⭐ النجوم</p>
                <p class="text-ink text-3xl font-black">{{ war.clan.stars }}</p>
              </div>
              <div class="bg-[#eef6ff] rounded-lg p-4">
                <p class="text-ink-soft text-sm mb-1">💥 نسبة التدمير</p>
                <p class="text-ink text-3xl font-black">{{ war.clan.destructionPercentage.toFixed(2) }}%</p>
              </div>
              <div class="bg-[#eef6ff] rounded-lg p-4">
                <p class="text-ink-soft text-sm mb-1">🎯 عدد الهجمات</p>
                <p class="text-ink text-3xl font-black">{{ totalClanAttacks }}</p>
              </div>
            </div>
          </div>

          <div
            class="card-game border-t-4 !border-t-red-500 p-6 transition-transform hover:-translate-y-0.5">
            <div class="flex items-center gap-4 mb-4">
              <div class="relative">
                <img :src="war.opponent.badgeUrls.large" alt="شعار الخصم"
                  class="w-20 h-20 rounded-full border-4 border-gold-400 bg-white shadow-md" />
                <span
                  class="absolute -bottom-2 -right-2 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded-full border-2 border-white">مستوى {{
                    war.opponent.clanLevel }}</span>
              </div>
              <div>
                <h2 class="text-2xl font-black text-ink">{{ war.opponent.name }}</h2>
                <p dir="ltr" class="text-end text-sm text-red-600 font-mono mt-1">{{ war.opponent.tag }}</p>
              </div>
            </div>
            <div class="space-y-3">
              <div class="bg-red-50 rounded-lg p-4">
                <p class="text-ink-soft text-sm mb-1">⭐ النجوم</p>
                <p class="text-ink text-3xl font-black">{{ war.opponent.stars }}</p>
              </div>
              <div class="bg-red-50 rounded-lg p-4">
                <p class="text-ink-soft text-sm mb-1">💥 نسبة التدمير</p>
                <p class="text-ink text-3xl font-black">{{ war.opponent.destructionPercentage.toFixed(2) }}%</p>
              </div>
              <div class="bg-red-50 rounded-lg p-4">
                <p class="text-ink-soft text-sm mb-1">🎯 عدد الهجمات</p>
                <p class="text-ink text-3xl font-black">{{ totalOpponentAttacks }}</p>
              </div>
            </div>
          </div>
        </div>



        <!-- Player lists: closed by default, the title opens the whole list -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <details class="group card-game border-t-4 !border-t-royal-500 p-6">
            <summary class="flex cursor-pointer list-none items-center justify-between gap-2 [&::-webkit-details-marker]:hidden">
              <h3 class="text-2xl font-black text-royal-600 flex items-center gap-2">
                <span>👑</span> لاعبي القبيلة
                <span class="text-sm font-bold text-ink-soft">({{ war.clan.members.length }})</span>
              </h3>
              <svg class="h-6 w-6 shrink-0 text-royal-600 transition-transform duration-200 group-open:rotate-180" fill="none"
                viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </summary>
            <div class="mt-6 space-y-3 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
              <div v-for="member in war.clan.members" :key="member.tag"
                class="bg-[#f7fbff] rounded-xl p-4 border-2 border-sky-line hover:border-gold-400 transition-all">
                <div class="flex justify-between items-start mb-3">
                  <div class="flex-1">
                    <h4 class="font-bold text-ink text-lg">{{ member.name }}</h4>
                    <div class="flex items-center gap-2 mt-1">
                      <img :src="getTownhallImage(member.townhallLevel)" class="w-8 h-8 object-contain"
                        :title="'Town Hall ' + member.townhallLevel" />
                      <p
                        class="text-xl font-black text-white bg-royal-600 px-3 py-1 rounded-lg shadow-md border border-royal-400 transform -skew-x-12">
                        <span class="transform skew-x-12 inline-block">#{{ member.mapPosition }}</span>
                      </p>
                    </div>
                  </div>
                  <div class="text-right">
                    <span class="bg-gold-300 text-gold-ink border border-gold-edge/30 px-3 py-1 rounded-full text-sm font-bold">
                      {{ member.attacks?.length || 0 }} هجمات
                    </span>
                  </div>
                </div>

                <div v-if="member.attacks && member.attacks.length > 0"
                  class="bg-white border border-sky-line rounded-lg p-3 mb-2">
                  <p class="text-ink-soft text-sm font-bold mb-2"> الهجمات:</p>
                  <div class="space-y-1">
                    <div v-for="(attack, i) in member.attacks" :key="i"
                      class="text-ink text-sm flex justify-between items-center">
                      <span>#{{ getPlayerMapPosition(attack.defenderTag) }} {{ getPlayerName(attack.defenderTag)
                      }}</span>
                      <span class="font-bold text-[#b7791f]">⭐{{ attack.stars }} | 💥 {{ attack.destructionPercentage
                      }}%</span>
                    </div>
                  </div>
                </div>

                <div v-if="member.bestOpponentAttack" class="bg-red-50 border border-red-100 rounded-lg p-3">
                  <p class="text-red-700 text-sm font-bold mb-1">🛡️ أفضل هجوم ضده:</p>
                  <div class="text-ink text-sm flex justify-between items-center">

                    <span>#{{ getPlayerMapPosition(member.bestOpponentAttack.attackerTag) }} {{
                      getPlayerName(member.bestOpponentAttack.attackerTag) }}</span>
                    <span class="font-bold text-red-600">⭐{{ member.bestOpponentAttack.stars }} | 💥 {{
                      member.bestOpponentAttack.destructionPercentage }}%</span>
                  </div>
                </div>
              </div>
            </div>
          </details>

          <details class="group card-game border-t-4 !border-t-red-500 p-6">
            <summary class="flex cursor-pointer list-none items-center justify-between gap-2 [&::-webkit-details-marker]:hidden">
              <h3 class="text-2xl font-black text-red-600 flex items-center gap-2">
                <span>⚔️</span> لاعبي الخصم
                <span class="text-sm font-bold text-ink-soft">({{ war.opponent.members.length }})</span>
              </h3>
              <svg class="h-6 w-6 shrink-0 text-red-600 transition-transform duration-200 group-open:rotate-180" fill="none"
                viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </summary>
            <div class="mt-6 space-y-3 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
              <div v-for="member in war.opponent.members" :key="member.tag"
                class="bg-[#fff8f8] rounded-xl p-4 border-2 border-red-100 hover:border-gold-400 transition-all">
                <div class="flex justify-between items-start mb-3">
                  <div class="flex-1">
                    <h4 class="font-bold text-ink text-lg">{{ member.name }}</h4>
                    <div class="flex items-center gap-2 mt-1">
                      <img :src="getTownhallImage(member.townhallLevel)" class="w-8 h-8 object-contain"
                        :title="'Town Hall ' + member.townhallLevel" />
                      <p
                        class="text-xl font-black text-white bg-red-600 px-3 py-1 rounded-lg shadow-md border border-red-400 transform -skew-x-12">
                        <span class="transform skew-x-12 inline-block">#{{ member.mapPosition }}</span>
                      </p>
                    </div>
                  </div>
                  <div class="text-right">
                    <span class="bg-gold-300 text-gold-ink border border-gold-edge/30 px-3 py-1 rounded-full text-sm font-bold">
                      {{ member.attacks?.length || 0 }} هجمات
                    </span>
                  </div>
                </div>

                <div v-if="member.attacks && member.attacks.length > 0"
                  class="bg-white border border-sky-line rounded-lg p-3 mb-2">
                  <p class="text-ink-soft text-sm font-bold mb-2"> الهجمات:</p>
                  <div class="space-y-1">
                    <div v-for="(attack, i) in member.attacks" :key="i"
                      class="text-ink text-sm flex justify-between items-center">
                      <span>#{{ getPlayerMapPosition(attack.defenderTag) }} {{ getPlayerName(attack.defenderTag)
                      }}</span>
                      <span class="font-bold text-[#b7791f]">⭐{{ attack.stars }} | 💥 {{ attack.destructionPercentage
                      }}%</span>
                    </div>
                  </div>
                </div>

                <div v-if="member.bestOpponentAttack" class="bg-[#eef6ff] border border-sky-line rounded-lg p-3">
                  <p class="text-royal-600 text-sm font-bold mb-1">🛡️ أفضل هجوم ضده:</p>
                  <div class="text-ink text-sm flex justify-between items-center">
                    <span>#{{ getPlayerMapPosition(member.bestOpponentAttack.attackerTag) }} {{
                      getPlayerName(member.bestOpponentAttack.attackerTag) }}</span>
                    <span class="font-bold text-royal-600">⭐{{ member.bestOpponentAttack.stars }} | 💥 {{
                      member.bestOpponentAttack.destructionPercentage }}%</span>
                  </div>
                </div>
              </div>
            </div>
          </details>
        </div>


        <!-- Town Hall Lineup Comparison -->

        <div
          class="card-game border-2 !border-gold-400 p-6">
          <h3 class="title-game text-2xl mb-6 text-center">🏰 ({{ war.teamSize }} ضد {{ war.teamSize }})
          </h3>

          <!-- Clan Lineup -->
          <div class="mb-6">
            <div class="flex items-center gap-3 mb-3">
              <img :src="war.clan.badgeUrls.small" class="w-8 h-8" />
              <h4 class="text-royal-600 font-bold">{{ war.clan.name }}</h4>
            </div>
            <div class="flex pb-4 gap-1 flex-wrap">
              <div v-for="i in war.teamSize" :key="'clan-' + i" class="flex-shrink-0 relative group w-12 text-center">
                <template v-if="getMemberAt(war.clan.members, i)">
                  <img :src="getTownhallImage(getMemberAt(war.clan.members, i).townhallLevel)"
                    class="w-10 h-10 mx-auto object-contain filter drop-shadow-lg transition-transform transform group-hover:scale-125" />
                  <span
                    class="absolute -bottom-4 left-1/2 transform -translate-x-1/2 text-[10px] text-ink-soft font-mono">
                    {{ i }}
                  </span>
                </template>
                <div v-else class="relative w-full h-full">
                  <img :src="getTownhallImage(1)" class="w-10 h-10 mx-auto object-contain opacity-30 grayscale" />
                  <span
                    class="absolute -bottom-4 left-1/2 transform -translate-x-1/2 text-[10px] text-ink-soft font-mono">
                    {{ i }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- Opponent Lineup -->
          <div>
            <div class="flex items-center gap-3 mb-3">
              <img :src="war.opponent.badgeUrls.small" class="w-8 h-8" />
              <h4 class="text-red-600 font-bold">{{ war.opponent.name }}</h4>
            </div>
            <div class="flex  pb-4 gap-1 flex-wrap">
              <div v-for="i in war.teamSize" :key="'opp-' + i" class="flex-shrink-0 relative group w-12 text-center">
                <template v-if="getMemberAt(war.opponent.members, i)">
                  <img :src="getTownhallImage(getMemberAt(war.opponent.members, i).townhallLevel)"
                    class="w-10 h-10 mx-auto object-contain filter drop-shadow-lg transition-transform transform group-hover:scale-125" />
                  <span
                    class="absolute -bottom-4 left-1/2 transform -translate-x-1/2 text-[10px] text-ink-soft font-mono">
                    {{ i }}
                  </span>
                </template>
                <div v-else class="relative w-full h-full">
                  <img :src="getTownhallImage(1)" class="w-10 h-10 mx-auto object-contain opacity-30 grayscale" />
                  <span
                    class="absolute -bottom-4 left-1/2 transform -translate-x-1/2 text-[10px] text-ink-soft font-mono">
                    {{ i }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- War Map Section -->
        <div class="rounded-xl overflow-hidden shadow-2xl relative mt-8 border-[3px] border-[#fbbf24]">
          <!-- Scoreboard over the map (clan on the left, opponent on the right, like the map) -->
          <div class="relative z-30 mx-auto mt-4 mb-[-120px] w-full max-w-5xl px-2">
            <div class="scoreboard grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-2xl border-[3px] border-gold-400 bg-white/95 p-2 backdrop-blur-sm md:gap-4 md:p-3">

              <!-- Clan -->
              <div class="flex min-w-0 items-center gap-2 md:gap-3">
                <div class="relative shrink-0">
                  <img :src="war.clan.badgeUrls.medium || war.clan.badgeUrls.large" alt="شعار الكلان"
                    class="h-12 w-12 object-contain drop-shadow-md md:h-20 md:w-20" />
                  <span class="absolute -bottom-1 -right-1 rounded-md border-2 border-white bg-royal-600 px-1.5 text-[10px] font-black text-white md:text-xs">{{ war.clan.clanLevel }}</span>
                </div>
                <div class="min-w-0 flex-1">
                  <h3 dir="auto" class="mb-1 truncate text-sm font-black leading-tight text-ink md:text-xl">{{ war.clan.name }}</h3>
                  <div class="relative h-4 overflow-hidden rounded-full border border-sky-line bg-[#e3f1ff] md:h-6">
                    <div class="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-gold-300 to-gold-500 transition-all duration-1000"
                      :style="{ width: `${(war.clan.stars / (war.teamSize * 3)) * 100}%` }"></div>
                    <span class="absolute inset-0 flex items-center justify-center gap-1 text-xs font-black text-gold-ink md:text-sm">⭐ {{ war.clan.stars }}</span>
                  </div>
                  <div class="mt-1 flex items-center justify-between px-0.5 text-[10px] font-bold md:text-xs">
                    <span class="text-ink-soft">⚔️ {{ totalClanAttacks }}/{{ war.teamSize }}</span>
                    <span class="font-black text-royal-600">{{ war.clan.destructionPercentage?.toFixed(2) }}%</span>
                  </div>
                </div>
              </div>

              <!-- Center: VS, timer or result, phase -->
              <div class="flex flex-col items-center justify-center px-1">
                <span class="vs-text text-xl font-black italic tracking-widest md:text-3xl">ضد</span>
                <div class="mt-1 max-w-[110px] truncate whitespace-nowrap rounded-lg px-2 py-0.5 text-xs font-bold text-white md:max-w-[200px] md:text-sm"
                  :class="warResult ? warResult.cls : 'bg-royal-600'" dir="auto">
                  {{ warResult ? warResult.label : timeLeft }}
                </div>
                <span class="mt-0.5 text-[9px] font-bold text-ink-soft md:text-[11px]">{{ warStateLabel(war.state) }}</span>
              </div>

              <!-- Opponent -->
              <div class="flex min-w-0 flex-row-reverse items-center gap-2 md:gap-3">
                <div class="relative shrink-0">
                  <img :src="war.opponent.badgeUrls.medium || war.opponent.badgeUrls.large" alt="شعار الخصم"
                    class="h-12 w-12 object-contain drop-shadow-md md:h-20 md:w-20" />
                  <span class="absolute -bottom-1 -left-1 rounded-md border-2 border-white bg-red-600 px-1.5 text-[10px] font-black text-white md:text-xs">{{ war.opponent.clanLevel }}</span>
                </div>
                <div class="min-w-0 flex-1 text-right">
                  <h3 dir="auto" class="mb-1 truncate text-sm font-black leading-tight text-ink md:text-xl">{{ war.opponent.name }}</h3>
                  <div class="relative h-4 overflow-hidden rounded-full border border-sky-line bg-[#e3f1ff] md:h-6">
                    <div class="absolute inset-y-0 right-0 rounded-full bg-gradient-to-l from-gold-300 to-gold-500 transition-all duration-1000"
                      :style="{ width: `${(war.opponent.stars / (war.teamSize * 3)) * 100}%` }"></div>
                    <span class="absolute inset-0 flex items-center justify-center gap-1 text-xs font-black text-gold-ink md:text-sm">⭐ {{ war.opponent.stars }}</span>
                  </div>
                  <div class="mt-1 flex items-center justify-between px-0.5 text-[10px] font-bold md:text-xs">
                    <span class="font-black text-red-600">{{ war.opponent.destructionPercentage?.toFixed(2) }}%</span>
                    <span class="text-ink-soft">{{ totalOpponentAttacks }}/{{ war.teamSize }} ⚔️</span>
                  </div>
                </div>
              </div>

            </div>
          </div>

          <!-- Map Visualization -->
          <div class="war-map-container w-full   bgo">
            <!-- Scrollable Area -->
            <div class=" relative w-full h-full custom-scrollbar z-10">

              <!-- Scrolling Background Layer -->
              <div class="absolute top-0 left-0 right-0 min-h-full z-0 flex flex-col pointer-events-none">
                <!-- Top Section -->
                <img src="../assets/img/map-bg.png" class="w-full object-cover shrink-0 relative z-10" alt="بداية الخريطة">
                <!-- Middle/End Section (Repeating or Stretched) -->
                <div class="w-full flex-grow vgo bg-contain bg-repeat -mt-1 relative z-0">
                </div>
                <!-- Overlay Gradient for depth -->
                <div class="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black opacity-30 z-20">
                </div>
                <!-- Vertical Divider Effect -->
                <div
                  class="absolute left-1/2 top-0 bottom-0 w-[2px] bg-gradient-to-b from-transparent via-yellow-600/50 to-transparent shadow-[0_0_10px_rgba(234,179,8,0.5)] z-30">
                </div>
              </div>

              <!-- Content Wrapper -->
              <div class="relative z-10 min-h-full">
                <div class="flex min-h-full ">

                  <!-- Left Side: Clan Members -->
                  <div class="w-1/2  border-r border-white/5 relative">
                    <div class="flex flex-col w-full gap-y-2 py-2 mt-40">
                      <div v-for="(member, index) in sortedClanMembers" :key="member.tag"
                        class="map-base-wrapper flex flex-col items-center relative group cursor-pointer transition-transform duration-300 hover:scale-105 w-1/2"
                        :class="index % 2 === 0 ? 'self-end' : 'self-start'">
                        <!-- Stars -->
                        <!-- Stars -->
                        <div class="flex gap-0.5 px-2 py-0.5 rounded-full backdrop-blur-[2px] mb-1 items-center h-6"
                          :class="{ 'invisible': !member.bestOpponentAttack }">
                          <span v-for="s in 3" :key="s" class="drop-shadow-md">
                            <span v-if="s <= (getBestStars(member, 'clan') || 0)" class="text-lg">⭐</span>
                            <span v-else
                              class="text-2xl leading-none text-gray-500 font-bold relative top-[1px]">☆</span>
                          </span>
                        </div>

                        <!-- Base Position Badge -->
                        <div class="flex items-center gap-1 min-w-max  rounded-full ">
                          <span
                            class="bg-[#1a1a1a] text-white font-black text-xs px-1.5 py-0.5 rounded border border-[#fbbf24]">
                            {{ index + 1 }}
                          </span>
                          <span class="text-white text-sm font-bold truncate">
                            {{ member.name }}
                          </span>
                        </div>

                        <!-- Town Hall -->
                        <div class="relative">
                          <img :src="getBaseImage(member, 'clan')"
                            class="w-20 h-20 object-contain drop-shadow-2xl filter transition-all duration-300" :class="{
                              'brightness-110 drop-shadow-[0_0_15px_rgba(66,153,225,0.4)]': getBestStars(member, 'clan') < 2
                            }" @click="activeMap = 'clan'">

                          <div v-if="getBestStars(member, 'clan') !== null && getBestStars(member, 'clan') > 0"
                            class="absolute -bottom-2 -right-2 bg-black/80 text-white text-[10px] font-bold px-1.5 py-0.5 rounded border border-gray-500 backdrop-blur-sm">
                            {{ getBestDestruction(member, 'clan') }}%
                          </div>

                          <!-- Barbarian Indicator (No Attack) - Right of Village -->
                          <img v-if="!member.attacks?.length" :src="barbarianUrl"
                            class="absolute -right-12 top-1/2 transform -translate-y-1/2 w-10 h-10 object-contain drop-shadow-md z-30"
                            title="لم يهجم بعد">
                        </div>

                        <!-- Attack Info (who attacked us) -->
                        <div
                          class="mt-3 flex items-center gap-1 bg-red-900/80 px-2 py-0.5 rounded border border-red-500 shadow-lg z-20 relative h-[26px]"
                          :class="{ 'invisible': !member.bestOpponentAttack }">
                          <template v-if="member.bestOpponentAttack">
                            <span class="text-white text-[10px] font-bold truncate ">
                              #{{ getPlayerMapPosition(member.bestOpponentAttack.attackerTag) }} {{
                                getPlayerName(member.bestOpponentAttack.attackerTag) }}
                            </span>
                          </template>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- Right Side: Opponent Members -->
                  <div class="w-1/2 relative">
                    <div class="flex flex-col w-full gap-y-2 py-1 mt-40">
                      <div v-for="(member, index) in sortedOpponentMembers" :key="member.tag"
                        class="map-base-wrapper flex flex-col items-center relative group cursor-pointer transition-transform duration-300 hover:scale-105 w-1/2"
                        :class="index % 2 === 0 ? 'self-start' : 'self-end'">
                        <!-- Stars -->
                        <!-- Stars -->
                        <div class="flex gap-0.5 px-2 py-0.5 rounded-full backdrop-blur-[2px] mb-1 items-center h-6"
                          :class="{ 'invisible': !member.bestOpponentAttack }">
                          <span v-for="s in 3" :key="s" class="drop-shadow-md">
                            <span v-if="s <= (getBestStars(member, 'opponent') || 0)" class="text-lg">⭐</span>
                            <span v-else
                              class="text-2xl leading-none text-gray-500 font-bold relative top-[1px]">☆</span>
                          </span>
                        </div>

                        <!-- Base Position Badge -->
                        <div class="flex items-center gap-1 min-w-max  rounded-full ">
                          <span
                            class="bg-[#1a1a1a] text-white font-black text-xs px-1.5 py-0.5 rounded border border-[#fbbf24]">
                            {{ index + 1 }}
                          </span>
                          <span class="text-white text-sm font-bold  truncate">
                            {{ member.name }}
                          </span>
                        </div>

                        <!-- Town Hall -->
                        <div class="relative">
                          <img :src="getBaseImage(member, 'opponent')"
                            class="w-20 h-20 md:w-24 md:h-24 object-contain drop-shadow-2xl filter transition-all duration-300 transform scale-x-[-1]"
                            :class="{
                              'brightness-110 drop-shadow-[0_0_15px_rgba(245,101,101,0.4)]': getBestStars(member, 'opponent') < 2
                            }" @click="activeMap = 'opponent'">

                          <div v-if="getBestStars(member, 'opponent') !== null && getBestStars(member, 'opponent') > 0"
                            class="absolute -bottom-2 -left-2 bg-black/80 text-white text-[10px] font-bold px-1.5 py-0.5 rounded border border-gray-500 backdrop-blur-sm">
                            {{ getBestDestruction(member, 'opponent') }}%
                          </div>

                          <!-- Barbarian Indicator (No Attack) - Left of Village -->
                          <img v-if="!member.attacks?.length" :src="barbarianUrl"
                            class="absolute -left-12 top-1/2 transform -translate-y-1/2 w-10 h-10 object-contain drop-shadow-md z-30"
                            title="لم يهجم بعد">
                        </div>

                        <!-- Attack Info (who we attacked) -->
                        <div
                          class="mt-3 flex items-center gap-1 bg-blue-900/80 px-2 py-0.5 rounded border border-blue-500 shadow-lg z-20 relative h-[26px]"
                          :class="{ 'invisible': !member.bestOpponentAttack }">
                          <template v-if="member.bestOpponentAttack">
                            <span class="text-white text-[10px] font-bold truncate ">
                              #{{ getPlayerMapPosition(member.bestOpponentAttack.attackerTag) }} {{
                                getPlayerName(member.bestOpponentAttack.attackerTag) }}
                            </span>
                          </template>
                        </div>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="flex flex-col sm:flex-row gap-4 justify-center bg-white/90 p-4">
            <button @click="$router.back()"
              class="btn-blue px-8 py-4 text-xl">
              ← العودة للجولات
            </button>
            <router-link :to="`/clan/${encodeURIComponent(clanTag)}/stats`"
              class="btn-gold px-8 py-4 text-xl text-center">
              📊 إحصائيات الكلان
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { getTownhallImage } from '../utils/townhall';
import { ref, onMounted, computed, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { fetchWar } from '../composables/cwlCache'

const route = useRoute()
const WAR_STATES = { preparation: 'يوم التحضير', inWar: 'الحرب جارية', warEnded: 'انتهت الحرب', notInWar: 'لا توجد حرب' }
const warStateLabel = (state) => WAR_STATES[state] || state
const war = ref(null)
const loading = ref(true)
const error = ref(false)
const errorMessage = ref('')
const clanTag = ref('')

onMounted(async () => {
  try {
    // Shared CWL cache: a war opened from the league page is usually already loaded
    const data = await fetchWar(route.params.warTag)
    war.value = structuredClone(data) // sorted below; keep the cached copy untouched

    // ترتيب الأعضاء حسب mapPosition
    if (war.value.clan?.members) {
      war.value.clan.members.sort((a, b) => a.mapPosition - b.mapPosition)
    }
    if (war.value.opponent?.members) {
      war.value.opponent.members.sort((a, b) => a.mapPosition - b.mapPosition)
    }

    // استخراج تاج الكلان من البيانات
    clanTag.value = data.clan.tag
  } catch (err) {
    error.value = true
    errorMessage.value = err.response?.data?.error || err.message
    console.error("Frontend Error:", err)
  } finally {
    loading.value = false
  }
})

let timerInterval
onMounted(() => {
  timerInterval = setInterval(() => {
    now.value = Date.now()
  }, 1000)
})

onUnmounted(() => {
  if (timerInterval) clearInterval(timerInterval)
})

// Helper to parse Clash API/ISO dates safely
function parseDate(dateStr) {
  if (!dateStr) return null
  // Fix Clash API format: 20231125T120000.000Z -> 2023-11-25T12:00:00.000Z
  if (dateStr.indexOf('-') === -1 && dateStr.indexOf('T') > -1) {
    return new Date(dateStr.replace(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(.*)$/, '$1-$2-$3T$4:$5:$6$7'))
  }
  return new Date(dateStr)
}

function formatTime(isoString) {
  const date = parseDate(isoString)
  if (!date || isNaN(date.getTime())) return 'Invalid Date'
  return date.toLocaleString('ar-EG', { dateStyle: 'medium', timeStyle: 'short' })
}

const totalClanAttacks = computed(() => {
  return war.value?.clan?.members?.reduce((sum, m) => sum + (m.attacks?.length || 0), 0) || 0
})

const totalOpponentAttacks = computed(() => {
  return war.value?.opponent?.members?.reduce((sum, m) => sum + (m.attacks?.length || 0), 0) || 0
})

const now = ref(Date.now())

// Countdown: to the start during preparation, to the end during battle day
const timeLeft = computed(() => {
  const target = war.value?.state === 'preparation' ? war.value?.startTime : war.value?.endTime
  if (!target) return '--'

  const end = parseDate(target)
  if (!end || isNaN(end.getTime())) return '--'

  const diff = end.getTime() - now.value
  if (diff <= 0) return 'انتهت'

  const hours = Math.floor(diff / (1000 * 60 * 60))
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
  const seconds = Math.floor((diff % (1000 * 60)) / 1000)
  return `${hours}س ${minutes}د ${seconds}ث`
})

// Ended war: winner by stars, then destruction
const warResult = computed(() => {
  const w = war.value
  if (!w || w.state !== 'warEnded') return null
  const diff = (w.clan.stars - w.opponent.stars) || (w.clan.destructionPercentage - w.opponent.destructionPercentage)
  if (diff === 0) return { label: 'تعادل', cls: 'bg-gray-500' }
  return { label: '🏆 ' + (diff > 0 ? w.clan.name : w.opponent.name), cls: 'bg-green-600' }
})

const destroyedBaseUrl = new URL('../assets/img/wasdeletedatall.jpg', import.meta.url).href
const twoStarsAttackUrl = new URL('../assets/img/two_stars_attack.png', import.meta.url).href
const barbarianUrl = new URL('../assets/img/barbeor.png', import.meta.url).href

const getBaseImage = (member, side) => {
  const stars = getBestStars(member, side)
  if (stars === 3) return destroyedBaseUrl
  if (stars === 2) return twoStarsAttackUrl
  return getTownhallImage(member.townhallLevel)
}

const getMemberAt = (members, position) => {
  return members?.find(m => m.mapPosition == position)
}

// Helper function to get player name from tag
const getPlayerName = (tag) => {
  if (!war.value) return tag

  // Search in clan members
  const clanMember = war.value.clan?.members?.find(m => m.tag === tag)
  if (clanMember) return clanMember.name

  // Search in opponent members
  const opponentMember = war.value.opponent?.members?.find(m => m.tag === tag)
  if (opponentMember) return opponentMember.name

  // If not found, return the tag
  return tag
}

// Helper function to get player map position from tag
const getPlayerMapPosition = (tag) => {
  if (!war.value) return '?'

  // Search in clan members
  const clanMember = war.value.clan?.members?.find(m => m.tag === tag)
  if (clanMember) return clanMember.mapPosition

  // Search in opponent members
  const opponentMember = war.value.opponent?.members?.find(m => m.tag === tag)
  if (opponentMember) return opponentMember.mapPosition

  return '?'
}

const sortedClanMembers = computed(() => {
  if (!war.value?.clan?.members) return []
  return [...war.value.clan.members].sort((a, b) => a.mapPosition - b.mapPosition)
})

const sortedOpponentMembers = computed(() => {
  if (!war.value?.opponent?.members) return []
  return [...war.value.opponent.members].sort((a, b) => a.mapPosition - b.mapPosition)
})

// Update helper functions to handle explicit sides
const getBestStars = (member, side) => {
  // If viewing CLAN member (on left), we want to see if they defended well (Opponent's Attack)
  // `bestOpponentAttack` usually represents the best attack AGAINST this member.
  return member.bestOpponentAttack ? member.bestOpponentAttack.stars : 0
}

const getBestDestruction = (member, side) => {
  return member.bestOpponentAttack ? member.bestOpponentAttack.destructionPercentage : 0
}
</script>

<style scoped>
/* Scoreboard over the map: gold frame with a 3D edge */
.scoreboard {
  box-shadow: 0 4px 0 var(--color-gold-edge), 0 14px 30px -12px rgba(23, 74, 150, 0.45);
}
.vs-text {
  color: var(--color-gold-400);
  text-shadow: 0 2px 0 var(--color-gold-edge), 0 0 1px var(--color-gold-edge);
}
.custom-scrollbar::-webkit-scrollbar {
  width: 8px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: #e3f1ff;
  border-radius: 10px;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background: linear-gradient(to bottom, #fbbf24, #f59e0b);
  border-radius: 10px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(to bottom, #f59e0b, #d97706);
}

.bgo {
  background-image: url('../assets/img/middleendbg.png');
  /* background-size: cover; */
  background-position: center;
  background-repeat: repeat
}
</style>
