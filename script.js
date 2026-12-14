
"use strict";

/* ==========================================
   DARKVEIL: THE SHADOWS OF BLACKHAVEN
   Main movie script
   Build: 2026-12-14.2
========================================== */

(() => {
  const BUILD = "2026-12-14.2";

  const titleScreen = document.getElementById("titleScreen");
  const movieScreen = document.getElementById("movieScreen");
  const choicePanel = document.getElementById("choicePanel");
  const credits = document.getElementById("credits");

  const beginButton = document.getElementById("beginButton");
  const aboutButton = document.getElementById("aboutButton");
  const exitButton = document.getElementById("exitButton");
  const continueButton = document.getElementById("continueButton");
  const restartButton = document.getElementById("restartButton");

  const speakerElement = document.getElementById("speaker");
  const dialogueElement = document.getElementById("dialogue");

  const choiceTitle = document.getElementById("choiceTitle");
  const choiceDescription = document.getElementById("choiceDescription");
  const choiceButtons = document.getElementById("choiceButtons");

  const canvas = document.getElementById("movieCanvas");
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    alert("Your browser could not start the movie animation.");
    return;
  }

  let currentLine = 0;
  let currentScene = "city";
  let previousScene = "city";

  let animationFrame = 0;
  let transition = 0;
  let cameraZoom = 1;
  let cameraTarget = 1;
  let cameraPan = 0;

  let animationRunning = false;
  let movieStarted = false;
  let audioContext = null;
  let musicNodes = [];
  let musicGain = null;

  let decisionOne = null;
  let decisionTwo = null;
  let endingName = "";

  let width = 0;
  let height = 0;
  let particles = [];

  const random = (min, max) =>
    Math.random() * (max - min) + min;

  /* ==========================================
     CANVAS SIZE
  ========================================== */

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    width = canvas.clientWidth;
    height = canvas.clientHeight;

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    createParticles();
  }

  function createParticles() {
    particles = [];

    for (let i = 0; i < 65; i++) {
      particles.push({
        x: random(0, Math.max(width, 1)),
        y: random(0, Math.max(height, 1)),
        speed: random(0.5, 2.5),
        size: random(1, 3),
        alpha: random(0.1, 0.65)
      });
    }
  }

  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  /* ==========================================
     AUDIO
  ========================================== */

  function startAudio() {
    if (audioContext) {
      if (audioContext.state === "suspended") {
        audioContext.resume();
      }
      return;
    }

    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) return;

    audioContext = new AudioContextClass();

    musicGain = audioContext.createGain();
    musicGain.gain.value = 0.025;
    musicGain.connect(audioContext.destination);

    const notes = [55, 82.41];

    notes.forEach((frequency, index) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();

      oscillator.type = index === 0 ? "sine" : "triangle";
      oscillator.frequency.value = frequency;
      gain.gain.value = index === 0 ? 0.55 : 0.2;

      oscillator.connect(gain);
      gain.connect(musicGain);

      oscillator.start();

      musicNodes.push(oscillator);
    });
  }

  function playSound(frequency, duration, volume = 0.12) {
    if (!audioContext) return;

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(
      frequency,
      audioContext.currentTime
    );

    gain.gain.setValueAtTime(
      volume,
      audioContext.currentTime
    );

    gain.gain.exponentialRampToValueAtTime(
      0.001,
      audioContext.currentTime + duration
    );

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
  }

  function stopAudio() {
    musicNodes.forEach(node => {
      try {
        node.stop();
      } catch (error) {}
    });

    musicNodes = [];

    if (audioContext) {
      audioContext.close();
      audioContext = null;
    }
  }

  /* ==========================================
     UPDATE CHECK
  ========================================== */

  async function checkForUpdates() {
    try {
      const response = await fetch(
        "./index.html?updateCheck=" + Date.now(),
        { cache: "no-store" }
      );

      if (!response.ok) return;

      const html = await response.text();

      const match = html.match(
        /<meta\s+name=["']build["']\s+content=["']([^"']+)["']/i
      );

      if (!match) return;

      const publishedBuild = match[1];

      if (publishedBuild === BUILD) {
        sessionStorage.removeItem("darkveil-reloaded");
        return;
      }

      const newer =
        publishedBuild.localeCompare(BUILD, undefined, {
          numeric: true
        }) > 0;

      if (
        newer &&
        sessionStorage.getItem("darkveil-reloaded") !== publishedBuild
      ) {
        sessionStorage.setItem(
          "darkveil-reloaded",
          publishedBuild
        );

        location.reload();
      }
    } catch (error) {
      // The movie can still run if the update check is unavailable.
      console.log("Update check unavailable.");
    }
  }

  /* ==========================================
     STORY
  ========================================== */

  const story = [

    {
      scene: "city",
      speaker: "NARRATOR",
      text: "Blackhaven. A city of towering skyscrapers, endless rain, and secrets buried beneath its streets."
    },

    {
      scene: "city",
      speaker: "NARRATOR",
      text: "Most people know Bailey Madison as the brilliant young CEO of M-Tech Industries. Almost nobody knows what he does after dark."
    },

    {
      scene: "city",
      speaker: "BAILEY MADISON",
      text: "TIMOTHY, how is the energy project looking?"
    },

    {
      scene: "lab",
      speaker: "TIMOTHY",
      text: "All systems are ready, Mr. Madison. Although I would recommend against testing an unknown energy source without additional safety checks."
    },

    {
      scene: "lab",
      speaker: "BAILEY MADISON",
      text: "The calculations are solid. We have been working toward this for years."
    },

    {
      scene: "lab",
      speaker: "NARRATOR",
      text: "Deep beneath the M-Tech facility, Bailey activates an experimental energy device. Something inside the machine begins to respond."
    },

    {
      scene: "lab",
      speaker: "TIMOTHY",
      text: "Mr. Madison, I am detecting an energy reading that does not match any known pattern."
    },

    {
      scene: "awakening",
      speaker: "BAILEY MADISON",
      text: "What is happening? TIMOTHY, shut it down!"
    },

    {
      scene: "awakening",
      speaker: "TIMOTHY",
      text: "Attempting emergency shutdown. Warning. The containment system is failing."
    },

    {
      scene: "awakening",
      speaker: "NARRATOR",
      text: "A burst of strange energy fills the laboratory. When the light fades, the machine is silent. But Bailey is no longer the same."
    },

    {
      scene: "awakening",
      speaker: "BAILEY MADISON",
      text: "My hands... What is this?"
    },

    {
      scene: "awakening",
      speaker: "TIMOTHY",
      text: "Mr. Madison, your body is producing an unusual energy signature. It appears to be connected to the shadows around you."
    },

    {
      scene: "hq",
      speaker: "NARRATOR",
      text: "Over the following weeks, Bailey studies his new abilities inside a secret underground headquarters beneath an abandoned industrial building."
    },

    {
      scene: "hq",
      speaker: "TIMOTHY",
      text: "Your new suit is ready, Mr. Madison. Nanotechnology systems are online."
    },

    {
      scene: "hq",
      speaker: "BAILEY MADISON",
      text: "Activate Darkveil."
    },

    {
      scene: "hq",
      speaker: "TIMOTHY",
      text: "Suit activation complete. Shadow-channeling systems online. Welcome back, Darkveil."
    },

    {
      scene: "hq",
      speaker: "NARRATOR",
      text: "A black suit forms around Bailey. Purple energy lights his emblem and eyes. For the first time, he has a name for the person he is becoming."
    },

    {
      scene: "hq",
      speaker: "NATALIE BROOKS",
      text: "Bailey, you have canceled three meetings, disappeared for days, and stopped answering your phone. Something is going on."
    },

    {
      scene: "hq",
      speaker: "BAILEY MADISON",
      text: "Natalie, there are things I cannot explain yet."
    },

    {
      scene: "hq",
      speaker: "NATALIE BROOKS",
      text: "Then I suppose I will have to figure them out myself."
    },

    {
      scene: "bridge",
      speaker: "TIMOTHY",
      text: "Mr. Madison, an unusual energy signature has appeared near the Violet Crossing. It matches the readings from your experiment."
    },

    {
      scene: "bridge",
      speaker: "THE WRAITH",
      text: "You opened the door, inventor. Now you will learn what was waiting behind it."
    },

    {
      scene: "bridge",
      speaker: "DARKVEIL",
      text: "Who are you?"
    },

    {
      scene: "bridge",
      speaker: "THE WRAITH",
      text: "I am what your world tried to forget."
    },

    {
      scene: "bridge",
      speaker: "TIMOTHY",
      text: "Mr. Madison, I am detecting another emergency. Luke and his friend Sarah are nearby."
    },

    {
      type: "choice",
      id: "first",
      title: "YOUR FIRST DECISION",
      description: "The Wraith is moving toward the city. At the same time, Luke and Sarah are in danger nearby. What should Darkveil do?"
    },

    {
      scene: "bridge",
      speaker: "DARKVEIL",
      text: "You are not getting anywhere near my family."
    },

    {
      scene: "bridge",
      speaker: "THE WRAITH",
      text: "Your family? Interesting. I wonder how long you can keep your secrets from them."
    },

    {
      scene: "hq",
      speaker: "LUKE MADISON",
      text: "Bailey? Is that really you under that mask?"
    },

    {
      scene: "hq",
      speaker: "BAILEY MADISON",
      text: "Luke, I wanted to tell you. I just thought keeping you away from all this would keep you safe."
    },

    {
      scene: "hq",
      speaker: "LUKE MADISON",
      text: "You should have trusted me. I am your brother, Bailey."
    },

    {
      scene: "hq",
      speaker: "NATALIE BROOKS",
      text: "I knew you were hiding something. I did not expect you to be saving the entire city."
    },

    {
      scene: "hq",
      speaker: "BAILEY MADISON",
      text: "I cannot do this alone. I need someone watching the city while I am out there."
    },

    {
      scene: "hq",
      speaker: "NATALIE BROOKS",
      text: "Then I will be your eyes and ears. Call me Overwatch."
    },

    {
      scene: "wraith",
      speaker: "NARRATOR",
      text: "The Wraith returns to the Violet Crossing, growing stronger as the city lights flicker. Darkveil finally discovers something unusual in its energy pattern."
    },

    {
      scene: "wraith",
      speaker: "TIMOTHY",
      text: "I have found a name hidden inside the energy signature. Adrian Blackwood. A brilliant scientist whose identity disappeared from every public record."
    },

    {
      scene: "wraith",
      speaker: "DARKVEIL",
      text: "Adrian Blackwood... You were human once."
    },

    {
      scene: "wraith",
      speaker: "THE WRAITH",
      text: "I had a name. A life. And they took everything from me."
    },

    {
      scene: "wraith",
      speaker: "DARKVEIL",
      text: "I can help you remember. But you have to stop."
    },

    {
      type: "choice",
      id: "second",
      title: "THE FINAL DECISION",
      description: "Darkveil discovers that the Wraith may be defeated by restoring Adrian's memories. But doing so could be unpredictable. What should he choose?"
    }

  ];

  /* ==========================================
     STORY PROGRESSION
  ========================================== */

  function showDialogue(line) {
    if (!line) {
      showCredits();
      return;
    }

    if (line.type === "choice") {
      showChoice(line);
      return;
    }

    previousScene = currentScene;
    currentScene = line.scene;

    if (previousScene !== currentScene) {
      transition = 1;
      cameraZoom = 1.15;
      cameraTarget = 1;
      playSound(180, 0.35, 0.07);
    }

    speakerElement.textContent = line.speaker;
    dialogueElement.textContent = line.text;

    cameraTarget = line.scene === "wraith" ? 1.12 : 1;

    continueButton.style.display = "block";
  }

  function advanceStory() {
    if (!movieStarted) return;

    currentLine++;

    if (currentLine >= story.length) {
      showCredits();
      return;
    }

    showDialogue(story[currentLine]);
  }

  function showChoice(line) {
    choicePanel.style.display = "flex";
    continueButton.style.display = "none";

    choiceTitle.textContent = line.title;
    choiceDescription.textContent = line.description;

    choiceButtons.innerHTML = "";

    if (line.id === "first") {
      addChoice(
        "SAVE LUKE AND SARAH",
        "Protect the people closest to Bailey.",
        () => selectFirstChoice("save")
      );

      addChoice(
        "FOLLOW THE WRAITH",
        "Investigate the strange energy signal.",
        () => selectFirstChoice("follow")
      );
    }

    if (line.id === "second") {
      addChoice(
        "RESTORE ADRIAN'S MEMORIES",
        "Give the person inside the Wraith a chance.",
        () => selectSecondChoice("restore")
      );

      addChoice(
        "CONTAIN THE WRAITH",
        "Protect Blackhaven without risking the memory process.",
        () => selectSecondChoice("contain")
      );
    }
  }

  function addChoice(title, description, callback) {
    const button = document.createElement("button");

    button.className = "choice-button";
    button.textContent = title + " — " + description;

    button.addEventListener("click", callback);

    choiceButtons.appendChild(button);
  }

  function selectFirstChoice(choice) {
    decisionOne = choice;

    choicePanel.style.display = "none";

    if (choice === "save") {
      story.splice(
        currentLine + 1,
        0,
        {
          scene: "bridge",
          speaker: "DARKVEIL",
          text: "Luke! Sarah! Stay behind me. I will get you both somewhere safe."
        },
        {
          scene: "bridge",
          speaker: "LUKE MADISON",
          text: "Bailey? What are you doing here?"
        },
        {
          scene: "bridge",
          speaker: "NARRATOR",
          text: "Darkveil helps Luke and Sarah reach safety. The Wraith escapes before he can investigate its energy signature."
        }
      );
    } else {
      story.splice(
        currentLine + 1,
        0,
        {
          scene: "bridge",
          speaker: "DARKVEIL",
          text: "TIMOTHY, track that energy. I need to know what this thing really is."
        },
        {
          scene: "bridge",
          speaker: "TIMOTHY",
          text: "Understood. I have recorded an unusual energy pattern. However, Luke and Sarah have been moved to safety by emergency services."
        },
        {
          scene: "bridge",
          speaker: "NARRATOR",
          text: "Darkveil discovers a clue about the Wraith, but Luke begins to question why Bailey was nowhere to be found."
        }
      );
    }

    playSound(500, 0.2);
    advanceStory();
  }

  function selectSecondChoice(choice) {
    decisionTwo = choice;

    choicePanel.style.display = "none";

    if (choice === "restore") {
      endingName = "THE FORGOTTEN MAN";

      story.splice(
        currentLine + 1,
        0,
        {
          scene: "wraith",
          speaker: "DARKVEIL",
          text: "Adrian, remember who you were. You do not have to remain trapped in the darkness."
        },
        {
          scene: "wraith",
          speaker: "NARRATOR",
          text: "Darkveil channels his shadow energy into the strange energy pattern. Images of Adrian's forgotten past begin to return."
        },
        {
          scene: "wraith",
          speaker: "ADRIAN BLACKWOOD",
          text: "My name... Adrian. I remember now."
        },
        {
          scene: "wraith",
          speaker: "DARKVEIL",
          text: "It is over, Adrian. You can choose what happens next."
        },
        {
          scene: "ending",
          speaker: "NARRATOR",
          text: "The Wraith's red eyes fade. For the first time in years, Adrian Blackwood is no longer lost in the shadows. Blackhaven has a chance to heal."
        }
      );
    } else {
      endingName = "THE SHADOW REMAINS";

      story.splice(
        currentLine + 1,
        0,
        {
          scene: "wraith",
          speaker: "DARKVEIL",
          text: "I cannot risk the entire city. TIMOTHY, activate the containment field!"
        },
        {
          scene: "wraith",
          speaker: "TIMOTHY",
          text: "Containment field activated. The Wraith's energy is being contained."
        },
        {
          scene: "wraith",
          speaker: "THE WRAITH",
          text: "You cannot keep me here forever, Darkveil."
        },
        {
          scene: "ending",
          speaker: "NARRATOR",
          text: "The city is safe for now. But Adrian Blackwood's memories remain lost. Somewhere beneath Blackhaven, the mystery is far from over."
        }
      );
    }

    playSound(620, 0.4);
    advanceStory();
  }

  /* ==========================================
     MOVIE CONTROLS
  ========================================== */

  function beginMovie() {
    checkForUpdates();

    currentLine = 0;
    currentScene = "city";
    previousScene = "city";

    decisionOne = null;
    decisionTwo = null;
    endingName = "";

    movieStarted = true;

    titleScreen.style.display = "none";
    credits.style.display = "none";
    choicePanel.style.display = "none";
    movieScreen.style.display = "flex";

    startAudio();

    animationRunning = true;

    showDialogue(story[currentLine]);
    playSound(440, 0.35);

    if (!animationFrame) {
      animate();
    }
  }

  function exitMovie() {
    movieStarted = false;
    animationRunning = false;

    movieScreen.style.display = "none";
    choicePanel.style.display = "none";
    credits.style.display = "none";
    titleScreen.style.display = "flex";

    stopAudio();
  }

  function showCredits() {
    movieStarted = false;
    animationRunning = false;

    movieScreen.style.display = "none";
    choicePanel.style.display = "none";
    credits.style.display = "flex";

    const creditText = credits.querySelector("p");

    creditText.innerHTML =
      "THE SHADOWS OF BLACKHAVEN<br><br>" +
      "An Original Interactive Animated Film<br><br>" +
      "Ending: " + endingName + "<br><br>" +
      "Created by You<br><br>" +
      "Thank you for watching.";

    stopAudio();
  }

  beginButton.addEventListener("click", beginMovie);

  continueButton.addEventListener("click", advanceStory);

  exitButton.addEventListener("click", exitMovie);

  restartButton.addEventListener("click", beginMovie);

  aboutButton.addEventListener("click", () => {
    alert(
      "DARKVEIL: THE SHADOWS OF BLACKHAVEN\n\n" +
      "An original interactive superhero mystery.\n\n" +
      "Follow Bailey Madison as he becomes Darkveil, " +
      "discovers the power of shadows, and faces the mysterious Wraith.\n\n" +
      "Your choices will determine the ending."
    );
  });

  /* ==========================================
     ANIMATION HELPERS
  ========================================== */

  function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, height);

    gradient.addColorStop(0, "#080512");
    gradient.addColorStop(0.6, "#19102a");
    gradient.addColorStop(1, "#080611");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  }

  function drawStars(time) {
    for (let i = 0; i < 45; i++) {
      const x = (i * 173) % Math.max(width, 1);
      const y = (i * 97) % Math.max(height * 0.65, 1);

      const flicker = 0.3 + Math.abs(Math.sin(time * 0.001 + i)) * 0.7;

      ctx.fillStyle = `rgba(205,175,255,${flicker})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }

  function drawCity(time) {
    drawBackground();
    drawStars(time);

    // Moon
    ctx.save();

    ctx.shadowColor = "#a75cff";
    ctx.shadowBlur = 45;
    ctx.fillStyle = "#cbb5f1";
    ctx.beginPath();
    ctx.arc(width * 0.78, height * 0.22, 42, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // City buildings
    const buildingCount = 13;
    const buildingWidth = width / buildingCount;

    for (let i = 0; i < buildingCount; i++) {
      const buildingHeight =
        height * (0.25 + ((i * 37) % 35) / 100);

      const x = i * buildingWidth;
      const y = height - buildingHeight;

      ctx.fillStyle = i % 2 === 0 ? "#090714" : "#120c20";

      ctx.fillRect(
        x,
        y,
        buildingWidth + 2,
        buildingHeight
      );

      for (let row = 0; row < 7; row++) {
        for (let col = 0; col < 3; col++) {
          if ((row + col + i) % 3 === 0) continue;

          ctx.fillStyle = "#7f45bb";

          ctx.globalAlpha = 0.2 + Math.abs(
            Math.sin(time * 0.001 + i + row)
          ) * 0.35;

          ctx.fillRect(
            x + 9 + col * 17,
            y + 15 + row * 24,
            7,
            10
          );
        }
      }
    }

    ctx.globalAlpha = 1;

    // Violet Crossing
    ctx.strokeStyle = "#a75cff";
    ctx.lineWidth = 3;
    ctx.shadowColor = "#a75cff";
    ctx.shadowBlur = 15;

    ctx.beginPath();
    ctx.moveTo(width * 0.05, height * 0.7);
    ctx.lineTo(width * 0.95, height * 0.7);
    ctx.stroke();

    ctx.shadowBlur = 0;

    // Bridge towers
    [0.25, 0.75].forEach(position => {
      const x = width * position;

      ctx.strokeStyle = "#9b5be0";
      ctx.lineWidth = 3;

      ctx.beginPath();
      ctx.moveTo(x, height * 0.35);
      ctx.lineTo(x, height * 0.7);
      ctx.stroke();

      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(x, height * 0.35 + i * 25);
        ctx.lineTo(x - 55, height * 0.7);
        ctx.stroke();
      }
    });
  }

  function drawLaboratory(time) {
    drawBackground();

    // Floor
    ctx.fillStyle = "#11101d";
    ctx.fillRect(0, height * 0.7, width, height * 0.3);

    // Wall lights
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = "#4b2c70";
      ctx.fillRect(i * width / 6, height * 0.15, 3, height * 0.5);
    }

    // Central energy machine
    const pulse = 1 + Math.sin(time * 0.003) * 0.08;

    ctx.save();
    ctx.translate(width * 0.55, height * 0.48);
    ctx.scale(pulse, pulse);

    ctx.shadowColor = "#a75cff";
    ctx.shadowBlur = 35;

    ctx.strokeStyle = "#b879ff";
    ctx.lineWidth = 5;

    ctx.beginPath();
    ctx.arc(0, 0, 65, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#6b32a7";
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Equipment
    ctx.fillStyle = "#242034";
    ctx.fillRect(width * 0.08, height * 0.42, 100, 140);
    ctx.fillRect(width * 0.78, height * 0.4, 120, 160);

    ctx.fillStyle = "#a75cff";
    ctx.fillRect(width * 0.1, height * 0.46, 60, 5);
    ctx.fillRect(width * 0.8, height * 0.44, 70, 5);

    drawCharacter(width * 0.3, height * 0.72, 0.85, "bailey", time);
  }

  function drawAwakening(time) {
    drawBackground();

    const pulse = 40 + Math.sin(time * 0.004) * 12;

    ctx.save();

    ctx.shadowColor = "#a75cff";
    ctx.shadowBlur = 50;
    ctx.fillStyle = "rgba(151, 76, 255, 0.55)";

    ctx.beginPath();
    ctx.arc(width * 0.5, height * 0.42, pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Energy rays
    for (let i = 0; i < 12; i++) {
      const angle = time * 0.0005 + i * Math.PI / 6;

      ctx.strokeStyle = "rgba(175, 110, 255, 0.5)";
      ctx.lineWidth = 3;

      ctx.beginPath();
      ctx.moveTo(width * 0.5, height * 0.42);

      ctx.lineTo(
        width * 0.5 + Math.cos(angle) * 140,
        height * 0.42 + Math.sin(angle) * 140
      );

      ctx.stroke();
    }

    drawCharacter(width * 0.5, height * 0.78, 1.1, "bailey", time);
  }

  function drawHeadquarters(time) {
    drawBackground();

    // Holographic displays
    for (let i = 0; i < 3; i++) {
      const x = width * (0.16 + i * 0.29);

      ctx.fillStyle = "rgba(93, 39, 150, 0.25)";
      ctx.fillRect(x, height * 0.2, 150, 100);

      ctx.strokeStyle = "#a75cff";
      ctx.lineWidth = 2;
      ctx.strokeRect(x, height * 0.2, 150, 100);

      ctx.fillStyle = "#d0a6ff";

      for (let j = 0; j < 4; j++) {
        ctx.fillRect(
          x + 15,
          height * 0.23 + j * 19,
          random(30, 110),
          3
        );
      }
    }

    // Floor
    ctx.fillStyle = "#100d1c";
    ctx.fillRect(0, height * 0.77, width, height * 0.23);

    // Suit chamber
    ctx.strokeStyle = "#9e55dd";
    ctx.lineWidth = 3;
    ctx.strokeRect(width * 0.4, height * 0.36, 140, 190);

    ctx.fillStyle = "rgba(130, 64, 205, 0.12)";
    ctx.fillRect(width * 0.4, height * 0.36, 140, 190);

    drawCharacter(width * 0.47, height * 0.77, 0.9, "darkveil", time);
  }

  function drawBridge(time) {
    drawCity(time);

    // Foreground bridge deck
    ctx.fillStyle = "#100c1b";
    ctx.fillRect(0, height * 0.72, width, height * 0.28);

    ctx.strokeStyle = "#a75cff";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, height * 0.72);
    ctx.lineTo(width, height * 0.72);
    ctx.stroke();

    drawCharacter(width * 0.28, height * 0.85, 1.1, "darkveil", time);

    // Distant figures
    drawCharacter(width * 0.78, height * 0.86, 0.55, "person", time);

    drawWraith(width * 0.75, height * 0.55, time);
  }

  function drawWraithScene(time) {
    drawBackground();

    // Shadow atmosphere
    const gradient = ctx.createRadialGradient(
      width * 0.72,
      height * 0.5,
      15,
      width * 0.72,
      height * 0.5,
      width * 0.65
    );

    gradient.addColorStop(0, "#301044");
    gradient.addColorStop(1, "#05040b");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    drawCharacter(width * 0.25, height * 0.83, 1.2, "darkveil", time);
    drawWraith(width * 0.72, height * 0.58, time);
  }

  function drawEnding(time) {
    drawBackground();

    ctx.fillStyle = "rgba(119, 65, 166, 0.14)";
    ctx.fillRect(0, height * 0.6, width, height * 0.4);

    drawCity(time);

    drawCharacter(width * 0.5, height * 0.85, 1.25, "darkveil", time);

    ctx.textAlign = "center";
    ctx.fillStyle = "#d5b6ff";
    ctx.font = "bold 22px Arial";

    ctx.shadowColor = "#9e55dd";
    ctx.shadowBlur = 20;

    ctx.fillText(
      endingName || "DARKVEIL",
      width / 2,
      height * 0.22
    );

    ctx.shadowBlur = 0;
  }

  /* ==========================================
     CHARACTER DRAWING
  ========================================== */

  function drawCharacter(x, y, scale, type, time) {
    ctx.save();

    ctx.translate(x, y);
    ctx.scale(scale, scale);

    const isHero = type === "darkveil";
    const bodyColor = isHero ? "#090910" : "#181320";

    // Shadow
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.beginPath();
    ctx.ellipse(0, 5, 33, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Legs
    ctx.fillStyle = bodyColor;

    ctx.fillRect(-18, -45, 14, 48);
    ctx.fillRect(5, -45, 14, 48);

    // Body
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.moveTo(-25, -115);
    ctx.lineTo(25, -115);
    ctx.lineTo(31, -48);
    ctx.lineTo(-31, -48);
    ctx.closePath();
    ctx.fill();

    // Arms
    ctx.strokeStyle = bodyColor;
    ctx.lineWidth = 13;
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(-22, -105);
    ctx.lineTo(-38, -60);
    ctx.moveTo(22, -105);
    ctx.lineTo(38, -60);
    ctx.stroke();

    // Head
    ctx.fillStyle = isHero ? "#08080e" : "#b98768";
    ctx.beginPath();
    ctx.arc(0, -135, 19, 0, Math.PI * 2);
    ctx.fill();

    if (isHero) {
      // Darkveil mask
      ctx.fillStyle = "#100b1b";
      ctx.fillRect(-18, -145, 36, 17);

      // Purple eyes
      ctx.shadowColor = "#b66aff";
      ctx.shadowBlur = 12;
      ctx.fillStyle = "#d8aaff";

      ctx.fillRect(-12, -137, 8, 3);
      ctx.fillRect(4, -137, 8, 3);

      ctx.shadowBlur = 0;

      // Crescent emblem
      ctx.strokeStyle = "#b66aff";
      ctx.lineWidth = 3;

      ctx.beginPath();
      ctx.arc(0, -95, 9, -1.1, 1.1);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(5, -95, 8, -1.1, 1.1);
      ctx.stroke();

      // Energy around arms
      ctx.strokeStyle = "rgba(169, 91, 255, 0.75)";
      ctx.lineWidth = 3;

      ctx.beginPath();
      ctx.moveTo(-38, -60);
      ctx.lineTo(-48, -45);
      ctx.moveTo(38, -60);
      ctx.lineTo(48, -45);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawWraith(x, y, time) {
    ctx.save();

    ctx.translate(x, y);

    const pulse = 1 + Math.sin(time * 0.003) * 0.08;

    ctx.scale(pulse, pulse);

    // Shadow body
    ctx.shadowColor = "#4c155d";
    ctx.shadowBlur = 45;

    const gradient = ctx.createRadialGradient(
      0, -80, 5,
      0, -80, 90
    );

    gradient.addColorStop(0, "#35203e");
    gradient.addColorStop(0.55, "#140d1d");
    gradient.addColorStop(1, "rgba(5,4,11,0)");

    ctx.fillStyle = gradient;

    ctx.beginPath();
    ctx.ellipse(0, -75, 65, 100, 0, 0, Math.PI * 2);
    ctx.fill();

    // Moving shadow extensions
    ctx.strokeStyle = "#24112f";
    ctx.lineWidth = 13;
    ctx.lineCap = "round";

    for (let i = 0; i < 4; i++) {
      const sway = Math.sin(time * 0.002 + i) * 20;

      ctx.beginPath();
      ctx.moveTo((i - 1.5) * 20, -70);
      ctx.quadraticCurveTo(
        sway + i * 18,
        -140,
        sway + (i - 1.5) * 45,
        -190
      );
      ctx.stroke();
    }

    // Red eyes
    ctx.shadowColor = "#ff2020";
    ctx.shadowBlur = 22;
    ctx.fillStyle = "#ff3030";

    ctx.fillRect(-24, -108, 14, 5);
    ctx.fillRect(10, -108, 14, 5);

    ctx.restore();
  }

  /* ==========================================
     PARTICLES AND RAIN
  ========================================== */

  function drawParticles() {
    particles.forEach(particle => {
      particle.y += particle.speed;
      particle.x -= 0.4;

      if (particle.y > height) {
        particle.y = -5;
        particle.x = random(0, width);
      }

      if (particle.x < 0) {
        particle.x = width;
      }

      ctx.fillStyle =
        `rgba(183, 140, 255, ${particle.alpha})`;

      ctx.fillRect(
        particle.x,
        particle.y,
        particle.size,
        particle.size
      );
    });
  }

  function drawRain() {
    ctx.strokeStyle = "rgba(190, 175, 220, 0.18)";
    ctx.lineWidth = 1;

    for (let i = 0; i < 45; i++) {
      const x = (i * 83 + animationFrame * 1.5) % width;
      const y = (i * 47 + animationFrame * 4) % height;

      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 7, y + 18);
      ctx.stroke();
    }
  }

  /* ==========================================
     CAMERA AND SCENE RENDERING
  ========================================== */

  function renderScene(time) {
    ctx.clearRect(0, 0, width, height);

    cameraZoom += (cameraTarget - cameraZoom) * 0.025;
    cameraPan = Math.sin(time * 0.0005) * 9;

    ctx.save();

    ctx.translate(width / 2 + cameraPan, height / 2);
    ctx.scale(cameraZoom, cameraZoom);
    ctx.translate(-width / 2, -height / 2);

    switch (currentScene) {
      case "city":
        drawCity(time);
        drawCharacter(width * 0.5, height * 0.86, 1, "darkveil", time);
        break;

      case "lab":
        drawLaboratory(time);
        break;

      case "awakening":
        drawAwakening(time);
        break;

      case "hq":
        drawHeadquarters(time);
        break;

      case "bridge":
        drawBridge(time);
        break;

      case "wraith":
        drawWraithScene(time);
        break;

      case "ending":
        drawEnding(time);
        break;

      default:
        drawCity(time);
    }

    drawRain();
    drawParticles();

    ctx.restore();

    // Smooth scene transition
    if (transition > 0) {
      ctx.fillStyle = `rgba(0, 0, 0, ${transition})`;
      ctx.fillRect(0, 0, width, height);

      transition -= 0.012;

      if (transition < 0) {
        transition = 0;
      }
    }
  }

  function animate(time = 0) {
    if (!animationRunning) {
      animationFrame = 0;
      return;
    }

    renderScene(time);

    animationFrame = requestAnimationFrame(animate);
  }

  /* ==========================================
     STARTUP
  ========================================== */

  checkForUpdates();

})();
