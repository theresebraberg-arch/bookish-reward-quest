const storageKey = "bookish_reward_quest_deluxe_state";
let data = null;

let state = {
  selectedCategory: "Reading",
  currentChallenge: "",
  currentReward: "",
  currentDifficulty: "easy",
  completed: 0,
  streak: 0,
  superCount: 0,
  history: []
};

function loadState() {
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      state = { ...state, ...JSON.parse(saved) };
    }
  } catch (e) {}
}

function saveState() {
  localStorage.setItem(storageKey, JSON.stringify(state));
}

function pick(arr, exclude = null) {
  if (!arr || !arr.length) return "";
  if (arr.length === 1) return arr[0];
  let item = arr[Math.floor(Math.random() * arr.length)];
  while (item === exclude) {
    item = arr[Math.floor(Math.random() * arr.length)];
  }
  return item;
}

function getBadge() {
  let earned = data.badges[0].name;
  for (const badge of data.badges) {
    if (state.completed >= badge.threshold) earned = badge.name;
  }
  return earned;
}

function getLevel() {
  return Math.floor(state.completed / 3) + 1;
}

function difficultyLabel(diff) {
  if (diff === "easy") return "Easy";
  if (diff === "medium") return "Medium";
  if (diff === "hard") return "Hard";
  return "Super";
}

function el(id) {
  return document.getElementById(id);
}

function renderCategories() {
  const categoryButtons = el("categoryButtons");
  categoryButtons.innerHTML = "";
  Object.keys(data.challenges).forEach(category => {
    const btn = document.createElement("button");
    btn.className = "pill" + (state.selectedCategory === category ? " active" : "");
    btn.textContent = category;
    btn.onclick = () => {
      state.selectedCategory = category;
      saveState();
      render();
    };
    categoryButtons.appendChild(btn);
  });
}

function renderHistory() {
  const historyList = el("historyList");
  if (!state.history.length) {
    historyList.innerHTML = '<p class="empty">Inga klarade utmaningar ännu — din questlogg väntar ✨</p>';
    return;
  }

  historyList.innerHTML = "";
  state.history.forEach(item => {
    const div = document.createElement("div");
    div.className = "history-item";
    div.innerHTML = `
      <div class="history-meta">
        <span class="tag">${item.category}</span>
        <span class="difficulty ${item.difficulty}">${difficultyLabel(item.difficulty)}</span>
      </div>
      <p><strong>${item.challenge}</strong></p>
      <p style="color:#7d7188;">Belöning: ${item.reward}</p>
    `;
    historyList.appendChild(div);
  });
}

function render() {
  if (!data) return;

  renderCategories();

  el("categoryTag").textContent = "Kategori: " + state.selectedCategory;
  el("streakTag").textContent = "Streak: " + state.streak;

  const difficultyTag = el("difficultyTag");
  difficultyTag.textContent = "Svårighet: " + difficultyLabel(state.currentDifficulty);
  difficultyTag.className = "difficulty " + state.currentDifficulty;

  el("challengeText").textContent =
    state.currentChallenge || "Tryck på någon knapp för att få din första utmaning ✨";

  const rewardBox = el("rewardBox");
  if (state.currentReward) {
    rewardBox.classList.add("show");
    rewardBox.classList.toggle("super-glow", state.currentDifficulty === "super");
    el("rewardText").textContent = state.currentReward;
  } else {
    rewardBox.classList.remove("show");
    rewardBox.classList.remove("super-glow");
    el("rewardText").textContent = "";
  }

  el("levelValue").textContent = getLevel();
  el("completedValue").textContent = state.completed;
  el("badgeValue").textContent = getBadge();
  el("superCountValue").textContent = state.superCount;

  const progressCount = state.completed % 3;
  el("progressText").textContent = progressCount + " / 3";
  el("progressBar").style.width = ((progressCount / 3) * 100) + "%";

  renderHistory();
}

function generateNormalChallenge() {
  const diff = Math.random() < 0.6 ? "easy" : "medium";
  const pool = data.challenges[state.selectedCategory][diff];
  state.currentDifficulty = diff;
  state.currentChallenge = pick(pool, state.currentChallenge);
  state.currentReward = "";
  saveState();
  render();
}

function generateSuperChallenge() {
  const diff = Math.random() < 0.7 ? "hard" : "super";
  const pool = data.challenges[state.selectedCategory][diff];
  state.currentDifficulty = diff;
  state.currentChallenge = pick(pool, state.currentChallenge);
  state.currentReward = "";
  saveState();
  render();
}

function completeChallenge() {
  if (!state.currentChallenge) {
    alert("Slumpa en utmaning först ✨");
    return;
  }

  const reward = pick(data.rewards[state.currentDifficulty], state.currentReward);
  state.currentReward = reward;
  state.completed += 1;
  state.streak += 1;

  if (state.currentDifficulty === "super") {
    state.superCount += 1;
  }

  state.history.unshift({
    category: state.selectedCategory,
    difficulty: state.currentDifficulty,
    challenge: state.currentChallenge,
    reward
  });

  state.history = state.history.slice(0, 8);
  saveState();
  render();
}

function resetGame() {
  const ok = confirm("Vill du börja om och nollställa allt?");
  if (!ok) return;

  state = {
    selectedCategory: "Reading",
    currentChallenge: "",
    currentReward: "",
    currentDifficulty: "easy",
    completed: 0,
    streak: 0,
    superCount: 0,
    history: []
  };

  saveState();
  render();
}

async function init() {
  const response = await fetch("data.json");
  data = await response.json();

  loadState();

  el("generateBtn").onclick = generateNormalChallenge;
  el("superBtn").onclick = generateSuperChallenge;
  el("completeBtn").onclick = completeChallenge;
  el("resetBtn").onclick = resetGame;

  render();
}

init();
