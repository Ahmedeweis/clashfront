// Shared bits for the admin pages (league log and bonus board).
import { topClans, cwlClans } from '../../constants/clans';

export const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

const ourClan = (tag) => topClans.find((c) => c.tag === tag);

/** Display name of a clan: ours from constants/clans.js, otherwise the saved name or the tag. */
export const clanName = (tag, savedName) => ourClan(tag)?.name || savedName || tag;

/** The clan's CWL color (rgb from constants/clans.js), grey for other clans. */
export const clanColor = (tag) => {
  const rgb = ourClan(tag)?.rgb;
  return rgb ? `rgb(${rgb.join(',')})` : '#94a3b8';
};

/** Clans in the site's order (constants/clans.js), unknown clans after them. */
export const sortClans = (list, key = 'clan_tag') => {
  const order = (tag) => {
    const i = topClans.findIndex((c) => c.tag === tag);
    return i === -1 ? 99 : i;
  };
  return [...list].sort((a, b) => order(a[key]) - order(b[key]));
};

/** The clans offered in the admin pages: our CWL clans. */
export const leagueClans = cwlClans;

/** One key per player across records: the tag, or the name when there is no tag yet. */
export const playerKey = (tag, name) => tag || `name:${String(name || '').trim().toLowerCase()}`;
