(function () {
  const STORAGE_KEY = "ppung-gostop";
  const MAX_PLAYERS = 6;

  const state = {
    started: false,
    playerCount: 4,
    roundsPerGame: 6,
    names: [],
    scores: [],
    currentRound: 0,
    prizes: [],
  };

  function getRounds() {
    return state.roundsPerGame === 5 ? 5 : 6;
  }

  const els = {
    startScreen: document.getElementById("startScreen"),
    gameScreen: document.getElementById("gameScreen"),
    app: document.getElementById("app"),
    playerCountSelect: document.getElementById("playerCountSelect"),
    roundsSelect: document.getElementById("roundsSelect"),
    subtitle: document.getElementById("subtitle"),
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
    roundRankList: document.getElementById("roundRankList"),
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
      state.roundsPerGame = data.roundsPerGame === 5 ? 5 : 6;
      if (Array.isArray(data.names) && data.names.length >= 1) {
        const loaded = data.names.map(String).slice(0, count);
        state.names = [...loaded];
        while (state.names.length < count) state.names.push("");
      }
      const rounds = state.roundsPerGame === 5 ? 5 : 6;
      if (Array.isArray(data.scores) && data.scores.length >= 1) {
        state.scores = data.scores.slice(0, rounds).map((row) =>
          Array.isArray(row)
            ? row.map((n) => parseInt(n, 10) || 0).slice(0, count)
            : Array(count).fill(0)
        );
        state.scores.forEach((row) => {
          while (row.length < count) row.push(0);
        });
        while (state.scores.length < rounds) state.scores.push(Array(count).fill(0));
      } else {
        state.scores = [];
      }
      if (
        typeof data.currentRound === "number" &&
        data.currentRound >= 0 &&
        data.currentRound < rounds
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
          roundsPerGame: state.roundsPerGame,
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
    // 기존 행 유지, getRounds()개로 맞추고 부족하면 0으로 채움
    const rounds = getRounds();
    const rows = state.scores.slice(0, rounds).map((row) => {
      const r = Array.isArray(row) ? row.slice(0, n) : [];
      while (r.length < n) r.push(0);
      return r;
    });
    while (rows.length < rounds) {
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
    const rounds = getRounds();
    for (let r = 0; r < rounds; r++) {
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
        const cell = document.createElement("div");
        cell.className = "score-cell";
        const input = document.createElement("input");
        input.type = "text";
        input.setAttribute("inputmode", "numeric");
        input.autocomplete = "off";
        input.className = "score-input";
        input.value = val === 0 ? "" : String(val);
        input.placeholder = "0";
        const signBtn = document.createElement("button");
        signBtn.type = "button";
        signBtn.className = "score-sign-btn" + (val < 0 ? " active" : "");
        signBtn.textContent = "±";
        signBtn.setAttribute("aria-label", "음수/양수 바꾸기");
        signBtn.title = "음수/양수 바꾸기";
        (function (rowIdx, colIdx) {
          function store(str) {
            if (!Array.isArray(state.scores[rowIdx])) state.scores[rowIdx] = Array(n).fill(0);
            const v = parseInt(str, 10);
            state.scores[rowIdx][colIdx] = isNaN(v) ? 0 : v;
            signBtn.classList.toggle("active", String(str).charAt(0) === "-");
            updateTotals();
            save();
          }
          // 숫자와 맨 앞 음수 부호(-)만 허용
          input.addEventListener("input", function () {
            const neg = this.value.indexOf("-") !== -1;
            const digits = this.value.replace(/[^\d]/g, "");
            const clean = (neg ? "-" : "") + digits;
            if (clean !== this.value) this.value = clean;
            store(clean);
          });
          // 포커스를 벗어나면 표시값 정리(-, 빈칸, 앞자리 0 등)
          input.addEventListener("change", function () {
            const v = state.scores[rowIdx][colIdx] || 0;
            this.value = v === 0 ? "" : String(v);
            signBtn.classList.toggle("active", v < 0);
          });
          // ± 버튼: 모바일 숫자 키패드에 없는 음수 입력을 위해 부호를 토글
          signBtn.addEventListener("click", function () {
            const cur = input.value;
            if (cur === "") input.value = "-";
            else if (cur === "-") input.value = "";
            else if (cur.charAt(0) === "-") input.value = cur.slice(1);
            else input.value = "-" + cur;
            store(input.value);
            input.focus();
          });
        })(r, c);
        cell.appendChild(input);
        cell.appendChild(signBtn);
        td.appendChild(cell);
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
    updateRoundRankList();
  }

  // 점수 배열을 순위 매긴 배열로 변환(동점은 같은 순위)
  function rankArr(scoreRow, n) {
    const arr = [];
    for (let c = 0; c < n; c++) {
      arr.push({
        name: state.names[c] || `플레이어${c + 1}`,
        score: (scoreRow && scoreRow[c]) || 0,
      });
    }
    arr.sort((a, b) => b.score - a.score);
    let rank = 0;
    let prev = null;
    arr.forEach((it, i) => {
      if (prev === null || it.score !== prev) {
        rank = i + 1;
        prev = it.score;
      }
      it.rank = rank;
    });
    return arr;
  }

  function rankBadge(rank) {
    return rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : rank + "위";
  }

  function renderRankPlayers(arr) {
    return arr
      .map(
        (it) =>
          `<span class="rrk-p"><span class="rrk-rank">${rankBadge(
            it.rank
          )}</span><span class="rrk-name">${escapeHtml(
            it.name
          )}</span><span class="rrk-score">${it.score}</span></span>`
      )
      .join("");
  }

  // 판별 순위: 각 판마다 "그 판 점수 순위"와 "그 판까지 누적 순위"를 함께 표시
  function updateRoundRankList() {
    const container = els.roundRankList;
    if (!container) return;
    const n = getN();
    const rounds = getRounds();
    container.innerHTML = "";

    // 점수가 입력된(0이 아닌 값이 하나라도 있는) 판만 표시
    const played = [];
    for (let r = 0; r < rounds; r++) {
      const row = state.scores[r] || [];
      const hasData = row.slice(0, n).some((v) => (v || 0) !== 0);
      if (hasData) played.push(r);
    }
    if (played.length === 0) {
      container.innerHTML =
        '<p class="round-rank-empty">아직 입력된 판 점수가 없습니다.</p>';
      return;
    }

    // 각 판까지의 누적 총점 미리 계산
    const cum = Array(n).fill(0);
    const cumByRound = [];
    for (let r = 0; r < rounds; r++) {
      const row = state.scores[r] || [];
      for (let c = 0; c < n; c++) cum[c] += row[c] || 0;
      cumByRound[r] = cum.slice();
    }

    // 최근 판이 위로 오도록 역순 표시
    for (let i = played.length - 1; i >= 0; i--) {
      const r = played[i];
      const roundRank = rankArr(state.scores[r], n);
      const cumRank = rankArr(cumByRound[r], n);
      const item = document.createElement("div");
      item.className = "round-rank-item";
      item.innerHTML = `
        <div class="round-rank-head">${r + 1}판</div>
        <div class="round-rank-line">
          <span class="rrk-tag">그 판</span>
          <span class="rrk-players">${renderRankPlayers(roundRank)}</span>
        </div>
        <div class="round-rank-line">
          <span class="rrk-tag cum">누적</span>
          <span class="rrk-players">${renderRankPlayers(cumRank)}</span>
        </div>
      `;
      container.appendChild(item);
    }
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
    const rounds = getRounds();
    state.currentRound = Math.max(0, Math.min(rounds - 1, index));
    els.currentRound.textContent = `${state.currentRound + 1} / ${rounds} 판`;
    if (els.btnPrev) els.btnPrev.disabled = state.currentRound === 0;
    if (els.btnNext) els.btnNext.disabled = state.currentRound === rounds - 1;
    els.scoresBody.querySelectorAll("tr").forEach((tr, i) => {
      tr.classList.toggle("focus-row", i === state.currentRound);
    });
    if (els.gameOverWrap) {
      els.gameOverWrap.hidden = state.currentRound !== rounds - 1;
    }
    save();
  }

  function resetGame() {
    const n = getN();
    const rounds = getRounds();
    state.scores = Array.from({ length: rounds }, () => Array(n).fill(0));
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
    const rounds = getRounds();
    ensureStateSize(n);
    if (els.subtitle) els.subtitle.textContent = rounds + "판 1게임 · 판별 점수 합산";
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
      state.roundsPerGame = state.roundsPerGame === 5 ? 5 : 6;
      const countBtns = els.playerCountSelect?.querySelectorAll(".count-btn");
      countBtns?.forEach((btn) => {
        const count = parseInt(btn.dataset.count, 10);
        btn.classList.toggle("active", count === state.playerCount);
        btn.addEventListener("click", () => {
          state.playerCount = count;
          countBtns.forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          if (els.btnStart) els.btnStart.disabled = false;
          save();
        });
      });
      const roundsBtns = els.roundsSelect?.querySelectorAll(".rounds-btn");
      roundsBtns?.forEach((btn) => {
        const r = parseInt(btn.dataset.rounds, 10);
        btn.classList.toggle("active", r === state.roundsPerGame);
        btn.addEventListener("click", () => {
          state.roundsPerGame = r === 5 ? 5 : 6;
          roundsBtns.forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          if (els.btnStart) els.btnStart.disabled = false;
          save();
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
