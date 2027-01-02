// main.js — staged demo scenes (the screenshot moments) and boot.
/* ---------- staged demo scenes (also the screenshot moments) ----------
   Each scene stages a real match state and renders the real game:
   1 tactical  — final end, hammer stone to come, house full of counters
   2 takeout   — charging takeout weight at the opponent's shot stone
   3 sweep     — stone sliding, both sweepers down, ice spraying
   4 trophy    — title decided, confetti over the house               */
function place(team, x, y, rot){ const s = { x, y, vx:0, vy:0, team, spin:1,
  id:G.nextId++, rot: rot || 0, trail:[] }; G.stones.push(s); return s; }
function brushStreak(x0, y0, x1, y1, n){
  for (let i = 0; i < n; i++){ const f = i / (n - 1);
    G.brushTrail.push({ x: lerp(x0, x1, f) + Math.sin(f * 7) * 9, y: lerp(y0, y1, f),
      a: Math.atan2(y1 - y0, x1 - x0), w: 46, life: 1 }); }
}
function demoBase(){
  G.demoFreeze = true;   // staged moment: render the real game, hold the physics
  G.screen = 'play'; G.mode = 'ai'; G.difficulty = 2; G.endsTotal = 6;
  G.stones = []; G.brushTrail = []; G.particles = []; G.confetti = [];
  G.stats[0] = { shots:41, draws:19, drawErr:900, takeouts:7, guards:8, sweepM:64.2 };
  G.stats[1] = { shots:41, draws:18, drawErr:1010, takeouts:6, guards:7, sweepM:58.7 };
}
function demoHouse(){
  // a real tactical picture: counters buried, guards both sides
  place(1, HOUSE.x - 18, HOUSE.y + 26, -0.8);          // gold shot stone
  place(1, HOUSE.x + 62, HOUSE.y - 52, 0.4);           // gold second counter
  place(0, HOUSE.x - 96, HOUSE.y - 78, 1.2);           // crimson third
  place(0, HOUSE.x + 128, HOUSE.y + 88, -0.4);
  place(1, HOUSE.x - 158, HOUSE.y + 118, 0.9);
  place(0, HOUSE.x + 34, HOUSE.y + 148, 0.2);
  place(0, HOUSE.x - HOUSE.r12 - 66, CY - 128, -1.1);  // crimson guard (FGZ)
  place(1, HOUSE.x - HOUSE.r12 - 58, CY + 134, 0.7);   // gold guard (FGZ)
  place(1, HOUSE.x - 196, CY - 168, 0.3);
  place(0, HOUSE.x + 196, CY - 118, -0.6);
  brushStreak(560, CY + 60, HOUSE.x - 120, CY + 34, 30);
  brushStreak(620, CY - 120, HOUSE.x - 170, CY - 70, 26);
}
function demoScene(name){
  demoBase();
  if (name === 'tactical'){
    G.end = 6; G.score = [5, 5]; G.endScores = [[2,0],[0,2],[1,0],[0,3],[2,0]];
    G.hammer = 0; G.turn = 0; G.thrown = [7, 8]; G.shotCountEnd = 15;
    G.ice = iceForEnd(6); G.crowdMood = 0.95;
    demoHouse();
    G.phase = 'aim'; G.spin = -1;
    G.aimAngle = 0.03;   // draw that curls up and sits by the button
    G.suggestion = { kind: 'Draw', text: 'Last stone of the final. Draw to the button and take the title.' };
    say('Final end, tied 5–5 — GOLD counting 2, hammer stone to come.', 999);
  } else if (name === 'takeout'){
    G.end = 4; G.score = [3, 4]; G.endScores = [[2,0],[0,3],[1,1]];
    G.hammer = 0; G.turn = 0; G.thrown = [5, 6]; G.shotCountEnd = 11;
    G.ice = iceForEnd(4); G.crowdMood = 0.7;
    demoHouse();
    G.phase = 'charge'; G.power = powerForSpeed(545); G.spin = 1;
    G.aimAngle = 0.07;   // takeout line: peel the shot stone, shooter sticks
    G.suggestion = { kind: 'Takeout', text: 'Peel their shot stone clean — takeout weight, hit it full.' };
    say('Charging takeout weight — release to peel the GOLD counter.', 999);
  } else if (name === 'sweep'){
    G.end = 5; G.score = [5, 4]; G.endScores = [[2,0],[0,3],[1,0],[2,1]];
    G.hammer = 1; G.turn = 0; G.thrown = [6, 6]; G.shotCountEnd = 12;
    G.ice = iceForEnd(5); G.crowdMood = 0.85;
    demoHouse();
    const s = place(0, 706, CY - 46, 0.7);
    s.vx = 252; s.vy = 26; s.spin = 1;
    s.trail = []; for (let i = 0; i < 36; i++)
      s.trail.push({ x: 706 - i * 13.5, y: CY - 46 - i * 1.5 + Math.sin(i / 6) * 7 });
    G.lastShot = { team: 0, kind: 'Draw', stoneId: s.id, oppInHouseBefore: 3 };
    G.phase = 'sliding'; G.sweep = 0.92; G.sweepHeld = true;
    brushStreak(330, CY - 30, 712, CY - 52, 34);
    for (let i = 0; i < 70; i++) spawnIce(706 + (Math.random() - 0.5) * 150,
      CY - 46 + (Math.random() - 0.5) * 90, 2.1);
    G.suggestion = { kind: 'Draw', text: 'Sweep it home — carry it past the guard to the button.' };
    say('Stone away — both sweepers down, carrying it to the button!', 999);
  } else if (name === 'trophy'){
    G.end = 6; G.score = [7, 5];
    G.endScores = [[2,0],[0,2],[1,0],[0,3],[2,0],[2,0]];
    G.hammer = 1; G.turn = 0; G.thrown = [8, 8]; G.shotCountEnd = 16;
    G.ice = iceForEnd(6); G.crowdMood = 1;
    demoHouse();
    place(0, HOUSE.x - 8, HOUSE.y + 4, 0.5);           // the title stone on the button
    G.screen = 'gameOver'; G.phase = 'aim';
    G.suggestion = { kind: 'Draw', text: 'The hammer draw sat on the button. Title decided.' };
    spawnConfetti();
    for (const p of G.confetti) p.y = Math.random() * H;
    say('CRIMSON takes the title 7–5 with the last stone of the final.', 999);
  }
}

/* ---------- boot ---------- */
const sceneMatch = location.hash.match(/scene=([a-z]+)/);
if (sceneMatch) demoScene(sceneMatch[1]);
else { G.ice = iceForEnd(1); G.suggestion = suggestShot(); }
requestAnimationFrame(frame);
