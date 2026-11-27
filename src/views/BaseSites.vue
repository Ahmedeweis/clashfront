<template>
  <section dir="rtl" class="min-h-[calc(100vh-4rem)] bg-gray-50 px-4 py-10">
    <div class="mx-auto max-w-4xl space-y-8">
      <header class="text-center">
        <h1 class="text-2xl font-extrabold text-[#0F172A] md:text-3xl">تصاميم القواعد</h1>
        <p class="mt-2 text-sm text-slate-500">مواقع تلاقي فيها تصميم قاعدة وتنسخه في اللعبة بلينك</p>
      </header>

      <div class="grid gap-4 sm:grid-cols-2">
        <a v-for="site in baseSites" :key="site.url" :href="site.url" target="_blank" rel="noopener noreferrer"
          class="group flex flex-col rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#DC2626]/40 hover:shadow-md">
          <div class="flex items-center gap-3">
            <div class="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#f9f9f9]">
              <img :src="iconUrl(site.url)" alt="" class="h-8 w-8 object-contain" loading="lazy"
                @error="(e) => (e.target.src = '/master.png')" />
            </div>
            <div class="min-w-0 flex-1">
              <h2 class="truncate text-lg font-bold text-[#0F172A] group-hover:text-[#DC2626]">{{ site.name }}</h2>
              <p dir="ltr" class="truncate text-start text-xs text-slate-400">{{ hostOf(site.url) }}</p>
            </div>
            <span v-if="site.tag" class="shrink-0 rounded-lg bg-red-50 px-2 py-1 text-xs font-semibold text-[#DC2626]">
              {{ site.tag }}
            </span>
          </div>
          <p class="mt-4 flex-1 text-sm leading-relaxed text-slate-600">{{ site.desc }}</p>
          <span class="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#DC2626]">
            افتح الموقع
            <svg class="h-4 w-4 rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M14 5l7 7-7 7M21 12H3" />
            </svg>
          </span>
        </a>
      </div>
    </div>
  </section>
</template>

<script setup>
import { baseSites } from '../constants/baseSites';

const hostOf = (url) => new URL(url).hostname.replace(/^www\./, '');
// Site icon from Google's favicon service (falls back to the app icon if it fails)
const iconUrl = (url) => `https://www.google.com/s2/favicons?domain=${hostOf(url)}&sz=64`;
</script>
