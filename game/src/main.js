// main.js — staged demo scenes (the screenshot moments) and boot.
/* ---------- staged demo scenes (also the screenshot moments) ---------- */
function place(team, x, y, rot){ const s = { x, y, vx:0, vy:0, team, spin:1,
  id:G.nextId++, rot: rot || 0, trail:[] }; G.stones.push(s); return s; }
function brushStreak(x0, y0, x1, y1, n){
  for (let i = 0; i < n; i++){ const f = i / (n - 1);
    G.brushTrail.push({ x: lerp(x0, x1, f) + Math.sin(f * 9) * 7, y: lerp(y0, y1, f),
      a: Math.atan2(y1 - y0, x1 - x0), w: 44, life: 1 }); }
}
function demoScene(name){
  G.demoFreeze = true;   // staged moment: render the real game, hold the physics
  G.screen = 'play'; G.mode = 'ai'; G.difficulty = 1; G.endsTotal = 6;
  G.end = 4; G.score = [3, 4]; G.endScores = [[2,0],[0,4],[1,0]];
  G.hammer = 0; G.turn = 0; G.thrown = [5, 5]; G.shotCountEnd = 10;
  G.stats[0] = { shots:23, draws:12, drawErr:612, takeouts:4, guards:5, sweepM:38.4 };
  G.stats[1] = { shots:23, draws:11, drawErr:704, takeouts:5, guards:4, sweepM:35.1 };
  G.stones = []; G.brushTrail = []; G.particles = [];
  // a real tactical picture: counters, a buried stone, guards both sides
  place(0, HOUSE.x - 14, HOUSE.y + 20, 0.5);            // crimson shot stone
  place(1, HOUSE.x + 44, HOUSE.y - 30, -0.8);           // gold second
  place(0, HOUSE.x - 66, HOUSE.y - 52, 1.2);
  place(1, HOUSE.x + 96, HOUSE.y + 58, 0.2);
  place(0, HOUSE.x + 18, HOUSE.y + 96, -0.4);
  place(1, CX - 64, HOUSE.y + HOUSE.r12 + 62, 0.9);     // gold guard (FGZ)
  place(0, CX + 72, HOUSE.y + HOUSE.r12 + 34, -1.1);    // crimson guard (FGZ)
  place(1, CX - 128, HOUSE.y + 130, 0.3);
  brushStreak(CX + 66, 700, CX + 30, 470, 26);
  brushStreak(CX - 90, 660, CX - 46, 452, 22);
  G.suggestion = suggestShot();
  if (name === 'tactical'){
    G.phase = 'aim'; G.spin = 1;
    G.aimAngle = Math.atan2(HOUSE.y + 6 - HACK.y, HOUSE.x - 98 - HACK.x);
    say('CRIMSON counting 1 — GOLD guard is up. Hammer stone still to come.', 9);
  } else if (name === 'aim'){
    G.phase = 'charge'; G.power = 0.46; G.spin = -1;
    G.aimAngle = Math.atan2(HOUSE.y + 8 - HACK.y, HOUSE.x - 80 - HACK.x) + 0.02;
    say('Drawing around the guard — out-turn, draw weight.', 9);
  } else if (name === 'sweep'){
    G.thrown = [6, 5]; G.shotCountEnd = 11;
    const s = place(0, CX - 150, 540, 0.7);
    s.vx = -14; s.vy = -168; s.spin = 1;
    s.trail = []; for (let i = 0; i < 34; i++)
      s.trail.push({ x: CX - 8 - i * 4.2, y: 812 - i * 8.2 });
    G.lastShot = { team: 0, kind: 'Draw', stoneId: s.id, oppInHouseBefore: 3 };
    G.phase = 'sliding'; G.sweep = 0.86; G.sweepHeld = true;
    brushStreak(CX - 118, 706, CX - 152, 522, 30);
    for (let i = 0; i < 42; i++) spawnIce(CX - 150 + (Math.random() - 0.5) * 90,
      502 + (Math.random() - 0.5) * 46, 1.8);
    say('Sweeping hard — carrying it to the button!', 9);
  } else if (name === 'scoreboard'){
    G.end = 5; G.score = [5, 4];
    G.endScores = [[2,0],[0,3],[1,0],[0,1],[2,0]];
    G.hammer = 1; G.turn = 0; G.thrown = [0, 0]; G.shotCountEnd = 0;
    G.stones = []; G.brushTrail = [];
    place(0, HOUSE.x - 10, HOUSE.y + 14, 0.5);
    place(0, HOUSE.x + 52, HOUSE.y - 40, -0.6);
    place(1, HOUSE.x - 84, HOUSE.y + 30, 1.0);
    G.banner = { title: 'CRIMSON scores 2', sub: 'End 5 complete · hammer to GOLD' };
    G.screen = 'endScore';
    G.suggestion = { kind: 'Draw', text: 'New end, GOLD has hammer. Draw first and make them chase.' };
    say('End 5: CRIMSON takes 2 and the lead, 5–4.', 9);
  }
}

/* ---------- boot ---------- */
const sceneMatch = location.hash.match(/scene=([a-z]+)/);
if (sceneMatch) demoScene(sceneMatch[1]);
else { G.suggestion = suggestShot(); }
requestAnimationFrame(frame);
