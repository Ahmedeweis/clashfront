// The site's fixed clans: the single source for every page (order here = order everywhere).
//   name        display name on the site
//   exportName  name written in PDF / Excel exports (latin, the PDF font has no Arabic)
//   cwl         color key in CWL Manage; clans without it are not part of the distribution
//   rgb         CWL color for the PDF export
//   bg / ring   Tailwind classes for the CWL Manage buttons (full class names so Tailwind keeps them)
//   tint        Tailwind classes that mark a player given to this clan in CWL Manage
export const topClans = [
  {
    name: "Fiery Wars",
    tag: "#2PYCUY8RG",
    exportName: "Fiery Wars Exllent CWL",
    cwl: "red",
    rgb: [220, 38, 38],
    bg: "bg-red-500 hover:bg-red-600",
    ring: "ring-red-500",
    tint: "bg-red-100 text-red-800",
  },
  {
    name: "درع العراق",
    tag: "#QL92PVUC",
    exportName: "IRAQ #2nd CWL",
    cwl: "green",
    rgb: [22, 163, 74],
    bg: "bg-green-500 hover:bg-green-600",
    ring: "ring-green-500",
    tint: "bg-green-100 text-green-800",
  },
  {
    name: "Super",
    tag: "#2QGU09G0R",
    exportName: "super",
    cwl: "blue",
    rgb: [37, 99, 235],
    bg: "bg-blue-500 hover:bg-blue-600",
    ring: "ring-blue-500",
    tint: "bg-blue-100 text-blue-800",
  },
  {
    name: "EGY",
    tag: "#2LGV2CLQ2",
    exportName: "EGY",
    cwl: "orange",
    rgb: [234, 88, 12],
    bg: "bg-orange-500 hover:bg-orange-600",
    ring: "ring-orange-500",
    tint: "bg-orange-100 text-orange-800",
  },
  {
    name: "ارض النخبة",
    tag: "#2PPCCLUQV",
    exportName: "Nokpa land",
    cwl: "yellow",
    rgb: [202, 138, 4],
    bg: "bg-amber-500 hover:bg-amber-600",
    ring: "ring-amber-500",
    tint: "bg-amber-100 text-amber-800",
  },
  {
    name: "Game of thronse",
    tag: "#YLGG2J9Y",
    exportName: "Game of thronse",
    cwl: "purple",
    rgb: [147, 51, 234],
    bg: "bg-purple-500 hover:bg-purple-600",
    ring: "ring-purple-500",
    tint: "bg-purple-100 text-purple-800",
  },
  {
    name: "Dark knight",
    tag: "#Q0LQV9PG",
  },
];
// Clans that take part in the CWL Manage distribution, in the same order
export const cwlClans = topClans.filter((c) => c.cwl);

// In-game link that opens the clan profile in Clash of Clans
export const clanLink = (tag) =>
  `https://link.clashofclans.com/ar?action=OpenClanProfile&tag=${String(tag).replace(/^#/, '')}`;
