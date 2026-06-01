export const REGION_GEN = {
  kanto: 1,
  johto: 2,
  hoenn: 3,
  sinnoh: 4,
  unova: 5,
  kalos: 6,
  alola: 7,
  galar: 8,
  paldea: 9
};

export const GEN_RANGE = {
  1: [1, 151],
  2: [152, 251],
  3: [252, 386],
  4: [387, 493],
  5: [494, 649],
  6: [650, 721],
  7: [722, 809],
  8: [810, 905],
  9: [906, 1025]
};

export const LEGENDARIES = new Set([
  144, 145, 146, 150, 151, 243, 244, 245, 249, 250, 251, 377, 378, 379, 380, 381, 382, 383, 384, 385, 386,
  480, 481, 482, 483, 484, 485, 486, 487, 488, 489, 490, 491, 492, 493, 494, 638, 639, 640, 641, 642, 643,
  644, 645, 646, 647, 648, 649, 716, 717, 718, 719, 720, 721, 785, 786, 787, 788, 789, 790, 791, 792, 793,
  794, 795, 796, 797, 798, 799, 800, 801, 802, 803, 804, 805, 806, 807, 808, 809, 888, 889, 890, 891, 892,
  893, 894, 895, 896, 897, 898, 905, 984, 985, 986, 987, 988, 989, 990, 991, 992, 993, 994, 995, 1001,
  1002, 1003, 1004, 1005, 1006, 1007, 1008, 1009, 1010
]);

// Type colors (badge background)
export const TC = {
  normal: '#9A9A72',
  fire: '#D46A1E',
  water: '#4870D8',
  electric: '#C8A800',
  grass: '#5A9A38',
  ice: '#60A8A8',
  fighting: '#A02020',
  poison: '#803080',
  ground: '#B88030',
  flying: '#8070C8',
  psychic: '#C84070',
  bug: '#808010',
  rock: '#907820',
  ghost: '#504878',
  dragon: '#5020C8',
  dark: '#504030',
  steel: '#909090',
  fairy: '#C07090'
};

// Region accent color
export const ACCENT = {
  kanto: '#D85A30',
  johto: '#639922',
  hoenn: '#378ADD',
  sinnoh: '#7F77DD',
  unova: '#888780',
  kalos: '#D4537E',
  alola: '#BA7517',
  galar: '#1D9E75',
  paldea: '#E24B4A'
};

// Region pill background
export const RC = {
  kanto: '#F5C4B3',
  johto: '#C0DD97',
  hoenn: '#B5D4F4',
  sinnoh: '#EEEDFE',
  unova: '#D3D1C7',
  kalos: '#F4C0D1',
  alola: '#FAC775',
  galar: '#9FE1CB',
  paldea: '#F7C1C1'
};

// Region pill text color
export const RT = {
  kanto: '#712B13',
  johto: '#27500A',
  hoenn: '#0C447C',
  sinnoh: '#3C3489',
  unova: '#444441',
  kalos: '#72243E',
  alola: '#633806',
  galar: '#085041',
  paldea: '#791F1F'
};

// CSS theme customizations depending on selected type
export const TYPE_THEMES = {
  normal: { color: '#9ca3af', glow: 'rgba(156, 163, 175, 0.12)' },
  fire: { color: '#ef4444', glow: 'rgba(239, 68, 68, 0.12)' },
  water: { color: '#3b82f6', glow: 'rgba(59, 130, 246, 0.12)' },
  electric: { color: '#eab308', glow: 'rgba(234, 179, 8, 0.12)' },
  grass: { color: '#22c55e', glow: 'rgba(34, 197, 94, 0.12)' },
  ice: { color: '#06b6d4', glow: 'rgba(6, 182, 212, 0.12)' },
  fighting: { color: '#dc2626', glow: 'rgba(220, 38, 38, 0.12)' },
  poison: { color: '#a855f7', glow: 'rgba(168, 85, 247, 0.12)' },
  ground: { color: '#b45309', glow: 'rgba(180, 83, 9, 0.12)' },
  flying: { color: '#6366f1', glow: 'rgba(99, 102, 241, 0.12)' },
  psychic: { color: '#ec4899', glow: 'rgba(236, 72, 153, 0.12)' },
  bug: { color: '#84cc16', glow: 'rgba(132, 204, 22, 0.12)' },
  rock: { color: '#78350f', glow: 'rgba(120, 53, 15, 0.12)' },
  ghost: { color: '#8b5cf6', glow: 'rgba(139, 92, 246, 0.12)' },
  dragon: { color: '#4f46e5', glow: 'rgba(79, 70, 229, 0.12)' },
  dark: { color: '#374151', glow: 'rgba(55, 65, 81, 0.12)' },
  steel: { color: '#6b7280', glow: 'rgba(107, 114, 128, 0.12)' },
  fairy: { color: '#f472b6', glow: 'rgba(244, 114, 182, 0.12)' }
};

// Type charts mapping weakness/resistances/immunities
export const TYPE_CHART = {
  normal: { weaknesses: ['fighting'], resistances: [], immunities: ['ghost'] },
  fire: { weaknesses: ['water', 'ground', 'rock'], resistances: ['fire', 'grass', 'ice', 'bug', 'steel', 'fairy'], immunities: [] },
  water: { weaknesses: ['electric', 'grass'], resistances: ['fire', 'water', 'ice', 'steel'], immunities: [] },
  electric: { weaknesses: ['ground'], resistances: ['electric', 'flying', 'steel'], immunities: [] },
  grass: { weaknesses: ['fire', 'ice', 'poison', 'flying', 'bug'], resistances: ['water', 'electric', 'grass', 'ground'], immunities: [] },
  ice: { weaknesses: ['fire', 'fighting', 'rock', 'steel'], resistances: ['ice'], immunities: [] },
  fighting: { weaknesses: ['flying', 'psychic', 'fairy'], resistances: ['bug', 'rock', 'dark'], immunities: [] },
  poison: { weaknesses: ['ground', 'psychic'], resistances: ['grass', 'fighting', 'poison', 'bug', 'fairy'], immunities: [] },
  ground: { weaknesses: ['water', 'grass', 'ice'], resistances: ['poison', 'rock'], immunities: ['electric'] },
  flying: { weaknesses: ['electric', 'ice', 'rock'], resistances: ['grass', 'fighting', 'bug'], immunities: ['ground'] },
  psychic: { weaknesses: ['bug', 'ghost', 'dark'], resistances: ['fighting', 'psychic'], immunities: [] },
  bug: { weaknesses: ['fire', 'flying', 'rock'], resistances: ['grass', 'fighting', 'ground'], immunities: [] },
  rock: { weaknesses: ['water', 'grass', 'fighting', 'ground', 'steel'], resistances: ['normal', 'fire', 'poison', 'flying'], immunities: [] },
  ghost: { weaknesses: ['ghost', 'dark'], resistances: ['poison', 'bug'], immunities: ['normal', 'fighting'] },
  dragon: { weaknesses: ['ice', 'dragon', 'fairy'], resistances: ['fire', 'water', 'electric', 'grass'], immunities: [] },
  dark: { weaknesses: ['fighting', 'bug', 'fairy'], resistances: ['ghost', 'dark'], immunities: ['psychic'] },
  steel: { weaknesses: ['fire', 'fighting', 'ground'], resistances: ['normal', 'grass', 'ice', 'flying', 'psychic', 'bug', 'rock', 'dragon', 'steel', 'fairy'], immunities: ['poison'] },
  fairy: { weaknesses: ['poison', 'steel'], resistances: ['fighting', 'bug', 'dark'], immunities: ['dragon'] }
};
