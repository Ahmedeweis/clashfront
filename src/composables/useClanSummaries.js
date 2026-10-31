import { ref } from 'vue';
import api from '../utils/axios';
import { topClans } from '../constants/clans';

// Shared across pages: badge, name and war league of the fixed clans, loaded once per session
const summaries = ref({});
let loaded = false;

const load = () => {
  if (loaded) return;
  loaded = true;
  topClans.forEach(async ({ tag }) => {
    try {
      const { data } = await api.get(`/api/clan/${encodeURIComponent(tag)}`);
      summaries.value[tag] = data;
    } catch {
      summaries.value[tag] = { warLeague: null };
    }
  });
};

export const useClanSummaries = () => {
  load();
  return summaries;
};
