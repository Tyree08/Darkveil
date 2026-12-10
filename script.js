
"use strict";

// ========================================
// DARKVEIL - THE SHADOWS OF BLACKHAVEN
// BUILD: 2026-12-10.2
// ========================================

const BUILD = "2026-12-10.2";

const canvas = document.getElementById("movieCanvas");
const ctx = canvas.getContext("2d");

const titleScreen = document.getElementById("titleScreen");
const choiceScreen = document.getElementById("choiceScreen");
const endingScreen = document.getElementById("endingScreen");
const dialogueBox = document.getElementById("dialogue");

const speakerElement = document.getElementById("speaker");
const dialogueText = document.getElementById("dialogueText");
const sceneName = document.getElementById("sceneName");
const movieTimer = document.getElementById("movieTimer");

const choiceTitle = document.getElementById("choiceTitle");
const choiceDescription = document.getElementById("choiceDescription");
const choiceButtons = document.getElementById("choiceButtons");

const startButton = document.getElementById("startButton");
const restartButton = document.getElementById("restartButton");
const soundButton = document.getElementById("soundButton");

// ========================================
// MOVIE SETTINGS
// ========================================

const WIDTH = 1280;
const HEIGHT = 720;

const scenes = [
  { name: "WELCOME TO BLACKHAVEN", duration: 35 },
  { name: "THE EXPERIMENT", duration: 42 },
  { name: "THE RISE OF DARKVEIL", duration: 40 },
  { name: "THE WRAITH", duration: 48 },
  { name: "THE FINAL DECISION", duration: 38 },
  { name: "ENDING CREDITS", duration: 17 }
];

let totalDuration = scenes.reduce(
  (sum, scene) => sum + scene.duration, 0
);

let movieTime = 0;
let lastFrame = 0;
let animationId = null;

let playing = false;
let waitingForChoice = false;
let choiceOneComplete = false;
let choiceTwoComplete = false;

let savedCivilians = false;
let investigatedSignal = false;
let restoredMemories = false;
let containedWraith = false;

let finalEnding = "";
let lastDialogueKey = "";

let soundEnabled = true;

// ========================================
// VERSION CHECKING
// ========================================

function compareBuilds(a, b) {
  const first = a.split(".");
  const second = b.split(".");

  if (first[0] !== second[0]) {
    return first[0] > second[0] ? 1 : -1;
  }

  return Math.sign(
    Number(first[1]) - Number(second[1])
  );
}

async function checkForUpdates() {
  try {
    const url = new URL("index.html", location.href);
    url.searchParams.set("check", Date.now());

    const response = await fetch(url, {
      cache: "no-store"
    });

    if (!response.ok) return false;

    const html = await response.text();

    const match = html.match(
      /<meta\s+name=["']build["']\s+content=["']([^"']+)["']/i
    );

    if (!match) return false;

    const publishedBuild = match[1];

    if (compareBuilds(publishedBuild, BUILD) > 0) {
      const key = "darkveil-reloaded-" + publishedBuild;

      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, "true");
        location.reload();
        return true;
      }
    }

    return false;

  } catch (error) {
    console.log("Update check unavailable:", error);
    return false;
  }
}

// ========================================
// ORIGINAL AUDIO SYSTEM
// ========================================

let audioContext = null;
let masterGain = null;
let musicTimer = null;

function initializeAudio() {
  if (audioContext) {
    audioContext.resume();
    return;
  }

  const AudioContextClass =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) return;

  audioContext = new AudioContextClass();

  masterGain = audioContext.createGain();
  masterGain.gain.value = soundEnabled ? 0.18 : 0;

  masterGain.connect(audioContext.destination);

  startMusic();
}

function playTone(frequency, duration, type = "sine", volume = 0.1) {
  if (!audioContext || !soundEnabled) return;

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.type = type;
  oscillator.frequency.value = frequency;

  gain.gain.setValueAtTime(
    0.0001, audioContext.currentTime
  );

  gain.gain.exponentialRampToValueAtTime(
    volume, audioContext.currentTime + 0.08
  );

  gain.gain.exponentialRampToValueAtTime(
    0.0001, audioContext.currentTime + duration
  );

  oscillator.connect(gain);
  gain.connect(masterGain);

  oscillator.start();
  oscillator.stop(audioContext.currentTime + duration + 0.1);
}

function playEffect(name) {
  if (!audioContext || !soundEnabled) return;

  if (name === "energy") {
    playTone(85, 1.2, "sawtooth", 0.15);
    playTone(220, 0.7, "sine", 0.08);
  }

  if (name === "shadow") {
    playTone(55, 1.5, "triangle", 0.14);
    playTone(110, 0.9, "sawtooth", 0.05);
  }

  if (name === "transition") {
    playTone(180, 0.7, "sine", 0.07);
  }

  if (name === "reveal") {
    playTone(440, 0.8, "triangle", 0.08);
    playTone(660, 1.0, "sine", 0.05);
  }
}

// Original ambient synthesized score.
// No copyrighted music is used.

function startMusic() {
  if (!audioContext || musicTimer) return;

  const notes = [55, 65.4, 73.4, 65.4];
  let index = 0;

  musicTimer = setInterval(() => {
    if (!playing || !soundEnabled) return;

    const note = notes[index % notes.length];

    playTone(note, 2.2, "sine", 0.045);
    playTone(note * 2, 1.5, "triangle", 0.018);

    index++;
  }, 2400);
}

function stopMusic() {
  if (musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
}

// ========================================
// DRAWING HELPERS
// ========================================

function rect(x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function circle(x, y, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function line(x1, y1, x2, y2, color, width = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function text(value, x, y, size, color, align = "center") {
  ctx.fillStyle = color;
  ctx.font = `bold ${size}px Arial`;
  ctx.textAlign = align;
  ctx.fillText(value, x, y);
}

function glow(color, amount) {
  ctx.shadowColor = color;
  ctx.shadowBlur = amount;
}

function clearGlow() {
  ctx.shadowBlur = 0;
}

// ========================================
// BACKGROUND: BLACKHAVEN
// ========================================

function drawSky(time) {
  const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);

  gradient.addColorStop(0, "#080512");
  gradient.addColorStop(0.55, "#21102e");
  gradient.addColorStop(1, "#08050f");

  rect(0, 0, WIDTH, HEIGHT, gradient);

  // Moon
  glow("#a77ad6", 25);
  circle(1030, 125, 48, "#c5a4e4");
  clearGlow();

  // Distant stars
  for (let i = 0; i < 55; i++) {
    const x = (i * 239) % WIDTH;
    const y = (i * 83) % 350;

    const brightness = 0.3 + Math.sin(time * 2 + i) * 0.25;

    ctx.globalAlpha = Math.max(0.1, brightness);
    circle(x, y, 1.5, "#d9c4f5");
  }

  ctx.globalAlpha = 1;
}

function drawBuildings(time) {
  for (let i = 0; i < 16; i++) {
    const x = i * 90;
    const height = 180 + ((i * 71) % 260);
    const width = 72;

    rect(
      x,
      HEIGHT - height,
      width,
      height,
      i % 2 ? "#100c1a" : "#171020"
    );

    rect(
      x,
      HEIGHT - height,
      width,
      4,
      "#54246f"
    );

    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 3; col++) {
        const lit = Math.sin(
          time + i * 3 + row * 2 + col
        ) > 0.1;

        if (lit) {
          rect(
            x + 12 + col * 19,
            HEIGHT - height + 20 + row * 26,
            7,
            11,
            "#7f43a5"
          );
        }
      }
    }
  }
}

function drawBridge(time) {
  // The Violet Crossing

  line(0, 455, WIDTH, 455, "#9c4ed3", 5);

  glow("#9b3cff", 20);

  line(240, 230, 240, 455, "#a84bff", 9);
  line(1000, 230, 1000, 455, "#a84bff", 9);

  line(240, 230, 1000, 230, "#a84bff", 5);

  for (let i = 0; i < 16; i++) {
    const x = 260 + i * 48;
    line(x, 230, x + 30, 455, "#7536aa", 2);
  }

  for (let i = 0; i < 30; i++) {
    const x = i * 45;
    const pulse = 0.5 + Math.sin(time * 3 + i) * 0.4;

    ctx.globalAlpha = pulse;
    circle(x, 455, 3, "#d8a1ff");
  }

  ctx.globalAlpha = 1;
  clearGlow();
}

function drawRain(time) {
  ctx.strokeStyle = "rgba(180,150,220,0.22)";
  ctx.lineWidth = 1;

  for (let i = 0; i < 100; i++) {
    const x = (i * 137 + time * 85) % WIDTH;
    const y = (i * 83 + time * 210) % HEIGHT;

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 7, y + 24);
    ctx.stroke();
  }
}

function drawCity(time) {
  drawSky(time);
  drawBuildings(time);
  drawBridge(time);
  drawRain(time);
}

// ========================================
// CHARACTERS
// ========================================

function drawHero(x, y, time, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const movement = Math.sin(time * 3) * 3;

  // Shadow beneath hero
  circle(0, 0, 36, "rgba(0,0,0,0.4)");

  // Legs
  line(-12, -52, -20 + movement, -8, "#17141e", 15);
  line(12, -52, 20 - movement, -8, "#17141e", 15);

  // Body
  glow("#8427d1", 10);
  rect(-27, -130, 54, 82, "#17121f");
  clearGlow();

  // Arms
  line(-25, -115, -42, -65, "#17121f", 14);
  line(25, -115, 42, -65, "#17121f", 14);

  // Head and mask
  circle(0, -153, 27, "#100e17");

  // Mask outline
  glow("#8f39e8", 12);
  ctx.strokeStyle = "#7832b2";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -153, 27, 0, Math.PI * 2);
  ctx.stroke();
  clearGlow();

  // Purple eyes
  glow("#b54aff", 15);
  rect(-15, -159, 10, 5, "#d89aff");
  rect(5, -159, 10, 5, "#d89aff");
  clearGlow();

  // Crescent emblem
  glow("#b04cff", 12);
  circle(0, -110, 12, "#bd75ff");
  circle(5, -114, 10, "#17121f");
  clearGlow();

  ctx.restore();
}

function drawBailey(x, y, time) {
  ctx.save();
  ctx.translate(x, y);

  const movement = Math.sin(time * 2) * 2;

  // Legs
  line(-10, -50, -10, 0, "#24212b", 14);
  line(10, -50, 10, 0, "#24212b", 14);

  // Suit jacket
  rect(-26, -120, 52, 75, "#17121f");
  line(0, -116, 0, -50, "#a57ac2", 2);

  // Head
  circle(0, -145 + movement, 23, "#b8795f");

  // Hair
  ctx.beginPath();
  ctx.arc(0, -151 + movement, 24, Math.PI, Math.PI * 2);
  ctx.fillStyle = "#171018";
  ctx.fill();

  // Tie
  ctx.fillStyle = "#7533a1";
  ctx.beginPath();
  ctx.moveTo(-5, -120);
  ctx.lineTo(5, -120);
  ctx.lineTo(0, -85);
  ctx.fill();

  ctx.restore();
}

function drawWraith(x, y, time, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const pulse = Math.sin(time * 3) * 9;

  glow("#510d20", 30);

  // Living shadow body
  for (let i = 0; i < 8; i++) {
    const angle = time * 0.6 + i * Math.PI / 4;

    const sx = Math.cos(angle) * (28 + pulse);
    const sy = Math.sin(angle) * (38 + pulse);

    circle(sx, sy - 80, 26, "#08060c");
  }

  circle(0, -100, 39, "#08060c");
  rect(-31, -80, 62, 90, "#08060c");

  // Shadow extensions
  for (let i = 0; i < 5; i++) {
    const wave = Math.sin(time * 3 + i) * 20;

    line(
      (i - 2) * 12,
      -45,
      (i - 2) * 35 + wave,
      30 + Math.sin(time * 2 + i) * 20,
      "#100713",
      12
    );
  }

  // Red eyes
  glow("#ff173b", 22);
  circle(-13, -105, 6, "#ff1745");
  circle(13, -105, 6, "#ff1745");
  clearGlow();

  ctx.restore();
}

// ========================================
// LABORATORY AND HEADQUARTERS
// ========================================

function drawLaboratory(time) {
  rect(0, 0, WIDTH, HEIGHT, "#090b16");

  // Wall panels
  for (let i = 0; i < 8; i++) {
    rect(i * 165, 0, 150, 720, "#101625");
    line(i * 165, 0, i * 165, 720, "#30204a", 3);
  }

  // Floor
  rect(0, 540, WIDTH, 180, "#171321");

  // Energy containment chamber
  glow("#923cff", 35);
  rect(490, 170, 300, 340, "#1b1531");

  ctx.strokeStyle = "#a75cff";
  ctx.lineWidth = 5;
  ctx.strokeRect(490, 170, 300, 340);

  circle(
    640,
    335,
    80 + Math.sin(time * 3) * 8,
    "rgba(130,40,210,0.25)"
  );

  circle(
    640,
    335,
    48 + Math.sin(time * 5) * 8,
    "#6523a0"
  );

  circle(640, 335, 23, "#c18aff");
  clearGlow();

  // Computer displays
  for (let i = 0; i < 4; i++) {
    rect(80 + i * 280, 65, 180, 100, "#17152c");
    ctx.strokeStyle = "#8b42bd";
    ctx.strokeRect(80 + i * 280, 65, 180, 100);

    line(
      95 + i * 280,
      120,
      235 + i * 280,
      120 + Math.sin(time * 3 + i) * 20,
      "#b46aff",
      3
    );
  }
}

function drawHeadquarters(time) {
  rect(0, 0, WIDTH, HEIGHT, "#080610");

  for (let i = 0; i < 8; i++) {
    rect(i * 170, 0, 150, 720, "#100d1c");
    line(i * 170, 0, i * 170, 720, "#49246a", 3);
  }

  // Holographic city map
  glow("#9b44ff", 25);
  circle(640, 300, 160, "rgba(100,40,180,0.1)");

  ctx.strokeStyle = "#a34aff";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, 300, 190, 95, 0, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 9; i++) {
    const x = 500 + i * 34;
    const h = 30 + ((i * 37) % 100);

    rect(x, 350 - h, 20, h, "#8d3dc2");
  }

  line(450, 350, 830, 350, "#b36bff", 2);

  clearGlow();

  // Control desks
  rect(150, 530, 300, 90, "#171224");
  rect(830, 530, 300, 90, "#171224");

  glow("#8136bb", 12);
  line(180, 545, 420, 545, "#bd72ff", 3);
  line(860, 545, 1100, 545, "#bd72ff", 3);
  clearGlow();
}

// ========================================
// SCENE DRAWING
// ========================================

function drawScene(index, localTime, globalTime) {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);

  ctx.save();

  // Cinematic camera movement
  let zoom = 1;
  let panX = 0;
  let panY = 0;

  if (index === 0) {
    zoom = 1 + Math.sin(localTime * 0.3) * 0.025;
    panX = Math.sin(localTime * 0.4) * 18;
  }

  if (index === 1) {
    zoom = 1 + Math.sin(localTime * 0.5) * 0.035;
  }

  if (index === 2) {
    zoom = 1.02 + Math.sin(localTime * 0.8) * 0.04;
    panX = Math.sin(localTime * 0.7) * 30;
  }

  if (index === 3) {
    zoom = 1.04 + Math.sin(localTime * 0.7) * 0.06;
    panX = Math.sin(localTime * 0.6) * 40;
  }

  if (index === 4) {
    zoom = 1.03 + Math.sin(localTime * 0.3) * 0.025;
  }

  ctx.translate(WIDTH / 2 + panX, HEIGHT / 2 + panY);
  ctx.scale(zoom, zoom);
  ctx.translate(-WIDTH / 2, -HEIGHT / 2);

  if (index === 0) {
    drawCity(globalTime);

    drawBailey(640, 650, localTime);

    text("M-TECH INDUSTRIES", 640, 90, 27, "#d1a3f4");
    text("THE FUTURE OF TECHNOLOGY", 640, 125, 14, "#9e79b8");

    text("BLACKHAVEN", 640, 220, 45, "#ffffff");
    text("A CITY THAT NEVER SLEEPS", 640, 260, 15, "#c49ae9");
  }

  if (index === 1) {
    drawLaboratory(localTime);

    drawBailey(360, 650, localTime);

    if (localTime < 20) {
      text("M-TECH EXPERIMENTAL ENERGY LAB", 640, 45, 20, "#d4a4ff");
    } else {
      drawWraith(640, 350, localTime, 1.3);
      glow("#a744ff", 25);
      circle(640, 335, 130 + Math.sin(localTime * 4) * 15,
        "rgba(150,50,255,0.12)");
      clearGlow();
    }

    if (localTime > 23) {
      for (let i = 0; i < 10; i++) {
        const x = 640 + Math.cos(localTime * 4 + i) * 140;
        const y = 335 + Math.sin(localTime * 3 + i) * 130;

        circle(x, y, 4, "#c38aff");
      }
    }
  }

  if (index === 2) {
    drawCity(globalTime);

    drawHeadquarters(localTime);

    // Transformation silhouette
    if (localTime < 20) {
      drawBailey(640, 650, localTime);
    } else {
      drawHero(640, 650, localTime, 1.4);
    }

    text("DARKVEIL SYSTEM ONLINE", 640, 80, 24, "#c18aff");
    text("TIMOTHY: HEADQUARTERS READY", 640, 115, 13, "#c6a1e0");
  }

  if (index === 3) {
    drawCity(globalTime);

    drawHero(380, 650, localTime, 1.25);
    drawWraith(900, 620, localTime, 1.7);

    glow("#9f4aff", 15);
    line(430, 480, 760, 440, "#a24aff", 5);
    clearGlow();

    if (localTime > 20) {
      text("THE WRAITH", 900, 300, 27, "#ff455e");
    }

    if (localTime > 29) {
      text("ADRIAN BLACKWOOD", 640, 100, 26, "#d6b2f0");
    }
  }

  if (index === 4) {
    drawCity(globalTime);

    if (restoredMemories) {
      drawHero(380, 650, localTime, 1.3);
      drawWraith(900, 620, localTime * 0.7, 1.1);

      glow("#b76aff", 35);
      circle(900, 510, 150 + Math.sin(localTime * 2) * 15,
        "rgba(180,100,255,0.22)");
      clearGlow();

      text("THE MEMORIES RETURN", 640, 110, 27, "#d5a4ff");
    } else {
      drawHero(380, 650, localTime, 1.3);
      drawWraith(900, 620, localTime, 1.5);

      text("THE SHADOW REMAINS", 640, 110, 27, "#ff5c78");
    }
  }

  if (index === 5) {
    drawCity(globalTime);

    drawHero(640, 650, localTime, 1.3);

    text("DARKVEIL", 640, 220, 65, "#d9b4ff");
    text("BLACKHAVEN WILL REMEMBER", 640, 270, 19, "#ffffff");
  }

  ctx.restore();

  // Scene transition fade
  const fadeIn = Math.min(1, localTime / 2);
  const fadeOut = Math.min(1, (scenes[index].duration - localTime) / 2);
  const fade = Math.min(fadeIn, fadeOut);

  ctx.fillStyle = `rgba(0,0,0,${1 - fade})`;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
}

// ========================================
// DIALOGUE
// ========================================

const dialogue = [
  [
    [2, "NARRATOR", "In a city where darkness hides more than secrets, one man is about to change everything."],
    [10, "NARRATOR", "Welcome to Blackhaven. A city of towering buildings, brilliant technology, and hidden dangers."],
    [19, "BAILEY MADISON", "M-Tech's energy research is almost ready. We are closer than ever."],
    [28, "NARRATOR", "But some discoveries were never meant to be made."]
  ],
  [
    [2, "TIMOTHY", "Mr. Madison, the experimental energy readings are increasing."],
    [11, "BAILEY", "That's impossible. The containment system should be stable."],
    [20, "TIMOTHY", "Warning. Energy containment failure detected."],
    [27, "THE WRAITH", "At last... freedom."],
    [35, "BAILEY", "TIMOTHY! What have I released?"]
  ],
  [
    [2, "TIMOTHY", "Mr. Madison, the energy has spread across Blackhaven."],
    [11, "BAILEY", "Then I need to stop it."],
    [19, "TIMOTHY", "Your suit systems are ready."],
    [25, "OVERWATCH", "Bailey, multiple emergency signals are appearing across the city."],
    [33, "BAILEY", "Then let's get to work."]
  ],
  [
    [2, "THE WRAITH", "You cannot understand what you have awakened."],
    [12, "DARKVEIL", "Who are you? What do you want?"],
    [22, "THE WRAITH", "They took everything from me."],
    [29, "TIMOTHY", "Mr. Madison, I found an archived identity."],
    [35, "TIMOTHY", "The name is Adrian Blackwood."],
    [42, "DARKVEIL", "Adrian... what happened to you?"]
  ],
  [
    [2, "OVERWATCH", "Bailey, the city is depending on you."],
    [10, "DARKVEIL", "I know. But there's more to this than a fight."],
    [20, "TIMOTHY", "Mr. Madison, the final decision is yours."],
    [29, "NARRATOR", "Sometimes the greatest victory is not destroying the darkness..."]
  ],
  [
    [2, "NARRATOR", "Blackhaven's story is far from over."],
    [8, "NARRATOR", "Some secrets remain buried. Some shadows never disappear."]
  ]
];

function updateDialogue(sceneIndex, localTime) {
  const lines = dialogue[sceneIndex] || [];
  let active = null;

  for (const line of lines) {
    if (localTime >= line[0]) active = line;
  }

  if (!active) {
    dialogueBox.classList.add("hidden");
    return;
  }

  const key = sceneIndex + "-" + active[0];

  if (key !== lastDialogueKey) {
    lastDialogueKey = key;
    speakerElement.textContent = active[1];
    dialogueText.textContent = "";
  }

  dialogueBox.classList.remove("hidden");

  const elapsed = localTime - active[0];
  const characterCount = Math.floor(elapsed * 35);

  dialogueText.textContent = active[2].slice(0, characterCount);
}

// ========================================
// SCENE TIMING
// ========================================

function getScene(globalTime) {
  let start = 0;

  for (let i = 0; i < scenes.length; i++) {
    const end = start + scenes[i].duration;

    if (globalTime < end || i === scenes.length - 1) {
      return {
        index: i,
        localTime: globalTime - start,
        start: start
      };
    }

    start = end;
  }

  return {
    index: 0,
    localTime: 0,
    start: 0
  };
}

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);

  return `${mins}:${String(secs).padStart(2, "0")}`;
}

// ========================================
// VIEWER DECISIONS
// ========================================

function openChoice(number) {
  playing = false;
  waitingForChoice = true;

  dialogueBox.classList.add("hidden");

  choiceScreen.style.display = "flex";
  choiceButtons.innerHTML = "";

  if (number === 1) {
    choiceTitle.textContent = "THE EMERGENCY";

    choiceDescription.textContent =
      "OVERWATCH has detected two critical events. Civilians are in danger near The Violet Crossing, but The Wraith's energy signal is moving toward the industrial district. What should Darkveil do?";

    addChoiceButton(
      "SAVE THE CIVILIANS",
      () => {
        savedCivilians = true;
        investigatedSignal = false;

        playEffect("reveal");

        resumeMovie();
      }
    );

    addChoiceButton(
      "INVESTIGATE THE ENERGY SIGNAL",
      () => {
        savedCivilians = false;
        investigatedSignal = true;

        playEffect("energy");

        resumeMovie();
      }
    );
  }

  if (number === 2) {
    choiceTitle.textContent = "THE FINAL DECISION";

    choiceDescription.textContent =
      "Darkveil has discovered that The Wraith was once Adrian Blackwood. The only way to truly defeat it is to help it remember its past. What will you choose?";

    addChoiceButton(
      "HELP ADRIAN REMEMBER",
      () => {
        restoredMemories = true;
        containedWraith = false;
        finalEnding = "memory";

        playEffect("reveal");

        resumeMovie();
      }
    );

    addChoiceButton(
      "CONTAIN THE WRAITH",
      () => {
        restoredMemories = false;
        containedWraith = true;
        finalEnding = "containment";

        playEffect("shadow");

        resumeMovie();
      }
    );
  }
}

function addChoiceButton(label, callback) {
  const button = document.createElement("button");

  button.textContent = label;

  button.addEventListener("click", callback);

  choiceButtons.appendChild(button);
}

function resumeMovie() {
  waitingForChoice = false;
  choiceScreen.style.display = "none";
  playing = true;

  lastFrame = performance.now();
}

// ========================================
// ENDINGS
// ========================================

function showEnding() {
  playing = false;
  waitingForChoice = false;

  stopMusic();

  dialogueBox.classList.add("hidden");
  sceneName.textContent = "";

  if (restoredMemories) {
    document.getElementById("endingTitle").textContent =
      "THE FORGOTTEN MAN";

    document.getElementById("endingDescription").textContent =
      "Bailey reaches through the darkness and helps Adrian remember his human past. The Wraith's anger begins to fade as the memories return. Blackhaven is given a chance at peace. But the truth about the organization that transformed Adrian remains a mystery...";
  } else {
    document.getElementById("endingTitle").textContent =
      "THE SHADOW REMAINS";

    document.getElementById("endingDescription").textContent =
      "Darkveil contains The Wraith and prevents further destruction in Blackhaven. But Adrian's memories remain lost. The threat has been stopped for now, not truly defeated. Somewhere beneath the city, the secrets of Adrian Blackwood remain buried...";
  }

  endingScreen.style.display = "flex";
}

// ========================================
// MAIN ANIMATION LOOP
// ========================================

function animate(timestamp) {
  if (!playing) return;

  const delta = Math.min(
    (timestamp - lastFrame) / 1000,
    0.05
  );

  lastFrame = timestamp;

  movieTime += delta;

  // First decision: near the end of Scene 3.
  const firstChoiceTime = 35 + 42 + 31;

  // Second decision: during Scene 4.
  const secondChoiceTime = 35 + 42 + 40 + 36;

  if (!choiceOneComplete && movieTime >= firstChoiceTime) {
    choiceOneComplete = true;
    openChoice(1);
    return;
  }

  if (!choiceTwoComplete && movieTime >= secondChoiceTime) {
    choiceTwoComplete = true;
    openChoice(2);
    return;
  }

  if (movieTime >= totalDuration) {
    showEnding();
    return;
  }

  const current = getScene(movieTime);

  drawScene(
    current.index,
    current.localTime,
    movieTime
  );

  updateDialogue(
    current.index,
    current.localTime
  );

  sceneName.textContent = scenes[current.index].name;

  movieTimer.textContent =
    formatTime(movieTime) + " / " + formatTime(totalDuration);

  animationId = requestAnimationFrame(animate);
}

// ========================================
// START AND RESTART
// ========================================

async function startMovie() {
  const newerVersion = await checkForUpdates();

  if (newerVersion) return;

  titleScreen.style.display = "none";
  endingScreen.style.display = "none";

  movieTime = 0;

  choiceOneComplete = false;
  choiceTwoComplete = false;

  savedCivilians = false;
  investigatedSignal = false;
  restoredMemories = false;
  containedWraith = false;

  finalEnding = "";
  lastDialogueKey = "";

  choiceScreen.style.display = "none";
  dialogueBox.classList.add("hidden");

  initializeAudio();

  if (audioContext) {
    audioContext.resume();
  }

  playEffect("transition");

  playing = true;
  waitingForChoice = false;

  lastFrame = performance.now();

  cancelAnimationFrame(animationId);

  animationId = requestAnimationFrame(animate);
}

async function restartMovie() {
  await startMovie();
}

// ========================================
// SOUND CONTROL
// ========================================

soundButton.addEventListener("click", () => {
  soundEnabled = !soundEnabled;

  soundButton.textContent =
    soundEnabled ? "SOUND: ON" : "SOUND: OFF";

  if (masterGain && audioContext) {
    masterGain.gain.setTargetAtTime(
      soundEnabled ? 0.18 : 0,
      audioContext.currentTime,
      0.15
    );
  }

  if (soundEnabled && audioContext) {
    audioContext.resume();
  }
});

// ========================================
// BUTTON EVENTS
// ========================================

startButton.addEventListener("click", startMovie);

restartButton.addEventListener("click", restartMovie);

// ========================================
// INITIAL SCREEN
// ========================================

ctx.fillStyle = "#05030b";
ctx.fillRect(0, 0, WIDTH, HEIGHT);

// Check for a newer published version on page load.
// No update checks happen during playback.

checkForUpdates();
