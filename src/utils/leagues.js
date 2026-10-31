// War league icons live in /public/leagues, one per league family (tiers I/II/III share it):
// "Champion League III" -> champion.png, "Legend League" -> legend.png
export const leagueIconUrl = (league) => {
  if (!league?.name) return null;
  return `/leagues/${league.name.split(' ')[0].toLowerCase()}.png`;
};
