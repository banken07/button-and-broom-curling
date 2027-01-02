// championship.js — the match around the stones: per-end ice conditions,
// the measure (closest-stone call), win probability, and shot grading.
// Everything here is read by the HUD; nothing is decorative-only.

/* Ice changes end to end, like a real sheet: early ends are keen and
   straight, late ends get heavier and curl more as the pebble wears.
   friction/curl multiply the base physics in physics-ai.js. */
function iceForEnd(end){
  const table = [
    { name: 'Keen & straight', friction: 0.96, curl: 0.85 },
    { name: 'Championship ice', friction: 1.00, curl: 1.00 },
    { name: 'Championship ice', friction: 1.00, curl: 1.05 },
    { name: 'Wearing pebble', friction: 1.04, curl: 1.15 },
    { name: 'Heavy, big curl', friction: 1.08, curl: 1.28 },
    { name: 'Final-end ice', friction: 1.05, curl: 1.22 },
  ];
  return table[clamp(end - 1, 0, table.length - 1)];
}

/* The measure: which stone is shot, how far it sits from the button,
   and the gap to the best opposing stone — the call a skip actually
   makes before choosing the next shot. Distances in "cm" of sheet. */
function measureClosest(){
  const hs = houseStones();
  if (!hs.length) return null;
  const shot = hs[0];
  const dShot = dist(shot.x, shot.y, HOUSE.x, HOUSE.y);
  const opp = hs.find(s => s.team !== shot.team);
  const dOpp = opp ? dist(opp.x, opp.y, HOUSE.x, HOUSE.y) : null;
  const cm = px => Math.max(1, Math.round(px * 0.9));
  return { team: shot.team, stone: shot, cm: cm(dShot),
           gapCm: dOpp === null ? null : cm(dOpp) - cm(dShot),
           counting: countingTeam().count };
}

/* Win probability from score, ends left, hammer and who is counting.
   A transparent logistic model, shown as a bar in the HUD. */
function winProbability(){
  const endsLeft = Math.max(0, G.endsTotal - G.end + 1);
  const diff = G.score[0] - G.score[1];
  const counting = countingTeam();
  let edge = diff * 0.55;
  edge += (G.hammer === 0 ? 0.35 : -0.35) * Math.min(1, endsLeft / 3);
  if (counting.team >= 0)
    edge += (counting.team === 0 ? 1 : -1) * (0.22 + counting.count * 0.14);
  edge /= (0.55 + endsLeft * 0.34);
  const p = 1 / (1 + Math.exp(-edge));
  return clamp(p, 0.03, 0.97);
}

/* Grade the shot just thrown, the way a coach would chart it:
   draws by distance to the button, takeouts by stones removed,
   guards by whether they finished in the free guard zone. */
function gradeShot(shot){
  const ls = G.lastShot;
  if (!ls || !shot || !G.stones.includes(shot)) return '—';
  if (ls.kind === 'Draw'){
    const d = dist(shot.x, shot.y, HOUSE.x, HOUSE.y);
    if (d <= HOUSE.rBtn + STONE_R) return 'A+';
    if (d <= HOUSE.r4) return 'A';
    if (d <= HOUSE.r8) return 'B';
    if (d <= HOUSE.r12) return 'C';
    return 'D';
  }
  if (ls.kind === 'Guard') return inFGZ(shot) ? 'A' : 'C';
  const oppNow = houseStones().filter(x => x.team !== ls.team).length;
  if (oppNow < ls.oppInHouseBefore) return 'A';
  return houseStones().some(x => x.id === shot.id) ? 'B' : 'C';
}

/* One-line state of the end for the bottom bar, always from live state. */
function endStory(){
  const c = countingTeam();
  const left = stonesLeft(G.turn);
  if (c.team < 0) return 'House is open — first counter takes control.';
  const who = TEAMS[c.team].name;
  if (left === 1 && G.turn === G.hammer)
    return who + ' counting ' + c.count + ' — hammer stone to come. This is the end.';
  return who + ' counting ' + c.count + ' · ' + TEAMS[G.turn].name +
         ' to throw, ' + left + (left === 1 ? ' stone' : ' stones') + ' left.';
}
