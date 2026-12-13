// Species, spots and tackle for Lantern Tide. Every name here is invented for this game.
export const SPOTS = [
{ id: 'reeds', name: 'Reed shallows', hint: 'quick nibbles, small bright fish', x0: 430, x1: 640, depth: 0.35, biteSpeed: 1.35 },
{ id: 'pier', name: 'Lantern pier', hint: 'steady bites, silver fish', x0: 640, x1: 900, depth: 0.6, biteSpeed: 1.0 },
{ id: 'deep', name: 'Deep channel', hint: 'slow bites, heavy fighters', x0: 900, x1: 1240, depth: 1.0, biteSpeed: 0.62 },
];

export const SPECIES = [
{ id: 'dace', name: 'Silver Dace', spots: ['reeds', 'pier'], rarity: 30, kg: [0.2, 0.7], coinsPerKg: 55, fight: 0.5, body: '#c8d6e8', belly: '#f2f6fb', fin: '#7fa3c8', stripe: '#5b84ad', shape: 'slim' },
{ id: 'perch', name: 'Ember Perch', spots: ['reeds', 'pier'], rarity: 24, kg: [0.4, 1.3], coinsPerKg: 70, fight: 0.8, body: '#d97b3f', belly: '#f7d9ae', fin: '#8f3d1d', stripe: '#7a3418', shape: 'deep' },
{ id: 'carp', name: 'Lantern Carp', spots: ['pier', 'reeds'], rarity: 18, kg: [0.9, 3.2], coinsPerKg: 62, fight: 1.1, body: '#c9a24b', belly: '#f3e2ae', fin: '#8a6a24', stripe: '#a37f2e', shape: 'deep' },
{ id: 'trout', name: 'Moon Trout', spots: ['pier', 'deep'], rarity: 14, kg: [0.7, 2.4], coinsPerKg: 110, fight: 1.4, body: '#7fb3b0', belly: '#eef6ef', fin: '#3f7a78', stripe: '#e8a2b8', shape: 'slim' },
{ id: 'pike', name: 'Reed Pike', spots: ['reeds', 'deep'], rarity: 8, kg: [1.6, 4.6], coinsPerKg: 95, fight: 1.8, body: '#5d7d4a', belly: '#dfe6c4', fin: '#38502a', stripe: '#cfe0a8', shape: 'long' },
{ id: 'catfish', name: 'Old Bell Catfish', spots: ['deep'], rarity: 9, kg: [2.5, 7.5], coinsPerKg: 88, fight: 2.1, body: '#4a4a6e', belly: '#b9b9d4', fin: '#2e2e4a', stripe: '#8a8ab0', shape: 'broad' },
{ id: 'eel', name: 'Glass Eel', spots: ['deep', 'pier'], rarity: 5, kg: [0.5, 1.6], coinsPerKg: 230, fight: 1.6, body: '#a8e6e0', belly: '#ffffff', fin: '#5fb8b0', stripe: '#dffcf8', shape: 'eel' },
{ id: 'koi', name: 'Emperor Koi', spots: ['pier', 'deep', 'reeds'], rarity: 2, kg: [1.8, 5.2], coinsPerKg: 340, fight: 2.4, body: '#f2ede2', belly: '#ffffff', fin: '#d94f30', stripe: '#d94f30', shape: 'deep' },
];

export const TACKLE = [
{ id: 'rod', name: 'Bamboo rod', tiers: ['Cracked cane', 'Bamboo rod', 'Split-cane rod', 'Master lacquer rod'], prices: [0, 120, 300, 650], blurb: 'A stiffer rod drains a hooked fish faster.' },
{ id: 'line', name: 'Silk line', tiers: ['Hemp twine', 'Silk line', 'Braided silk', 'Moon-silk line'], prices: [0, 90, 240, 520], blurb: 'Stronger line widens the safe tension band.' },
{ id: 'lure', name: 'Glow lure', tiers: ['Bread ball', 'Glow lure', 'Firefly lure', 'Lantern lure'], prices: [0, 100, 260, 560], blurb: 'A brighter lure bites sooner and tempts rarer fish.' },
];

export const GOAL_COINS = 900;
export const DAY_SECONDS = 180;
export const TOTAL_DAYS = 3;

export function spotAtX(x) {
return SPOTS.find((s) => x >= s.x0 && x <= s.x1) || SPOTS[1];
}

export function pickSpecies(spotId, lureTier, ringBonus, rand) {
const pool = SPECIES.filter((s) => s.spots.includes(spotId));
const weights = pool.map((s) => {
const rareBoost = s.rarity <= 9 ? 1 + lureTier * 0.55 + (ringBonus ? 1.1 : 0) : 1;
return s.rarity * rareBoost;
});
const total = weights.reduce((a, b) => a + b, 0);
let roll = rand() * total;
for (let i = 0; i < pool.length; i++) {
roll -= weights[i];
if (roll <= 0) return pool[i];
}
return pool[0];
}

export function rollCatch(species, rand) {
const [lo, hi] = species.kg;
const t = Math.pow(rand(), 1.6);
const kg = lo + (hi - lo) * t;
const cm = Math.round(16 + kg * 13 + rand() * 6);
const coins = Math.max(4, Math.round(kg * species.coinsPerKg * (0.9 + rand() * 0.25)));
return { species, kg, cm, coins, trophy: t > 0.86 };
}
