document.addEventListener("DOMContentLoaded", () => {
  const characterData = {
    bailey: {
      name: "Bailey Madison",
      codename: "DARKVEIL",
      age: "20",
      role: "Protagonist / CEO of M-Tech Industries",
      powers: "Shadow Manipulation & Extraordinary Genius-Level Intelligence",
      gear: "Nanotechnology & lightweight armored suit, glowing purple eyes, Crescent Shadow emblem, shadow-channeling gloves, TIMOTHY HUD mask, Shadowbike, Shadow GT, Nightwing.",
      bio: "Orphaned after a family tragedy that fractured his relationship with his younger brother Luke, Bailey built M-Tech Industries into a global tech giant while secretly operating beneath Blackhaven from a three-floor underground headquarters."
    },
    timothy: {
      name: "TIMOTHY",
      codename: "Tactical AI Interface",
      age: "AI Construct",
      role: "Personal AI & HQ Operations Controller",
      powers: "Citywide surveillance control, threat analysis, HUD telemetry, vehicle autopilot",
      gear: "Blue-purple holographic projection interface (no physical body).",
      bio: "Created by Bailey Madison, TIMOTHY speaks with a calm, witty American male voice and addresses Bailey as 'Mr. Madison.' He manages all three underground HQ floors and communicates through Darkveil's mask."
    },
    natalie: {
      name: "Natalie Brooks",
      codename: "OVERWATCH",
      age: "22",
      role: "Executive Assistant / Mission Coordinator",
      powers: "Tactical intelligence, logistics, investigative deduction",
      gear: "HQ Command Console & encrypted comms link",
      bio: "Hired six months ago as Bailey's sharp-tongued personal assistant, Natalie notices his strange disappearances, deduces his secret identity on her own, and steps up as Darkveil's tactical mission coordinator."
    },
    luke: {
      name: "Luke Madison",
      codename: "Civilian",
      age: "16",
      role: "Bailey's Younger Brother",
      powers: "None",
      gear: "None",
      bio: "Still carrying the grief of losing both parents, Luke has grown distant from his older brother Bailey. Unaware that Bailey is Darkveil, Luke is pulled directly into the crossfire of The Wraith's citywide trap."
    },
    damian: {
      name: "Damian Vance",
      codename: "THE WRAITH",
      age: "20",
      role: "Primary Antagonist",
      powers: "None (Purely Black-Market Tech & Tactical Combat)",
      gear: "Tattered dark-gray & black hooded cloak over stolen tactical armor, energy blades, disruptor grenades, stolen experimental prototypes.",
      bio: "Bailey's former childhood best friend who vanished after the Madison family tragedy. Driven by resentment over Bailey's survival and billionaire status, Damian orchestrates a citywide crisis in Blackhaven to make Bailey relive the past—unaware that Darkveil is his old friend."
    }
  };

  const timothyQuotes = [
    "\"Suit deployment complete, Mr. Madison. Darkveil systems are online.\"",
    "\"Mr. Madison, I'm detecting an unusual energy signature near The Violet Crossing.\"",
    "\"About two blocks east. And, if I may suggest, perhaps we avoid destroying another building tonight.\"",
    "\"Welcome back, Mr. Madison. Your private access tunnel from M-Tech Tower is secure.\"",
    "\"Warning: Disruptor frequencies detected. The Wraith is using stolen black-market prototypes.\"",
    "\"Miss Brooks has rescheduled your 9:00 AM board meeting. Again. She is growing suspicious, sir.\""
  ];

  let quoteIndex = 0;
  let nightVisionActive = false;
  let shadowCharge = 78;

  const hudScreen = document.getElementById("hud-display");
  const hudStatusText = document.getElementById("hud-status");
  const shadowEnergyBar = document.getElementById("shadow-energy-fill");
  const shadowEnergyLabel = document.getElementById("shadow-energy-text");
  const timothySubtitle = document.getElementById("timothy-dialogue");

  function updateTimothyQuote(index) {
    if (!timothySubtitle) return;
    timothySubtitle.style.opacity = 0;
    setTimeout(() => {
      timothySubtitle.textContent = timothyQuotes[index];
      timothySubtitle.style.opacity = 1;
    }, 150);
  }

  document.getElementById("btn-deploy-suit").addEventListener("click", () => {
    hudScreen.classList.toggle("suit-active");
    hudStatusText.textContent = "NANOTECH SUIT: ONLINE // CRESCENT EMBLEM CHARGED";
    updateTimothyQuote(0);
  });

  document.getElementById("btn-night-vision").addEventListener("click", () => {
    nightVisionActive = !nightVisionActive;
    document.body.classList.toggle("violet-night-vision", nightVisionActive);
    hudStatusText.textContent = nightVisionActive
      ? "OPTICS: VIOLET NIGHT VISION ENGAGED"
      : "OPTICS: STANDARD TACTICAL HUD";
  });

  document.getElementById("btn-channel-shadow").addEventListener("click", () => {
    shadowCharge = shadowCharge >= 100 ? 45 : Math.min(100, shadowCharge + 15);
    shadowEnergyBar.style.width = shadowCharge + "%";
    shadowEnergyLabel.textContent = shadowCharge + "%";
    hudStatusText.textContent = "SHADOW GLOVES: OUTPUT AT " + shadowCharge + "%";
  });

  document.getElementById("btn-scan-sector").addEventListener("click", () => {
    hudStatusText.textContent = "SCANNING BLACKHAVEN... HOSTILE SIGNATURE LOCKED: THE WRAITH";
    updateTimothyQuote(4);
  });

  document.getElementById("btn-timothy-comms").addEventListener("click", () => {
    quoteIndex = (quoteIndex + 1) % timothyQuotes.length;
    updateTimothyQuote(quoteIndex);
  });

  // Filter Characters
  const filterButtons = document.querySelectorAll("[data-filter]");
  const characterCards = document.querySelectorAll("[data-alignment]");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-filter");
      filterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      characterCards.forEach((card) => {
        const alignment = card.getAttribute("data-alignment");
        card.style.display = (filter === "all" || alignment === filter) ? "block" : "none";
      });
    });
  });

  // Modal Viewer
  const modal = document.getElementById("character-modal");
  const modalClose = document.getElementById("modal-close");

  document.querySelectorAll("[data-character]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const data = characterData[trigger.getAttribute("data-character")];
      if (!data) return;

      document.getElementById("modal-codename").textContent = data.codename;
      document.getElementById("modal-name").textContent = data.name + " (Age: " + data.age + ")";
      document.getElementById("modal-role").textContent = data.role;
      document.getElementById("modal-powers").textContent = data.powers;
      document.getElementById("modal-gear").textContent = data.gear;
      document.getElementById("modal-bio").textContent = data.bio;
      modal.classList.add("open");
    });
  });

  modalClose.addEventListener("click", () => modal.classList.remove("open"));
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.remove("open");
  });

  // Vehicle Tabs
  const vehicleTabs = document.querySelectorAll("[data-vehicle]");
  const vehiclePanels = document.querySelectorAll("[data-vehicle-panel]");

  vehicleTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.getAttribute("data-vehicle");
      vehicleTabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");

      vehiclePanels.forEach((panel) => {
        panel.style.display = panel.getAttribute("data-vehicle-panel") === target ? "block" : "none";
      });
    });
  });
});
