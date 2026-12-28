// controls-audio.js — synthesised WebAudio ice sounds, mouse/keyboard input,
// and the per-frame update: aiming, charging weight, sweeping, camera.
/* ---------- WebAudio ice sounds (synthesised, no files) ---------- */
let AC = null, slideGain = null, brushGain = null;
function audio(){
  if (AC || G.muted) return AC;
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    const mkNoise = () => { const b = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate);
      const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const src = AC.createBufferSource(); src.buffer = b; src.loop = true; return src; };
    const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420;
    slideGain = AC.createGain(); slideGain.gain.value = 0;
    const slideSrc = mkNoise(); slideSrc.connect(lp); lp.connect(slideGain);
    slideGain.connect(AC.destination); slideSrc.start();
    const bp = AC.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2600; bp.Q.value = 0.7;
    brushGain = AC.createGain(); brushGain.gain.value = 0;
    const brushSrc = mkNoise(); brushSrc.connect(bp); bp.connect(brushGain);
    brushGain.connect(AC.destination); brushSrc.start();
  } catch (e) { AC = null; }
  return AC;
}
function sndSlide(speed){ if (audio() && slideGain)
  slideGain.gain.setTargetAtTime(clamp(speed / 900, 0.05, 0.3), AC.currentTime, 0.08); }
function sndClick(strength){ if (!audio()) return;
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = 'triangle'; o.frequency.setValueAtTime(1900 + strength * 6, AC.currentTime);
  o.frequency.exponentialRampToValueAtTime(620, AC.currentTime + 0.07);
  g.gain.setValueAtTime(clamp(strength / 130, 0.04, 0.5), AC.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + 0.11);
  o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime + 0.12); }
function sndChime(team){ if (!audio()) return;
  [523, 659, 784].forEach((f, i) => { const o = AC.createOscillator(), g = AC.createGain();
    o.type = 'sine'; o.frequency.value = team === 0 ? f : f * 0.89;
    const t = AC.currentTime + i * 0.13;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
    o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + 0.55); }); }

/* ---------- input ---------- */
const buttons = [];
function addButton(x, y, w, h, label, fn, opts){ buttons.push(Object.assign({x,y,w,h,label,fn}, opts || {})); }
function canvasPos(e){ const r = cv.getBoundingClientRect();
  return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; }
cv.addEventListener('mousemove', e => { const p = canvasPos(e);
  G.mouse.moved += Math.abs(p.x - G.mouse.x) + Math.abs(p.y - G.mouse.y);
  G.mouse.x = p.x; G.mouse.y = p.y; });
cv.addEventListener('mousedown', e => { const p = canvasPos(e); G.mouse.down = true; audio();
  for (const b of buttons) if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h){ b.fn(); return; }
  if (G.screen === 'play' && G.phase === 'aim' && humanTurn()){ G.phase = 'charge'; G.power = 0; G.powerDir = 1; }
  if (G.screen === 'play' && G.phase === 'sliding') G.sweepHeld = true;
});
window.addEventListener('mouseup', () => { G.mouse.down = false; G.sweepHeld = false;
  if (G.screen === 'play' && G.phase === 'charge' && humanTurn()){
    const speed = 150 + G.power * 390;
    deliver(G.turn, G.aimAngle, speed, G.spin);
  }});
window.addEventListener('keydown', e => { G.keys[e.key.toLowerCase()] = true; audio();
  const k = e.key.toLowerCase();
  if (k === 'm'){ G.muted = !G.muted; if (slideGain) slideGain.gain.value = 0;
    if (brushGain) brushGain.gain.value = 0; say(G.muted ? 'Sound off' : 'Sound on', 1.4); }
  if (k === 'h' || k === '?') G.showHelp = !G.showHelp;
  if (k === 'q') G.spin = -1;
  if (k === 'e') G.spin = 1;
  if (k === ' ' && G.screen === 'play' && G.phase === 'aim' && humanTurn()){
    G.phase = 'charge'; G.power = 0; G.powerDir = 1; e.preventDefault(); }
  if (k === 'enter'){
    if (G.screen === 'menu') startMatch();
    else if (G.screen === 'endScore') nextEnd();
    else if (G.screen === 'gameOver'){ G.screen = 'menu'; }
  }
  if (k === 'escape'){ G.showHelp = false; if (G.screen !== 'menu') G.screen = 'menu'; }
});
window.addEventListener('keyup', e => { const k = e.key.toLowerCase(); G.keys[k] = false;
  if (k === ' ' && G.screen === 'play' && G.phase === 'charge' && humanTurn()){
    deliver(G.turn, G.aimAngle, 150 + G.power * 390, G.spin); }});
function humanTurn(){ return G.mode === '2p' || G.turn === 0; }
function fitCanvas(){ const s = Math.min(innerWidth / W, innerHeight / H) * 0.995;
  cv.style.width = (W * s) + 'px'; cv.style.height = (H * s) + 'px'; }
window.addEventListener('resize', fitCanvas); fitCanvas();

/* ---------- per-frame update ---------- */
let lastT = performance.now();
function frame(now){
  const dt = clamp((now - lastT) / 1000, 0, 0.05); lastT = now;
  G.time += dt;
  if (G.messageT > 0) G.messageT -= dt;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
function update(dt){
  if (G.demoFreeze){ // staged screenshot moment: keep particles alive, hold play
    for (const p of G.particles){ p.x += p.vx * dt * 0.25; p.y += p.vy * dt * 0.25; }
    return;
  }
  // aiming follows the mouse (or arrow keys)
  if (G.screen === 'play' && (G.phase === 'aim' || G.phase === 'charge') && humanTurn()){
    const dx = G.mouse.x - HACK.x, dy = G.mouse.y - HACK.y;
    if (dy < -30) G.aimAngle = clamp(Math.atan2(dy, dx), -Math.PI/2 - 0.42, -Math.PI/2 + 0.42);
    if (G.keys['arrowleft']) G.aimAngle -= 0.55 * dt;
    if (G.keys['arrowright']) G.aimAngle += 0.55 * dt;
    G.aimAngle = clamp(G.aimAngle, -Math.PI/2 - 0.42, -Math.PI/2 + 0.42);
  }
  if (G.phase === 'charge'){
    G.power += G.powerDir * dt * 0.85;
    if (G.power >= 1){ G.power = 1; G.powerDir = -1; }
    if (G.power <= 0){ G.power = 0; G.powerDir = 1; }
  }
  if (G.screen === 'play' && G.phase === 'aiThink'){
    G.aiTimer -= dt;
    if (G.aiTimer <= 0){ const s = aiChooseShot(); deliver(1, s.angle, s.speed, s.spin); }
  }
  if (G.screen === 'play' && G.phase === 'sliding'){
    // sweeping: hold mouse / S, or scrub the mouse fast
    const scrub = clamp(G.mouse.moved / 260, 0, 1);
    const want = (G.sweepHeld || G.mouse.down || G.keys['s']) && humanTurn() ? Math.max(0.55, scrub) : scrub * 0.8;
    G.sweep = lerp(G.sweep, want, 1 - Math.pow(0.001, dt));
    const shot = G.stones.find(s => s.id === (G.lastShot && G.lastShot.stoneId));
    if (G.sweep > 0.12 && shot && Math.hypot(shot.vx, shot.vy) > 12){
      const sp = Math.hypot(shot.vx, shot.vy);
      const bx = shot.x + shot.vx / sp * (STONE_R + 16), by = shot.y + shot.vy / sp * (STONE_R + 16);
      G.brushTrail.push({ x: bx, y: by, a: Math.atan2(shot.vy, shot.vx), w: 26 + G.sweep * 22, life: 1 });
      if (G.brushTrail.length > 900) G.brushTrail.splice(0, 200);
      G.stats[G.turn].sweepM += sp * dt * 0.045;
      for (let i = 0; i < 3; i++) spawnIce(bx, by, 1.6);
    }
    if (brushGain && !G.muted)
      brushGain.gain.setTargetAtTime(G.sweep * 0.14, AC.currentTime, 0.05);
    // sub-stepped physics
    const steps = 4, sdt = dt / steps;
    for (let k = 0; k < steps; k++){
      for (const s of G.stones){
        const wasMoving = Math.hypot(s.vx, s.vy) > 0;
        stepStone(s, sdt, s === shot ? G.sweep : 0);
        if (wasMoving && s.trail && (G.time * 30 | 0) !== s._tt){
          s._tt = G.time * 30 | 0; s.trail.push({ x: s.x, y: s.y });
          if (s.trail.length > 130) s.trail.shift();
        }
      }
      for (let i = 0; i < G.stones.length; i++)
        for (let j = i + 1; j < G.stones.length; j++){
          const hit = collide(G.stones[i], G.stones[j]);
          if (hit > 5){
            G.firstContact = true; sndClick(hit);
            const mx = (G.stones[i].x + G.stones[j].x) / 2, my = (G.stones[i].y + G.stones[j].y) / 2;
            for (let n = 0; n < Math.min(16, hit / 6); n++) spawnIce(mx, my, 2.6);
          }
        }
    }
    if (slideGain && !G.muted && shot)
      slideGain.gain.setTargetAtTime(clamp(Math.hypot(shot.vx, shot.vy) / 1100, 0, 0.22), AC.currentTime, 0.09);
    if (!anyMoving()){
      G.phase = 'settle'; G.settleTimer = 0.85; G.sweep = 0;
      if (slideGain) slideGain.gain.setTargetAtTime(0, AC.currentTime, 0.1);
      if (brushGain) brushGain.gain.setTargetAtTime(0, AC.currentTime, 0.1);
    }
  }
  if (G.screen === 'play' && G.phase === 'settle'){
    G.settleTimer -= dt;
    if (G.settleTimer <= 0) finishShot();
  }
  // particles + brush trail fade
  for (const p of G.particles){ p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.92; p.vy *= 0.92; p.life -= dt * 1.6; }
  G.particles = G.particles.filter(p => p.life > 0);
  for (const b of G.brushTrail) b.life -= dt * 0.055;
  G.brushTrail = G.brushTrail.filter(b => b.life > 0.02);
  // gentle camera: lean toward the moving stone, then come home
  const shot = G.stones.find(s => s.id === (G.lastShot && G.lastShot.stoneId));
  let ts = 1, tx = 0, ty = 0;
  if (G.phase === 'sliding' && shot && Math.hypot(shot.vx, shot.vy) > 30){
    ts = 1.07; tx = (CX - shot.x) * 0.16; ty = (470 - shot.y) * 0.13;
  }
  const k = 1 - Math.pow(0.02, dt);
  G.cam.s = lerp(G.cam.s, ts, k); G.cam.x = lerp(G.cam.x, tx, k); G.cam.y = lerp(G.cam.y, ty, k);
  G.mouse.moved = 0;
}
function spawnIce(x, y, power){
  G.particles.push({ x, y, vx: (Math.random() - 0.5) * 90 * power,
    vy: (Math.random() - 0.5) * 90 * power, r: 1 + Math.random() * 2.6, life: 0.5 + Math.random() * 0.6 });
}
