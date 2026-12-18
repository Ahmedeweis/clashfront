<template>
  <section dir="rtl" class="mx-auto max-w-[1400px] space-y-5 px-3 py-8 md:px-6">
    <router-link to="/leagues" class="inline-flex items-center gap-1 text-sm font-bold text-ink-soft hover:text-royal-600">
      → سجل الدوريات
    </router-link>

    <p v-if="loading && !league" class="py-16 text-center font-semibold text-ink-soft">جارٍ التحميل…</p>
    <p v-else-if="error && !league" class="py-16 text-center font-bold text-[#DC2626]">{{ error }}</p>

    <template v-if="league">
      <!-- Title -->
      <div class="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 class="title-game text-3xl">دوري {{ league.label }}</h1>
          <p class="mt-1 text-sm font-semibold text-ink-soft">
            {{ MONTHS[league.month - 1] }} {{ league.year }}{{ league.part > 1 ? ' — الدوري التاني في الشهر' : '' }}
          </p>
        </div>
        <button type="button" class="text-sm font-bold text-ink-soft hover:text-[#DC2626]" @click="deleteLeague">
          حذف الدوري
        </button>
      </div>

      <!-- Clan tabs -->
      <div class="flex flex-wrap gap-2">
        <button v-for="c in clans" :key="c.clan_tag" type="button" @click="activeTag = c.clan_tag"
          class="flex items-center gap-2 rounded-xl border-2 bg-white px-3 py-2 text-sm font-extrabold transition-colors"
          :class="activeTag === c.clan_tag ? 'text-white' : 'border-sky-line text-ink hover:border-royal-400'"
          :style="activeTag === c.clan_tag ? { background: clanColor(c.clan_tag), borderColor: clanColor(c.clan_tag) } : {}">
          <span v-if="activeTag !== c.clan_tag" class="h-2.5 w-2.5 rounded-full" :style="{ background: clanColor(c.clan_tag) }"></span>
          {{ clanName(c.clan_tag, c.clan_name) }}
          <span class="rounded-md px-1.5 text-xs" :class="activeTag === c.clan_tag ? 'bg-white/25' : 'bg-sky-page'">
            {{ c.selections.length }}
          </span>
        </button>
      </div>

      <div v-if="active" class="card-game space-y-5 p-4 md:p-6">
        <!-- Clan settings + bonus counter -->
        <div class="flex flex-wrap items-end gap-3">
          <label class="space-y-1">
            <span class="block text-xs font-bold text-ink-soft">الدوري اللي لعب فيه</span>
            <input v-model="settings.war_league" list="war-leagues" placeholder="مثلًا Master League II" class="input-game w-56" />
          </label>
          <label class="space-y-1">
            <span class="block text-xs font-bold text-ink-soft">المركز</span>
            <input v-model.number="settings.rank" type="number" min="1" max="8" class="input-game w-20" />
          </label>
          <label class="space-y-1">
            <span class="block text-xs font-bold text-ink-soft">عدد البونص</span>
            <input v-model.number="settings.bonus_slots" type="number" min="0" max="50" class="input-game w-24" />
          </label>
          <button type="button" class="btn-blue" :disabled="!settingsDirty || busy" @click="saveSettings">حفظ</button>
          <span v-if="savedFlash" class="text-sm font-bold text-green-700">اتحفظ ✓</span>

          <div class="ms-auto min-w-48 text-left">
            <p class="text-sm font-bold text-ink-soft">البونص</p>
            <p class="text-3xl font-black" :class="overSlots ? 'text-[#DC2626]' : 'text-ink'">
              {{ bonusTotal }}<span class="text-lg text-ink-soft"> / {{ active.bonus_slots ?? '—' }}</span>
            </p>
            <div v-if="active.bonus_slots" class="mt-1 h-2 overflow-hidden rounded-full bg-sky-page">
              <div class="h-full rounded-full transition-all" :class="overSlots ? 'bg-[#DC2626]' : 'bg-green-500'"
                :style="{ width: `${Math.min(100, (bonusTotal / active.bonus_slots) * 100)}%` }"></div>
            </div>
          </div>
        </div>
        <datalist id="war-leagues">
          <option v-for="l in WAR_LEAGUES" :key="l" :value="l" />
        </datalist>

        <!-- Add players: closed until "إضافة لاعب" is pressed, closed again with ✕ -->
        <div v-if="!addOpen">
          <button type="button" class="btn-gold" @click="addOpen = true">＋ إضافة لاعب</button>
        </div>
        <div v-else class="relative flex flex-wrap items-start gap-2 rounded-2xl bg-sky-page/60 p-3 pe-12">
          <div class="relative min-w-56 flex-1">
            <input v-model="addName" placeholder="اسم اللاعب (ابحث أو اكتب اسم جديد)" class="input-game w-full"
              @input="searchPlayers" @keydown.enter.prevent="addOne" @blur="hideSuggestions" />
            <ul v-if="suggestions.length" class="absolute inset-x-0 top-full z-20 mt-1 max-h-64 overflow-auto rounded-xl border border-sky-line bg-white shadow-lg">
              <li v-for="s in suggestions" :key="s.tag || s.name">
                <button type="button" class="flex w-full items-center justify-between gap-2 px-3 py-2 text-right hover:bg-sky-page"
                  @mousedown.prevent="pickSuggestion(s)">
                  <span class="font-bold">{{ s.name }}</span>
                  <span class="font-mono text-xs text-ink-soft" dir="ltr">{{ s.tag || 'من غير تاج' }}{{ s.th ? ` · TH${s.th}` : '' }}</span>
                </button>
              </li>
            </ul>
          </div>
          <input v-model="addTag" dir="ltr" placeholder="#TAG (اختياري)" class="input-game w-36 font-mono" @keydown.enter.prevent="addOne" />
          <button type="button" class="btn-gold" :disabled="!addName.trim() || busy" @click="addOne">＋ إضافة</button>
          <button type="button" class="btn-blue" :disabled="busy" @click="openMembers">جلب أعضاء الكلان من اللعبة</button>
          <button v-if="untagged" type="button" class="btn-blue" :disabled="busy" @click="linkNames"
            title="يدوّر على كل اسم من غير تاج في القرى المتسجلة ويربطه لو لقى قرية واحدة بنفس الاسم">
            ربط الأسماء بالتاجات ({{ untagged }})
          </button>
          <button type="button" class="icon-btn absolute end-2 top-2" title="قفل" @click="addOpen = false">
            <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>

        <!-- Participants (like the Excel sheet) -->
        <div v-if="warCount" class="flex flex-wrap items-center justify-between gap-2">
          <div class="seg">
            <button type="button" :class="!showWars ? 'on' : ''" @click="showWars = false">الملخص</button>
            <button type="button" :class="showWars ? 'on' : ''" @click="showWars = true">الحروب بالتفصيل</button>
          </div>
          <p v-if="showWars" class="flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
            في كل حرب: فوق هجومه، وتحت الهجوم اللي اتعمل عليه
          </p>
        </div>
        <div class="table-box overflow-x-auto">
          <table class="sheet w-full" :class="{ 'wars-mode': showWars }">
            <thead>
              <tr>
                <th class="w-10">#</th>
                <th class="eq-col text-right">اللاعب</th>
                <th class="eq-col">ID</th>
                <th v-if="phoneCol" class="eq-col">
                  <span class="inline-flex items-center gap-1">
                    الفون
                    <button type="button" class="eye-btn" :title="showPhones ? 'إخفاء الأرقام' : 'إظهار الأرقام'"
                      @click="showPhones = !showPhones">
                      <svg v-if="showPhones" viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>
                      <svg v-else viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l18 18M10.6 5.1A10.6 10.6 0 0 1 12 5c6.5 0 10 7 10 7a17.8 17.8 0 0 1-3.2 4.2M6.6 6.6C3.8 8.4 2 12 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2" /></svg>
                    </button>
                  </span>
                </th>
                <th v-if="hasTh" class="w-14" title="لو مش متسجل للدوري ده، بيظهر التاون هول بتاعه دلوقتي">TH</th>
                <template v-if="showWars">
                  <th v-for="w in warCount" :key="w" class="war-cell">حرب {{ w }}</th>
                </template>
                <template v-else-if="hasStats">
                  <th class="w-28" title="النجوم ونسبة التدمير في كل الحروب">الهجوم</th>
                  <th class="w-28" title="النجوم ونسبة التدمير اللي اتاخدت عليه">الدفاع</th>
                </template>
                <th v-if="showScore" class="w-16">النقاط</th>
                <th class="stick-bonus">البونص</th>
                <th class="stick-actions"></th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!active.selections.length">
                <td :colspan="colCount" class="py-8 text-center text-ink-soft">مفيش لاعيبة متسجلين في الكلان ده في الدوري ده</td>
              </tr>
              <tr v-for="(s, i) in active.selections" :key="s.id" :class="bonusFor(s) ? 'has-bonus' : ''">
                <td class="text-center text-ink-soft">{{ i + 1 }}</td>
                <td class="eq-col name-cell">
                  <input v-if="editing?.id === s.id" v-model="editing.player_name" placeholder="الاسم"
                    class="input-game w-full py-1" @keydown.enter="saveEdit" />
                  <template v-else>
                    <span class="val-row name-row">
                      <span class="name-text font-bold" :title="s.player_name">{{ s.player_name }}</span>
                      <a v-if="s.player_tag" :href="playerHref(s.player_tag)" target="_blank" rel="noopener" class="val-icon" title="صفحة اللاعب"><svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3h7v7" /><path d="M10 14 21 3" /><path d="M19 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5" /></svg></a>
                    </span>
                  </template>
                </td>
                <td class="eq-col text-center">
                  <template v-if="editing?.id === s.id">
                    <!-- An ID or a player link: the village is read from the game and fills the name and TH -->
                    <div class="flex items-center gap-1">
                      <input v-model="editing.player_tag" dir="ltr" placeholder="#ID أو لينك اللاعب"
                        class="input-game min-w-0 flex-1 py-1 font-mono" @input="lookupEditTag" @keydown.enter="saveEdit" />
                      <button type="button" class="icon-btn shrink-0" title="اختاره من أعضاء كلاناتنا" @click="openLinkPicker">
                        <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0" /><circle cx="18" cy="11" r="3" /><path d="M20.2 13.2 22 15" /></svg>
                      </button>
                    </div>
                    <p v-if="editing.lookup" class="mt-1 truncate text-[11px] font-bold"
                      :class="editing.lookup === 'ok' ? 'text-green-700' : editing.lookup === 'loading' ? 'text-ink-soft' : 'text-[#DC2626]'"
                      :title="editing.lookup === 'ok' ? gameLine(editing.game) : ''">
                      <template v-if="editing.lookup === 'loading'">بيدوّر في اللعبة…</template>
                      <template v-else-if="editing.lookup === 'ok'">✓ {{ gameLine(editing.game) }}</template>
                      <template v-else-if="editing.lookup === 'bad'">مفيش لاعب بالـ ID ده</template>
                      <template v-else>مقدرتش أوصل للعبة</template>
                    </p>
                  </template>
                  <span v-else-if="s.player_tag" class="val-row">
                    <span class="val-text" dir="ltr">{{ s.player_tag }}</span>
                    <button type="button" class="val-icon" title="نسخ الـ ID" @click="copy(s.player_tag, 'اتنسخ الـ ID')"><svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" /></svg></button>
                  </span>
                  <span v-else class="text-xs font-bold text-amber-700">من غير ID</span>
                </td>
                <td v-if="phoneCol" class="eq-col text-center">
                  <input v-if="editing?.id === s.id" v-model="editing.whatsapp" dir="ltr" placeholder="+20…" title="رقم واتساب صاحب الحساب"
                    class="input-game w-36 py-1 font-mono" @keydown.enter="saveEdit" />
                  <template v-else-if="s.whatsapp">
                    <!-- The number (hidden as dots until the eye is on), and open the person's WhatsApp -->
                    <span class="val-row">
                      <button type="button" class="val-text copy-text" dir="ltr" title="اضغط للنسخ" @click="copy(s.whatsapp.trim(), 'اتنسخ الرقم')">{{ showPhones ? s.whatsapp.trim() : '•••• ••••' }}</button>
                      <a v-if="waLink(s.whatsapp)" :href="waLink(s.whatsapp)" target="_blank" rel="noopener" class="val-icon wa" :title="`فتح واتساب ${s.player_name}`"><svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3h7v7" /><path d="M10 14 21 3" /><path d="M19 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5" /></svg></a>
                    </span>
                  </template>
                </td>
                <td v-if="hasTh" class="text-center font-bold">
                  <template v-if="s.th">{{ s.th }}</template>
                  <span v-else-if="s.current_th" class="text-ink-soft" title="التاون هول بتاعه دلوقتي">{{ s.current_th }}</span>
                </td>
                <template v-if="showWars">
                  <td v-for="w in warCount" :key="w" class="war-cell text-center">
                    <div class="inline-flex flex-col items-center gap-1">
                      <HitCell :hit="s.per_war?.[w - 1]?.atk" />
                      <HitCell :hit="s.per_war?.[w - 1]?.def" kind="def" />
                    </div>
                  </td>
                </template>
                <template v-else-if="hasStats">
                  <td class="text-center whitespace-nowrap">
                    <template v-if="s.atk_stars != null"><b>{{ s.atk_stars }}★</b> <span class="text-xs text-ink-soft">{{ s.atk_pct }}%</span></template>
                  </td>
                  <td class="text-center whitespace-nowrap">
                    <template v-if="s.def_stars != null"><b>{{ s.def_stars }}★</b> <span class="text-xs text-ink-soft">{{ s.def_pct }}%</span></template>
                  </td>
                </template>
                <td v-if="showScore" class="text-center text-base font-black">{{ s.score ?? '' }}</td>
                <td class="stick-bonus text-center">
                  <BonusControl :bonus="bonusFor(s)" :busy="busy" @give="giveBonus(s)" @change="(b, n) => setBonusCount(b, n)" />
                </td>
                <td class="stick-actions">
                  <div class="flex items-center justify-center gap-1">
                    <template v-if="editing?.id === s.id">
                      <button type="button" class="icon-btn text-green-700" title="حفظ" @click="saveEdit">
                        <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7" /></svg>
                      </button>
                      <button type="button" class="icon-btn" title="إلغاء" @click="editing = null">
                        <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
                      </button>
                    </template>
                    <template v-else>
                      <button type="button" class="icon-btn" title="تعديل" @click="startEdit(s)">
                        <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16v4z" /><path d="M13.5 6.5l4 4" /></svg>
                      </button>
                      <button type="button" class="icon-btn danger" title="حذف" @click="removeSelection(s)">
                        <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>
                      </button>
                    </template>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Bonuses of players who are not in the participants list (e.g. imported) -->
        <div v-if="orphanBonuses.length" class="space-y-2">
          <h3 class="text-sm font-extrabold text-ink-soft">بونص للاعيبة مش في القائمة</h3>
          <p class="text-xs text-ink-soft">لو البونص ده بتاع حد من اللي فوق، اختاره من "ده هو" ويتربط بيه</p>
          <div class="flex flex-wrap gap-2">
            <div v-for="b in orphanBonuses" :key="b.id" class="flex flex-wrap items-center gap-2 rounded-xl border border-sky-line bg-white px-3 py-1.5">
              <span class="font-bold">{{ b.player_name }}</span>
              <span v-if="b.player_tag" class="font-mono text-[11px] text-ink-soft" dir="ltr">{{ b.player_tag }}</span>
              <BonusControl :bonus="b" :busy="busy" @change="(x, n) => setBonusCount(x, n)" />
              <select v-if="unbonused.length" class="input-game w-40 py-1 text-xs" :disabled="busy"
                @change="attachBonus(b, $event.target.value); $event.target.value = ''">
                <option value="">ده هو…</option>
                <option v-for="s in unbonused" :key="s.id" :value="s.id">{{ s.player_name }}{{ s.player_tag ? ` (${s.player_tag})` : '' }}</option>
              </select>
            </div>
          </div>
        </div>

        <div class="flex justify-end">
          <button type="button" class="text-xs font-bold text-ink-soft hover:text-[#DC2626]" @click="removeClan">
            حذف الكلان ده من الدوري (لاعيبته وبونصه)
          </button>
        </div>
      </div>
    </template>

    <!-- Current clan members from the game -->
    <div v-if="members.open" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" @click.self="members.open = false">
      <div class="card-game flex max-h-[85vh] w-full max-w-lg flex-col p-5">
        <template v-if="members.mode === 'link'">
          <h2 class="mb-1 text-lg font-extrabold">مين "{{ editing?.player_name }}"؟</h2>
          <p class="mb-3 text-xs text-ink-soft">دوّر عليه باسمه في اللعبة أو اكتب الـ ID، واضغط عليه يتربط بيه</p>
        </template>
        <template v-else>
          <h2 class="mb-1 text-lg font-extrabold">
            أعضاء {{ members.clan === 'all' ? 'كل الكلانات' : clanName(members.clan) }} دلوقتي
          </h2>
          <p class="mb-3 text-xs text-ink-soft">
            علّم اللي لعبوا دوري {{ clanName(activeTag) }}، واللي متسجل قبل كده مش هيتكرر. لو اللاعب نقل كلان تاني اختاره من فوق
          </p>
        </template>

        <!-- Which clan's members to show: the league's clan first (default), any of ours, or all of them -->
        <div class="mb-2 flex flex-wrap gap-2">
          <select :value="members.clan" class="input-game w-44" @change="loadMembersClan($event.target.value)">
            <option v-for="c in memberClans" :key="c" :value="c">{{ clanName(c) }}</option>
            <option value="all">كل الكلانات</option>
          </select>
          <input v-model="members.q" placeholder="دوّر بالاسم أو الـ ID" class="input-game min-w-40 flex-1"
            @keydown.enter.prevent="tagQuery && !tagShown && lookupTag()" />
        </div>
        <button v-if="tagQuery && !tagShown" type="button" class="btn-blue mb-2 w-full" :disabled="members.looking" @click="lookupTag">
          {{ members.looking ? 'جارٍ البحث…' : `جيب اللاعب ${tagQuery} من اللعبة` }}
        </button>

        <p v-if="members.loading" class="py-8 text-center text-ink-soft">جارٍ التحميل…</p>
        <p v-else-if="members.error" class="py-8 text-center font-bold text-[#DC2626]">{{ members.error }}</p>
        <template v-else>
          <div v-if="members.mode !== 'link'" class="mb-2 flex gap-3 text-xs font-bold">
            <button type="button" class="text-royal-600" @click="selectShown">تحديد الكل</button>
            <button type="button" class="text-ink-soft" @click="members.picked = []">إلغاء التحديد</button>
            <span v-if="members.picked.length" class="ms-auto text-ink-soft">متحدد {{ members.picked.length }}</span>
          </div>
          <ul class="flex-1 space-y-1 overflow-auto">
            <li v-if="!shownMembers.length" class="py-6 text-center text-sm text-ink-soft">
              {{ members.q.trim() ? 'مفيش حد بالاسم ده هنا، جرّب كلان تاني أو اكتب الـ ID' : 'مفيش أعضاء' }}
            </li>
            <li v-for="m in shownMembers" :key="m.tag">
              <component :is="members.mode === 'link' ? 'button' : 'label'" :type="members.mode === 'link' ? 'button' : undefined"
                :disabled="members.mode === 'link' && m.already" :title="members.mode === 'link' && m.already ? 'متسجل في الكلان ده في الدوري ده' : undefined"
                class="flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-right hover:bg-sky-page" :class="m.already ? 'opacity-50' : ''"
                @click="members.mode === 'link' && !m.already && pickLink(m)">
                <input v-if="members.mode !== 'link'" v-model="members.picked" type="checkbox" :value="m.tag" :disabled="m.already" class="h-4 w-4" />
                <span class="min-w-0 flex-1">
                  <span class="block truncate font-bold">{{ m.name }}</span>
                  <span class="block font-mono text-[11px] text-ink-soft" dir="ltr">{{ m.tag }}</span>
                </span>
                <span v-if="m.clanLabel && (members.clan === 'all' || m.found || m.clan !== members.clan)"
                  class="shrink-0 rounded-md bg-sky-page px-1.5 py-0.5 text-[11px] font-bold text-ink-soft">{{ m.clanLabel }}</span>
                <span class="shrink-0 text-xs font-semibold text-ink-soft">TH{{ m.th }}</span>
              </component>
            </li>
          </ul>
          <div class="mt-4 flex justify-end gap-2">
            <button type="button" class="rounded-xl px-4 py-2 font-bold text-ink-soft" @click="members.open = false">إلغاء</button>
            <button v-if="members.mode !== 'link'" type="button" class="btn-gold" :disabled="!members.picked.length || busy" @click="addMembers">
              إضافة {{ members.picked.length }}
            </button>
          </div>
        </template>
      </div>
    </div>
  </section>
</template>
<script setup>
import { ref, reactive, computed, watch, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import api from '../../utils/axios';
import { apiError } from '../../composables/useAdmin';
import { showToast } from '../../composables/useToast';
import { confirmDelete, toast, toastError } from '../../utils/alerts';
import { clanName, clanColor, sortClans, leagueClans, MONTHS } from './leagueHelpers';
import { topClans } from '../../constants/clans';
import BonusControl from './BonusControl.vue';
import HitCell from './HitCell.vue';

const WAR_LEAGUES = ['Champion League I', 'Champion League II', 'Champion League III', 'Master League I', 'Master League II',
  'Master League III', 'Crystal League I', 'Crystal League II', 'Crystal League III', 'Gold League I', 'Gold League II', 'Gold League III'];

const route = useRoute();
const router = useRouter();
const league = ref(null);
const loading = ref(true);
const busy = ref(false);
const error = ref('');
const activeTag = ref(route.query.clan || leagueClans[0]?.tag); // ?clan=#TAG opens that clan's tab

// Our CWL clans always, plus any other clan that has data in this league
const clans = computed(() => {
  const saved = league.value?.clans || [];
  const list = leagueClans.map((c) => saved.find((s) => s.clan_tag === c.tag)
    || { clan_tag: c.tag, clan_name: c.name, selections: [], bonuses: [], bonus_slots: null });
  for (const s of saved) if (!list.some((c) => c.clan_tag === s.clan_tag)) list.push(s);
  return sortClans(list);
});
const active = computed(() => clans.value.find((c) => c.clan_tag === activeTag.value));
// Stats columns show when this clan has numbers (e.g. from an imported stats sheet)
const hasStats = computed(() => !!active.value?.selections.some((s) => s.atk_stars != null || s.score != null));
const hasTh = computed(() => !!active.value?.selections.some((s) => s.th || s.current_th));
const hasPhone = computed(() => !!active.value?.selections.some((s) => s.whatsapp));
const phoneCol = computed(() => hasPhone.value || !!editing.value); // shown while editing, to type the number
// Numbers are hidden until the eye in the column header is pressed; the choice is remembered on this browser
const PHONES_KEY = 'clashAdminShowPhones';
const showPhones = ref(localStorage.getItem(PHONES_KEY) === '1');
watch(showPhones, (v) => localStorage.setItem(PHONES_KEY, v ? '1' : '0'));
// WhatsApp chat link for a phone number; handles like "@name" have none
// The player's page on the site, opened in a new tab
const playerHref = (tag) => router.resolve({ name: 'PlayerDetails', params: { tag: tag.replace('#', '') } }).href;
const waLink = (n) => {
  const d = String(n || '').trim();
  return /^\+?[\d\s-]{8,}$/.test(d) ? `https://wa.me/${d.replace(/\D/g, '')}` : '';
};
// Click on an ID or a phone number copies it
const copy = async (text, done) => {
  try {
    await navigator.clipboard.writeText(text);
    showToast(done);
  } catch {
    toastError('مقدرتش أنسخ');
  }
};
const warCount = computed(() => Math.max(0, ...(active.value?.selections || []).map((s) => s.per_war?.length || 0)));
const showWars = ref(false);
// Points column hidden for now (the data is still saved); set to true to show it again
const showScore = false;
const colCount = computed(() => 5 + (hasTh.value ? 1 : 0) + (phoneCol.value ? 1 : 0) + (showScore ? 1 : 0)
  + (showWars.value ? warCount.value : hasStats.value ? 2 : 0));

const load = async () => {
  loading.value = true;
  try {
    league.value = (await api.get(`/api/admin/leagues/${route.params.id}`)).data;
    error.value = '';
  } catch (err) {
    error.value = apiError(err);
  } finally {
    loading.value = false;
  }
};
onMounted(load);

// Wraps a change: shows busy, reloads the league after, and shows the server's error as a toast
const run = async (fn, okText) => {
  busy.value = true;
  error.value = '';
  try {
    await fn();
    await load();
    if (okText) showToast(okText);
    return true;
  } catch (err) {
    toastError(apiError(err));
    return false;
  } finally {
    busy.value = false;
  }
};
const clanPath = () => `/api/admin/leagues/${league.value.id}/clans/${encodeURIComponent(activeTag.value)}`;

// ── Clan settings (war league, rank, bonus count)
const settings = reactive({ war_league: '', rank: null, bonus_slots: null });
const savedFlash = ref(false);
watch(active, (c) => {
  settings.war_league = c?.war_league || '';
  settings.rank = c?.rank ?? null;
  settings.bonus_slots = c?.bonus_slots ?? null;
}, { immediate: true });
const settingsDirty = computed(() => active.value && (
  (settings.war_league || '') !== (active.value.war_league || '')
  || (settings.rank ?? null) !== (active.value.rank ?? null)
  || (settings.bonus_slots ?? null) !== (active.value.bonus_slots ?? null)));
const saveSettings = () => run(async () => {
  await api.put(clanPath(), {
    clan_name: clanName(activeTag.value, active.value.clan_name),
    war_league: settings.war_league || null,
    rank: settings.rank || null,
    bonus_slots: settings.bonus_slots === '' ? null : settings.bonus_slots,
  });
  savedFlash.value = true;
  setTimeout(() => (savedFlash.value = false), 1500);
});

// ── Bonuses
const sameName = (a, b) => String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
const bonusFor = (s) => active.value?.bonuses.find((b) =>
  (s.player_tag ? b.player_tag === s.player_tag : !b.player_tag && sameName(b.player_name, s.player_name)));
const orphanBonuses = computed(() => (active.value?.bonuses || []).filter((b) =>
  !active.value.selections.some((s) => bonusFor(s)?.id === b.id)));
// Participants without a bonus: who an orphan bonus can be given to
const unbonused = computed(() => (active.value?.selections || []).filter((s) => !bonusFor(s)));
// "This bonus is that player's": the bonus takes the participant's tag and name (and this clan)
const attachBonus = (b, selectionId) => {
  const s = active.value?.selections.find((x) => String(x.id) === String(selectionId));
  if (!s) return;
  run(() => api.patch(`/api/admin/bonuses/${b.id}`, {
    player_tag: s.player_tag || null, player_name: s.player_name, clan_tag: activeTag.value,
  }), `البونص بقى لـ ${s.player_name}`);
};
const bonusTotal = computed(() => (active.value?.bonuses || []).reduce((n, b) => n + b.count, 0));
const overSlots = computed(() => active.value?.bonus_slots != null && bonusTotal.value > active.value.bonus_slots);

const ensureClanSaved = async () => {
  // The clan row keeps the clan's name for this league (created the first time something is saved)
  if (!league.value.clans.some((c) => c.clan_tag === activeTag.value && c.league_id)) {
    await api.put(clanPath(), { clan_name: clanName(activeTag.value) });
  }
};
const giveBonus = (s) => run(async () => {
  await ensureClanSaved();
  await api.post('/api/admin/bonuses', {
    league_id: league.value.id, clan_tag: activeTag.value, player_tag: s.player_tag, player_name: s.player_name,
  });
});
const setBonusCount = async (b, count) => {
  if (count < 1 && !(await confirmDelete('حذف البونص؟', `بونص ${b.player_name} في دوري ${league.value.label}`))) return;
  if (count < 1) run(() => api.delete(`/api/admin/bonuses/${b.id}`), 'اتحذف البونص');
};

// ── Add / edit / remove participants
const addOpen = ref(false);
const addName = ref('');
const addTag = ref('');
const addTh = ref(null);
const suggestions = ref([]);
let searchTimer = null;
const searchPlayers = () => {
  addTh.value = null;
  clearTimeout(searchTimer);
  const q = addName.value.trim();
  if (q.length < 2) { suggestions.value = []; return; }
  searchTimer = setTimeout(async () => {
    try {
      suggestions.value = (await api.get('/api/admin/players', { params: { q } })).data;
    } catch { suggestions.value = []; }
  }, 250);
};
const pickSuggestion = (s) => {
  addName.value = s.name;
  addTag.value = s.tag || '';
  addTh.value = s.th || null;
  suggestions.value = [];
};
const hideSuggestions = () => setTimeout(() => (suggestions.value = []), 150);
const postPlayers = async (players) => {
  await ensureClanSaved();
  const { data } = await api.post(`${clanPath()}/selections`, { players });
  return data.added;
};
const addOne = () => {
  const name = addName.value.trim();
  if (!name) return;
  run(async () => {
    const added = await postPlayers([{ name, tag: addTag.value.trim() || null, th: addTh.value }]);
    addName.value = '';
    addTag.value = '';
    addTh.value = null;
    showToast(added ? 'اتضاف' : 'اللاعب ده متسجل قبل كده');
  });
};

const editing = ref(null);
const startEdit = (s) => {
  editing.value = { id: s.id, player_name: s.player_name, player_tag: s.player_tag || '', th: s.th, whatsapp: s.whatsapp?.trim() || '',
    oldTag: s.player_tag, game: null, lookup: '' };
};
// The tag in what was typed: "#ABC123", "abc123", or a player link (game share link "…tag=%23ABC123" or the site's /player/ABC123)
const tagFromInput = (text) => {
  let t = String(text || '').trim();
  const param = t.match(/[?&]tag=([^&#\s]+)/i);
  if (param) t = decodeURIComponent(param[1]);
  else if (t.includes('/')) t = t.replace(/\/+$/, '').split('/').pop();
  t = t.toUpperCase().replace(/^#/, '').replace(/O/g, '0');
  return t ? `#${t}` : '';
};
const gameLine = (g) => g && [g.name, g.th ? `TH${g.th}` : '', g.clan || 'من غير كلان'].filter(Boolean).join(' · ');
let editTimer = null;
const lookupEditTag = () => {
  clearTimeout(editTimer);
  const e = editing.value;
  if (!e) return;
  const tag = tagFromInput(e.player_tag);
  e.game = null;
  if (!tag || tag === e.oldTag) { e.lookup = ''; return; }
  if (!/^#[0289PYLQGRJCUV]{5,12}$/.test(tag)) { e.lookup = 'bad'; return; }
  e.lookup = 'loading';
  editTimer = setTimeout(async () => {
    const still = () => editing.value?.id === e.id && tagFromInput(editing.value.player_tag) === tag;
    try {
      const { data } = await api.get(`/api/player/${encodeURIComponent(tag)}`);
      if (!still()) return;
      e.player_tag = data.tag; // a pasted link becomes the clean tag
      e.game = { tag: data.tag, name: data.name, th: data.townHallLevel, clan: data.clan ? clanName(data.clan.tag, data.clan.name) : '' };
      e.player_name = data.name;
      if (!e.th) e.th = data.townHallLevel; // keep the TH of the league when it is known
      e.lookup = 'ok';
    } catch (err) {
      if (still()) e.lookup = err.response?.status === 404 ? 'bad' : 'error';
    }
  }, 400);
};
const saveEdit = () => run(async () => {
  // TH is not typed: it comes with the village from the game (players table)
  const { id, player_name, th, whatsapp, oldTag } = editing.value;
  const player_tag = tagFromInput(editing.value.player_tag) || null;
  // A new ID: read the village from the game so its current name and TH are saved too
  let game = null;
  if (player_tag && editing.value.game?.tag === player_tag) {
    game = { name: editing.value.game.name, th: editing.value.game.th };
  } else if (player_tag && player_tag !== oldTag) {
    try {
      const { data } = await api.get(`/api/player/${encodeURIComponent(player_tag)}`);
      game = { name: data.name, th: data.townHallLevel };
    } catch (err) {
      if (err.response?.status === 404) throw { response: { data: { error: 'Invalid player tag' } } };
    }
  }
  // The row's bonus (found by its old tag or name) follows the new tag and name, so it stays on this row
  const row = active.value.selections.find((x) => x.id === id);
  const bonus = row && bonusFor(row);
  const body = { player_tag, th: th || null, whatsapp: whatsapp.trim() || null };
  const linked = player_tag && player_tag !== oldTag;
  if (linked && row && !sameName(row.player_name, player_name)) {
    // Saved first under the sheet's name, so the server remembers that name as one of the village's
    // names (that is how the same name in other leagues is known to be this player), then the new name
    await api.patch(`/api/admin/selections/${id}`, { ...body, player_name: row.player_name, game });
    await api.patch(`/api/admin/selections/${id}`, { ...body, player_name });
  } else {
    await api.patch(`/api/admin/selections/${id}`, { ...body, player_name, game });
  }
  editing.value = null;
  if (bonus && (bonus.player_tag !== player_tag || !sameName(bonus.player_name, player_name))) {
    try {
      await api.patch(`/api/admin/bonuses/${bonus.id}`, { player_tag, player_name });
    } catch (err) {
      toastError(`اللاعب اتحفظ، بس البونص مااتنقلش: ${apiError(err)}`);
    }
  }
  // A new link: the same name without an ID in every other league gets this ID too
  let more = 0;
  if (linked) {
    try {
      const { data } = await api.post('/api/admin/players/link-names');
      more = data.selections + data.bonuses;
    } catch { /* the row itself is saved; the button "ربط الأسماء بالتاجات" can run it again */ }
  }
  showToast(more ? `اتحفظ، واتربط كمان ${more} في دوريات تانية` : 'اتحفظ');
});
const removeSelection = async (s) => {
  if (!(await confirmDelete(`حذف ${s.player_name}؟`, `من ${clanName(activeTag.value)} في دوري ${league.value.label}، ومعاه أرقامه في الدوري ده`))) return;
  run(() => api.delete(`/api/admin/selections/${s.id}`), 'اتحذف');
};

// ── Players from the game: members of any of our clans (a player may have moved to another clan
//    since the league), or one player by ID. They are always added to the league's active clan.
// mode: 'add' (tick players to add) or 'link' (click the village the edited row is)
const members = reactive({ open: false, mode: 'add', clan: '', loading: false, looking: false, error: '', q: '', byClan: {}, found: [], picked: [] });
// Our clans, the league's active clan first
const memberClans = computed(() => [activeTag.value, ...topClans.map((c) => c.tag).filter((t) => t !== activeTag.value)]);
const takenTags = computed(() => new Set((active.value?.selections || []).map((s) => s.player_tag).filter(Boolean)));
const fetchClanMembers = async (tag) => {
  if (members.byClan[tag]) return;
  const { data } = await api.get(`/api/clan/${encodeURIComponent(tag)}`);
  members.byClan[tag] = data.memberList.map((m) => ({ tag: m.tag, name: m.name, th: m.townHallLevel, clan: tag, clanLabel: clanName(tag, data.name) }));
};
let membersReq = 0; // only the last clan pressed sets loading / error
const loadMembersClan = async (tag) => {
  const req = ++membersReq;
  Object.assign(members, { clan: tag, error: '', loading: true });
  try {
    if (tag === 'all') {
      const res = await Promise.allSettled(memberClans.value.map(fetchClanMembers));
      if (res.every((r) => r.status === 'rejected')) throw new Error();
    } else {
      await fetchClanMembers(tag);
    }
  } catch {
    if (req === membersReq) members.error = 'مقدرتش أجيب أعضاء الكلان';
  } finally {
    if (req === membersReq) members.loading = false;
  }
};
const openMembers = () => {
  Object.assign(members, { open: true, mode: 'add', q: '', byClan: {}, found: [], picked: [] });
  loadMembersClan(activeTag.value);
};
// While editing a row: find which village it is among all our clans' members
const openLinkPicker = () => {
  Object.assign(members, { open: true, mode: 'link', q: '', byClan: {}, found: [], picked: [] });
  loadMembersClan('all');
};
const pickLink = (m) => {
  members.open = false;
  if (!editing.value) return;
  editing.value.player_tag = m.tag;
  lookupEditTag(); // reads the village from the game: fills the name and TH and shows who it is
};
// A player tag typed in the search box (game tags use only these letters)
const tagQuery = computed(() => {
  const t = members.q.trim().toUpperCase().replace(/^#/, '');
  return /^[0289PYLQGRJCUV]{5,12}$/.test(t) ? `#${t}` : '';
});
const shownMembers = computed(() => {
  const base = members.clan === 'all'
    ? memberClans.value.flatMap((c) => members.byClan[c] || [])
    : members.byClan[members.clan] || [];
  const q = members.q.trim().toLowerCase();
  const qTag = q.replace(/^#/, '');
  const seen = new Set();
  return [...members.found, ...[...base].sort((a, b) => b.th - a.th)]
    .filter((m) => {
      if (seen.has(m.tag)) return false;
      seen.add(m.tag);
      return !q || m.name.toLowerCase().includes(q) || m.tag.slice(1).toLowerCase().includes(qTag);
    })
    .map((m) => ({ ...m, already: takenTags.value.has(m.tag) }));
});
const tagShown = computed(() => shownMembers.value.some((m) => m.tag === tagQuery.value));
const lookupTag = async () => {
  const tag = tagQuery.value;
  if (!tag || members.looking) return;
  members.looking = true;
  try {
    const { data } = await api.get(`/api/player/${encodeURIComponent(tag)}`);
    const p = { tag: data.tag, name: data.name, th: data.townHallLevel, found: true,
      clan: data.clan?.tag || '', clanLabel: data.clan ? clanName(data.clan.tag, data.clan.name) : 'من غير كلان' };
    if (members.mode === 'link') {
      if (takenTags.value.has(p.tag)) toastError(`${p.name} متسجل في الكلان ده في الدوري ده`);
      else pickLink(p);
      return;
    }
    members.found = [p, ...members.found.filter((m) => m.tag !== p.tag)];
    if (!takenTags.value.has(p.tag) && !members.picked.includes(p.tag)) members.picked.push(p.tag);
  } catch (err) {
    toastError(err.response?.status === 404 ? `مفيش لاعب بالـ ID ${tag}` : 'مقدرتش أجيب اللاعب من اللعبة');
  } finally {
    members.looking = false;
  }
};
const selectShown = () => {
  const add = shownMembers.value.filter((m) => !m.already).map((m) => m.tag);
  members.picked = [...new Set([...members.picked, ...add])];
};
const addMembers = () => run(async () => {
  // Picks are kept across clans, so look them up in everything loaded
  const all = new Map([...Object.values(members.byClan).flat(), ...members.found].map((m) => [m.tag, m]));
  const picked = members.picked.map((t) => all.get(t)).filter(Boolean);
  const added = await postPlayers(picked.map((m) => ({ tag: m.tag, name: m.name, th: m.th })));
  members.open = false;
  showToast(`اتضاف ${added} لاعب`);
});

// ── Link names without a tag to known villages (server side, every league)
const untagged = computed(() => (active.value?.selections || []).filter((s) => !s.player_tag).length);
const linkNames = () => run(async () => {
  const { data } = await api.post('/api/admin/players/link-names');
  const left = data.unmatched.length;
  if (data.selections || data.bonuses) showToast(`اتربط ${data.selections + data.bonuses}${left ? `، وفاضل ${left} من غير تاج` : ''}`);
  else toast(left ? `مالقيتش قرية بنفس الاسم لـ ${left} لاعب، اربطهم بإيدك من ✎` : 'كله مربوط', 'info', 3500);
});

// ── Remove clan / league
const removeClan = async () => {
  if (!(await confirmDelete(`حذف ${clanName(activeTag.value)} من دوري ${league.value.label}؟`, 'هيتحذف معاه كل لاعيبته وبونصه في الدوري ده'))) return;
  run(() => api.delete(clanPath()), 'اتحذف');
};
const deleteLeague = async () => {
  if (!(await confirmDelete(`حذف دوري ${league.value.label} بالكامل؟`, 'كل الكلانات واللاعيبة والبونص اللي فيه هيتحذفوا، ومفيش رجوع'))) return;
  try {
    await api.delete(`/api/admin/leagues/${league.value.id}`);
    showToast(`اتحذف دوري ${league.value.label}`);
    router.push('/leagues');
  } catch (err) {
    toastError(apiError(err));
  }
};
</script>
<style scoped>
/* Light frame around the participants table */
.table-box {
  border: 1px solid var(--color-sky-line);
  border-radius: 1rem;
  background: #fff;
  box-shadow: 0 1px 2px rgb(15 40 80 / 0.06);
}
.sheet {
  border-collapse: collapse;
  font-size: 1rem;
}
.sheet th {
  background: #f3f9ff;
  color: var(--color-ink-soft);
  font-size: 0.82rem;
  font-weight: 800;
  padding: 0.75rem 0.6rem;
  white-space: nowrap;
}
.sheet td {
  padding: 0.7rem 0.8rem;
  border-top: 1px solid var(--color-sky-line);
  vertical-align: middle;
}
.sheet th + th,
.sheet td + td {
  border-inline-start: 1px solid var(--color-sky-line);
}
.sheet tbody tr {
  background: #fff;
}
.sheet tbody tr:hover {
  background: #f8fbff;
}
.sheet tbody tr.has-bonus {
  background: #f0fdf4;
}
/* War columns: tighter cells so the whole table fits a normal screen without scrolling
   (narrow screens still scroll sideways) */
.wars-mode th,
.wars-mode td {
  padding-inline: 0.4rem;
}
.wars-mode .war-cell {
  padding-inline: 0.2rem;
}
.wars-mode .copy-chip {
  padding-inline: 0.3rem;
  font-size: 0.8rem;
}
/* Bonus and edit/delete: just as wide as their buttons */
.stick-bonus,
.stick-actions {
  width: 1%;
  white-space: nowrap;
}
/* ID / phone: the value, then small copy and link icons */
.val-row {
  display: inline-flex;
  align-items: center;
  gap: 0.15rem;
  white-space: nowrap;
}
.val-text {
  margin-inline: 0.15rem;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.8rem;
  font-weight: 600;
}
.copy-text {
  border-radius: 0.4rem;
  padding: 0.1rem 0.3rem;
}
.copy-text:hover {
  background: #e0efff;
  color: var(--color-royal-600);
}
.val-icon {
  display: inline-flex;
  height: 1.45rem;
  width: 1.45rem;
  align-items: center;
  justify-content: center;
  border-radius: 0.4rem;
  color: var(--color-ink-soft);
}
.val-icon:hover {
  background: #e0efff;
  color: var(--color-royal-600);
}
.val-icon.wa:hover {
  background: #dcfce7;
  color: #15803d;
}
/* Click to copy (ID, phone) */
.copy-chip {
  border-radius: 0.5rem;
  padding: 0.2rem 0.55rem;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--color-ink);
  white-space: nowrap;
  transition: background 0.15s, color 0.15s;
}
.copy-chip:hover {
  background: #e0efff;
  color: var(--color-royal-600);
}
.copy-chip:active {
  transform: scale(0.97);
}
.wa-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  color: #15803d;
  letter-spacing: 0.05em;
}
.wa-chip:hover {
  background: #dcfce7;
  color: #166534;
}
.eye-btn {
  display: inline-flex;
  border-radius: 0.4rem;
  padding: 0.15rem;
  color: var(--color-ink-soft);
}
.eye-btn:hover {
  background: #e0efff;
  color: var(--color-royal-600);
}
/* Player, ID and phone: three columns of the same width; a longer name is cut with "…" (full name on hover) */
.eq-col {
  width: 11.5rem;
  min-width: 11.5rem;
  max-width: 11.5rem;
}
.name-cell {
  white-space: nowrap;
  line-height: 1.25;
}
.name-row {
  max-width: 100%;
}
.name-text {
  display: block;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}
.seg {
  display: inline-flex;
  gap: 0.25rem;
  border-radius: 0.75rem;
  background: #f3f9ff;
  padding: 0.25rem;
}
.seg button {
  border-radius: 0.55rem;
  padding: 0.35rem 0.9rem;
  font-size: 0.85rem;
  font-weight: 800;
  color: var(--color-ink-soft);
}
.seg button.on {
  background: #fff;
  color: var(--color-ink);
  box-shadow: 0 1px 3px rgb(0 0 0 / 0.12);
}
.icon-btn {
  display: inline-flex;
  height: 1.9rem;
  width: 1.9rem;
  align-items: center;
  justify-content: center;
  border-radius: 0.5rem;
  color: var(--color-ink-soft);
}
.icon-btn:hover {
  background: #f3f9ff;
  color: var(--color-ink);
}
.icon-btn.danger:hover {
  background: #fef2f2;
  color: #dc2626;
}
</style>
