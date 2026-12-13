// Lantern Tide game state and input: aim, charge, cast, wait, hook, reel, log, shop, settle.
import { SPOTS, SPECIES, TACKLE, GOAL_COINS, DAY_SECONDS, TOTAL_DAYS, spotAtX, pickSpecies, rollCatch } from './data.js';
import { drawScene, drawFishShape, WATER_Y, ROD_TIP } from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';

const canvas = document.getElementById('lake');
const ctx = canvas.getContext('2d');
const $ = (id) => document.getElementById(id);
const rand = Math.random;

const state = {
mode: 'title',
day: 1,
clock: DAY_SECONDS,
dayFrac: 0,
coins: 0,
earned: 0,
caught: [],
dex: new Set(),
gear: { rod: 0, line: 0, lure: 0 },
aimX: 760,
power: 0,
powerDir: 1,
bobber: null,
lineEnd: null,
hooked: null,
rodBend: 0,
rings: [],
ambientFish: [],
particles: [],
waitTimer: 0,
biteTimer: 0,
nibbles: 0,
castSpot: null,
ringBonus: false,
tension: 0,
fishStamina: 1,
fishRun: 0,
reelHeld: false,
flyT: 0,
flyFrom: null,
flyTo: null,
frozen: false,
};

function newRings() {
state.rings = SPOTS.map((s, i) => ({
x: s.x0 + 60 + rand() * (s.x1 - s.x0 - 120),
phase: i * 2.1,
}));
}

function seedAmbient() {
state.ambientFish = [];
for (let i = 0; i < 9; i++) {
const species = SPECIES[Math.floor(rand() * SPECIES.length)];
state.ambientFish.push({
species,
x: 430 + rand() * 800,
y: WATER_Y + 90 + rand() * 130,
len: 38 + rand() * 44,
dir: rand() < 0.5 ? -1 : 1,
speed: 9 + rand() * 16,
phase: rand() * 6,
});
}
}

function setPrompt(text) { $('prompt').textContent = text; }

function refreshHud() {
$('ui-day').textContent = state.day + ' / ' + TOTAL_DAYS;
const secs = Math.max(0, Math.ceil(state.clock));
$('ui-clock').textContent = Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0');
$('ui-clock-fill').style.width = (state.clock / DAY_SECONDS * 100) + '%';
$('ui-caught').textContent = state.caught.length + (state.caught.length === 1 ? ' fish' : ' fish');
$('ui-coins').textContent = state.coins;
$('ui-goal').textContent = state.earned + ' / ' + GOAL_COINS;
$('ui-goal-fill').style.width = Math.min(100, state.earned / GOAL_COINS * 100) + '%';
const spot = spotAtX(state.aimX);
$('ui-spot').textContent = spot.name;
$('ui-spot-hint').textContent = spot.hint;
}

function refreshLog() {
const list = $('log-list');
list.innerHTML = '';
const recent = [...state.caught].reverse().slice(0, 8);
for (const c of recent) {
const li = document.createElement('li');
const left = document.createElement('b');
left.textContent = (c.trophy ? '★ ' : '') + c.species.name;
if (c.species.rarity <= 9) left.className = 'rare';
const right = document.createElement('span');
right.textContent = c.kg.toFixed(2) + ' kg · ' + c.coins + ' coins';
li.append(left, right);
list.append(li);
}
const totalKg = state.caught.reduce((a, c) => a + c.kg, 0);
const best = state.caught.reduce((a, c) => (c.kg > (a?.kg || 0) ? c : a), null);
$('log-summary').textContent = state.caught.length
? state.caught.length + ' fish · ' + totalKg.toFixed(1) + ' kg in the creel · best ' + best.species.name + ' ' + best.kg.toFixed(2) + ' kg · day worth ' + state.earned + ' coins so far.'
: 'No fish yet. The lanterns are lit, the water is listening.';
$('dex').innerHTML = 'Species log ' + state.dex.size + '/' + SPECIES.length + ': ' +
SPECIES.map((s) => state.dex.has(s.id) ? '<span class="got">' + s.name + '</span>' : '· · ·').join('  ');
}

function refreshShop() {
const wrap = $('shop-list');
wrap.innerHTML = '';
for (const item of TACKLE) {
const tier = state.gear[item.id];
const div = document.createElement('div');
div.className = 'shop-item';
const next = tier + 1;
const price = next < item.prices.length ? item.prices[next] : null;
div.innerHTML = '<h3><span>' + item.name + '</span><span>' + '●'.repeat(tier + 1) + '○'.repeat(3 - tier) + '</span></h3>' +
'<p>Now: <b>' + item.tiers[tier] + '</b>' + (price ? ' → ' + item.tiers[next] : ' (best)') + '<br>' + item.blurb + '</p>';
const btn = document.createElement('button');
btn.type = 'button';
btn.textContent = price ? 'Buy for ' + price + ' coins' : 'Fully upgraded';
btn.disabled = !price || state.coins < price;
btn.addEventListener('click', () => {
if (state.coins < price) return;
state.coins -= price;
state.gear[item.id] = next;
sfx.coin();
refreshHud();
refreshShop();
setPrompt(item.tiers[next] + ' in hand. The water notices.');
});
div.append(btn);
wrap.append(div);
}
}

function showBanner(title, text, button, onClick) {
$('banner-title').textContent = title;
$('banner-text').textContent = text;
const btn = $('banner-btn');
btn.textContent = button;
btn.onclick = () => { $('banner').classList.add('hidden'); onClick(); };
$('banner').classList.remove('hidden');
}

function startDay() {
state.clock = DAY_SECONDS;
state.mode = 'aim';
state.bobber = null;
state.hooked = null;
state.lineEnd = null;
newRings();
setPrompt('Day ' + state.day + ' at dusk. Aim with the mouse, hold SPACE to charge your cast.');
refreshHud();
}

function endDay() {
state.mode = 'dayend';
state.bobber = null;
state.hooked = null;
state.lineEnd = null;
const dayCatch = state.caught.filter((c) => c.day === state.day);
const dayCoins = dayCatch.reduce((a, c) => a + c.coins, 0);
if (state.day >= TOTAL_DAYS) {
const won = state.earned >= GOAL_COINS;
showBanner(
won ? 'The stall is yours' : 'The market closes',
'Three dusks, ' + state.caught.length + ' fish, ' + state.earned + ' coins of catch against a ' + GOAL_COINS +
' coin goal. ' + (won ? 'The night-market stall by the lantern pier has your name painted on it.' : 'Short of the stall this time — better tackle and the deep channel are how the next three days go.') +
' Species found: ' + state.dex.size + ' of ' + SPECIES.length + '.',
'Fish again',
() => location.reload(),
);
sfx.fanfare();
return;
}
showBanner(
'Day ' + state.day + ' settles',
'The buyer counts the creel: ' + dayCatch.length + ' fish, ' + dayCoins + ' coins. Running total ' + state.earned +
' of ' + GOAL_COINS + '. Spend coins in the tackle shop, then light the lanterns again.',
'Start day ' + (state.day + 1),
() => { state.day += 1; startDay(); },
);
refreshShop();
}

function beginCharge() {
if (state.mode !== 'aim') return;
state.mode = 'charging';
state.power = 0;
state.powerDir = 1;
setPrompt('Charging… release to cast. Full power reaches the deep channel.');
}

function releaseCast() {
if (state.mode !== 'charging') return;
const reach = 430 + state.power * 790;
const landX = Math.max(430, Math.min(1240, reach + (state.aimX - 760) * 0.35));
state.flyFrom = { ...ROD_TIP };
state.flyTo = { x: landX, y: WATER_Y + 42 };
state.flyT = 0;
state.mode = 'flying';
sfx.cast();
setPrompt('Away it goes…');
}

function landBobber() {
const x = state.flyTo.x;
state.bobber = { x, y: WATER_Y + 40 };
state.lineEnd = { x, y: WATER_Y + 26 };
state.castSpot = spotAtX(x);
state.ringBonus = state.rings.some((r) => Math.abs(r.x - x) < 46);
state.mode = 'waiting';
state.nibbles = 0;
const lureBoost = 1 + state.gear.lure * 0.3;
state.waitTimer = (2.2 + rand() * 4.5) / (state.castSpot.biteSpeed * lureBoost) * (state.ringBonus ? 0.65 : 1);
sfx.plop();
burst(x, WATER_Y + 42, '#cfe4ff', 12);
setPrompt((state.ringBonus ? 'Right in the lantern ring! ' : '') + state.castSpot.name + '. Watch the bobber — tap SPACE the instant it dips.');
refreshHud();
}

function burst(x, y, color, n) {
for (let i = 0; i < n; i++) {
state.particles.push({
x, y,
vx: (rand() - 0.5) * 130,
vy: -40 - rand() * 110,
r: 1.5 + rand() * 2.5,
life: 0.7 + rand() * 0.5,
color,
});
}
}

function startBite() {
state.mode = 'bite';
state.biteTimer = 0.85;
sfx.bite();
setPrompt('It dips — NOW! Tap SPACE to set the hook!');
}

function hookFish() {
const species = pickSpecies(state.castSpot.id, state.gear.lure, state.ringBonus, rand);
const caught = rollCatch(species, rand);
state.hooked = {
...caught,
x: state.bobber.x,
y: WATER_Y + 34,
len: 70 + caught.kg * 26,
angle: -0.5,
flip: false,
};
state.mode = 'reeling';
state.tension = 0.45;
state.fishStamina = 1;
state.fishRun = 0;
state.bobber = null;
sfx.hook();
sfx.splash();
burst(state.hooked.x, WATER_Y + 42, '#e8f4ff', 22);
setPrompt('Hooked! Hold to reel, release to ease — keep tension in the green until it tires.');
}

function loseFish(reason) {
state.hooked = null;
state.lineEnd = null;
state.mode = 'aim';
state.rodBend = 0;
setPrompt(reason);
newRings();
}

function landFish() {
const c = { ...state.hooked, day: state.day };
delete c.x; delete c.y; delete c.len; delete c.angle; delete c.flip;
state.caught.push(c);
state.coins += c.coins;
state.earned += c.coins;
const isNew = !state.dex.has(c.species.id);
state.dex.add(c.species.id);
state.hooked = null;
state.lineEnd = null;
state.rodBend = 0;
state.mode = 'caught';
sfx.splash();
sfx.coin();
if (c.trophy || c.species.rarity <= 5) sfx.fanfare();
$('catch-tag').textContent = c.trophy ? 'Trophy catch' : isNew ? 'New species' : c.species.rarity <= 9 ? 'Rare catch' : 'In the creel';
$('catch-name').textContent = c.species.name;
$('catch-meta').textContent = c.kg.toFixed(2) + ' kg · ' + c.cm + ' cm · ' + state.castSpot.name;
$('catch-value').textContent = 'Worth ' + c.coins + ' coins · ' + state.caught.length + ' fish · ' + state.earned + ' / ' + GOAL_COINS;
const fc = $('catch-fish').getContext('2d');
fc.clearRect(0, 0, 300, 150);
drawFishShape(fc, c.species, 150, 75, Math.min(230, 110 + c.kg * 22), -0.06, false);
$('catch-card').classList.remove('hidden');
refreshHud();
refreshLog();
refreshShop();
newRings();
}

$('catch-btn').addEventListener('click', () => {
$('catch-card').classList.add('hidden');
if (state.clock <= 0) { endDay(); return; }
state.mode = 'aim';
setPrompt('Cast again — the rings have moved. ' + Math.ceil(state.clock) + ' seconds of light left today.');
});

function pressAction() {
if (state.mode === 'aim') beginCharge();
else if (state.mode === 'waiting') {
state.mode = 'aim';
state.bobber = null;
state.lineEnd = null;
setPrompt('Too eager — you pulled it away from a nibble. Cast again and wait for the dip.');
}
else if (state.mode === 'bite') hookFish();
else if (state.mode === 'reeling') state.reelHeld = true;
}

function releaseAction() {
if (state.mode === 'charging') releaseCast();
state.reelHeld = false;
}

window.addEventListener('keydown', (e) => {
if (e.repeat) return;
if (e.code === 'Space') { e.preventDefault(); pressAction(); }
if (e.code === 'ArrowLeft') state.aimX = Math.max(430, state.aimX - 36);
if (e.code === 'ArrowRight') state.aimX = Math.min(1240, state.aimX + 36);
if (e.code === 'Digit1') state.aimX = 535;
if (e.code === 'Digit2') state.aimX = 770;
if (e.code === 'Digit3') state.aimX = 1070;
if (e.code === 'KeyM') toggleSound();
refreshHud();
});
window.addEventListener('keyup', (e) => {
if (e.code === 'Space') releaseAction();
});
canvas.addEventListener('mousemove', (e) => {
const rect = canvas.getBoundingClientRect();
state.aimX = Math.max(430, Math.min(1240, (e.clientX - rect.left) * (1280 / rect.width)));
refreshHud();
});
canvas.addEventListener('mousedown', pressAction);
window.addEventListener('mouseup', releaseAction);

function toggleSound() {
setMuted(!isMuted());
$('btn-sound').textContent = isMuted() ? 'Sound off' : 'Sound on';
}
$('btn-sound').addEventListener('click', toggleSound);

for (const btn of document.querySelectorAll('#tabs button')) {
btn.addEventListener('click', () => {
document.querySelectorAll('#tabs button').forEach((b) => b.classList.toggle('active', b === btn));
document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('active', t.id === 'tab-' + btn.dataset.tab));
});
}

function updateGauge() {
const fill = $('gauge-fill');
const zone = $('gauge-zone');
if (state.mode === 'charging') {
$('gauge-label').textContent = 'Cast power';
fill.style.width = (state.power * 100) + '%';
zone.style.display = 'none';
} else if (state.mode === 'reeling') {
$('gauge-label').textContent = 'Line tension — keep the needle in the green';
fill.style.width = (state.tension * 100) + '%';
const half = 0.16 + state.gear.line * 0.045;
zone.style.display = 'block';
zone.style.left = ((0.55 - half) * 100) + '%';
zone.style.width = (half * 2 * 100) + '%';
} else if (state.mode === 'waiting' || state.mode === 'bite') {
$('gauge-label').textContent = state.mode === 'bite' ? 'STRIKE NOW' : 'Waiting for a bite…';
fill.style.width = state.mode === 'bite' ? '100%' : '18%';
zone.style.display = 'none';
} else {
$('gauge-label').textContent = 'Cast power';
fill.style.width = '0%';
zone.style.display = 'none';
}
}

let last = performance.now();
function frame(now) {
const dt = Math.min(0.05, (now - last) / 1000);
last = now;
const t = now / 1000;
if (!state.frozen) update(dt, t);
drawScene(ctx, state, t);
updateGauge();
requestAnimationFrame(frame);
}

function update(dt, t) {
for (const f of state.ambientFish) {
f.x += f.dir * f.speed * dt;
if (f.x > 1260) { f.x = 1260; f.dir = -1; }
if (f.x < 420) { f.x = 420; f.dir = 1; }
}
state.particles = state.particles.filter((p) => {
p.x += p.vx * dt;
p.y += p.vy * dt;
p.vy += 320 * dt;
p.life -= dt;
return p.life > 0 && p.y < WATER_Y + 60;
});
if (['aim', 'charging', 'flying', 'waiting', 'bite', 'reeling'].includes(state.mode)) {
state.clock -= dt;
state.dayFrac = 1 - state.clock / DAY_SECONDS;
if (state.clock <= 0 && state.mode !== 'reeling') { state.clock = 0; endDay(); }
refreshHud();
}
if (state.mode === 'charging') {
state.power += state.powerDir * dt * 0.85;
if (state.power >= 1) { state.power = 1; state.powerDir = -1; }
if (state.power <= 0) { state.power = 0; state.powerDir = 1; }
state.aimX = 430 + state.power * 790;
}
if (state.mode === 'flying') {
state.flyT += dt * 1.7;
const u = Math.min(1, state.flyT);
const x = state.flyFrom.x + (state.flyTo.x - state.flyFrom.x) * u;
const y = state.flyFrom.y + (state.flyTo.y - state.flyFrom.y) * u - Math.sin(u * Math.PI) * 170;
state.lineEnd = { x, y };
if (u >= 1) landBobber();
}
if (state.mode === 'waiting') {
state.waitTimer -= dt;
if (state.bobber) state.bobber.y = WATER_Y + 40 + Math.sin(t * 2.4) * 2.5;
if (state.waitTimer < 1.1 && state.nibbles === 0) { state.nibbles = 1; sfx.nibble(); setPrompt('A nibble… not yet. Wait for the real dip.'); }
if (state.waitTimer <= 0) startBite();
}
if (state.mode === 'bite') {
state.biteTimer -= dt;
if (state.bobber) state.bobber.y = WATER_Y + 48;
if (state.biteTimer <= 0) {
state.bobber = null;
state.lineEnd = null;
state.mode = 'aim';
setPrompt('It spat the hook and vanished. The next one will not wait either.');
newRings();
}
}
if (state.mode === 'reeling' && state.hooked) {
const fight = state.hooked.species.fight;
state.fishRun -= dt;
if (state.fishRun <= 0) {
state.fishRun = 0.7 + rand() * 1.1;
state.surge = rand() < 0.45 ? fight * 0.32 : -0.08;
if (state.surge > 0.2) setPrompt('It runs! Ease off or the line snaps!');
}
const reelPower = 0.3 + state.gear.rod * 0.08;
state.tension += ((state.reelHeld ? reelPower : -0.5) + (state.surge || 0) * (state.reelHeld ? 1 : 0.35)) * dt;
state.tension = Math.max(0, Math.min(1.08, state.tension));
const half = 0.16 + state.gear.line * 0.045;
const inZone = Math.abs(state.tension - 0.55) <= half;
if (inZone) {
state.fishStamina -= dt * (0.16 + state.gear.rod * 0.035) / Math.sqrt(fight);
if (Math.random() < dt * 9) sfx.click();
}
state.rodBend = state.tension;
const targetX = 470 + state.fishStamina * (state.hooked.x - 470);
state.hooked.x += (targetX - state.hooked.x) * dt * 1.6;
state.hooked.y = WATER_Y + 30 - Math.abs(Math.sin(t * 7)) * 26;
state.hooked.angle = Math.sin(t * 7) * 0.55 - 0.2;
state.hooked.flip = Math.sin(t * 3.5) > 0.4;
state.lineEnd = { x: state.hooked.x + 30, y: state.hooked.y - 8 };
if (Math.random() < dt * 6) burst(state.hooked.x, WATER_Y + 42, '#dff2ff', 3);
if (state.tension >= 1.05) { sfx.snap(); loseFish('SNAP. The line parted and the fish keeps your lure as a trophy.'); }
else if (state.tension <= 0.02 && state.fishStamina < 0.92) loseFish('Slack line — it shook the hook free. Keep some bend in the rod.');
else if (state.fishStamina <= 0) landFish();
}
}

// Screenshot staging: ?shot=cover|bite|catch|log freezes a real, playable state for the camera.
function stageShot(kind) {
state.frozen = true;
state.day = 2;
state.clock = 118;
state.coins = 214;
state.earned = 486;
state.gear = { rod: 1, line: 1, lure: 1 };
const demo = [
{ species: SPECIES[0], kg: 0.52, cm: 24, coins: 29, trophy: false, day: 1 },
{ species: SPECIES[1], kg: 1.08, cm: 31, coins: 76, trophy: false, day: 1 },
{ species: SPECIES[2], kg: 2.64, cm: 52, coins: 164, trophy: false, day: 2 },
{ species: SPECIES[3], kg: 1.47, cm: 38, coins: 162, trophy: false, day: 2 },
{ species: SPECIES[5], kg: 4.9, cm: 74, coins: 55, trophy: false, day: 2 },
];
state.caught = demo.slice(0, kind === 'log' ? 5 : 4);
state.dex = new Set(state.caught.map((c) => c.species.id));
newRings();
state.rings[1].x = 800;
refreshHud();
refreshLog();
refreshShop();
if (kind === 'cover' || kind === 'bite') {
state.mode = kind === 'cover' ? 'reeling' : 'bite';
state.castSpot = SPOTS[1];
state.bobber = kind === 'bite' ? { x: 800, y: WATER_Y + 48 } : null;
state.hooked = kind === 'cover'
? { species: SPECIES[7], kg: 3.4, cm: 61, coins: 1156, trophy: true, x: 800, y: WATER_Y - 6, len: 168, angle: -0.62, flip: false }
: null;
state.tension = 0.58;
state.rodBend = 0.72;
state.lineEnd = kind === 'cover' ? { x: 846, y: WATER_Y - 34 } : { x: 800, y: WATER_Y + 30 };
setPrompt(kind === 'cover'
? 'Hooked! Hold to reel, release to ease — keep tension in the green until it tires.'
: 'It dips — NOW! Tap SPACE to set the hook!');
}
if (kind === 'catch') {
state.mode = 'caught';
state.castSpot = SPOTS[2];
const c = { species: SPECIES[6], kg: 1.21, cm: 44, coins: 278, trophy: false, day: 2 };
state.caught.push(c);
state.dex.add(c.species.id);
state.earned += c.coins;
state.coins += c.coins;
$('catch-tag').textContent = 'Rare catch';
$('catch-name').textContent = c.species.name;
$('catch-meta').textContent = c.kg.toFixed(2) + ' kg · ' + c.cm + ' cm · Deep channel';
$('catch-value').textContent = 'Worth ' + c.coins + ' coins · ' + state.caught.length + ' fish · ' + state.earned + ' / ' + GOAL_COINS;
const fc = $('catch-fish').getContext('2d');
drawFishShape(fc, c.species, 150, 75, 220, -0.06, false);
$('catch-card').classList.remove('hidden');
setPrompt('A Glass Eel in the lantern light. The buyer will pay well for that one.');
refreshHud();
refreshLog();
}
if (kind === 'log') {
state.mode = 'aim';
state.aimX = 800;
document.querySelector('[data-tab="shop"]').click();
setPrompt('Day 2 settles at 486 of 900 coins. One more dusk, better tackle, deeper water.');
}
}

seedAmbient();
newRings();
refreshHud();
refreshLog();
refreshShop();
const shot = new URLSearchParams(location.search).get('shot');
if (shot) {
stageShot(shot);
} else {
showBanner(
'Lantern Tide',
'Three dusks on the lantern pier. Aim, charge the cast, wait for the dip, then fight the fish on a tension line. ' +
'Sell the creel each night and earn ' + GOAL_COINS + ' coins to win the night-market stall. ' +
'Mouse or SPACE casts and reels; arrow keys and 1/2/3 pick a spot.',
'Start day 1',
startDay,
);
setPrompt('The lanterns are lit. Start day 1 when you are ready.');
}
requestAnimationFrame(frame);
