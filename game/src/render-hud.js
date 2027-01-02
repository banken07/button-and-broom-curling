// render-hud.js — all drawing: championship arena, full-width sheet,
// house, granite stones, brush trail, aim guide, score HUD, skip's
// call, weight meter, menus, banners, trophy and the rulebook.
/* ---------- drawing helpers ---------- */
function rr(x, y, w, h, r){ ctx.beginPath(); ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function panel(x, y, w, h){
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 5;
  rr(x, y, w, h, 16);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, 'rgba(26,48,80,.97)'); g.addColorStop(1, 'rgba(12,26,46,.97)');
  ctx.fillStyle = g; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(150,200,250,.4)'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.restore();
}
function text(str, x, y, font, color, align){
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align || 'left'; ctx.fillText(str, x, y);
}
const FONT = '"Segoe UI",system-ui,-apple-system,Roboto,Helvetica,Arial,sans-serif';
const F = {
  title: '800 43px ' + FONT, h1: '800 54px ' + FONT, h2: '800 31px ' + FONT,
  score: '800 58px ' + FONT, big: '800 40px ' + FONT, mid: '700 22px ' + FONT,
  body: '500 18px ' + FONT, small: '600 15px ' + FONT, tiny: '700 12.5px ' + FONT,
};
function wrapText(str, x, y, maxW, lh, font, color){
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = 'left';
  const words = str.split(' '); let line = '', yy = y;
  for (const w of words){
    if (ctx.measureText(line + w).width > maxW && line){ ctx.fillText(line, x, yy); line = ''; yy += lh; }
    line += w + ' ';
  }
  if (line) ctx.fillText(line, x, yy);
  return yy;
}
function drawButton(x, y, w, h, label, fn, primary, selected){
  ctx.save();
  rr(x, y, w, h, 12);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  if (primary){ g.addColorStop(0, '#e8263f'); g.addColorStop(1, '#a30d24'); }
  else if (selected){ g.addColorStop(0, '#2e7fe0'); g.addColorStop(1, '#1a56a3'); }
  else { g.addColorStop(0, '#2a4a72'); g.addColorStop(1, '#1a3352'); }
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = selected ? '#bfe0ff' : 'rgba(170,215,255,.55)';
  ctx.lineWidth = selected ? 2.6 : 1.6; ctx.stroke();
  text(label, x + w / 2, y + h / 2 + 8, '800 20px ' + FONT, '#ffffff', 'center');
  ctx.restore();
  addButton(x, y, w, h, label, fn);
}
function hammerIcon(x, y, s, color){
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.6); ctx.scale(s, s);
  ctx.fillStyle = color; rr(-3, -2, 6, 26, 3); ctx.fill();
  rr(-13, -13, 26, 12, 4); ctx.fill(); ctx.restore();
}

/* ---------- ice texture, generated once ---------- */
const iceTex = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d'); const rng = mulberry(20261228);
  g.fillStyle = '#eaf3fa'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++){ const x = rng() * 512, y = rng() * 512, r = 0.7 + rng() * 2.1;
    g.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,.8)' : 'rgba(172,202,228,.55)';
    g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  for (let i = 0; i < 60; i++){ g.strokeStyle = 'rgba(185,212,238,.4)'; g.lineWidth = 1.1;
    g.beginPath(); const x = rng() * 512, y = rng() * 512;
    g.moveTo(x, y); g.lineTo(x + (rng() - 0.5) * 130, y + (rng() - 0.5) * 30); g.stroke(); }
  return c; })();

/* ---------- the sheet ---------- */
function drawSheet(){
  const { x0, x1, y0, y1 } = SHEET;
  // wooden boards with championship lettering
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 28; ctx.shadowOffsetY = 10;
  rr(x0 - 18, y0 - 18, (x1 - x0) + 36, (y1 - y0) + 36, 20);
  const bg = ctx.createLinearGradient(0, y0 - 18, 0, y1 + 18);
  bg.addColorStop(0, '#7a4a22'); bg.addColorStop(0.5, '#96602e'); bg.addColorStop(1, '#6b3f1c');
  ctx.fillStyle = bg; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(255,220,170,.5)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = 'rgba(255,240,210,.92)';
  ctx.font = '800 13px ' + FONT; ctx.textAlign = 'center';
  ctx.fillText('★  BUTTON & BROOM CHAMPIONSHIP  ★  GOOD CURLING  ★  EST. 2026  ★', W / 2, y0 - 4);
  ctx.restore();
  // ice
  ctx.save();
  rr(x0, y0, x1 - x0, y1 - y0, 8); ctx.clip();
  ctx.fillStyle = ctx.createPattern(iceTex, 'repeat');
  ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  const sheen = ctx.createLinearGradient(x0, y0, x1, y1);
  sheen.addColorStop(0, 'rgba(255,255,255,.36)'); sheen.addColorStop(0.45, 'rgba(255,255,255,0)');
  sheen.addColorStop(1, 'rgba(110,165,220,.22)');
  ctx.fillStyle = sheen; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  // free guard zone tint
  ctx.fillStyle = 'rgba(46,127,224,.10)';
  ctx.fillRect(HOG_X, y0, HOUSE.x - HOUSE.r12 - HOG_X, y1 - y0);
  // delivery house ghost (far end, faint)
  ctx.strokeStyle = 'rgba(46,90,150,.20)'; ctx.lineWidth = 26;
  ctx.beginPath(); ctx.arc(HACK.x, CY, 118, 0, TAU); ctx.stroke();
  ctx.strokeStyle = 'rgba(200,60,70,.25)'; ctx.lineWidth = 20;
  ctx.beginPath(); ctx.arc(HACK.x, CY, 58, 0, TAU); ctx.stroke();
  // centre line
  ctx.strokeStyle = 'rgba(40,90,160,.65)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x0, CY); ctx.lineTo(x1, CY); ctx.stroke();
  // hog line
  ctx.strokeStyle = '#d8112f'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(HOG_X, y0); ctx.lineTo(HOG_X, y1); ctx.stroke();
  // tee + back lines
  ctx.strokeStyle = 'rgba(40,90,160,.8)'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(TEE_X, y0); ctx.lineTo(TEE_X, y1); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(BACK_X, y0); ctx.lineTo(BACK_X, y1); ctx.stroke();
  // hack footholds
  ctx.fillStyle = '#22384f';
  rr(HACK.x - 34, CY - 30, 46, 15, 6); ctx.fill();
  rr(HACK.x - 34, CY + 15, 46, 15, 6); ctx.fill();
  // the house: 12 / 8 / 4 foot + button
  const rings = [[HOUSE.r12, '#1d5fc4'], [HOUSE.r8, '#ffffff'],
                 [HOUSE.r4, '#d8112f'], [HOUSE.rBtn, '#ffffff']];
  for (const [r, col] of rings){
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(20,50,100,.35)'; ctx.lineWidth = 2; ctx.stroke();
  }
  ctx.fillStyle = '#1d5fc4';
  ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, 11, 0, TAU); ctx.fill();
  // ring labels + line labels
  text('12', HOUSE.x - HOUSE.r12 + 26, CY - HOUSE.r12 + 44, F.mid, '#ffffff', 'center');
  text('8', HOUSE.x - HOUSE.r8 + 24, CY - HOUSE.r8 + 40, F.mid, '#1d5fc4', 'center');
  text('4', HOUSE.x - HOUSE.r4 + 20, CY - HOUSE.r4 + 34, F.mid, '#ffffff', 'center');
  text('HOG LINE', HOG_X - 12, y0 + 30, F.tiny, '#a30d24', 'right');
  ctx.save(); ctx.translate((HOG_X + HOUSE.x - HOUSE.r12) / 2, CY + 190); ctx.rotate(-Math.PI / 2);
  text('FREE GUARD ZONE', 0, 4, F.tiny, '#1a56a3', 'center'); ctx.restore();
  text('TEE LINE', TEE_X + 12, y0 + 30, F.tiny, '#1a56a3', 'left');
  text('BACK LINE', BACK_X + 10, y1 - 18, F.tiny, '#1a56a3', 'left');
  text('THE BUTTON', HOUSE.x, HOUSE.y + HOUSE.rBtn + 30, F.tiny, '#7d0a1e', 'center');
  ctx.restore();
}

/* Swept-ice lane: glossy streaks where the brooms have been. */
function drawBrushTrail(){
  for (const b of G.brushTrail){
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a);
    ctx.fillStyle = 'rgba(120,205,255,' + (0.17 * b.life) + ')';
    ctx.beginPath(); ctx.ellipse(0, 0, 30, b.w / 2, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,' + (0.3 * b.life) + ')';
    ctx.beginPath(); ctx.ellipse(0, 0, 22, b.w / 4.4, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }
}
function drawStoneTrails(){
  for (const s of G.stones){
    if (!s.trail || s.trail.length < 3) continue;
    ctx.save();
    ctx.strokeStyle = TEAMS[s.team].glow; ctx.lineWidth = 8;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(s.trail[0].x, s.trail[0].y);
    for (const p of s.trail) ctx.lineTo(p.x, p.y);
    ctx.stroke(); ctx.restore();
  }
}

/* ---------- stones ---------- */
function drawStone(s, rank){
  const t = TEAMS[s.team];
  ctx.save(); ctx.translate(s.x, s.y);
  // shadow + counting halo
  ctx.fillStyle = 'rgba(18,48,88,.34)';
  ctx.beginPath(); ctx.ellipse(5, 9, STONE_R + 3, STONE_R * 0.72, 0, 0, TAU); ctx.fill();
  if (rank > 0){
    const pulse = 1 + Math.sin(G.time * 4) * 0.05;
    ctx.strokeStyle = '#ffc21c'; ctx.lineWidth = 5;
    ctx.shadowColor = 'rgba(255,194,28,.9)'; ctx.shadowBlur = 16;
    ctx.beginPath(); ctx.arc(0, 0, (STONE_R + 8) * pulse, 0, TAU); ctx.stroke();
    ctx.shadowColor = 'transparent';
  }
  // granite body
  const g = ctx.createRadialGradient(-11, -13, 5, 0, 0, STONE_R + 3);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, '#cfd9e2'); g.addColorStop(1, '#8d9cab');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, STONE_R, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(40,65,95,.55)'; ctx.lineWidth = 2; ctx.stroke();
  // running band speckle
  ctx.fillStyle = 'rgba(90,110,130,.5)';
  const rng = mulberry(s.id * 131 + 7);
  for (let i = 0; i < 16; i++){ const a = rng() * TAU, r = STONE_R - 4 - rng() * 5;
    ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, 1.7, 0, TAU); ctx.fill(); }
  // coloured cap + handle
  const cg = ctx.createRadialGradient(-6, -8, 3, 0, 0, 21);
  cg.addColorStop(0, t.light); cg.addColorStop(0.6, t.main); cg.addColorStop(1, t.dark);
  ctx.fillStyle = cg;
  ctx.beginPath(); ctx.arc(0, 0, 20, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.rotate(s.rot || 0);
  ctx.fillStyle = 'rgba(20,30,45,.35)';
  rr(-19, -5, 38, 13, 6); ctx.fill();
  const hg = ctx.createLinearGradient(0, -9, 0, 4);
  hg.addColorStop(0, '#ffffff'); hg.addColorStop(1, '#c8d4e0');
  ctx.fillStyle = hg; rr(-19, -9, 38, 12, 6); ctx.fill();
  ctx.fillStyle = t.dark;
  ctx.beginPath(); ctx.arc(-13, -3, 3.4, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(13, -3, 3.4, 0, TAU); ctx.fill();
  ctx.restore();
  if (rank > 0){
    // rank badge: 1 = shot stone
    ctx.save();
    ctx.fillStyle = '#ffc21c'; ctx.strokeStyle = '#7a5200'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(s.x + STONE_R - 2, s.y - STONE_R + 2, 14, 0, TAU); ctx.fill(); ctx.stroke();
    text(String(rank), s.x + STONE_R - 2, s.y - STONE_R + 9, '800 19px ' + FONT, '#4a3200', 'center');
    ctx.restore();
  }
}
function drawStones(){
  const counting = countingTeam();
  const hs = houseStones();
  const rankOf = new Map();
  if (counting.team >= 0)
    for (let i = 0; i < counting.count; i++) rankOf.set(hs[i].id, i + 1);
  const sorted = [...G.stones].sort((a, b) => a.y - b.y);
  for (const s of sorted) drawStone(s, rankOf.get(s.id) || 0);
  // counting pill on the sheet
  if (counting.team >= 0 && G.screen === 'play'){
    const t = TEAMS[counting.team];
    const label = t.name + ' COUNTING ' + counting.count;
    ctx.font = '800 24px ' + FONT;
    const w = ctx.measureText(label).width + 44;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 4;
    rr(SHEET.x0 + 22, SHEET.y0 + 20, w, 46, 23);
    ctx.fillStyle = t.main; ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2.4; ctx.stroke();
    text(label, SHEET.x0 + 22 + w / 2, SHEET.y0 + 52, '800 24px ' + FONT, '#ffffff', 'center');
    ctx.restore();
  }
}

/* ---------- aim guide: simulated curl path + ghost stone ---------- */
function drawAimGuide(){
  if (G.screen !== 'play' || (G.phase !== 'aim' && G.phase !== 'charge')) return;
  if (!(G.mode === '2p' || G.turn === 0)) return;
  const speed = G.phase === 'charge' ? speedForPower(G.power) : 378;
  const res = simulateShot(G.stones, G.turn, G.aimAngle, speed, G.spin, 14, 1 / 90);
  ctx.save();
  // dotted curl preview
  for (let i = 2; i < res.path.length; i += 2){
    const p = res.path[i], f = i / res.path.length;
    ctx.fillStyle = 'rgba(255,150,20,' + (0.95 - f * 0.45) + ')';
    ctx.beginPath(); ctx.arc(p.x, p.y, 7.5 - f * 2.5, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1.6; ctx.stroke();
  }
  // ghost stone where it would stop + target ring
  const end = res.shot;
  ctx.setLineDash([8, 7]);
  ctx.strokeStyle = TEAMS[G.turn].main; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(end.x, end.y, STONE_R, 0, TAU); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(255,255,255,.35)';
  ctx.beginPath(); ctx.arc(end.x, end.y, STONE_R - 3, 0, TAU); ctx.fill();
  ctx.font = F.tiny;
  const lw = ctx.measureText('STOPS HERE').width + 22;
  rr(end.x - lw / 2, end.y + STONE_R + 8, lw, 24, 12);
  ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.fill();
  text('STOPS HERE', end.x, end.y + STONE_R + 24, F.tiny, TEAMS[G.turn].dark, 'center');
  // stone in the hack, ready
  drawStone({ x: HACK.x, y: HACK.y, team: G.turn, rot: G.spin * 0.5, id: 999 }, 0);
  ctx.restore();
}
function drawSweepCallout(){
  const shot = G.stones.find(s => s.id === (G.lastShot && G.lastShot.stoneId));
  if (G.phase !== 'sliding' || !shot || G.sweep < 0.35) return;
  const pct = Math.round(G.sweep * 100);
  const label = 'SWEEP! ' + pct + '%';
  ctx.font = '800 34px ' + FONT;
  const w = ctx.measureText(label).width + 40;
  const x = clamp(shot.x - w / 2, SHEET.x0 + 16, SHEET.x1 - w - 16);
  const y = clamp(shot.y - 156, SHEET.y0 + 16, SHEET.y1 - 76);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 5;
  rr(x, y, w, 58, 29); ctx.fillStyle = '#0d4d8f'; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#9fd8ff'; ctx.lineWidth = 2.6; ctx.stroke();
  text(label, x + w / 2, y + 40, '800 34px ' + FONT, '#ffffff', 'center');
  ctx.restore();
}

/* ---------- top HUD: title, score, end/hammer ---------- */
function stonePips(x, y, team, alignRight){
  for (let i = 0; i < STONES_PER_END; i++){
    const px = alignRight ? x - i * 24 : x + i * 24;
    ctx.beginPath(); ctx.arc(px, y, 8.5, 0, TAU);
    if (i < stonesLeft(team)){ ctx.fillStyle = TEAMS[team].main; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.8; ctx.stroke(); }
    else { ctx.fillStyle = 'rgba(255,255,255,.13)'; ctx.fill(); }
  }
}
function drawTopHud(){
  // title block
  text('BUTTON & BROOM', 38, 58, F.title, '#ffffff');
  text('C H A M P I O N S H I P   C U R L I N G', 40, 90, F.small, '#9fd8ff');
  // centre score card
  panel(452, 16, 696, 138);
  for (let team = 0; team < 2; team++){
    const t = TEAMS[team];
    const cx = team === 0 ? 612 : 988;
    // team stone icon + name
    ctx.fillStyle = t.main;
    ctx.beginPath(); ctx.arc(cx - 118, 58, 17, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.4; ctx.stroke();
    text(t.name, cx - 92, 68, F.h2, '#ffffff');
    text(String(G.score[team]), cx + 118, 84, F.score, t.light, 'right');
    stonePips(team === 0 ? cx - 118 : cx + 118, 108, team, team === 1);
    if (G.turn === team && G.screen === 'play'){
      ctx.fillStyle = t.main; rr(cx - 92, 76, 132, 6, 3); ctx.fill();
    }
  }
  text('—', 800, 78, F.h1, '#7fa8cc', 'center');
  // per-end mini scoreboard
  let sx = 800 - (G.endsTotal * 44) / 2 + 22;
  for (let e = 0; e < G.endsTotal; e++){
    const done = G.endScores[e];
    const cur = e === G.end - 1 && G.screen === 'play';
    rr(sx - 19, 118, 38, 26, 6);
    ctx.fillStyle = cur ? 'rgba(255,194,28,.9)' : 'rgba(255,255,255,.10)'; ctx.fill();
    text(done ? done[0] + '·' + done[1] : String(e + 1), sx, 137,
         '800 15px ' + FONT, cur ? '#4a3200' : '#c8dcf2', 'center');
    sx += 44;
  }
  // end + ice block
  text('END ' + Math.min(G.end, G.endsTotal) + ' / ' + G.endsTotal, 1562, 62, F.h1, '#ffffff', 'right');
  const ht = TEAMS[G.hammer];
  rr(1286, 76, 276, 40, 20); ctx.fillStyle = ht.main; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2.2; ctx.stroke();
  hammerIcon(1322, 88, 1.05, '#ffffff');
  text('HAMMER · ' + ht.name, 1452, 104, '800 21px ' + FONT, '#ffffff', 'center');
  text((G.mode === 'ai' ? 'You vs AI skip · ' + ['Club','Provincial','World'][G.difficulty] : 'Two players') + ' · Ice: ' + (G.ice ? G.ice.name : 'Championship'), 40, 118, F.body, '#9fd8ff');
}

/* ---------- bottom HUD: skip's call, story/measure, weight ---------- */
function drawBottomHud(){
  // skip's call
  panel(36, 860, 424, 126);
  text("SKIP'S CALL", 60, 892, F.tiny, '#9fd8ff');
  const sug = G.suggestion || { kind: 'Draw', text: '' };
  text(sug.kind.toUpperCase(), 60, 934, F.big, '#ffc21c');
  wrapText(sug.text, 60, 962, 376, 21, F.small, '#e6f0fa');
  // story + measure + win probability
  panel(476, 860, 648, 126);
  const story = G.messageT > 0 && G.message ? G.message : endStory();
  wrapText(story, 502, 896, 596, 27, '700 23px ' + FONT, '#ffffff');
  const m = measureClosest();
  text(m ? 'Measure: ' + TEAMS[m.team].name + ' shot stone ' + m.cm + ' cm from the button' +
           (m.gapCm === null ? ' · no opposing counter' : ' · gap ' + m.gapCm + ' cm')
         : 'Measure: no stone in the house yet',
       502, 940, F.body, '#9fd8ff');
  // win probability bar
  const p = winProbability();
  rr(502, 952, 596, 20, 10);
  ctx.fillStyle = TEAMS[1].main; ctx.fill();
  rr(502, 952, 596 * p, 20, 10);
  ctx.fillStyle = TEAMS[0].main; ctx.fill();
  text('CRM ' + Math.round(p * 100) + '%', 514, 967, F.tiny, '#ffffff');
  text(Math.round((1 - p) * 100) + '% GLD', 1086, 967, F.tiny, '#ffffff', 'right');
  // weight meter + turn + buttons
  panel(1140, 860, 424, 126);
  const charging = G.phase === 'charge';
  const frac = charging ? G.power : powerForSpeed(378);
  text('WEIGHT', 1164, 890, F.tiny, '#9fd8ff');
  text(charging ? classifyShot(G.aimAngle, speedForPower(G.power)) + ' weight'
                : 'hold mouse / Space, release to deliver',
       1540, 890, F.small, '#ffc21c', 'right');
  const mx = 1164, mw = 376, my = 900;
  const zones = [[0, powerForSpeed(340), '#27b37a', 'GUARD'],
                 [powerForSpeed(340), powerForSpeed(415), '#2e7fe0', 'DRAW'],
                 [powerForSpeed(415), powerForSpeed(480), '#f5a800', 'HIT'],
                 [powerForSpeed(480), 1, '#d8112f', 'TAKEOUT']];
  for (const [a, b, col, lab] of zones){
    ctx.fillStyle = col;
    ctx.globalAlpha = 0.88;
    rr(mx + a * mw, my, (b - a) * mw - 3, 22, 6); ctx.fill();
    ctx.globalAlpha = 1;
    text(lab, mx + ((a + b) / 2) * mw, my + 44, F.tiny, '#c8dcf2', 'center');
  }
  // needle
  const nx = mx + frac * mw;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(nx - 9, my - 8); ctx.lineTo(nx + 9, my - 8); ctx.lineTo(nx, my + 4);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(nx - 2.4, my, 4.8, 22);
  // handle turn indicator
  const inTurn = G.spin > 0;
  text((inTurn ? 'IN-TURN curls down' : 'OUT-TURN curls up') + '  (Q / E)',
       1164, 972, F.small, '#e6f0fa');
  drawButton(1408, 948, 70, 30, 'HELP', () => { G.showHelp = !G.showHelp; }, false, false);
  drawButton(1488, 948, 70, 30, 'MENU', () => { G.screen = 'menu'; }, false, false);
}

/* ---------- banners, menu, help, trophy ---------- */
function drawBanner(){
  if (!G.banner) return;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 8;
  rr(430, 392, 740, 190, 24);
  const g = ctx.createLinearGradient(0, 392, 0, 582);
  g.addColorStop(0, 'rgba(24,52,92,.97)'); g.addColorStop(1, 'rgba(12,30,56,.97)');
  ctx.fillStyle = g; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#ffc21c'; ctx.lineWidth = 3; ctx.stroke();
  text(G.banner.title, 800, 478, '800 64px ' + FONT, '#ffffff', 'center');
  text(G.banner.sub, 800, 524, F.mid, '#9fd8ff', 'center');
  ctx.restore();
  if (G.screen === 'endScore')
    drawButton(660, 606, 280, 64, 'NEXT END ▶', () => nextEnd(), true, false);
}
function drawMenu(){
  ctx.fillStyle = 'rgba(6,16,32,.62)'; ctx.fillRect(0, 0, W, H);
  panel(330, 120, 940, 760);
  text('BUTTON & BROOM', 800, 216, '800 76px ' + FONT, '#ffffff', 'center');
  text('C H A M P I O N S H I P   C U R L I N G', 800, 256, F.mid, '#9fd8ff', 'center');
  wrapText('Draw to the button, guard your counters, sweep it home. ' +
           'Eight stones an end, hammer throws last, closest stone scores.',
           470, 300, 660, 28, F.body, '#e6f0fa');
  text('OPPONENT', 470, 392, F.tiny, '#9fd8ff');
  drawButton(470, 406, 320, 58, 'VS AI SKIP', () => { G.mode = 'ai'; }, false, G.mode === 'ai');
  drawButton(810, 406, 320, 58, '2 PLAYERS', () => { G.mode = '2p'; }, false, G.mode === '2p');
  text('AI SKIP', 470, 506, F.tiny, '#9fd8ff');
  ['CLUB', 'PROVINCIAL', 'WORLD'].forEach((lab, i) =>
    drawButton(470 + i * 226, 520, 208, 54, lab, () => { G.difficulty = i; }, false, G.difficulty === i));
  text('ENDS', 470, 616, F.tiny, '#9fd8ff');
  [2, 4, 6, 8, 10].forEach((n, i) =>
    drawButton(470 + i * 136, 630, 118, 54, String(n), () => { G.endsTotal = n; }, false, G.endsTotal === n));
  drawButton(560, 724, 480, 76, '▶  PLAY', () => startMatch(), true, false);
  text('Mouse aim · hold & release = weight · Q/E turn · sweep: hold mouse or S · H help · M sound',
       800, 848, F.small, '#9fc6ee', 'center');
}
function drawHelp(){
  ctx.fillStyle = 'rgba(6,16,32,.72)'; ctx.fillRect(0, 0, W, H);
  panel(300, 110, 1000, 780);
  text('RULEBOOK', 800, 196, F.h1, '#ffffff', 'center');
  const lines = [
    ['The shot', 'Aim with the mouse — the amber dots preview the curl of your turn. Hold mouse or Space to charge weight, release to deliver from the hack.'],
    ['Handle', 'Q = out-turn (curls up), E = in-turn (curls down). The stone curls more as it slows.'],
    ['Sweeping', 'While your stone slides, hold the mouse or S (or scrub) to sweep: it carries farther and runs straighter.'],
    ['Scoring', 'After 16 stones, only the team with the stone closest to the button scores — one point per stone closer than the opponent\'s best.'],
    ['Hammer', 'The team that did not score throws last next end. Blank end: hammer stays.'],
    ['Free guard zone', 'Before the 5th stone of an end, an opponent guard in front of the house cannot be removed — the shooter is taken out instead.'],
    ['Hog line', 'A stone that stops short of the hog line without touching another stone is removed.'],
    ['Weight', 'Guard weight stops in front of the house, draw weight reaches the button, takeout weight drives through it. Watch the meter.'],
  ];
  let y = 248;
  for (const [h, b] of lines){
    text(h, 380, y, '800 21px ' + FONT, '#ffc21c');
    y = wrapText(b, 590, y, 620, 26, F.body, '#e6f0fa') + 34;
  }
  drawButton(680, 806, 240, 56, 'CLOSE (H)', () => { G.showHelp = false; }, true, false);
}
function drawGameOver(){
  const winner = G.score[0] === G.score[1] ? -1 : (G.score[0] > G.score[1] ? 0 : 1);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 10;
  rr(250, 196, 830, 560, 28);
  const g = ctx.createLinearGradient(0, 196, 0, 756);
  g.addColorStop(0, 'rgba(28,56,98,.98)'); g.addColorStop(1, 'rgba(12,30,56,.98)');
  ctx.fillStyle = g; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#ffc21c'; ctx.lineWidth = 3.4; ctx.stroke();
  ctx.restore();
  // trophy
  ctx.save(); ctx.translate(665, 300);
  const tg = ctx.createLinearGradient(0, -70, 0, 70);
  tg.addColorStop(0, '#ffe27a'); tg.addColorStop(0.55, '#f5a800'); tg.addColorStop(1, '#b57600');
  ctx.fillStyle = tg;
  ctx.beginPath();
  ctx.moveTo(-52, -64); ctx.lineTo(52, -64); ctx.lineTo(44, -6);
  ctx.quadraticCurveTo(40, 34, 0, 38); ctx.quadraticCurveTo(-40, 34, -44, -6);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#b57600'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.arc(-62, -38, 24, Math.PI * 0.5, Math.PI * 1.55); ctx.stroke();
  ctx.beginPath(); ctx.arc(62, -38, 24, -Math.PI * 0.55, Math.PI * 0.5); ctx.stroke();
  ctx.fillRect(-9, 38, 18, 30); ctx.fillRect(-34, 68, 68, 13);
  text('★', 0, 6, '800 44px ' + FONT, '#fff3c4', 'center');
  ctx.restore();
  text(winner < 0 ? 'A TIED FINAL' : TEAMS[winner].name + ' TAKES THE TITLE',
       665, 478, '800 52px ' + FONT, '#ffffff', 'center');
  text('CRIMSON ' + G.score[0] + ' — ' + G.score[1] + ' GOLD · ' + G.endsTotal + ' ends',
       665, 528, F.h2, '#9fd8ff', 'center');
  // final scoreboard table
  let sx = 665 - (G.endsTotal * 76) / 2 + 38;
  for (let e = 0; e < G.endsTotal; e++){
    const done = G.endScores[e] || [0, 0];
    rr(sx - 34, 556, 68, 74, 10);
    ctx.fillStyle = 'rgba(255,255,255,.10)'; ctx.fill();
    text('END ' + (e + 1), sx, 580, F.tiny, '#9fd8ff', 'center');
    text(done[0] + ' · ' + done[1], sx, 614, '800 26px ' + FONT, '#ffffff', 'center');
    sx += 76;
  }
  const st = G.stats;
  text('Takeouts ' + st[0].takeouts + '–' + st[1].takeouts +
       ' · Guards ' + st[0].guards + '–' + st[1].guards +
       ' · Ice swept ' + st[0].sweepM.toFixed(1) + ' m – ' + st[1].sweepM.toFixed(1) + ' m',
       665, 668, F.body, '#c8dcf2', 'center');
  drawButton(395, 692, 260, 56, 'REMATCH', () => startMatch(), true, false);
  drawButton(685, 692, 260, 56, 'MENU', () => { G.screen = 'menu'; }, false, false);
}

/* ---------- frame ---------- */
function draw(){
  buttons.length = 0;
  const bg = ctx.createRadialGradient(800, 430, 200, 800, 500, 1150);
  bg.addColorStop(0, '#17365c'); bg.addColorStop(0.6, '#0d2242'); bg.addColorStop(1, '#060f20');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  drawArenaLights();
  drawCrowd();
  // sheet group with a gentle camera lean toward the sliding stone
  ctx.save();
  ctx.translate(800 + G.cam.x, 504 + G.cam.y);
  ctx.scale(G.cam.s, G.cam.s);
  ctx.translate(-800, -504);
  drawSheet();
  drawBrushTrail();
  drawStoneTrails();
  drawStones();
  drawAimGuide();
  drawAthletes();
  drawSweepCallout();
  ctx.restore();
  if (G.screen === 'gameOver') drawConfetti(1 / 60);
  drawTopHud();
  drawBottomHud();
  if (G.screen === 'endScore') drawBanner();
  if (G.screen === 'gameOver') drawGameOver();
  if (G.screen === 'menu') drawMenu();
  if (G.showHelp) drawHelp();
}
