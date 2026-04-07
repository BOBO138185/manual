const presetButtons = document.getElementById("presetButtons");
const player = document.getElementById("player");
const nowPlayingName = document.getElementById("nowPlayingName");
const errorBox = document.getElementById("errorBox");

const PRESETS = [
  { label: "①", file: "清掃マニュアル_エニシオ名駅_階段_①.mp4" },
  { label: "②", file: "清掃マニュアル_エニシオ名駅_階段_②.mp4" },
  { label: "③", file: "清掃マニュアル_エニシオ名駅_階段_③.mp4" },
  { label: "④", file: "清掃マニュアル_エニシオ名駅_階段_④.mp4" },
  { label: "⑤", file: "清掃マニュアル_エニシオ名駅_階段_⑤.mp4" },
  { label: "⑥", file: "清掃マニュアル_エニシオ名駅_階段_⑥.mp4" }
];

/** @type {string | null} */
let currentObjectUrl = null;

function showError(message) {
  errorBox.hidden = !message;
  errorBox.textContent = message || "";
}

function clearPlayer() {
  if (currentObjectUrl) {
    URL.revokeObjectURL(currentObjectUrl);
    currentObjectUrl = null;
  }
  player.removeAttribute("src");
  player.load();
  nowPlayingName.textContent = "-";
}

function playSrc(name, encodedPath) {
  if (currentObjectUrl) {
    URL.revokeObjectURL(currentObjectUrl);
    currentObjectUrl = null;
  }
  player.src = encodedPath;
  player.load();
  nowPlayingName.textContent = name;
  showError("");
}

function syncActive(activeFile) {
  const btns = presetButtons.querySelectorAll("button[data-file]");
  for (const b of btns) {
    b.classList.toggle("active", b.dataset.file === activeFile);
  }
}

function renderPresetButtons() {
  presetButtons.replaceChildren();
  for (const { label, file } of PRESETS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.dataset.file = file;
    btn.textContent = label;
    btn.title = file;
    btn.addEventListener("click", () => {
      const src = `../mp4/${encodeURIComponent(file)}`;
      playSrc(file, src);
      syncActive(file);
    });
    presetButtons.appendChild(btn);
  }
}

player.addEventListener("error", () => {
  showError("この動画を再生できませんでした。");
});

renderPresetButtons();
