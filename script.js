
/* ═══════════════════════════════════════════
   DATA
═══════════════════════════════════════════ */
const ANIMALS = [
  {
    name: "Electric Eel",
    emoji: "⚡",
    image: "https://i.postimg.cc/KY7yQZRb/Electriceel.jpg",
    desc: "Uses powerful electric shocks to stun prey and navigate in murky water.",
    fact: "Electric Eels can zap up to 600 volts — like 4 car batteries at once! ⚡",
    wrongJokes: [
      "That's not an Electric Eel… it tried to shock you but only gave you static hair! 😂",
      "Nope! The real one is hiding and giggling at you right now! 😂",
      "Wrong one! The Electric Eel watched this and facepalmed with its fin! 🤣"
    ]
  },
  {
    name: "Titicaca Water Frog",
    emoji: "🐸",
    image: "https://i.postimg.cc/J49n2z4M/Waterfrog.jpg",
    desc: "The world's largest fully aquatic frog, with wrinkly skin to absorb oxygen.",
    fact: "It lives in the highest big lake in the world — so high it's near the clouds! 🐸",
    wrongJokes: [
      "That's not a Titicaca Frog! It jumped out and landed on your head! 😂",
      "Nope! The wrinkly frog saw you and went 'RIBBIT… wrong diver!' 😂",
      "Not this one! The frog is laughing so hard it's blowing bubbles! 🤣"
    ]
  },
  {
    name: "Black Ghost Knifefish",
    emoji: "🐟",
    image: "https://i.postimg.cc/4x78XBgq/Ghostknifefish.jpg",
    desc: "Creates an electric field to sense its surroundings in complete darkness.",
    fact: "It has invisible electric radar to 'see' in the dark — no eyes needed! 🌑",
    wrongJokes: [
      "That's not the Ghost Knifefish! It ghosted you completely! 😂",
      "Nope! The real one used its electric radar to sense your embarrassment! 🤣",
      "Wrong! The Knifefish vanished into the dark laughing at you! 😂"
    ]
  },
  {
    name: "Cuvier's Dwarf Caiman",
    emoji: "🐊",
    image: "https://i.postimg.cc/MT2R1mgX/Dwarfcaiman.jpg",
    desc: "The world's smallest crocodilian — only 1.5 metres long but very toothy!",
    fact: "Tiny but fierce — it's the world's smallest crocodilian and still has plenty of teeth! 🐊",
    wrongJokes: [
      "Not the Caiman! The real one snapped at your camera and missed! 😂",
      "Nope! The tiny croc saw you, rolled its eyes, and swam away! 🤣",
      "Wrong! The Caiman is now doing a victory roll because you got it wrong! 😂"
    ]
  },
  {
    name: "Mekong Giant Catfish",
    emoji: "🐡",
    image: "https://i.postimg.cc/c449bfLt/Mekongcatfish.jpg",
    desc: "One of the world's biggest freshwater fish — and a total vegetarian!",
    fact: "Despite being enormous, adult Mekong Giant Catfish only eat plants and algae! 🌿",
    wrongJokes: [
      "That's not the Giant Catfish! It's so big it made waves laughing at you! 😂",
      "Nope! The real catfish is somewhere nearby eating salad and judging you! 🤣",
      "Wrong! The Mekong Catfish just swallowed your confidence whole! 😂"
    ]
  }
];

/* Positions computed at runtime based on screen size — see buildScene */
const SPOT_POSITIONS = [];

function computeSpotPositions() {
  const SPOT_W = 130;
  const MARGIN_X = 20, MARGIN_Y = 20;
  const W = window.innerWidth;
  const H = window.innerHeight;
  const isLandscape = W > H;

  if (isLandscape) {
    const colW = (W - MARGIN_X * 2 - SPOT_W) / 2;
    const rowH = (H * 0.6);
    return [
      { x: MARGIN_X,              y: MARGIN_Y + 20 },
      { x: MARGIN_X + colW,       y: MARGIN_Y + 10 },
      { x: MARGIN_X + colW * 2,   y: MARGIN_Y + 25 },
      { x: MARGIN_X + colW * 0.5, y: MARGIN_Y + rowH },
      { x: MARGIN_X + colW * 1.5, y: MARGIN_Y + rowH + 10 }
    ].map(p => ({
      x: Math.min(Math.max(p.x, MARGIN_X), W - SPOT_W - MARGIN_X),
      y: p.y
    }));
  } else {
    const sceneH = H * 1.55;
    const colL = W * 0.10;
    const colR = W * 0.46;
    return [
      { x: colR + 20, y: sceneH * 0.05 },
      { x: colL + 10, y: sceneH * 0.20 },
      { x: colR,      y: sceneH * 0.34 },
      { x: colL + 30, y: sceneH * 0.50 },
      { x: colR + 10, y: sceneH * 0.64 }
    ].map(p => ({
      x: Math.min(Math.max(p.x, MARGIN_X), W - SPOT_W - MARGIN_X),
      y: p.y
    }));
  }
}

/* ═══════════════════════════════════════════
   STATE
═══════════════════════════════════════════ */
let shuffledAnimals = [];
let targetOrder    = [];
let foundSet       = new Set();
let currentTarget  = 0;
let oxygen         = 5;
let selectedSpot   = null;
let torchOn        = false;
let wrongCounts    = {};

/* ═══════════════════════════════════════════
   SCREEN HELPERS
═══════════════════════════════════════════ */
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  document.getElementById('hud').classList.toggle('visible', id === 'screen-dive');
}

/* ═══════════════════════════════════════════
   TITLE → BRIEF
═══════════════════════════════════════════ */
function goToTitle() {
  document.getElementById('win-particles').innerHTML = '';
  showScreen('screen-title');
}

function goToBrief() {
  document.getElementById('win-particles').innerHTML = '';
  buildBrief();
  showScreen('screen-brief');
}

/* ═══════════════════════════════════════════
   BRIEFING
═══════════════════════════════════════════ */
function buildBrief() {
  const list = document.getElementById('brief-animal-list');
  list.innerHTML = '';
  ANIMALS.forEach(a => {
    const card = document.createElement('div');
    card.className = 'animal-card';
    card.innerHTML = `
      <div class="animal-card-img">
        <img src="${a.image}" alt="${a.name}" onerror="this.parentElement.innerHTML='<span style=font-size:30px>${a.emoji}</span>'">
      </div>
      <div class="animal-card-info">
        <div class="animal-card-name">${a.emoji} ${a.name}</div>
        <div class="animal-card-desc">${a.desc}</div>
      </div>`;
    list.appendChild(card);
  });
}

/* ═══════════════════════════════════════════
   START DIVE
═══════════════════════════════════════════ */
function startDive() {
  shuffledAnimals = [...ANIMALS].sort(() => Math.random() - 0.5);
  targetOrder = [...Array(5).keys()].sort(() => Math.random() - 0.5);
  foundSet.clear();
  currentTarget = 0;
  oxygen = 5;
  selectedSpot = null;
  torchOn = false;
  wrongCounts = {};

  for (let i = 0; i < 5; i++) {
    const b = document.getElementById(`oxy-${i}`);
    b.classList.remove('lost');
    b.textContent = '🫧';
  }

  buildScene();
  buildCaustics();
  buildAmbientBubbles();
  updateHUD();
  resetTorchUI();

  const overlay  = document.getElementById('submerge-overlay');
  const water    = document.getElementById('sub-water');
  const brief    = document.getElementById('screen-brief');
  const diveScr  = document.getElementById('screen-dive');

  water.classList.remove('risen');
  overlay.classList.add('running');

  brief.classList.add('submerge-slide-out');

  setTimeout(() => { water.classList.add('risen'); }, 150);

  spawnSubBubbles(overlay);

  setTimeout(() => {
    brief.classList.remove('submerge-slide-out');
    showScreen('screen-dive');
    diveScr.classList.add('submerge-fade-in');
    diveScr.scrollTop = 0;
    window.scrollTo(0, 0);
  }, 950);

  setTimeout(() => {
    water.classList.remove('risen');
  }, 1100);

  setTimeout(() => {
    overlay.classList.remove('running');
    diveScr.classList.remove('submerge-fade-in');
  }, 1700);
}

function spawnSubBubbles(container) {
  container.querySelectorAll('.sub-bubble').forEach(b => b.remove());
  const ripple = document.createElement('div');
  ripple.className = 'sub-ripple';
  ripple.style.bottom = '0';
  container.appendChild(ripple);
  setTimeout(() => ripple.remove(), 1300);

  for (let i = 0; i < 18; i++) {
    setTimeout(() => {
      const b = document.createElement('div');
      b.className = 'sub-bubble';
      const size = 5 + Math.random() * 14;
      const dur  = 0.5 + Math.random() * 0.6;
      b.style.cssText = `
        width:${size}px; height:${size}px;
        left:${Math.random() * 100}%;
        bottom:${Math.random() * 30}%;
        animation-duration:${dur}s;
      `;
      container.appendChild(b);
      setTimeout(() => b.remove(), dur * 1000 + 100);
    }, i * 55);
  }
}

/* ═══════════════════════════════════════════
   BUILD SCENE
═══════════════════════════════════════════ */
function buildScene() {
  const scene = document.getElementById('dive-scene');
  scene.innerHTML = '';

  const sw = document.createElement('div');
  sw.className = 'seaweed';
  sw.style.cssText = 'left:0;bottom:0;width:100%;';
  const swCount = 12;
  for (let i = 0; i < swCount; i++) {
    const s = document.createElement('div');
    s.className = 'seaweed-strand';
    const h = 40 + Math.random() * 70;
    s.style.cssText = `height:${h}px; margin-left:${Math.random()*8}px; animation-delay:${Math.random()*2}s; animation-duration:${2+Math.random()*2}s;`;
    sw.appendChild(s);
  }
  scene.appendChild(sw);

  const isLandscape = window.innerWidth > window.innerHeight;
  scene.style.minHeight = isLandscape ? '120vh' : '155vh';

  const positions = computeSpotPositions();

  shuffledAnimals.forEach((animal, idx) => {
    const pos = positions[idx];
    const spot = document.createElement('div');
    spot.className = 'animal-spot';
    spot.id = `spot-${idx}`;
    spot.style.left = Math.round(pos.x) + 'px';
    spot.style.top  = Math.round(pos.y) + 'px';
    spot.dataset.idx = idx;

    spot.innerHTML = `
      <div class="spot-selected-ring"></div>
      <div class="spot-torch-ring"></div>
      <div class="spot-inner">
        <div class="spot-reveal">
          <img src="${animal.image}" alt="${animal.name}" onerror="this.parentElement.innerHTML='<span style=font-size:64px>${animal.emoji}</span>'">
        </div>
        <div class="spot-cover" id="cover-${idx}">
          <div class="spot-cover-icon">🔦</div>
          <div class="spot-cover-q">?</div>
        </div>
      </div>
      <div class="found-badge" id="badge-${idx}">✅</div>`;

    spot.addEventListener('click', () => selectSpot(spot, idx));
    scene.appendChild(spot);
  });
}

function buildCaustics() {
  const c = document.getElementById('caustics');
  c.innerHTML = '';
  for (let i = 0; i < 5; i++) {
    const b = document.createElement('div');
    b.className = 'caustic-blob';
    const size = 120 + Math.random() * 200;
    b.style.cssText = `width:${size}px;height:${size}px;left:${Math.random()*100}%;top:${Math.random()*100}%;animation-delay:${Math.random()*6}s;animation-duration:${7+Math.random()*5}s;`;
    c.appendChild(b);
  }
}

function buildAmbientBubbles() {
  const c = document.getElementById('ambient-bubbles');
  c.innerHTML = '';
  for (let i = 0; i < 10; i++) {
    const b = document.createElement('div');
    b.className = 'rising-bubble';
    const size = 4 + Math.random() * 8;
    b.style.cssText = `width:${size}px;height:${size}px;left:${Math.random()*100}%;animation-delay:${Math.random()*8}s;animation-duration:${6+Math.random()*6}s;`;
    c.appendChild(b);
  }
}

/* ═══════════════════════════════════════════
   SELECT SPOT
═══════════════════════════════════════════ */
function selectSpot(spotEl, idx) {
  if (foundSet.has(idx)) return;

  if (selectedSpot && selectedSpot !== spotEl) {
    deselectSpot(selectedSpot);
  }

  selectedSpot = spotEl;
  spotEl.classList.add('selected');

  if (torchOn) {
    torchOn = false;
    updateTorchUI();
  }
  updatePhotoBtn();
}

function deselectSpot(spotEl) {
  if (!spotEl) return;
  spotEl.classList.remove('selected');
  const idx = parseInt(spotEl.dataset.idx);
  if (!foundSet.has(idx)) {
    document.getElementById(`cover-${idx}`).classList.remove('revealed');
  }
}

/* ═══════════════════════════════════════════
   TORCH
═══════════════════════════════════════════ */
function toggleTorch() {
  if (!selectedSpot) return;
  torchOn = !torchOn;
  updateTorchUI();

  if (selectedSpot) {
    const idx = parseInt(selectedSpot.dataset.idx);
    const cover = document.getElementById(`cover-${idx}`);
    if (!foundSet.has(idx)) {
      cover.classList.toggle('revealed', torchOn);
    }
  }
  updatePhotoBtn();
}

function updateTorchUI() {
  const track = document.getElementById('torch-toggle');
  const label = document.getElementById('torch-label');
  track.classList.toggle('on', torchOn);
  label.classList.toggle('lit', torchOn);
  label.textContent = torchOn ? 'ON' : 'OFF';
}

function resetTorchUI() {
  torchOn = false;
  updateTorchUI();
  updatePhotoBtn();
}

function updatePhotoBtn() {
  const btn = document.getElementById('btn-photo');
  const ready = torchOn && selectedSpot && !foundSet.has(parseInt(selectedSpot?.dataset?.idx));
  btn.classList.toggle('ready', ready);
}

/* ═══════════════════════════════════════════
   TAKE PHOTO
═══════════════════════════════════════════ */
function takePhoto() {
  if (!selectedSpot || !torchOn) return;
  const spotIdx   = parseInt(selectedSpot.dataset.idx);
  const animal    = shuffledAnimals[spotIdx];
  const targetIdx = targetOrder[currentTarget];
  const target    = shuffledAnimals[targetIdx];

  if (spotIdx === targetIdx) {
    foundSet.add(spotIdx);
    selectedSpot.classList.add('found');
    selectedSpot.classList.remove('selected');
    document.getElementById(`cover-${spotIdx}`).classList.add('revealed');
    selectedSpot = null;
    torchOn = false;
    updateTorchUI();
    updatePhotoBtn();

    document.getElementById('ov-right-title').textContent = `Found it! ${target.emoji}`;
    document.getElementById('ov-right-msg').textContent   = `You photographed the ${target.name}! 📸`;
    document.getElementById('ov-right-fact').innerHTML    = `💡 <strong>Cool Fact:</strong> ${target.fact}`;
    const isLast = currentTarget === targetOrder.length - 1;
    document.getElementById('ov-right-btn').textContent   = isLast ? '🏅 Surface!' : 'Next Target 🎯';
    document.getElementById('overlay-right').classList.add('show');
  } else {
    oxygen--;
    updateOxygen();

    const wc = (wrongCounts[spotIdx] || 0);
    wrongCounts[spotIdx] = wc + 1;
    const jokes  = animal.wrongJokes || ["That's not it! Keep looking! 😂"];
    const joke   = jokes[Math.min(wc, jokes.length - 1)];

    document.getElementById('ov-wrong-emoji').textContent = ['😅','😬','🤦','😱'][Math.min(wc,3)];
    document.getElementById('ov-wrong-title').textContent = `That's a ${animal.name}!`;
    document.getElementById('ov-wrong-msg').textContent   = joke;
    document.getElementById('overlay-wrong').classList.add('show');

    if (oxygen <= 0) {
      setTimeout(() => {
        document.getElementById('overlay-wrong').classList.remove('show');
        showScreen('screen-gameover');
      }, 2200);
      return;
    }
  }
}

/* ═══════════════════════════════════════════
   OVERLAYS
═══════════════════════════════════════════ */
function closeWrongOverlay() {
  document.getElementById('overlay-wrong').classList.remove('show');
  if (selectedSpot) {
    const idx = parseInt(selectedSpot.dataset.idx);
    if (!foundSet.has(idx)) {
      document.getElementById(`cover-${idx}`).classList.remove('revealed');
    }
    torchOn = false;
    updateTorchUI();
    updatePhotoBtn();
  }
}

function closeRightOverlay() {
  document.getElementById('overlay-right').classList.remove('show');
  currentTarget++;
  if (currentTarget >= targetOrder.length) {
    showWin();
  } else {
    updateHUD();
    resetTorchUI();
  }
}

/* ═══════════════════════════════════════════
   HUD
═══════════════════════════════════════════ */
function updateHUD() {
  const target = shuffledAnimals[targetOrder[currentTarget]];
  document.getElementById('hud-target-name').textContent = `${target.emoji} ${target.name}`;
  document.getElementById('hud-progress').textContent    = `${currentTarget} / ${ANIMALS.length}`;
}

function updateOxygen() {
  for (let i = 0; i < 5; i++) {
    const b = document.getElementById(`oxy-${i}`);
    if (i >= oxygen) {
      b.classList.add('lost');
      b.textContent = '○';
    }
  }
}

/* ═══════════════════════════════════════════
   WIN
═══════════════════════════════════════════ */
function showWin() {
  document.getElementById('hud-progress').textContent = `${ANIMALS.length} / ${ANIMALS.length}`;
  const recap = document.getElementById('win-recap');
  recap.innerHTML = '<h3>📸 Animals You Photographed!</h3>';
  ANIMALS.forEach(a => {
    const row = document.createElement('div');
    row.className = 'recap-row';
    row.innerHTML = `<span class="recap-emoji">${a.emoji}</span><span><strong>${a.name}</strong> — ${a.fact}</span>`;
    recap.appendChild(row);
  });
  launchParticles('win-particles');
  showScreen('screen-win');
}

function launchParticles(containerId) {
  const c = document.getElementById(containerId);
  c.innerHTML = '';
  const items = ['⭐','🌟','✨','🎉','🎊','💛','📸','🌊','🐸','⚡'];
  for (let i = 0; i < 22; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.textContent = items[Math.floor(Math.random() * items.length)];
    p.style.left = (Math.random() * 100) + 'vw';
    p.style.animationDelay    = (Math.random() * 6) + 's';
    p.style.animationDuration = (5 + Math.random() * 5) + 's';
    c.appendChild(p);
  }
}

/* ═══════════════════════════════════════════
   AMBIENT TITLE BUBBLES
═══════════════════════════════════════════ */
function buildTitleBubbles() {
  const screen = document.getElementById('screen-title');
  // Remove any existing
  screen.querySelectorAll('.title-bubble').forEach(b => b.remove());
  for (let i = 0; i < 12; i++) {
    const b = document.createElement('div');
    b.className = 'title-bubble';
    const size = 5 + Math.random() * 12;
    b.style.cssText = `
      width:${size}px; height:${size}px;
      left:${Math.random()*100}%;
      bottom:${Math.random()*30}%;
      animation-delay:${Math.random()*8}s;
      animation-duration:${7+Math.random()*6}s;
    `;
    screen.appendChild(b);
  }
}

/* ═══════════════════════════════════════════
   INIT
═══════════════════════════════════════════ */
buildTitleBubbles();

window.addEventListener('resize', () => {
  if (document.getElementById('screen-dive').classList.contains('active') && shuffledAnimals.length) {
    buildScene();
    // Re-apply found state to all previously found spots after DOM rebuild
    foundSet.forEach(idx => {
      const spot = document.getElementById(`spot-${idx}`);
      const cover = document.getElementById(`cover-${idx}`);
      if (spot)  spot.classList.add('found');
      if (cover) cover.classList.add('revealed');
    });
    // Clear stale selectedSpot reference — it points to a deleted element
    selectedSpot = null;
    torchOn = false;
    updateTorchUI();
    updatePhotoBtn();
  }
});
