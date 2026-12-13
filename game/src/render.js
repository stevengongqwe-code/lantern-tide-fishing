// Canvas painting for Lantern Tide: dusk sky, lantern pier, water, fish and the line.
export const W = 1280;
export const H = 720;
export const WATER_Y = 452;
export const ROD_TIP = { x: 356, y: 300 };

function gradient(ctx, y0, y1, stops) {
const g = ctx.createLinearGradient(0, y0, 0, y1);
for (const [at, color] of stops) g.addColorStop(at, color);
return g;
}

export function drawFishShape(ctx, species, x, y, length, angle, flip) {
ctx.save();
ctx.translate(x, y);
ctx.rotate(angle);
ctx.scale(flip ? -1 : 1, 1);
const L = length;
const deep = species.shape === 'deep' || species.shape === 'broad' ? 0.42 : species.shape === 'eel' ? 0.16 : 0.3;
const hgt = L * deep;
// tail
ctx.fillStyle = species.fin;
ctx.beginPath();
ctx.moveTo(-L * 0.42, 0);
ctx.lineTo(-L * 0.66, -hgt * 0.75);
ctx.lineTo(-L * 0.6, 0);
ctx.lineTo(-L * 0.66, hgt * 0.75);
ctx.closePath();
ctx.fill();
// body
const g = ctx.createLinearGradient(0, -hgt, 0, hgt);
g.addColorStop(0, species.body);
g.addColorStop(0.55, species.body);
g.addColorStop(1, species.belly);
ctx.fillStyle = g;
ctx.beginPath();
ctx.moveTo(-L * 0.48, 0);
ctx.quadraticCurveTo(-L * 0.1, -hgt, L * 0.28, -hgt * 0.62);
ctx.quadraticCurveTo(L * 0.52, -hgt * 0.2, L * 0.52, 0);
ctx.quadraticCurveTo(L * 0.52, hgt * 0.2, L * 0.28, hgt * 0.62);
ctx.quadraticCurveTo(-L * 0.1, hgt, -L * 0.48, 0);
ctx.fill();
// stripe and spots
ctx.strokeStyle = species.stripe;
ctx.globalAlpha = 0.75;
ctx.lineWidth = Math.max(2, L * 0.045);
ctx.beginPath();
ctx.moveTo(-L * 0.4, hgt * 0.08);
ctx.quadraticCurveTo(0, -hgt * 0.12, L * 0.42, hgt * 0.02);
ctx.stroke();
ctx.globalAlpha = 0.5;
ctx.fillStyle = species.stripe;
for (let i = 0; i < 5; i++) {
ctx.beginPath();
ctx.arc(-L * 0.28 + i * L * 0.15, -hgt * (0.32 - (i % 2) * 0.2), L * 0.035, 0, Math.PI * 2);
ctx.fill();
}
ctx.globalAlpha = 1;
// dorsal fin
ctx.fillStyle = species.fin;
ctx.beginPath();
ctx.moveTo(-L * 0.18, -hgt * 0.72);
ctx.quadraticCurveTo(L * 0.02, -hgt * 1.25, L * 0.2, -hgt * 0.6);
ctx.quadraticCurveTo(0, -hgt * 0.5, -L * 0.18, -hgt * 0.72);
ctx.fill();
// pectoral fin
ctx.beginPath();
ctx.moveTo(L * 0.08, hgt * 0.3);
ctx.quadraticCurveTo(L * 0.2, hgt * 0.95, -L * 0.02, hgt * 0.85);
ctx.quadraticCurveTo(L * 0.0, hgt * 0.45, L * 0.08, hgt * 0.3);
ctx.fill();
// gill, eye, mouth
ctx.strokeStyle = 'rgba(20,30,50,.45)';
ctx.lineWidth = Math.max(1.5, L * 0.02);
ctx.beginPath();
ctx.arc(L * 0.3, 0, hgt * 0.55, -1.1, 1.1);
ctx.stroke();
ctx.fillStyle = '#101828';
ctx.beginPath();
ctx.arc(L * 0.4, -hgt * 0.18, Math.max(2.5, L * 0.04), 0, Math.PI * 2);
ctx.fill();
ctx.fillStyle = '#fff';
ctx.beginPath();
ctx.arc(L * 0.415, -hgt * 0.24, Math.max(1, L * 0.014), 0, Math.PI * 2);
ctx.fill();
if (species.id === 'catfish') {
ctx.strokeStyle = species.belly;
ctx.lineWidth = 2;
for (const s of [-1, 1]) {
ctx.beginPath();
ctx.moveTo(L * 0.5, s * hgt * 0.12);
ctx.quadraticCurveTo(L * 0.72, s * hgt * 0.5, L * 0.62, s * hgt * 0.95);
ctx.stroke();
}
}
ctx.restore();
}

function drawSky(ctx, t, dayFrac) {
ctx.fillStyle = gradient(ctx, 0, WATER_Y, [[0, '#16204d'], [0.45, '#3c3a6e'], [0.78, '#a85a6e'], [1, '#e8906a']]);
ctx.fillRect(0, 0, W, WATER_Y);
// stars fading near the horizon
for (let i = 0; i < 90; i++) {
const sx = (i * 173) % W;
const sy = (i * 97) % 240;
ctx.globalAlpha = 0.25 + 0.55 * Math.abs(Math.sin(t * 0.7 + i));
ctx.fillStyle = '#e8eeff';
ctx.fillRect(sx, sy, 2, 2);
}
ctx.globalAlpha = 1;
// moon
const mx = 1090, my = 118;
const glow = ctx.createRadialGradient(mx, my, 10, mx, my, 130);
glow.addColorStop(0, 'rgba(255,244,200,.55)');
glow.addColorStop(1, 'rgba(255,244,200,0)');
ctx.fillStyle = glow;
ctx.fillRect(mx - 140, my - 140, 280, 280);
ctx.fillStyle = '#f7ecc8';
ctx.beginPath(); ctx.arc(mx, my, 34, 0, Math.PI * 2); ctx.fill();
ctx.fillStyle = 'rgba(220,200,160,.5)';
for (const [dx, dy, r] of [[-10, 6, 7], [12, -12, 5], [6, 14, 4]]) {
ctx.beginPath(); ctx.arc(mx + dx, my + dy, r, 0, Math.PI * 2); ctx.fill();
}
// far mountains
ctx.fillStyle = '#2c2f5e';
ctx.beginPath();
ctx.moveTo(0, WATER_Y);
for (const [x, y] of [[0, 372], [150, 300], [300, 356], [470, 272], [640, 348], [800, 292], [960, 360], [1120, 306], [1280, 366]]) ctx.lineTo(x, y);
ctx.lineTo(W, WATER_Y);
ctx.closePath(); ctx.fill();
ctx.fillStyle = '#1e2450';
ctx.beginPath();
ctx.moveTo(0, WATER_Y);
for (const [x, y] of [[0, 412], [200, 356], [420, 404], [620, 344], [850, 408], [1050, 362], [1280, 414]]) ctx.lineTo(x, y);
ctx.lineTo(W, WATER_Y);
ctx.closePath(); ctx.fill();
// pagoda silhouette on the far shore
ctx.fillStyle = '#141a3e';
const px = 852, py = 408;
ctx.fillRect(px, py - 64, 34, 64);
for (let i = 0; i < 3; i++) {
const wdt = 58 - i * 12, yy = py - 58 - i * 26;
ctx.beginPath();
ctx.moveTo(px + 17 - wdt / 2, yy);
ctx.lineTo(px + 17, yy - 14);
ctx.lineTo(px + 17 + wdt / 2, yy);
ctx.closePath(); ctx.fill();
}
ctx.fillStyle = '#ffd98a';
ctx.fillRect(px + 12, py - 44, 9, 12);
ctx.fillRect(px + 12, py - 20, 9, 12);
}

function drawWater(ctx, t) {
ctx.fillStyle = gradient(ctx, WATER_Y, H, [[0, '#37507e'], [0.25, '#22355f'], [1, '#0d1836']]);
ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
// moon path
for (let i = 0; i < 26; i++) {
const yy = WATER_Y + 12 + i * 9;
const spread = 26 + i * 5;
const off = Math.sin(t * 1.6 + i * 1.7) * 14;
ctx.globalAlpha = 0.34 - i * 0.009;
ctx.fillStyle = '#f7ecc8';
ctx.fillRect(1090 - spread / 2 + off, yy, spread * (0.5 + 0.5 * Math.abs(Math.sin(i * 2.3 + t))), 3);
}
ctx.globalAlpha = 1;
// drifting wave strokes
ctx.strokeStyle = 'rgba(170,205,255,.35)';
ctx.lineWidth = 2;
for (let i = 0; i < 34; i++) {
const yy = WATER_Y + 16 + ((i * 53) % 210);
const xx = ((i * 211 + t * (14 + (i % 5) * 6)) % (W + 120)) - 60;
const len = 26 + (i % 4) * 16;
ctx.globalAlpha = 0.16 + 0.2 * Math.abs(Math.sin(t + i));
ctx.beginPath();
ctx.moveTo(xx, yy);
ctx.quadraticCurveTo(xx + len / 2, yy - 3, xx + len, yy);
ctx.stroke();
}
ctx.globalAlpha = 1;
}

function drawReeds(ctx, t) {
ctx.strokeStyle = '#1d3a34';
ctx.lineWidth = 4;
for (let i = 0; i < 26; i++) {
const x = 428 + i * 8 + Math.sin(i * 7) * 5;
const sway = Math.sin(t * 1.1 + i) * 6;
ctx.beginPath();
ctx.moveTo(x, WATER_Y + 66);
ctx.quadraticCurveTo(x + sway * 0.4, WATER_Y - 20, x + sway, WATER_Y - 62 - (i % 5) * 12);
ctx.stroke();
if (i % 4 === 0) {
ctx.fillStyle = '#4a3220';
ctx.fillRect(x + sway - 3, WATER_Y - 88 - (i % 5) * 12, 6, 26);
}
}
}

function drawPierAndFisher(ctx, t, rodBend, charging) {
const deckY = 470;
// posts
ctx.fillStyle = '#2a1e18';
for (const x of [40, 150, 260, 352]) ctx.fillRect(x, deckY, 16, 150);
// deck planks
for (let i = 0; i < 9; i++) {
ctx.fillStyle = i % 2 ? '#5a4030' : '#66482f';
ctx.fillRect(8 + i * 44, deckY - 14, 42, 16);
}
ctx.fillStyle = '#3d2b1f';
ctx.fillRect(0, deckY + 2, 400, 8);
// lantern posts with hanging lanterns
for (const lx of [66, 196, 326]) {
ctx.fillStyle = '#241a14';
ctx.fillRect(lx, deckY - 168, 7, 156);
ctx.fillRect(lx, deckY - 168, 34, 6);
const sway = Math.sin(t * 1.3 + lx) * 4;
const cx = lx + 30 + sway, cy = deckY - 128;
const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 62);
glow.addColorStop(0, 'rgba(255,190,90,.75)');
glow.addColorStop(1, 'rgba(255,190,90,0)');
ctx.fillStyle = glow;
ctx.fillRect(cx - 64, cy - 64, 128, 128);
ctx.strokeStyle = '#241a14';
ctx.lineWidth = 2;
ctx.beginPath(); ctx.moveTo(lx + 30, deckY - 162); ctx.lineTo(cx, cy - 20); ctx.stroke();
ctx.fillStyle = '#ff9d45';
ctx.beginPath(); ctx.ellipse(cx, cy, 15, 19, 0, 0, Math.PI * 2); ctx.fill();
ctx.fillStyle = '#ffd98a';
ctx.beginPath(); ctx.ellipse(cx, cy, 9, 13, 0, 0, Math.PI * 2); ctx.fill();
ctx.strokeStyle = 'rgba(150,60,20,.7)';
ctx.lineWidth = 1.5;
for (const k of [-8, 0, 8]) {
ctx.beginPath(); ctx.ellipse(cx, cy, Math.abs(k) + 3, 18, 0, 0, Math.PI * 2); ctx.stroke();
}
// reflection
ctx.globalAlpha = 0.28;
ctx.fillStyle = '#ff9d45';
ctx.fillRect(cx - 7 + Math.sin(t * 2 + lx) * 3, WATER_Y + 34, 14, 64);
ctx.globalAlpha = 1;
}
// bucket and creel
ctx.fillStyle = '#7a4a2a';
ctx.beginPath();
ctx.moveTo(150, deckY - 14); ctx.lineTo(158, deckY - 52); ctx.lineTo(196, deckY - 52); ctx.lineTo(204, deckY - 14);
ctx.closePath(); ctx.fill();
ctx.fillStyle = '#9fd8e8';
ctx.fillRect(160, deckY - 54, 34, 5);
// fisher silhouette with straw hat
const fx = 268, fy = deckY - 14;
ctx.fillStyle = '#131a33';
ctx.beginPath(); // coat body
ctx.moveTo(fx - 24, fy);
ctx.quadraticCurveTo(fx - 20, fy - 78, fx - 4, fy - 104);
ctx.lineTo(fx + 20, fy - 104);
ctx.quadraticCurveTo(fx + 30, fy - 60, fx + 26, fy);
ctx.closePath(); ctx.fill();
ctx.fillStyle = '#c98d64';
ctx.beginPath(); ctx.arc(fx + 8, fy - 118, 14, 0, Math.PI * 2); ctx.fill();
ctx.fillStyle = '#d9b96a';
ctx.beginPath(); ctx.ellipse(fx + 8, fy - 128, 30, 8, -0.08, 0, Math.PI * 2); ctx.fill();
ctx.beginPath(); ctx.ellipse(fx + 8, fy - 133, 15, 9, 0, Math.PI, Math.PI * 2); ctx.fill();
// arms to the rod grip
ctx.strokeStyle = '#131a33';
ctx.lineWidth = 13;
ctx.lineCap = 'round';
ctx.beginPath(); ctx.moveTo(fx + 14, fy - 92); ctx.lineTo(fx + 52, fy - 84); ctx.stroke();
ctx.beginPath(); ctx.moveTo(fx + 10, fy - 76); ctx.lineTo(fx + 44, fy - 66); ctx.stroke();
// rod, bent by tension or drawn back while charging
const grip = { x: fx + 48, y: fy - 82 };
const tip = { x: ROD_TIP.x, y: ROD_TIP.y + rodBend * 46 - (charging ? 26 : 0) };
ctx.strokeStyle = '#8a5a34';
ctx.lineWidth = 5;
ctx.beginPath();
ctx.moveTo(grip.x - 22, grip.y + 14);
ctx.quadraticCurveTo(grip.x + 44, grip.y - 66 - rodBend * 10, tip.x, tip.y);
ctx.stroke();
ctx.strokeStyle = '#c9a24b';
ctx.lineWidth = 2;
for (let i = 1; i <= 3; i++) {
const u = i / 4;
const gx = (1 - u) * (1 - u) * (grip.x - 22) + 2 * (1 - u) * u * (grip.x + 44) + u * u * tip.x;
const gy = (1 - u) * (1 - u) * (grip.y + 14) + 2 * (1 - u) * u * (grip.y - 66 - rodBend * 10) + u * u * tip.y;
ctx.beginPath(); ctx.arc(gx, gy + 5, 4, 0, Math.PI * 2); ctx.stroke();
}
return tip;
}

export function drawScene(ctx, state, t) {
drawSky(ctx, t, state.dayFrac);
drawWater(ctx, t);
// underwater shadow fish drifting through the spots
for (const f of state.ambientFish) {
ctx.globalAlpha = 0.26;
drawFishShape(ctx, f.species, f.x, f.y, f.len, Math.sin(t * 2 + f.phase) * 0.08, f.dir < 0);
ctx.globalAlpha = 1;
}
drawReeds(ctx, t);
// glowing target rings on the water
for (const ring of state.rings) {
const pulse = 1 + Math.sin(t * 3 + ring.phase) * 0.08;
ctx.strokeStyle = 'rgba(255,207,92,.85)';
ctx.lineWidth = 3;
ctx.beginPath(); ctx.ellipse(ring.x, WATER_Y + 42, 44 * pulse, 12 * pulse, 0, 0, Math.PI * 2); ctx.stroke();
ctx.strokeStyle = 'rgba(255,207,92,.4)';
ctx.beginPath(); ctx.ellipse(ring.x, WATER_Y + 42, 62 * pulse, 17 * pulse, 0, 0, Math.PI * 2); ctx.stroke();
}
// aim marker
if (state.mode === 'aim' || state.mode === 'charging') {
ctx.strokeStyle = 'rgba(255,243,221,.9)';
ctx.lineWidth = 2;
ctx.setLineDash([6, 6]);
ctx.beginPath(); ctx.ellipse(state.aimX, WATER_Y + 42, 30, 9, 0, 0, Math.PI * 2); ctx.stroke();
ctx.setLineDash([]);
ctx.fillStyle = '#fff3dd';
ctx.beginPath(); ctx.arc(state.aimX, WATER_Y + 42, 3, 0, Math.PI * 2); ctx.fill();
}
const tip = drawPierAndFisher(ctx, t, state.rodBend, state.mode === 'charging');
// the line and whatever hangs on it
const end = state.lineEnd;
if (end) {
ctx.strokeStyle = state.mode === 'reeling' ? 'rgba(255,230,180,.95)' : 'rgba(230,238,255,.8)';
ctx.lineWidth = state.mode === 'reeling' ? 2.4 : 1.6;
const sag = state.mode === 'reeling' ? 6 : 42;
ctx.beginPath();
ctx.moveTo(tip.x, tip.y);
ctx.quadraticCurveTo((tip.x + end.x) / 2, Math.max(tip.y, end.y) + sag, end.x, end.y);
ctx.stroke();
}
if (state.bobber) {
const b = state.bobber;
for (let i = 0; i < 3; i++) {
const rr = ((t * 26 + i * 16) % 48) + 6;
ctx.globalAlpha = Math.max(0, 0.5 - rr / 110);
ctx.strokeStyle = '#cfe4ff';
ctx.lineWidth = 2;
ctx.beginPath(); ctx.ellipse(b.x, WATER_Y + 42, rr, rr * 0.26, 0, 0, Math.PI * 2); ctx.stroke();
}
ctx.globalAlpha = 1;
ctx.fillStyle = '#e04a2a';
ctx.beginPath(); ctx.arc(b.x, b.y, 7, Math.PI, Math.PI * 2); ctx.fill();
ctx.fillStyle = '#fff6e0';
ctx.beginPath(); ctx.arc(b.x, b.y, 7, 0, Math.PI); ctx.fill();
ctx.fillStyle = '#ffd98a';
ctx.fillRect(b.x - 1.5, b.y - 17, 3, 11);
if (state.mode === 'bite') {
ctx.fillStyle = '#ffcf5c';
ctx.font = 'bold 54px Georgia, serif';
ctx.textAlign = 'center';
ctx.fillText('!', b.x, b.y - 34 + Math.sin(t * 14) * 4);
ctx.strokeStyle = 'rgba(255,207,92,.9)';
ctx.lineWidth = 4;
ctx.beginPath(); ctx.ellipse(b.x, WATER_Y + 42, 40, 11, 0, 0, Math.PI * 2); ctx.stroke();
}
}
// hooked fish thrashing at the surface
if (state.hooked) {
const hf = state.hooked;
const splash = Math.abs(Math.sin(t * 9)) * 10;
ctx.strokeStyle = 'rgba(220,240,255,.8)';
ctx.lineWidth = 2.5;
for (let i = 0; i < 7; i++) {
const a = -Math.PI * (0.15 + i * 0.12);
ctx.beginPath();
ctx.moveTo(hf.x, WATER_Y + 40);
ctx.lineTo(hf.x + Math.cos(a) * (26 + splash), WATER_Y + 40 + Math.sin(a) * (20 + splash));
ctx.stroke();
}
drawFishShape(ctx, hf.species, hf.x, hf.y, hf.len, hf.angle, hf.flip);
}
// particles
for (const p of state.particles) {
ctx.globalAlpha = Math.max(0, p.life);
ctx.fillStyle = p.color;
ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
}
ctx.globalAlpha = 1;
// foreground vignette
const v = ctx.createRadialGradient(W / 2, H / 2, 380, W / 2, H / 2, 820);
v.addColorStop(0, 'rgba(0,0,0,0)');
v.addColorStop(1, 'rgba(4,8,24,.5)');
ctx.fillStyle = v;
ctx.fillRect(0, 0, W, H);
}
