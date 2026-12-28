// render-hud.js — all drawing: pebbled ice sheet, house, stones, brooms,
// brush trail, scoreboard/HUD panels, menus, banners and the rulebook.
/* ---------- drawing ---------- */
function rr(x, y, w, h, r){ ctx.beginPath(); ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function panel(x, y, w, h, title){
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  rr(x, y, w, h, 16);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, 'rgba(23,44,72,.96)'); g.addColorStop(1, 'rgba(13,28,48,.96)');
  ctx.fillStyle = g; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(140,190,240,.35)'; ctx.lineWidth = 1.4; ctx.stroke();
  if (title){ ctx.fillStyle = '#9fc6ee'; ctx.font = '700 15px "Segoe UI",system-ui,sans-serif';
    ctx.textAlign = 'left'; ctx.fillText(title, x + 20, y + 32);
    ctx.fillStyle = 'rgba(140,190,240,.25)'; ctx.fillRect(x + 20, y + 42, w - 40, 1.4); }
  ctx.restore();
}
function text(str, x, y, font, color, align){
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align || 'left'; ctx.fillText(str, x, y);
}
const F = { h1:'800 54px "Segoe UI",system-ui,sans-serif', h2:'800 30px "Segoe UI",system-ui,sans-serif',
  big:'800 44px "Segoe UI",system-ui,sans-serif', mid:'700 21px "Segoe UI",system-ui,sans-serif',
  body:'500 17px "Segoe UI",system-ui,sans-serif', small:'500 14.5px "Segoe UI",system-ui,sans-serif',
  tiny:'600 12.5px "Segoe UI",system-ui,sans-serif' };

/* pebbled-ice texture, generated once */
const iceTex = (() => { const c = document.createElement('canvas'); c.width = 348; c.height = 441;
  const g = c.getContext('2d'); const rng = mulberry(20261228);
  g.fillStyle = '#e9f2f8'; g.fillRect(0, 0, 348, 441);
  for (let i = 0; i < 5200; i++){ const x = rng() * 348, y = rng() * 441, r = 0.7 + rng() * 1.9;
    g.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,.75)' : 'rgba(178,205,228,.5)';
    g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  for (let i = 0; i < 46; i++){ g.strokeStyle = 'rgba(190,215,238,.35)'; g.lineWidth = 1;
    g.beginPath(); const x = rng() * 348, y = rng() * 441;
    g.moveTo(x, y); g.lineTo(x + (rng() - 0.5) * 90, y + (rng() - 0.5) * 26); g.stroke(); }
  return c; })();

function drawSheet(){
  const { x0, x1, y0, y1 } = SHEET;
  ctx.save();
  // boards / surround
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
  rr(x0 - 26, y0 - 26, (x1 - x0) + 52, (y1 - y0) + 52, 22);
  const bg = ctx.createLinearGradient(x0, y0, x0, y1);
  bg.addColorStop(0, '#274b6e'); bg.addColorStop(1, '#17314e');
  ctx.fillStyle = bg; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(160,205,250,.4)'; ctx.lineWidth = 1.6; ctx.stroke();
  // ice
  rr(x0, y0, x1 - x0, y1 - y0, 10); ctx.clip();
  const pat = ctx.createPattern(iceTex, 'repeat');
  ctx.fillStyle = pat; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  const sheen = ctx.createLinearGradient(x0, y0, x1, y1);
  sheen.addColorStop(0, 'rgba(255,255,255,.34)'); sheen.addColorStop(0.45, 'rgba(255,255,255,0)');
  sheen.addColorStop(1, 'rgba(120,170,220,.20)');
  ctx.fillStyle = sheen; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  // free-guard-zone tint between hog line and house
  ctx.fillStyle = 'rgba(64,140,220,.07)';
  ctx.fillRect(x0, HOUSE.y + HOUSE.r12, x1 - x0, HOG_Y - (HOUSE.y + HOUSE.r12));
  // house rings
  const ring = (r, col) => { ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, r, 0, TAU);
    ctx.fillStyle = col; ctx.fill(); };
  ring(HOUSE.r12, '#1d5fae'); ring(HOUSE.r8, '#f4f8fc'); ring(HOUSE.r4, '#c8102e');
  ring(HOUSE.rBtn, '#f4f8fc');
  ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, HOUSE.r12, 0, TAU);
  ctx.strokeStyle = 'rgba(20,60,110,.55)'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, 5.5, 0, TAU); ctx.fillStyle = '#123a63'; ctx.fill();
  // lines
  ctx.strokeStyle = 'rgba(28,78,140,.65)'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(CX, y0 + 8); ctx.lineTo(CX, y1 - 8); ctx.stroke();      // centre
  ctx.beginPath(); ctx.moveTo(x0 + 6, TEE_Y); ctx.lineTo(x1 - 6, TEE_Y); ctx.stroke(); // tee
  ctx.strokeStyle = '#c8102e'; ctx.lineWidth = 7;                                      // hog line
  ctx.beginPath(); ctx.moveTo(x0 + 4, HOG_Y); ctx.lineTo(x1 - 4, HOG_Y); ctx.stroke();
  ctx.strokeStyle = 'rgba(28,78,140,.8)'; ctx.lineWidth = 3;                           // back line
  ctx.beginPath(); ctx.moveTo(x0 + 6, BACK_Y); ctx.lineTo(x1 - 6, BACK_Y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x0 + 6, 806); ctx.lineTo(x1 - 6, 806); ctx.stroke();     // near hog
  // hack
  ctx.fillStyle = '#33506e'; rr(HACK.x - 34, HACK.y + 16, 68, 15, 5); ctx.fill();
  ctx.fillStyle = '#dfeaf4'; rr(HACK.x - 34, HACK.y + 16, 68, 5, 2); ctx.fill();
  // side lines
  ctx.strokeStyle = 'rgba(28,78,140,.75)'; ctx.lineWidth = 3;
  ctx.strokeRect(x0 + 5, y0 + 5, (x1 - x0) - 10, (y1 - y0) - 10);
  // brush trail: polished streaks where the brooms have been
  for (const b of G.brushTrail){
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a);
    const g = ctx.createLinearGradient(0, -b.w / 2, 0, b.w / 2);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.5, 'rgba(255,255,255,' + (0.5 * b.life) + ')');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(-26, -b.w / 2, 52, b.w);
    ctx.strokeStyle = 'rgba(150,195,235,' + (0.35 * b.life) + ')'; ctx.lineWidth = 1.1;
    for (let i = -2; i <= 2; i++){ ctx.beginPath(); ctx.moveTo(-24, i * b.w / 6);
      ctx.lineTo(24, i * b.w / 6 + (i % 2 ? 3 : -3)); ctx.stroke(); }
    ctx.restore();
  }
  ctx.restore();
  // labels on the boards
  text('HOG LINE', SHEET.x1 - 8, HOG_Y - 12, F.tiny, 'rgba(190,220,250,.85)', 'right');
  text('FREE GUARD ZONE', SHEET.x0 + 12, HOG_Y - 12, F.tiny, 'rgba(160,205,250,.8)');
  text('TEE LINE', SHEET.x1 - 8, TEE_Y - 10, F.tiny, 'rgba(30,80,140,.75)', 'right');
  text('BACK LINE', SHEET.x0 + 12, BACK_Y - 10, F.tiny, 'rgba(160,205,250,.8)');
}

function drawStone(s, highlight){
  const T = TEAMS[s.team];
  ctx.save(); ctx.translate(s.x, s.y);
  // shadow
  ctx.beginPath(); ctx.ellipse(4, 7, STONE_R * 1.02, STONE_R * 0.92, 0, 0, TAU);
  ctx.fillStyle = 'rgba(18,44,74,.34)'; ctx.fill();
  // granite body
  const g = ctx.createRadialGradient(-8, -10, 4, 0, 0, STONE_R + 3);
  g.addColorStop(0, '#f2f5f8'); g.addColorStop(0.55, '#c3ccd4'); g.addColorStop(1, '#77828d');
  ctx.beginPath(); ctx.arc(0, 0, STONE_R, 0, TAU); ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = 'rgba(52,66,80,.65)'; ctx.lineWidth = 1.6; ctx.stroke();
  // running band speckle
  ctx.beginPath(); ctx.arc(0, 0, STONE_R - 3.5, 0, TAU);
  ctx.strokeStyle = 'rgba(90,104,118,.5)'; ctx.lineWidth = 3; ctx.stroke();
  // coloured top + handle (rotates with curl)
  ctx.rotate(s.rot || 0);
  const tg = ctx.createRadialGradient(-5, -6, 2, 0, 0, STONE_R - 6);
  tg.addColorStop(0, T.light); tg.addColorStop(0.6, T.main); tg.addColorStop(1, T.dark);
  ctx.beginPath(); ctx.arc(0, 0, STONE_R - 6.5, 0, TAU); ctx.fillStyle = tg; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.fillStyle = 'rgba(30,34,40,.88)';
  rr(-13, -4.6, 26, 9.2, 4.6); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.28)'; rr(-13, -4.6, 26, 3.4, 1.7); ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, 4.4, 0, TAU); ctx.fillStyle = '#e8edf2'; ctx.fill();
  ctx.restore();
  if (highlight){
    ctx.beginPath(); ctx.arc(s.x, s.y, STONE_R + 7 + Math.sin(G.time * 5) * 2, 0, TAU);
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.beginPath(); ctx.arc(s.x, s.y, STONE_R + 12, 0, TAU);
    ctx.strokeStyle = T.glow; ctx.lineWidth = 5; ctx.stroke();
  }
}
function drawBroom(x, y, angle, intensity){
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  const wig = Math.sin(G.time * 34) * (3 + intensity * 7);
  ctx.translate(0, wig);
  // handle
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(74, -30); ctx.stroke();
  // head + pad
  ctx.fillStyle = '#173a5e'; rr(-26, -11, 52, 22, 7); ctx.fill();
  ctx.fillStyle = '#2f6fb4'; rr(-26, -11, 52, 9, 5); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.6;
  for (let i = -3; i <= 3; i++){ ctx.beginPath(); ctx.moveTo(i * 7, 10); ctx.lineTo(i * 7 - 3, 17); ctx.stroke(); }
  ctx.restore();
}

function hammerIcon(x, y, scale, color){
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale); ctx.rotate(-0.5);
  ctx.fillStyle = color; rr(-3, -2, 6, 24, 3); ctx.fill();
  rr(-13, -14, 26, 13, 3.5); ctx.fill();
  ctx.restore();
}
function stonePips(x, y, team){
  for (let i = 0; i < STONES_PER_END; i++){
    const px = x + i * 27;
    ctx.beginPath(); ctx.arc(px, y, 10.5, 0, TAU);
    if (i < stonesLeft(team)){
      const g = ctx.createRadialGradient(px - 3, y - 4, 2, px, y, 11);
      g.addColorStop(0, TEAMS[team].light); g.addColorStop(1, TEAMS[team].dark);
      ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.2; ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(255,255,255,.10)'; ctx.fill();
      ctx.strokeStyle = 'rgba(160,200,240,.35)'; ctx.stroke();
    }
  }
}
function drawLeftPanel(){
  const x = 28, y = 38, w = 384;
  panel(x, y, w, 924, 'BUTTON & BROOM · CURLING');
  // end + hammer banner
  text('END ' + Math.min(G.end, G.endsTotal) + ' / ' + G.endsTotal, x + 20, y + 92, F.big, '#ffffff');
  const hx = x + 218;
  rr(hx, y + 56, 146, 44, 22);
  ctx.fillStyle = TEAMS[G.hammer].main; ctx.fill();
  hammerIcon(hx + 26, y + 74, 0.95, '#ffffff');
  text('HAMMER', hx + 44, y + 74, '800 16px "Segoe UI",system-ui,sans-serif', '#ffffff');
  text(TEAMS[G.hammer].name, hx + 44, y + 93, '700 13px "Segoe UI",system-ui,sans-serif', 'rgba(255,255,255,.85)');
  // team rows
  for (let t = 0; t < 2; t++){
    const ry = y + 128 + t * 118;
    const active = G.screen === 'play' && G.turn === t;
    rr(x + 16, ry, w - 32, 104, 14);
    ctx.fillStyle = active ? 'rgba(255,255,255,.13)' : 'rgba(255,255,255,.05)'; ctx.fill();
    ctx.strokeStyle = active ? TEAMS[t].light : 'rgba(140,190,240,.22)';
    ctx.lineWidth = active ? 2.4 : 1.2; ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 48, ry + 36, 17, 0, TAU);
    const g = ctx.createRadialGradient(x + 42, ry + 29, 3, x + 48, ry + 36, 18);
    g.addColorStop(0, TEAMS[t].light); g.addColorStop(1, TEAMS[t].dark);
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.6; ctx.stroke();
    text(TEAMS[t].name, x + 76, ry + 34, F.h2, '#ffffff');
    const who = G.mode === 'ai' ? (t === 0 ? 'You' : 'AI skip · ' + ['Club','Provincial','World'][G.difficulty])
                                : (t === 0 ? 'Player 1' : 'Player 2');
    text(who + (G.hammer === t ? ' · hammer' : ''), x + 76, ry + 58, F.small, '#a9cbe9');
    text(String(G.score[t]), x + w - 34, ry + 52, '800 52px "Segoe UI",system-ui,sans-serif', '#ffffff', 'right');
    text('stones left', x + 24, ry + 92, F.tiny, '#8fb4d8');
    stonePips(x + 112, ry + 86, t);
    if (active){ rr(x + w - 176, ry + 14, 100, 26, 13);
      ctx.fillStyle = TEAMS[t].main; ctx.fill();
      text('THROWING', x + w - 126, ry + 32, '800 13px "Segoe UI",system-ui,sans-serif',
        '#ffffff', 'center'); }
  }
  // scoreboard grid
  const sy = y + 392;
  text('SCOREBOARD', x + 20, sy, '700 15px "Segoe UI",system-ui,sans-serif', '#9fc6ee');
  const cols = G.endsTotal, cw = Math.min(34, (w - 118) / cols);
  const gx = x + 84;
  for (let e = 0; e < cols; e++){
    text(String(e + 1), gx + e * cw + cw / 2, sy + 24, F.tiny, '#8fb4d8', 'center');
    for (let t = 0; t < 2; t++){
      const cy = sy + 36 + t * 34;
      rr(gx + e * cw + 2, cy, cw - 4, 30, 6);
      ctx.fillStyle = (e === G.end - 1 && G.screen === 'play')
        ? 'rgba(255,211,77,.22)' : 'rgba(255,255,255,.06)'; ctx.fill();
      const v = G.endScores[e] ? G.endScores[e][t] : null;
      if (v !== null) text(v === 0 ? '–' : String(v), gx + e * cw + cw / 2, cy + 21,
        '800 17px "Segoe UI",system-ui,sans-serif', v > 0 ? '#ffd34d' : '#7d9cbd', 'center');
    }
  }
  for (let t = 0; t < 2; t++){
    text(TEAMS[t].short, x + 20, sy + 57 + t * 34, '800 16px "Segoe UI",system-ui,sans-serif', TEAMS[t].light);
    text(String(G.score[t]), gx + cols * cw + 16, sy + 57 + t * 34,
      '800 20px "Segoe UI",system-ui,sans-serif', '#ffffff');
  }
  // counting now
  const c = countingTeam();
  const cy2 = sy + 128;
  rr(x + 16, cy2, w - 32, 58, 12);
  ctx.fillStyle = c.team >= 0 ? TEAMS[c.team].glow : 'rgba(255,255,255,.06)'; ctx.fill();
  text(c.team >= 0 ? TEAMS[c.team].name + ' counting ' + c.count : 'House is blank',
    x + w / 2, cy2 + 27, F.mid, '#ffffff', 'center');
  text(c.team >= 0 ? 'closest stone to the button scores' : 'first stone in the house takes control',
    x + w / 2, cy2 + 48, F.small, 'rgba(255,255,255,.82)', 'center');
  // stats
  const ty = cy2 + 92;
  text('MATCH STATS', x + 20, ty, '700 15px "Segoe UI",system-ui,sans-serif', '#9fc6ee');
  const rows = [
    ['Shots thrown', t => G.stats[t].shots],
    ['Takeouts made', t => G.stats[t].takeouts],
    ['Guards placed', t => G.stats[t].guards],
    ['Draw error (avg)', t => G.stats[t].draws ? Math.round(G.stats[t].drawErr / Math.max(1, G.stats[t].draws)) + ' px' : '—'],
    ['Ice swept', t => G.stats[t].sweepM.toFixed(1) + ' m'],
  ];
  rows.forEach((r, i) => { const ry = ty + 30 + i * 27;
    text(r[0], x + 20, ry, F.small, '#c4dcf2');
    text(String(r[1](0)), x + 252, ry, '700 15px "Segoe UI",system-ui,sans-serif', TEAMS[0].light, 'right');
    text(String(r[1](1)), x + 330, ry, '700 15px "Segoe UI",system-ui,sans-serif', TEAMS[1].light, 'right');
  });
  text('CRM', x + 252, ty + 2, F.tiny, TEAMS[0].light, 'right');
  text('GLD', x + 330, ty + 2, F.tiny, TEAMS[1].light, 'right');
  // win-probability bar: score diff, ends left and the hammer, logistic blend
  const wy = ty + 30 + rows.length * 27 + 16;
  const endsLeft = Math.max(0, G.endsTotal - G.end + 1);
  const edge = (G.score[0] - G.score[1]) * 0.85 + (G.hammer === 0 ? 0.55 : -0.55)
             + (countingTeam().team === 0 ? 0.4 : countingTeam().team === 1 ? -0.4 : 0);
  const pWin = 1 / (1 + Math.exp(-edge / Math.max(1, endsLeft * 0.9)));
  text('WIN PROBABILITY', x + 20, wy, '700 13.5px "Segoe UI",system-ui,sans-serif', '#9fc6ee');
  rr(x + 20, wy + 12, w - 40, 20, 10);
  ctx.fillStyle = TEAMS[1].main; ctx.fill();
  rr(x + 20, wy + 12, Math.max(20, (w - 40) * pWin), 20, 10);
  ctx.fillStyle = TEAMS[0].main; ctx.fill();
  text('CRM ' + Math.round(pWin * 100) + '%', x + 32, wy + 27,
    '800 13.5px "Segoe UI",system-ui,sans-serif', '#ffffff');
  text(Math.round((1 - pWin) * 100) + '% GLD', x + w - 32, wy + 27,
    '800 13.5px "Segoe UI",system-ui,sans-serif', '#ffffff', 'right');
  // controls footer
  const fy = y + 924 - 96;
  ctx.fillStyle = 'rgba(140,190,240,.25)'; ctx.fillRect(x + 20, fy, w - 40, 1.4);
  text('Mouse aim · hold & release = weight', x + 20, fy + 28, F.small, '#a9cbe9');
  text('Q / E turn · sweep: hold mouse or S', x + 20, fy + 52, F.small, '#a9cbe9');
  text('H help · M sound ' + (G.muted ? 'off' : 'on') + ' · Esc menu', x + 20, fy + 76, F.small, '#a9cbe9');
}

function meter(x, y, w, frac, color, label, value){
  text(label, x, y - 8, '700 13.5px "Segoe UI",system-ui,sans-serif', '#9fc6ee');
  if (value) text(value, x + w, y - 8, '800 14px "Segoe UI",system-ui,sans-serif', '#ffffff', 'right');
  rr(x, y, w, 18, 9); ctx.fillStyle = 'rgba(255,255,255,.10)'; ctx.fill();
  if (frac > 0.005){ rr(x, y, Math.max(18, w * clamp(frac, 0, 1)), 18, 9);
    const g = ctx.createLinearGradient(x, y, x + w, y);
    g.addColorStop(0, color); g.addColorStop(1, '#ffd34d');
    ctx.fillStyle = g; ctx.fill(); }
  ctx.strokeStyle = 'rgba(160,205,250,.4)'; ctx.lineWidth = 1.2; rr(x, y, w, 18, 9); ctx.stroke();
}
function drawRightPanel(){
  const x = 1188, y = 38, w = 384;
  panel(x, y, w, 924, 'SKIP’S CALL');
  const sug = G.suggestion || suggestShot();
  // suggested shot
  rr(x + 16, y + 58, w - 32, 118, 14);
  ctx.fillStyle = 'rgba(255,211,77,.12)'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,211,77,.45)'; ctx.lineWidth = 1.4; ctx.stroke();
  text('SUGGESTED SHOT', x + 34, y + 88, '700 13px "Segoe UI",system-ui,sans-serif', '#ffd34d');
  text(sug.kind.toUpperCase(), x + 34, y + 122, '800 34px "Segoe UI",system-ui,sans-serif', '#ffffff');
  wrapText(sug.text, x + 34, y + 148, w - 68, 20, F.small, '#d7e8f8');
  // turn / phase
  const py = y + 204;
  text(G.screen === 'play'
      ? (G.phase === 'aiThink' ? 'AI skip is reading the ice…'
        : G.phase === 'sliding' ? 'Stone away — SWEEP!'
        : G.phase === 'charge' ? 'Set the weight… release to deliver'
        : TEAMS[G.turn].name + ' to throw · stone ' + (G.thrown[G.turn] + 1) + ' of 8')
      : 'Ready when you are', x + 20, py, F.mid, '#ffffff');
  // power + spin + sweep meters
  const speed = 150 + G.power * 390;
  const kindNow = classifyShot(G.aimAngle, speed);
  meter(x + 20, py + 42, w - 40, G.phase === 'charge' ? G.power : (252 - 150) / 390,
    '#2f9e6e', 'WEIGHT / POWER',
    G.phase === 'charge' ? kindNow + ' · ' + Math.round(speed) : 'preview · Draw weight');
  // weight guide ticks, calibrated to the ice friction
  const ticks = [['Guard', 0.18], ['Draw', 0.26], ['Hit', 0.42], ['Takeout', 0.62]];
  for (const [lab, f] of ticks){
    const tx = x + 20 + (w - 40) * f;
    ctx.fillStyle = 'rgba(190,220,250,.7)'; ctx.fillRect(tx, py + 62, 1.6, 7);
    const nudge = lab === 'Guard' ? -16 : lab === 'Draw' ? 15 : 0;
    text(lab, tx + nudge, py + 86, F.tiny, '#8fb4d8', 'center');
  }
  // spin selector
  const sy2 = py + 118;
  text('HANDLE / TURN  (Q · E)', x + 20, sy2, '700 13.5px "Segoe UI",system-ui,sans-serif', '#9fc6ee');
  for (const [spin, lab, sub] of [[-1, 'OUT-TURN', 'curls left'], [1, 'IN-TURN', 'curls right']]){
    const bx = x + 20 + (spin > 0 ? (w - 52) / 2 + 12 : 0), bw = (w - 52) / 2;
    const sel = G.spin === spin;
    rr(bx, sy2 + 12, bw, 62, 12);
    ctx.fillStyle = sel ? 'rgba(47,111,180,.85)' : 'rgba(255,255,255,.07)'; ctx.fill();
    ctx.strokeStyle = sel ? '#bfe0ff' : 'rgba(140,190,240,.3)'; ctx.lineWidth = sel ? 2.2 : 1.2; ctx.stroke();
    text((spin > 0 ? '↻ ' : '↺ ') + lab, bx + bw / 2, sy2 + 40,
      '800 16.5px "Segoe UI",system-ui,sans-serif', '#ffffff', 'center');
    text(sub, bx + bw / 2, sy2 + 60, F.small, 'rgba(255,255,255,.8)', 'center');
    addButton(bx, sy2 + 12, bw, 62, lab, () => { G.spin = spin; });
  }
  meter(x + 20, sy2 + 118, w - 40, G.sweep, '#3fa7d6', 'SWEEPING',
    G.phase === 'sliding' ? Math.round(G.sweep * 100) + '% · hold mouse / S' : 'sweeping carries the stone farther');
  // how the shot works
  const hy = sy2 + 196;
  text('HOW A SHOT WORKS', x + 20, hy, '700 15px "Segoe UI",system-ui,sans-serif', '#9fc6ee');
  const steps = [
    '1 · Aim with the mouse — the dotted line',
    '     previews the curl of your turn.',
    '2 · Hold mouse / Space to charge weight,',
    '     release to slide out of the hack.',
    '3 · Sweep (hold mouse, S, or scrub) to',
    '     carry it farther and straighten it.',
    '4 · Closest to the button scores; the',
    '     hammer throws the last stone.',
  ];
  steps.forEach((s, i) => text(s, x + 20, hy + 28 + i * 21.5, F.small, '#c4dcf2'));
  // last shot + message
  const ly = hy + 214;
  if (G.lastShot){
    rr(x + 16, ly, w - 32, 64, 12); ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fill();
    text('LAST SHOT', x + 34, ly + 26, '700 12.5px "Segoe UI",system-ui,sans-serif', '#9fc6ee');
    text(TEAMS[G.lastShot.team].name + ' · ' + G.lastShot.kind, x + 34, ly + 50, F.mid, '#ffffff');
  }
  if (G.messageT > 0 && G.message)
    wrapText(G.message, x + 20, ly + 90, w - 40, 21, '600 15.5px "Segoe UI",system-ui,sans-serif', '#ffd34d');
  // buttons
  const by = y + 924 - 70;
  drawButton(x + 20, by, 164, 48, 'HELP (H)', () => { G.showHelp = !G.showHelp; });
  drawButton(x + 200, by, 164, 48, 'MENU (Esc)', () => { G.screen = 'menu'; });
}
function wrapText(str, x, y, maxW, lh, font, color){
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = 'left';
  const words = str.split(' '); let line = '', yy = y;
  for (const wd of words){
    if (ctx.measureText(line + wd).width > maxW && line){ ctx.fillText(line, x, yy); line = ''; yy += lh; }
    line += wd + ' ';
  }
  if (line) ctx.fillText(line, x, yy);
  return yy;
}
function drawButton(x, y, w, h, label, fn, primary){
  const hover = G.mouse.x >= x && G.mouse.x <= x + w && G.mouse.y >= y && G.mouse.y <= y + h;
  rr(x, y, w, h, 13);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  if (primary){ g.addColorStop(0, hover ? '#e02345' : '#c8102e'); g.addColorStop(1, '#8c0b20'); }
  else { g.addColorStop(0, hover ? 'rgba(70,120,175,.95)' : 'rgba(43,82,128,.95)');
         g.addColorStop(1, 'rgba(24,52,86,.95)'); }
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = hover ? '#d9edff' : 'rgba(160,205,250,.45)'; ctx.lineWidth = 1.6; ctx.stroke();
  text(label, x + w / 2, y + h / 2 + 7, '800 18px "Segoe UI",system-ui,sans-serif', '#ffffff', 'center');
  addButton(x, y, w, h, label, fn);
}

function drawAimGuide(){
  if (G.screen !== 'play' || (G.phase !== 'aim' && G.phase !== 'charge') || !humanTurn()) return;
  const speed = G.phase === 'charge' ? 150 + G.power * 390 : 252;
  const res = simulateShot(G.stones, G.turn, G.aimAngle, speed, G.spin, 12);
  ctx.save();
  // predicted curl path
  for (let i = 2; i < res.path.length; i += 2){
    const p = res.path[i], f = i / res.path.length;
    ctx.beginPath(); ctx.arc(p.x, p.y, 4.6 - f * 2.2, 0, TAU);
    ctx.fillStyle = 'rgba(18,74,140,' + (0.75 - f * 0.45) + ')'; ctx.fill();
    ctx.beginPath(); ctx.arc(p.x, p.y, 2.1, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fill();
  }
  // predicted resting spot
  const end = res.shot;
  if (inPlay(end)){
    ctx.beginPath(); ctx.arc(end.x, end.y, STONE_R, 0, TAU);
    ctx.strokeStyle = TEAMS[G.turn].main; ctx.lineWidth = 3;
    ctx.setLineDash([7, 6]); ctx.stroke(); ctx.setLineDash([]);
    text('predicted', end.x, end.y - STONE_R - 10, '700 13px "Segoe UI",system-ui,sans-serif',
      '#124a8c', 'center');
  }
  // stone in the hack + broom target
  drawStone({ x: HACK.x, y: HACK.y, team: G.turn, rot: G.spin * 0.5 }, true);
  const tx = HACK.x + Math.cos(G.aimAngle) * 470, ty = HACK.y + Math.sin(G.aimAngle) * 470;
  ctx.beginPath(); ctx.arc(tx, ty, 15, 0, TAU);
  ctx.strokeStyle = 'rgba(200,16,46,.85)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(tx - 22, ty); ctx.lineTo(tx + 22, ty);
  ctx.moveTo(tx, ty - 22); ctx.lineTo(tx, ty + 22); ctx.stroke();
  ctx.restore();
}

function drawPlayfield(){
  ctx.save();
  ctx.translate(W / 2 + G.cam.x, H / 2 + G.cam.y);
  ctx.scale(G.cam.s, G.cam.s);
  ctx.translate(-W / 2, -H / 2);
  drawSheet();
  // stone trails
  for (const s of G.stones) if (s.trail && s.trail.length > 2){
    ctx.beginPath();
    s.trail.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
    ctx.strokeStyle = TEAMS[s.team].glow; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.stroke();
  }
  drawAimGuide();
  const shotId = G.lastShot && G.lastShot.stoneId;
  for (const s of G.stones) drawStone(s, G.phase === 'sliding' && s.id === shotId);
  // brooms sweeping ahead of the moving stone
  const shot = G.stones.find(s => s.id === shotId);
  if (G.phase === 'sliding' && shot && Math.hypot(shot.vx, shot.vy) > 10){
    const a = Math.atan2(shot.vy, shot.vx);
    const bx = shot.x + Math.cos(a) * (STONE_R + 30), by = shot.y + Math.sin(a) * (STONE_R + 30);
    drawBroom(bx - Math.sin(a) * 26, by + Math.cos(a) * 26, a, Math.max(G.sweep, 0.25));
    drawBroom(bx + Math.sin(a) * 26, by - Math.cos(a) * 26, a, Math.max(G.sweep, 0.25));
    if (G.sweep > 0.15)
      text('SWEEP! ' + Math.round(G.sweep * 100) + '%', shot.x, shot.y + 66,
        '800 21px "Segoe UI",system-ui,sans-serif', '#0d5c96', 'center');
  }
  // ice particles
  for (const p of G.particles){
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,' + clamp(p.life, 0, 0.95) + ')'; ctx.fill();
  }
  ctx.restore();
}

function drawBanner(){
  if (!G.banner) return;
  const w = 640, h = 150, x = (W - w) / 2, y = 402;
  ctx.save();
  ctx.fillStyle = 'rgba(5,14,26,.45)'; ctx.fillRect(0, 0, W, H);
  panel(x, y, w, h, null);
  text(G.banner.title, W / 2, y + 68, F.h1, '#ffffff', 'center');
  text(G.banner.sub, W / 2, y + 106, F.mid, '#bcd9f5', 'center');
  ctx.restore();
}
function drawMenu(){
  // dim the sheet, big title card over the house
  ctx.fillStyle = 'rgba(5,14,26,.42)'; ctx.fillRect(0, 0, W, H);
  const x = 470, y = 118, w = 660, h = 764;
  panel(x, y, w, h, null);
  text('BUTTON', W / 2, y + 96, '800 76px "Segoe UI",system-ui,sans-serif', '#ffffff', 'center');
  text('& BROOM', W / 2, y + 168, '800 76px "Segoe UI",system-ui,sans-serif', '#ffd34d', 'center');
  text('A complete curling game — draw, guard, take out, sweep hard.', W / 2, y + 208, F.body, '#c4dcf2', 'center');
  // mini house emblem
  const ex = W / 2, ey = y + 292;
  [[58,'#1d5fae'],[40,'#f4f8fc'],[24,'#c8102e'],[11,'#f4f8fc']].forEach(([r,c]) => {
    ctx.beginPath(); ctx.arc(ex, ey, r, 0, TAU); ctx.fillStyle = c; ctx.fill(); });
  drawStone({ x: ex - 26, y: ey + 12, team: 0, rot: 0.4 }, false);
  drawStone({ x: ex + 30, y: ey - 16, team: 1, rot: -0.7 }, false);
  // mode select
  const my = y + 386;
  text('MODE', x + 60, my, '700 14px "Segoe UI",system-ui,sans-serif', '#9fc6ee');
  [['ai','VS AI SKIP'], ['2p','2 PLAYERS']].forEach(([m, lab], i) => {
    const bx = x + 60 + i * 278, sel = G.mode === m;
    rr(bx, my + 14, 262, 54, 12);
    ctx.fillStyle = sel ? 'rgba(200,16,46,.92)' : 'rgba(255,255,255,.08)'; ctx.fill();
    ctx.strokeStyle = sel ? '#ffc4cd' : 'rgba(140,190,240,.35)'; ctx.lineWidth = 1.8; ctx.stroke();
    text(lab, bx + 131, my + 49, '800 19px "Segoe UI",system-ui,sans-serif', '#ffffff', 'center');
    addButton(bx, my + 14, 262, 54, lab, () => { G.mode = m; });
  });
  const dy = my + 104;
  text('AI DIFFICULTY', x + 60, dy, '700 14px "Segoe UI",system-ui,sans-serif', '#9fc6ee');
  ['CLUB','PROVINCIAL','WORLD'].forEach((lab, i) => {
    const bx = x + 60 + i * 186, sel = G.difficulty === i;
    rr(bx, dy + 14, 170, 50, 12);
    ctx.fillStyle = sel ? 'rgba(47,111,180,.95)' : 'rgba(255,255,255,.08)'; ctx.fill();
    ctx.strokeStyle = sel ? '#bfe0ff' : 'rgba(140,190,240,.35)'; ctx.lineWidth = 1.8; ctx.stroke();
    text(lab, bx + 85, dy + 47, '800 16.5px "Segoe UI",system-ui,sans-serif', '#ffffff', 'center');
    addButton(bx, dy + 14, 170, 50, lab, () => { G.difficulty = i; });
  });
  const ey2 = dy + 100;
  text('ENDS', x + 60, ey2, '700 14px "Segoe UI",system-ui,sans-serif', '#9fc6ee');
  [2, 4, 6, 8, 10].forEach((n, i) => {
    const bx = x + 60 + i * 112, sel = G.endsTotal === n;
    rr(bx, ey2 + 14, 96, 50, 12);
    ctx.fillStyle = sel ? 'rgba(47,111,180,.95)' : 'rgba(255,255,255,.08)'; ctx.fill();
    ctx.strokeStyle = sel ? '#bfe0ff' : 'rgba(140,190,240,.35)'; ctx.lineWidth = 1.8; ctx.stroke();
    text(String(n), bx + 48, ey2 + 47, '800 20px "Segoe UI",system-ui,sans-serif', '#ffffff', 'center');
    addButton(bx, ey2 + 14, 96, 50, String(n), () => { G.endsTotal = n; });
  });
  drawButton(x + 130, ey2 + 96, 400, 66, '▶  START MATCH', () => startMatch(), true);
  text('Enter also starts · H for the full rulebook', W / 2, ey2 + 192, F.small, '#8fb4d8', 'center');
}
function drawEndScore(){
  drawBanner();
  drawButton(W / 2 - 170, 586, 340, 62, 'NEXT END  ▶', () => nextEnd(), true);
}
function drawGameOver(){
  ctx.fillStyle = 'rgba(5,14,26,.5)'; ctx.fillRect(0, 0, W, H);
  const winner = G.score[0] === G.score[1] ? -1 : (G.score[0] > G.score[1] ? 0 : 1);
  const x = 440, y = 190, w = 720, h = 620;
  panel(x, y, w, h, null);
  text(winner < 0 ? 'A DRAW ON THE ICE' : TEAMS[winner].name + ' WINS!', W / 2, y + 92, F.h1, '#ffffff', 'center');
  text('Final score after ' + G.endsTotal + ' ends', W / 2, y + 132, F.body, '#bcd9f5', 'center');
  for (let t = 0; t < 2; t++){
    const cx = W / 2 + (t ? 170 : -170);
    drawStone({ x: cx, y: y + 216, team: t, rot: t ? -0.6 : 0.5 }, winner === t);
    text(TEAMS[t].name, cx, y + 282, F.h2, TEAMS[t].light, 'center');
    text(String(G.score[t]), cx, y + 352, '800 76px "Segoe UI",system-ui,sans-serif', '#ffffff', 'center');
  }
  text('—', W / 2, y + 340, F.big, '#8fb4d8', 'center');
  const lines = [
    'Takeouts:  CRIMSON ' + G.stats[0].takeouts + ' · GOLD ' + G.stats[1].takeouts,
    'Guards:  CRIMSON ' + G.stats[0].guards + ' · GOLD ' + G.stats[1].guards,
    'Ice swept:  CRIMSON ' + G.stats[0].sweepM.toFixed(1) + ' m · GOLD ' + G.stats[1].sweepM.toFixed(1) + ' m',
  ];
  lines.forEach((l, i) => text(l, W / 2, y + 404 + i * 30, F.body, '#c4dcf2', 'center'));
  drawButton(W / 2 - 330, y + 512, 310, 62, '↻  REMATCH', () => startMatch(), true);
  drawButton(W / 2 + 20, y + 512, 310, 62, 'MENU', () => { G.screen = 'menu'; });
}
function drawHelp(){
  ctx.fillStyle = 'rgba(5,14,26,.62)'; ctx.fillRect(0, 0, W, H);
  const x = 330, y = 84, w = 940, h = 832;
  panel(x, y, w, h, 'HOW CURLING WORKS — THE SHORT RULEBOOK');
  const lines = [
    ['The sheet', 'You slide granite stones from the hack (bottom) toward the house —'],
    ['', 'the painted rings. The button is the very centre.'],
    ['An end', 'Each team throws 8 stones, alternating. The team with the hammer'],
    ['', 'throws last — a big advantage, shown in the HUD.'],
    ['Scoring', 'Only one team scores per end: whoever owns the stone closest to'],
    ['', 'the button gets 1 point for every stone closer than the opponent’s best.'],
    ['The hammer', 'Score, and the hammer passes to your opponent. Blank the end'],
    ['', '(nobody scores) and the hammer stays where it is.'],
    ['Guards & FGZ', 'A guard sits in front of the house to protect counters. In the free'],
    ['', 'guard zone, opponent guards cannot be removed before the 5th stone.'],
    ['Hog line', 'A stone that stops short of the far hog line without touching'],
    ['', 'another stone is hogged and removed. Stones past the back line are out.'],
    ['Curl', 'The handle turn (Q / E) makes the stone curl left or right as it'],
    ['', 'slows. Aim off-line and let the ice bring it home.'],
    ['Sweeping', 'Brooms warm the ice: the stone travels farther and curls less.'],
    ['', 'Hold the mouse or S, or scrub the mouse, while your stone slides.'],
    ['Controls', 'Mouse aim · hold & release (or Space) for weight · Q/E turn ·'],
    ['', '←/→ fine aim · H help · M sound · Esc menu · Enter confirm.'],
  ];
  lines.forEach(([head, body], i) => {
    const yy = y + 96 + i * 36;
    if (head) text(head, x + 44, yy, '800 17.5px "Segoe UI",system-ui,sans-serif', '#ffd34d');
    text(body, x + 238, yy, F.body, '#e3f0fc');
  });
  drawButton(W / 2 - 140, y + h - 82, 280, 54, 'CLOSE (H)', () => { G.showHelp = false; }, true);
}

function draw(){
  buttons.length = 0;
  const g = ctx.createRadialGradient(W / 2, 300, 120, W / 2, 500, 1050);
  g.addColorStop(0, '#1a3a5c'); g.addColorStop(0.6, '#10253f'); g.addColorStop(1, '#081426');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  drawPlayfield();
  drawLeftPanel();
  drawRightPanel();
  if (G.screen === 'menu') drawMenu();
  else if (G.screen === 'endScore') drawEndScore();
  else if (G.screen === 'gameOver') drawGameOver();
  if (G.showHelp) drawHelp();
}
