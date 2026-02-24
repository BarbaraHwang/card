(function () {
  const STORAGE_KEY = "ppung-gostop";
  const ROUNDS = 6;
  const MAX_PLAYERS = 6;

  const state = {
    started: false,
    playerCount: 4,
    names: [],
    scores: [],
    currentRound: 0,
    prizes: [],
  };

  const els = {
    startScreen: document.getElementById("startScreen"),
    gameScreen: document.getElementById("gameScreen"),
    app: document.getElementById("app"),
    playerCountSelect: document.getElementById("playerCountSelect"),
    btnStart: document.getElementById("btnStart"),
    playersGrid: document.getElementById("playersGrid"),
    playerNames: document.querySelectorAll(".player-name"),
    scoresTheadRow: document.getElementById("scoresTheadRow"),
    scoresTfootRow: document.getElementById("scoresTfootRow"),
    scoresBody: document.getElementById("scoresBody"),
    btnPrev: document.getElementById("btnPrev"),
    btnNext: document.getElementById("btnNext"),
    currentRound: document.getElementById("currentRound"),
    rankList: document.getElementById("rankList"),
    winnerAnnounce: document.getElementById("winnerAnnounce"),
    gameOverWrap: document.getElementById("gameOverWrap"),
    btnAgain: document.getElementById("btnAgain"),
    btnBackToStart: document.getElementById("btnBackToStart"),
    prizeInputs: [
      document.getElementById("prize0"),
      document.getElementById("prize1"),
      document.getElementById("prize2"),
      document.getElementById("prize3"),
      document.getElementById("prize4"),
      document.getElementById("prize5"),
    ],
    btnResetScores: document.getElementById("btnResetScores"),
  };

  let thPlayers = [];
  let totalCells = [];

  function getN() {
    return state.playerCount;
  }

  function formatPrize(n) {
    if (n === 0) return "";
    const num = Number(n);
    const formatted = Math.abs(num).toLocaleString();
    return num < 0 ? " -" + formatted + "원" : " +" + formatted + "원";
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      state.started = !!data.started;
      const count = Math.min(MAX_PLAYERS, Math.max(2, parseInt(data.playerCount, 10) || 4));
      state.playerCount = count;
      if (Array.isArray(data.names) && data.names.length >= 1) {
        const loaded = data.names.map(String).slice(0, count);
        state.names = [...loaded];
        while (state.names.length < count) state.names.push("");
      }
      if (Array.isArray(data.scores) && data.scores.length === ROUNDS) {
        state.scores = data.scores.slice(0, ROUNDS).map((row) =>
          Array.isArray(row)
            ? row.map((n) => parseInt(n, 10) || 0).slice(0, count)
            : Array(count).fill(0)
        );
        state.scores.forEach((row) => {
          while (row.length < count) row.push(0);
        });
      } else {
        state.scores = [];
      }
      if (
        typeof data.currentRound === "number" &&
        data.currentRound >= 0 &&
        data.currentRound < ROUNDS
      )
        state.currentRound = data.currentRound;
      if (Array.isArray(data.prizes) && data.prizes.length >= 1) {
        const loaded = data.prizes.slice(0, count).map((n) => parseInt(n, 10) || 0);
        state.prizes = [...loaded];
        while (state.prizes.length < count) state.prizes.push(0);
      }
    } catch (_) {}
  }

  function save() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          started: state.started,
          playerCount: state.playerCount,
          names: state.names,
          scores: state.scores,
          currentRound: state.currentRound,
          prizes: state.prizes,
        })
      );
    } catch (_) {}
  }

  function ensureStateSize(count) {
    const n = count;
    while (state.names.length < n) state.names.push("");
    state.names = state.names.slice(0, n);
    while (state.prizes.length < n) state.prizes.push(0);
    state.prizes = state.prizes.slice(0, n);
    // 기존 행 유지, 6판(ROUNDS)개로 맞추고 부족하면 0으로 채움
    const rows = state.scores.slice(0, ROUNDS).map((row) => {
      const r = Array.isArray(row) ? row.slice(0, n) : [];
      while (r.length < n) r.push(0);
      return r;
    });
    while (rows.length < ROUNDS) {
      rows.push(Array(n).fill(0));
    }
    state.scores = rows;
  }

  function buildTableHeaderFooter(count) {
    if (!els.scoresTheadRow || !els.scoresTfootRow) return;
    const n = count;
    let theadHtml = '<th class="col-round">판</th>';
    for (let i = 0; i < n; i++)
      theadHtml += `<th class="col-player" id="thP${i}">플레이어${i + 1}</th>`;
    els.scoresTheadRow.innerHTML = theadHtml;

    let tfootHtml = "<th>합계</th>";
    for (let i = 0; i < n; i++)
      tfootHtml += `<td class="total-cell" id="total${i}">0</td>`;
    els.scoresTfootRow.innerHTML = tfootHtml;

    thPlayers = Array.from({ length: n }, (_, i) => document.getElementById("thP" + i));
    totalCells = Array.from({ length: n }, (_, i) => document.getElementById("total" + i));
  }

  function bindInputs() {
    const n = getN();
    state.names.forEach((name, i) => {
      const input = els.playerNames[i];
      if (!input) return;
      input.value = name;
      input.removeEventListener("input", input._onInput);
      input._onInput = () => {
        state.names[i] = input.value.trim().slice(0, 8);
        syncHeaderNames();
        save();
      };
      input.addEventListener("input", input._onInput);
    });
    syncHeaderNames();
    state.prizes.forEach((val, i) => {
      const input = els.prizeInputs[i];
      if (!input) return;
      input.value = val === 0 ? "" : val;
      input.removeEventListener("input", input._onInput);
      input._onInput = () => {
        const v = input.value === "" ? 0 : parseInt(input.value, 10);
        state.prizes[i] = isNaN(v) ? 0 : v;
        updateTotals();
        save();
      };
      input.addEventListener("input", input._onInput);
    });
    document.querySelectorAll(".prize-sign-btn").forEach((btn) => {
      const i = parseInt(btn.getAttribute("data-prize-index"), 10);
      if (isNaN(i)) return;
      btn.removeEventListener("click", btn._onSignClick);
      btn._onSignClick = () => {
        const input = els.prizeInputs[i];
        if (!input) return;
        const v = input.value === "" ? 0 : parseInt(input.value, 10);
        const next = isNaN(v) ? 0 : -v;
        state.prizes[i] = next;
        input.value = next === 0 ? "" : String(next);
        updateTotals();
        save();
      };
      btn.addEventListener("click", btn._onSignClick);
    });
  }

  function syncHeaderNames() {
    state.names.forEach((name, i) => {
      if (thPlayers[i]) thPlayers[i].textContent = name || `플레이어${i + 1}`;
    });
  }

  function buildTable() {
    if (!els.scoresBody) return;
    ensureStateSize(getN());
    els.scoresBody.innerHTML = "";
    const n = getN();
    for (let r = 0; r < ROUNDS; r++) {
      const row = Array.isArray(state.scores[r]) ? state.scores[r] : Array(n).fill(0);
      while (row.length < n) row.push(0);
      state.scores[r] = row;
      const tr = document.createElement("tr");
      tr.dataset.round = String(r);
      if (r === state.currentRound) tr.classList.add("focus-row");
      const th = document.createElement("th");
      th.className = "col-round";
      th.textContent = String(r + 1);
      tr.appendChild(th);
      for (let c = 0; c < n; c++) {
        const val = row[c] ?? 0;
        const td = document.createElement("td");
        const input = document.createElement("input");
        input.type = "number";
        input.setAttribute("inputmode", "numeric");
        input.autocomplete = "off";
        input.className = "score-input";
        input.value = val === 0 ? "" : String(val);
        input.placeholder = "0";
        input.min = -999;
        input.max = 999;
        input.disabled = r !== state.currentRound;
        (function (rowIdx, colIdx) {
          input.addEventListener("input", function () {
            const v = this.value === "" ? 0 : parseInt(this.value, 10);
            if (!Array.isArray(state.scores[rowIdx])) state.scores[rowIdx] = Array(n).fill(0);
            state.scores[rowIdx][colIdx] = isNaN(v) ? 0 : v;
            updateTotals();
            save();
          });
          input.addEventListener("change", function () {
            if (this.value !== "") this.value = state.scores[rowIdx][colIdx];
          });
        })(r, c);
        td.appendChild(input);
        tr.appendChild(td);
      }
      els.scoresBody.appendChild(tr);
    }
    updateTotals();
  }

  function updateTotals() {
    const n = getN();
    const totals = Array(n).fill(0);
    state.scores.forEach((row) => {
      row.forEach((val, c) => {
        if (c < n) totals[c] += val;
      });
    });
    totalCells.forEach((cell, i) => {
      if (!cell) return;
      cell.textContent = totals[i];
      cell.classList.toggle("winner", false);
    });
    const maxScore = Math.max(...totals);
    const hasTie = totals.filter((t) => t === maxScore).length > 1;
    totals.forEach((t, i) => {
      if (totalCells[i] && t === maxScore && !hasTie)
        totalCells[i].classList.add("winner");
    });
    updateRankList(totals);
  }

  function updateRankList(totals) {
    const n = getN();
    const list = totals
      .map((score, i) => ({
        index: i,
        name: state.names[i] || `플레이어${i + 1}`,
        score,
      }))
      .sort((a, b) => b.score - a.score);
    els.rankList.innerHTML = "";
    const maxScore = list[0]?.score ?? 0;
    list.forEach((item, rank) => {
      const div = document.createElement("div");
      div.className =
        "rank-item" +
        (rank === 0 &&
        item.score === maxScore &&
        list.filter((x) => x.score === maxScore).length === 1
          ? " winner"
          : "");
      const prizeVal = state.prizes[rank] ?? 0;
      const prizeText = formatPrize(prizeVal);
      const prizeClass = prizeVal < 0 ? "rank-prize negative" : "rank-prize";
      div.innerHTML = `
        <span class="rank-num">${rank + 1}</span>
        <span class="rank-name">${escapeHtml(item.name)}</span>
        <span class="rank-score-wrap">
          <span class="rank-score">${item.score}점</span>
          ${prizeText ? `<span class="${prizeClass}">${prizeText}</span>` : ""}
        </span>
      `;
      els.rankList.appendChild(div);
    });
    if (list.length && list[0].score === maxScore) {
      const winners = list.filter((x) => x.score === maxScore);
      if (winners.length === 1)
        els.winnerAnnounce.textContent = `🏆 우승: ${winners[0].name}`;
      else
        els.winnerAnnounce.textContent = `🏆 동점: ${winners.map((w) => w.name).join(", ")}`;
    } else {
      els.winnerAnnounce.textContent = "";
    }
  }

  function escapeHtml(s) {
    const div = document.createElement("div");
    div.textContent = s;
    return div.innerHTML;
  }

  function setCurrentRound(index) {
    state.currentRound = Math.max(0, Math.min(ROUNDS - 1, index));
    els.currentRound.textContent = `${state.currentRound + 1} / ${ROUNDS} 판`;
    if (els.btnPrev) els.btnPrev.disabled = state.currentRound === 0;
    if (els.btnNext) els.btnNext.disabled = state.currentRound === ROUNDS - 1;
    els.scoresBody.querySelectorAll("tr").forEach((tr, i) => {
      const isCurrent = i === state.currentRound;
      tr.classList.toggle("focus-row", isCurrent);
      tr.querySelectorAll(".score-input").forEach((inp) => {
        inp.disabled = !isCurrent;
      });
    });
    if (els.gameOverWrap) {
      els.gameOverWrap.hidden = state.currentRound !== ROUNDS - 1;
    }
    save();
  }

  function resetGame() {
    const n = getN();
    state.scores = Array.from({ length: ROUNDS }, () => Array(n).fill(0));
    state.currentRound = 0;
    buildTable();
    setCurrentRound(0);
    if (els.gameOverWrap) els.gameOverWrap.hidden = true;
    save();
  }

  function showStartScreen() {
    state.started = false;
    const n = state.playerCount;
    state.names = Array(n).fill("");
    state.prizes = Array(n).fill(0);
    state.scores = [];
    state.currentRound = 0;
    if (els.startScreen) els.startScreen.classList.remove("hidden");
    if (els.gameScreen) {
      els.gameScreen.classList.add("hidden");
      els.gameScreen.hidden = true;
    }
    save();
  }

  function showGameScreen() {
    state.started = true;
    const n = state.playerCount;
    ensureStateSize(n);
    if (els.app) {
      els.app.classList.remove("players-2", "players-3", "players-4", "players-5", "players-6");
      els.app.classList.add("players-" + n);
    }
    buildTableHeaderFooter(n);
    bindInputs();
    buildTable();
    setCurrentRound(state.currentRound);
    if (els.startScreen) els.startScreen.classList.add("hidden");
    if (els.gameScreen) {
      els.gameScreen.classList.remove("hidden");
      els.gameScreen.hidden = false;
    }
    save();
  }

  function init() {
    load();
    state.started = false;

    if (els.btnPrev)
      els.btnPrev.addEventListener("click", () =>
        setCurrentRound(state.currentRound - 1)
      );
    if (els.btnNext)
      els.btnNext.addEventListener("click", () =>
        setCurrentRound(state.currentRound + 1)
      );
    if (els.btnAgain) els.btnAgain.addEventListener("click", resetGame);
    if (els.btnBackToStart) els.btnBackToStart.addEventListener("click", showStartScreen);
    if (els.btnResetScores) els.btnResetScores.addEventListener("click", () => {
      if (confirm("점수를 초기화하시겠습니까?")) resetGame();
    });

    if (state.started) {
      ensureStateSize(state.playerCount);
      showGameScreen();
    } else {
      if (els.startScreen) els.startScreen.classList.remove("hidden");
      if (els.gameScreen) els.gameScreen.hidden = true;
      state.playerCount = Math.max(2, Math.min(6, state.playerCount));
      const countBtns = els.playerCountSelect?.querySelectorAll(".count-btn");
      countBtns?.forEach((btn) => {
        const count = parseInt(btn.dataset.count, 10);
        btn.classList.toggle("active", count === state.playerCount);
        btn.addEventListener("click", () => {
          state.playerCount = count;
          countBtns.forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          if (els.btnStart) els.btnStart.disabled = false;
        });
      });
      if (els.btnStart) {
        els.btnStart.disabled = false;
        els.btnStart.addEventListener("click", showGameScreen);
      }
    }
  }

  init();
})();
