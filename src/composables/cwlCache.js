import axios from "axios";

// In-memory cache for CWL data, shared by the CWL pages for the whole visit (it survives
// moving between pages, not a full reload).
//   - an ended war never changes → fetched once
//   - the group and wars still in progress → refetched only when older than TTL_MS
const TTL_MS = 60_000;
const groups = new Map(); // clan tag → { data, at }
const wars = new Map();   // war tag  → { data, at }

const isFresh = (entry) => Date.now() - entry.at < TTL_MS;

/** Cached group for a clan (or undefined), without fetching. */
export const peekGroup = (clanTag) => groups.get(clanTag)?.data;

/** Cached war (or undefined), without fetching. */
export const peekWar = (warTag) => wars.get(warTag)?.data;

export const fetchGroup = async (clanTag) => {
  const hit = groups.get(clanTag);
  if (hit && isFresh(hit)) return hit.data;
  const { data } = await axios.get(`/api/clan/${encodeURIComponent(clanTag)}/cwl`);
  groups.set(clanTag, { data, at: Date.now() });
  return data;
};

export const fetchWar = async (warTag) => {
  const hit = wars.get(warTag);
  if (hit && (hit.data?.state === "warEnded" || isFresh(hit))) return hit.data;
  const { data } = await axios.get(`/api/cwl/war/${encodeURIComponent(warTag)}`);
  wars.set(warTag, { data, at: Date.now() });
  return data;
};

/** Unique real war tags of a CWL group ("#0" = round not drawn yet). */
export const warTagsOf = (group) =>
  [...new Set((group?.rounds || []).flatMap((r) => r.warTags.filter((t) => t !== "#0")))];
