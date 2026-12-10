
const CURRENT_BUILD = "2026-12-10.1";

const panel = document.getElementById("infoPanel");
const panelTitle = document.getElementById("panelTitle");
const panelText = document.getElementById("panelText");

const startButton = document.getElementById("startButton");
const characterButton = document.getElementById("characterButton");
const worldButton = document.getElementById("worldButton");
const closeButton = document.getElementById("closeButton");

// Compare date-based build versions.
function compareBuilds(a, b) {
  const parse = value => {
    const parts = value.split(".");
    return [
      parts[0],
      Number(parts[1] || 0)
    ];
  };

  const first = parse(a);
  const second = parse(b);

  if (first[0] !== second[0]) {
    return first[0] > second[0] ? 1 : -1;
  }

  return Math.sign(first[1] - second[1]);
}

// Check the published website for a newer version.
async function checkForUpdates() {
  try {
    const url = new URL("index.html", window.location.href);

    url.searchParams.set("buildcheck", Date.now());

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

    if (compareBuilds(publishedBuild, CURRENT_BUILD) > 0) {
      const reloadKey = "darkveil-reloaded-" + publishedBuild;

      if (!sessionStorage.getItem(reloadKey)) {
        sessionStorage.setItem(reloadKey, "true");

        window.location.reload();
        return true;
      }
    }

    return false;

  } catch (error) {
    console.log("Update check unavailable:", error);
    return false;
  }
}

// Display information panels.
function showPanel(title, message) {
  panelTitle.textContent = title;
  panelText.textContent = message;
  panel.style.display = "flex";
}

function closePanel() {
  panel.style.display = "none";
}

// Movie button: actual scenes will be added after approval.
async function startMovie() {
  const updateFound = await checkForUpdates();

  if (updateFound) return;

  showPanel(
    "MOVIE IN DEVELOPMENT",
    "The Darkveil movie is currently being developed. The character design and story must receive teacher approval before movie production begins."
  );
}

// Character information.
function showCharacters() {
  showPanel(
    "THE CHARACTERS",
    "DARKVEIL / BAILEY MADISON: A 20-year-old genius inventor with shadow manipulation powers. TIMOTHY: Bailey's intelligent AI assistant. OVERWATCH / NATALIE BROOKS: Mission coordinator. LUKE MADISON: Bailey's younger brother. THE WRAITH / ADRIAN BLACKWOOD: A mysterious living shadow entity."
  );
}

// World information.
function showWorld() {
  showPanel(
    "BLACKHAVEN",
    "A dark fictional city combining modern and futuristic technology. Its most recognizable landmark is The Violet Crossing, a massive bridge illuminated by purple lights. Hidden beneath an abandoned industrial building is Darkveil's underground headquarters."
  );
}

// Connect buttons.
startButton.addEventListener("click", startMovie);

characterButton.addEventListener("click", showCharacters);

worldButton.addEventListener("click", showWorld);

closeButton.addEventListener("click", closePanel);

// Check once when the website loads.
// No periodic checks are performed.
checkForUpdates();
