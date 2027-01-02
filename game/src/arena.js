// arena.js — the championship rink around the sheet: crowd tiers,
// floodlights, advertising boards, and the athletes themselves
// (two sweepers who chase the stone, the skip calling the shot at
// the house, the thrower in the hack). All drawn, no images.

/* Crowd: two seeded tiers of heads above and below the sheet.
   They bounce with G.crowdMood, which the match raises on big ends. */
const crowdRows = (() => {
  const rng = mulberry(777001);
  const rows = [];
  const palette = ['#e8b08a','#c98a5e','#8a5a3c','#f2d0a9','#5b7fa6','#a63d40',
                   '#3d6e5a','#d9c27a','#7a5ba6','#e5e0d5','#33475e','#b5651d'];
  for (let r = 0; r < 3; r++){
    const row = [];
    for (let x = 30; x < W - 20; x += 26 + rng() * 14)
      row.push({ x: x + rng() * 8, c: palette[(rng() * palette.length) | 0],
                 shirt: palette[(rng() * palette.length) | 0], ph: rng() * TAU });
    rows.push(row);
  }
  return rows;
})();
function drawCrowd(){
  const bounce = 1.5 + G.crowdMood * 5;
  for (let r = 0; r < crowdRows.length; r++){
    const yTop = 136 + r * 15, yBot = 884 + r * 17;
    for (const p of crowdRows[r]){
      const bob = Math.abs(Math.sin(G.time * (2.2 + G.crowdMood * 3) + p.ph)) * bounce;
      for (const y of (r < 2 ? [yTop, yBot] : [yBot])){
        ctx.fillStyle = p.shirt;
        ctx.beginPath(); ctx.arc(p.x, y + 7 - bob * 0.4, 7.5, Math.PI, 0); ctx.fill();
        ctx.fillStyle = p.c;
        ctx.beginPath(); ctx.arc(p.x, y - bob, 5.6, 0, TAU); ctx.fill();
      }
    }
  }
}

/* Floodlight glows in the four corners + aurora wash over the arena. */
function drawArenaLights(){
  const aurora = ctx.createLinearGradient(0, 0, W, 0);
  aurora.addColorStop(0, 'rgba(38,190,170,.16)');
  aurora.addColorStop(0.5, 'rgba(70,110,230,.10)');
  aurora.addColorStop(1, 'rgba(190,70,180,.14)');
  ctx.fillStyle = aurora; ctx.fillRect(0, 0, W, 170);
  for (const [x, y] of [[90, 60], [W - 90, 60], [90, H - 40], [W - 90, H - 40]]){
    const g = ctx.createRadialGradient(x, y, 4, x, y, 260);
    g.addColorStop(0, 'rgba(255,246,214,.5)'); g.addColorStop(1, 'rgba(255,246,214,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 260, y - 260, 520, 520);
  }
}

/* One athlete, seen from above at a slight angle: skates, legs,
   team jacket, head with cap, and a broom held toward (bx, by).
   `scrub` 0..1 shakes the broom head; `lean` tilts the body. */
function drawAthlete(x, y, team, faceAngle, broomAngle, scrub, scale){
  const t = TEAMS[team], s = scale || 1;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // shadow
  ctx.fillStyle = 'rgba(20,50,90,.28)';
  ctx.beginPath(); ctx.ellipse(4, 16, 24, 10, 0, 0, TAU); ctx.fill();
  ctx.rotate(clamp(Math.sin(faceAngle) * 0.18, -0.2, 0.2));
  // legs (stride)
  ctx.strokeStyle = '#1c2733'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  const stride = scrub > 0 ? Math.sin(G.time * 16 + x) * 5 : 4;
  ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(-14, 20 + stride); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(12, 22 - stride); ctx.stroke();
  // skates
  ctx.strokeStyle = '#dfe9f2'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-20, 22 + stride); ctx.lineTo(-6, 22 + stride); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, 24 - stride); ctx.lineTo(20, 24 - stride); ctx.stroke();
  // jacket torso
  const jg = ctx.createLinearGradient(0, -20, 0, 14);
  jg.addColorStop(0, t.light); jg.addColorStop(0.45, t.main); jg.addColorStop(1, t.dark);
  ctx.fillStyle = jg;
  ctx.beginPath(); ctx.ellipse(0, -2, 17, 21, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(-15, 4); ctx.lineTo(15, 4); ctx.stroke();
  // head + cap
  ctx.fillStyle = '#eebd93';
  ctx.beginPath(); ctx.arc(0, -24, 10.5, 0, TAU); ctx.fill();
  ctx.fillStyle = t.dark;
  ctx.beginPath(); ctx.arc(0, -27, 10.5, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.fillRect(-11, -29, 22, 4);
  ctx.restore();
  // broom: shaft from hands to head, head scrubbing side to side
  const shake = scrub > 0 ? Math.sin(G.time * 34 + y) * 13 * scrub : 0;
  const hx = x + Math.cos(broomAngle) * 74 * s - Math.sin(broomAngle) * shake;
  const hy = y + Math.sin(broomAngle) * 74 * s + Math.cos(broomAngle) * shake;
  ctx.save();
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + Math.cos(faceAngle) * 8, y - 6 * s); ctx.lineTo(hx, hy); ctx.stroke();
  ctx.translate(hx, hy); ctx.rotate(broomAngle + Math.PI / 2);
  ctx.fillStyle = '#22384f'; rr(-26 * s, -7 * s, 52 * s, 14 * s, 6 * s); ctx.fill();
  ctx.fillStyle = '#e8c832';
  for (let i = -3; i <= 3; i++) ctx.fillRect(i * 7 * s - 1.6, 5 * s, 3.2, 9 * s);
  ctx.restore();
}

/* The two sweepers chase the sliding stone, brooms down in front of
   it; the skip stands behind the house, broom on the target. */
function drawAthletes(){
  const shot = G.stones.find(s => s.id === (G.lastShot && G.lastShot.stoneId));
  const sliding = G.phase === 'sliding' && shot && Math.hypot(shot.vx, shot.vy) > 8;
  // skip at the house, pointing at the button (or the shot stone)
  const skipTeam = G.turn;
  drawAthlete(HOUSE.x + HOUSE.r12 + 20, CY - 176, skipTeam, -Math.PI / 2.4,
              Math.atan2(HOUSE.y - (CY - 176), HOUSE.x - (HOUSE.x + HOUSE.r12 + 20)), 0, 1.05);
  if (sliding){
    const sp = Math.hypot(shot.vx, shot.vy);
    const ux = shot.vx / sp, uy = shot.vy / sp;
    const scrub = clamp(G.sweep, 0.25, 1);
    for (const side of [-1, 1]){
      const ax = shot.x + ux * 62 - uy * side * 66;
      const ay = shot.y + uy * 62 + ux * side * 66;
      drawAthlete(ax, ay, shot.team, Math.atan2(uy, ux) + Math.PI / 2,
                  Math.atan2(shot.y - ay, shot.x - ax), scrub, 1.08);
    }
  } else if (G.screen === 'play' && (G.phase === 'aim' || G.phase === 'charge')){
    // thrower crouched in the hack, stone in hand, sweepers waiting
    drawAthlete(HACK.x - 52, CY + 6, G.turn, Math.PI / 2, 0.5, 0, 1.12);
    drawAthlete(HOG_X - 120, CY - 150, G.turn, Math.PI / 2, 0.9, 0, 0.98);
    drawAthlete(HOG_X - 120, CY + 150, G.turn, Math.PI / 2, -0.9, 0, 0.98);
  }
}

/* Confetti for the trophy moment (game over / staged victory). */
function spawnConfetti(){
  const cols = ['#d8112f', '#f5a800', '#2e7fe0', '#27b37a', '#ffffff', '#ff6b7d'];
  G.confetti = [];
  for (let i = 0; i < 240; i++)
    G.confetti.push({ x: Math.random() * W, y: -30 - Math.random() * 420,
      vx: (Math.random() - 0.5) * 60, vy: 90 + Math.random() * 150,
      w: 6 + Math.random() * 7, h: 9 + Math.random() * 9,
      rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 7,
      c: cols[(Math.random() * cols.length) | 0] });
}
function drawConfetti(dt){
  if (!G.confetti.length) return;
  for (const p of G.confetti){
    p.x += p.vx * dt + Math.sin(G.time * 3 + p.rot) * 26 * dt;
    p.y += p.vy * dt; p.rot += p.vr * dt;
    if (p.y > H + 24){ p.y = -24; p.x = Math.random() * W; }
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
    ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    ctx.restore();
  }
}
