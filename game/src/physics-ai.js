// physics-ai.js — sheet geometry, match state, stone physics (friction, curl,
// collisions), scoring/hammer/free-guard-zone rules, and the searching AI skip.
"use strict";
/* ============================================================
   BUTTON & BROOM — CHAMPIONSHIP ICE. A complete curling game in
   one static site. The sheet runs left-to-right at full frame
   width: delivery hack on the left, the house on the right.
   Real delivery / curl / sweeping physics, stone-on-stone
   collisions, free-guard-zone rule, hog-line rule, hammer rule,
   per-end scoring, a searching AI skip, 2-player local,
   synthesised WebAudio ice sounds. No network requests.
   ============================================================ */
const cv = document.getElementById('cv');
const ctx = cv.getContext('2d');
const W = 1600, H = 1000;

/* ---------- sheet geometry (pixels, top-down) ---------- */
const SHEET = { x0: 56, x1: 1544, y0: 172, y1: 836 };
const CY = (SHEET.y0 + SHEET.y1) / 2;            // 504 centre line
const HOUSE = { x: 1212, y: CY, r12: 258, r8: 172, r4: 86, rBtn: 34 };
const TEE_X = HOUSE.x;
const BACK_X = HOUSE.x + HOUSE.r12;              // back line, 1470
const HOG_X = 842;                               // far hog line
const HACK = { x: 188, y: CY };                  // delivery hack
const STONE_R = 31;
const FRICTION = 68;                             // px/s^2 rolling decel
const TEAMS = [
  { name: 'CRIMSON', short: 'CRM', main: '#d8112f', dark: '#7d0a1e', light: '#ff5a6e', glow: 'rgba(200,16,46,.55)' },
  { name: 'GOLD',    short: 'GLD', main: '#f5a800', dark: '#9a6a00', light: '#ffd34d', glow: 'rgba(242,169,0,.55)' },
];
/* weight: the charge meter maps 0..1 onto these speeds (px/s).
   Guard weight stops in front of the house, draw weight reaches
   the button, takeout weight drives through it. */
function speedForPower(p){ return 235 + p * 395; }
function powerForSpeed(s){ return clamp((s - 235) / 395, 0, 1); }

/* ---------- tiny helpers ---------- */
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
const TAU = Math.PI * 2;
function mulberry(seed){ return function(){ seed |= 0; seed = seed + 0x6D2B79F5 | 0;
  let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------- game state ---------- */
const G = {
  screen: 'menu',            // menu | play | endScore | gameOver
  mode: 'ai',                // ai | 2p
  difficulty: 1,             // 0 club, 1 provincial, 2 world
  endsTotal: 6,
  end: 1,
  hammer: 1,                 // team with last stone (GOLD starts, shown in HUD)
  turn: 0,                   // team to throw
  thrown: [0, 0],            // stones thrown this end per team
  stones: [],                // live stones {x,y,vx,vy,team,spin,moving,trail,id}
  phase: 'aim',              // aim | charge | sliding | settle | aiThink
  aimAngle: 0,               // 0 = straight down-sheet (right)    // radians, up-sheet
  spin: 1,                   // +1 in-turn (curls down), -1 out-turn
  power: 0,                  // 0..1 while charging
  powerDir: 1,
  shotKind: 'Draw',
  score: [0, 0],
  endScores: [],             // per end [a,b]
  message: '', messageT: 0,
  brushTrail: [],            // swept-ice streaks {x,y,a,w}
  particles: [],
  sweep: 0,                  // current sweeping intensity 0..1
  sweepHeld: false,
  mouse: { x: HOUSE.x, y: CY, down: false, moved: 0 },
  keys: {},
  cam: { s: 1, x: 0, y: 0 },
  stats: [ {shots:0, draws:0, drawErr:0, takeouts:0, guards:0, sweepM:0},
           {shots:0, draws:0, drawErr:0, takeouts:0, guards:0, sweepM:0} ],
  lastShot: null,            // {team, kind, result}
  aiTimer: 0, settleTimer: 0, banner: null,
  muted: false, showHelp: false, time: 0,
  nextId: 1, shotCountEnd: 0, firstContact: false,
  fgzSnapshot: null,
  suggestion: null,
  ice: null,                 // per-end ice conditions (championship.js)
  crowdMood: 0.4,            // 0 quiet .. 1 roaring (arena.js)
  confetti: [],
  demoFreeze: false,
};
const STONES_PER_END = 8;

function say(msg, secs){ G.message = msg; G.messageT = secs || 3.2; }
function stonesLeft(team){ return STONES_PER_END - G.thrown[team]; }
function houseStones(){
  return G.stones.filter(s => dist(s.x, s.y, HOUSE.x, HOUSE.y) <= HOUSE.r12 + STONE_R)
                 .sort((a, b) => dist(a.x,a.y,HOUSE.x,HOUSE.y) - dist(b.x,b.y,HOUSE.x,HOUSE.y));
}
function countingTeam(){
  const hs = houseStones();
  if (!hs.length) return { team: -1, count: 0 };
  const t = hs[0].team; let n = 0;
  for (const s of hs){ if (s.team === t) n++; else break; }
  return { team: t, count: n };
}
function isGuard(s){ return s.x > HOG_X && s.x < HOUSE.x - HOUSE.r12 + 6 &&
  Math.abs(s.y - CY) < HOUSE.r12 + 34 && dist(s.x, s.y, HOUSE.x, HOUSE.y) > HOUSE.r12 + STONE_R; }
function inFGZ(s){ return isGuard(s); }

/* ---------- shot classification & suggestion ---------- */
function classifyShot(angle, speed){
  // calibrated to the ice: guard weight (~315) stops in the free guard
  // zone, draw weight (~375) reaches the button, takeout drives through
  const aimY = HACK.y + Math.tan(angle) * (HOUSE.x - HACK.x);
  if (speed > 480) return 'Takeout';
  if (speed > 415) return 'Hit & Roll';
  if (Math.abs(aimY - CY) > 120 && speed < 372) return 'Guard';
  if (speed < 340) return 'Guard';
  return 'Draw';
}
function suggestShot(){
  const me = G.turn, opp = 1 - me;
  const hs = houseStones();
  const counting = countingTeam();
  const mine = G.stones.filter(s => s.team === me);
  const oppBest = hs.find(s => s.team === opp);
  if (!G.stones.length)
    return { kind:'Draw', text:'Open end — draw to the button and set the tone.' };
  if (counting.team === opp && oppBest && stonesLeft(me) <= 2)
    return { kind:'Takeout', text:'They are counting. Take out their shot stone — peel it clean.' };
  if (counting.team === me && mine.some(isGuard) === false && stonesLeft(me) > 2)
    return { kind:'Guard', text:'You are counting. Put a guard in front of the house to protect it.' };
  if (counting.team === opp)
    return { kind:'Draw', text:'Draw around the guard and out-count them on the button.' };
  if (counting.team === me)
    return { kind:'Draw', text:'Add another counter — bury it behind your guard.' };
  return { kind:'Draw', text:'Blank house. Draw to the four-foot and take control.' };
}

/* ---------- physics ---------- */
function stepStone(s, dt, sweepAmt){
  const sp = Math.hypot(s.vx, s.vy);
  if (sp <= 0) return;
  const swept = sweepAmt > 0.05 && s.team === G.turn;
  const fric = FRICTION * (G.ice ? G.ice.friction : 1) * (swept ? (1 - 0.42 * sweepAmt) : 1);
  // curl: lateral acceleration, grows as the stone slows, killed by sweeping
  const slowFactor = clamp(1.25 - sp / 430, 0.25, 1.15);
  const curlA = s.spin * 11.5 * (G.ice ? G.ice.curl : 1) * slowFactor * (swept ? (1 - 0.75 * sweepAmt) : 1);
  const px = -s.vy / sp, py = s.vx / sp;               // perpendicular (right of travel)
  s.vx += px * curlA * dt;
  s.vy += py * curlA * dt;
  const nsp = Math.max(0, sp - fric * dt);
  if (nsp === 0){ s.vx = 0; s.vy = 0; }
  else { const k = nsp / Math.hypot(s.vx, s.vy); s.vx *= k; s.vy *= k; }
  s.x += s.vx * dt; s.y += s.vy * dt;
  s.rot = (s.rot || 0) + s.spin * dt * (0.35 + sp / 320);
}
function collide(a, b){
  const dx = b.x - a.x, dy = b.y - a.y;
  const d = Math.hypot(dx, dy), min = STONE_R * 2;
  if (d === 0 || d >= min) return 0;
  const nx = dx / d, ny = dy / d;
  const overlap = (min - d) / 2;
  a.x -= nx * overlap; a.y -= ny * overlap;
  b.x += nx * overlap; b.y += ny * overlap;
  const rvx = b.vx - a.vx, rvy = b.vy - a.vy;
  const vn = rvx * nx + rvy * ny;
  if (vn >= 0) return 0;
  const rest = 0.94;                                    // granite on granite
  const imp = -(1 + rest) * vn / 2;
  a.vx -= imp * nx; a.vy -= imp * ny;
  b.vx += imp * nx; b.vy += imp * ny;
  // a whisper of tangential throw, like real stones
  const tx = -ny, ty = nx, vt = rvx * tx + rvy * ty;
  a.vx += tx * vt * 0.03; a.vy += ty * vt * 0.03;
  b.vx -= tx * vt * 0.03; b.vy -= ty * vt * 0.03;
  return Math.abs(vn);
}
function anyMoving(){ return G.stones.some(s => Math.hypot(s.vx, s.vy) > 2.5); }

function simulateShot(stones, team, angle, speed, spin, maxT, dtStep){
  // pure simulation on copies — used by the AI skip (coarse step) and the
  // aim guide (fine step, so the dotted preview matches the real slide)
  const sim = stones.map(s => ({ x:s.x, y:s.y, vx:0, vy:0, team:s.team, spin:0, id:s.id }));
  const shot = { x:HACK.x, y:HACK.y, vx:Math.cos(angle)*speed, vy:Math.sin(angle)*speed,
                 team, spin, id:-1 };
  sim.push(shot);
  const path = [{ x: shot.x, y: shot.y }];
  const dt = dtStep || 1 / 120; let t = 0, hit = false;
  while (t < (maxT || 14)){
    for (const s of sim) stepStone(s, dt, 0);
    for (let i = 0; i < sim.length; i++)
      for (let j = i + 1; j < sim.length; j++){
        const dx = sim[j].x - sim[i].x, dy = sim[j].y - sim[i].y;
        if (dx * dx + dy * dy >= STONE_R * STONE_R * 4) continue;
        if (collide(sim[i], sim[j]) > 4 && (sim[i] === shot || sim[j] === shot)) hit = true;
      }
    t += dt;
    if (path.length < 400 && (t * 20 | 0) > path.length) path.push({ x: shot.x, y: shot.y });
    if (!sim.some(s => Math.hypot(s.vx, s.vy) > 3)) break;
  }
  return { stones: sim.filter(s => inPlay(s)), shot, path, hit };
}
function inPlay(s){
  return s.y > SHEET.y0 - STONE_R && s.y < SHEET.y1 + STONE_R &&
         s.x < BACK_X + STONE_R + 4 && s.x > HOG_X - 190;
}

/* ---------- delivering a stone ---------- */
function deliver(team, angle, speed, spin){
  const kind = classifyShot(angle, speed);
  const s = { x:HACK.x, y:HACK.y, vx:Math.cos(angle)*speed, vy:Math.sin(angle)*speed,
              team, spin, id:G.nextId++, rot:0, trail:[], born:G.time };
  G.stones.push(s);
  G.thrown[team]++; G.shotCountEnd++;
  G.phase = 'sliding'; G.firstContact = false;
  G.fgzSnapshot = G.stones.filter(x => x !== s && inFGZ(x))
                          .map(x => ({ id:x.id, x:x.x, y:x.y, team:x.team }));
  G.lastShot = { team, kind, speed, stoneId: s.id, oppInHouseBefore:
    houseStones().filter(x => x.team !== team).length };
  const st = G.stats[team]; st.shots++;
  if (kind === 'Draw') st.draws++;
  if (kind === 'Guard') st.guards++;
  sndSlide(speed);
  say(TEAMS[team].name + ' delivers — ' + kind.toLowerCase() + ' weight…', 2.2);
}
function finishShot(){
  // hog-line & out-of-play removal, free-guard-zone restoration
  const shot = G.stones.find(s => s.id === (G.lastShot && G.lastShot.stoneId));
  let removed = [];
  G.stones = G.stones.filter(s => {
    const out = s.y < SHEET.y0 - 4 || s.y > SHEET.y1 + 4 || s.x > BACK_X + STONE_R;
    if (out){ removed.push(s); return false; }
    return true;
  });
  if (shot && G.stones.includes(shot) && !G.firstContact && shot.x < HOG_X){
    G.stones = G.stones.filter(s => s !== shot); removed.push(shot);
    say('Hogged! The stone never crossed the hog line — removed.', 3.4);
  }
  // free guard zone: before the 5th stone of the end, an opponent guard
  // in the FGZ may not be removed; restore it and remove the shooter.
  if (G.shotCountEnd <= 4 && G.fgzSnapshot){
    for (const snap of G.fgzSnapshot){
      if (snap.team === G.turn) continue;
      const now = G.stones.find(s => s.id === snap.id);
      if (!now || !inFGZ(now)){
        if (now){ now.x = snap.x; now.y = snap.y; now.vx = now.vy = 0; }
        else G.stones.push({ x:snap.x, y:snap.y, vx:0, vy:0, team:snap.team,
                             spin:0, id:snap.id, rot:0, trail:[] });
        if (shot) G.stones = G.stones.filter(s => s !== shot);
        say('Free guard zone! That guard cannot be removed yet — shooter is out.', 3.6);
        break;
      }
    }
  }
  // stats: draw accuracy + takeouts
  if (G.lastShot){
    const st = G.stats[G.lastShot.team];
    if (G.lastShot.kind === 'Draw' && shot && G.stones.includes(shot)){
      st.drawErr += dist(shot.x, shot.y, HOUSE.x, HOUSE.y);
    }
    const oppNow = houseStones().filter(x => x.team !== G.lastShot.team).length;
    if (oppNow < G.lastShot.oppInHouseBefore) st.takeouts += (G.lastShot.oppInHouseBefore - oppNow);
    if (typeof gradeShot === 'function') G.lastShot.grade = gradeShot(shot);
    G.crowdMood = clamp(0.35 + countingTeam().count * 0.16, 0, 1);
  }
  const counting = countingTeam();
  if (counting.team >= 0)
    say(TEAMS[counting.team].name + ' counting ' + counting.count +
        (counting.count === 1 ? ' stone.' : ' stones.'), 2.6);
  // next turn: alternate; hammer team throws last
  if (G.thrown[0] >= STONES_PER_END && G.thrown[1] >= STONES_PER_END){ endOfEnd(); return; }
  G.turn = 1 - G.turn;
  G.phase = 'aim'; G.power = 0;
  G.suggestion = suggestShot();
  if (G.mode === 'ai' && G.turn === 1){ G.phase = 'aiThink'; G.aiTimer = 1.15; }
}
function endOfEnd(){
  const c = countingTeam();
  const scored = [0, 0];
  if (c.team >= 0) scored[c.team] = c.count;
  G.endScores.push(scored);
  G.score[0] += scored[0]; G.score[1] += scored[1];
  if (c.team >= 0) G.hammer = 1 - c.team;   // hammer passes to the team that did not score
  G.banner = c.team >= 0
    ? { title: TEAMS[c.team].name + ' scores ' + c.count, sub: 'End ' + G.end + ' complete · hammer to ' + TEAMS[G.hammer].name }
    : { title: 'Blank end', sub: 'No score · ' + TEAMS[G.hammer].name + ' keeps the hammer' };
  sndChime(c.team);
  G.crowdMood = 0.9;
  if (G.end >= G.endsTotal){ G.screen = 'gameOver'; if (typeof spawnConfetti === 'function') spawnConfetti(); }
  else G.screen = 'endScore';
}
function nextEnd(){
  G.end++; G.stones = []; G.thrown = [0, 0]; G.shotCountEnd = 0;
  G.brushTrail = []; G.particles = [];
  if (typeof iceForEnd === 'function') G.ice = iceForEnd(G.end);
  G.turn = 1 - G.hammer;                    // non-hammer throws first
  G.phase = 'aim'; G.power = 0; G.screen = 'play'; G.banner = null; G.aimAngle = 0;
  G.suggestion = suggestShot();
  say('End ' + G.end + ' — ' + TEAMS[G.turn].name + ' to throw, ' +
      TEAMS[G.hammer].name + ' has the hammer.', 3.4);
  if (G.mode === 'ai' && G.turn === 1){ G.phase = 'aiThink'; G.aiTimer = 1.2; }
}
function startMatch(){
  G.end = 1; G.score = [0, 0]; G.endScores = []; G.hammer = 1;
  G.stats = [ {shots:0,draws:0,drawErr:0,takeouts:0,guards:0,sweepM:0},
              {shots:0,draws:0,drawErr:0,takeouts:0,guards:0,sweepM:0} ];
  G.end--; nextEnd();
}

/* ---------- the AI skip: search real simulated shots ---------- */
function evaluatePosition(stones, me){
  const hs = stones.filter(s => dist(s.x,s.y,HOUSE.x,HOUSE.y) <= HOUSE.r12 + STONE_R)
                   .sort((a,b) => dist(a.x,a.y,HOUSE.x,HOUSE.y) - dist(b.x,b.y,HOUSE.x,HOUSE.y));
  let v = 0;
  if (hs.length){
    const t = hs[0].team; let n = 0;
    for (const s of hs){ if (s.team === t) n++; else break; }
    v += (t === me ? 1 : -1) * (60 + n * 46);
    v += (t === me ? 1 : -1) * Math.max(0, 40 - dist(hs[0].x, hs[0].y, HOUSE.x, HOUSE.y) * 0.22);
  }
  for (const s of stones){
    const d = dist(s.x, s.y, HOUSE.x, HOUSE.y);
    if (d <= HOUSE.r12 + STONE_R) v += (s.team === me ? 1 : -1) * (26 - d * 0.07);
    else if (isGuard(s)) v += (s.team === me ? 1 : -1) * 13;
  }
  return v;
}
function aiChooseShot(){
  const me = 1;
  const noise = [0.030, 0.016, 0.007][G.difficulty];
  const rng = Math.random;
  let best = null;
  const targets = [];
  // candidate aim points: button offsets, the opponent stones that matter
  // most (nearest the button first), and guard spots
  for (const dy of [-84, 0, 84]) targets.push({ x: HOUSE.x + 8, y: HOUSE.y + dy, w: 'draw' });
  const oppStones = G.stones.filter(s => s.team !== me)
    .sort((a, b) => dist(a.x,a.y,HOUSE.x,HOUSE.y) - dist(b.x,b.y,HOUSE.x,HOUSE.y)).slice(0, 6);
  for (const s of oppStones) targets.push({ x: s.x, y: s.y, w: 'hit' });
  for (const dy of [-72, 72]) targets.push({ x: HOUSE.x - HOUSE.r12 - 62, y: CY + dy, w: 'guard' });
  for (const t of targets){
    for (const spin of [1, -1]){
      const weights = t.w === 'hit' ? [1.12, 1.38] : [0.96, 1.03, 1.14];
      for (const speedMul of weights){
        const baseAngle = Math.atan2(t.y - HACK.y, t.x - HACK.x);
        // compensate curl: aim off-line against the turn
        const angle = baseAngle - spin * 0.045;
        const d = dist(HACK.x, HACK.y, t.x, t.y);
        const drawSpeed = Math.sqrt(2 * FRICTION * (G.ice ? G.ice.friction : 1) * (d + 16));
        const speed = clamp(drawSpeed * speedMul, 200, 640);
        const res = simulateShot(G.stones, me, angle, speed, spin, 11, 1 / 30);
        let v = evaluatePosition(res.stones, me);
        if (t.w === 'hit' && res.hit) v += 6;
        if (!best || v > best.v) best = { v, angle, speed, spin };
      }
    }
  }
  // humanise: execution error by difficulty
  best.angle += (rng() - 0.5) * 2 * noise * 0.55;
  best.speed *= 1 + (rng() - 0.5) * 2 * noise;
  return best;
}
