// ===== Tic-Tac-Toe AI — Minimax with Alpha-Beta Pruning =====

let board = Array(9).fill(null);
let humanPlayer = 'X';
let aiPlayer = 'O';
let isGameOver = false;
let isAiTurn = false;
let scores = { player: 0, ai: 0, draw: 0 };
let lastAiAnalysis = [];

const WIN_COMBOS = [
  [0,1,2],[3,4,5],[6,7,8], // rows
  [0,3,6],[1,4,7],[2,5,8], // cols
  [0,4,8],[2,4,6]          // diagonals
];

function init() {
  createBoard();
  document.getElementById('difficulty-select').addEventListener('change', updateAlgoInfo);
  document.getElementById('player-select').addEventListener('change', () => newGame());
  updateAlgoInfo();
}

function createBoard() {
  const boardEl = document.getElementById('ttt-board');
  boardEl.innerHTML = '';
  for (let i = 0; i < 9; i++) {
    const cell = document.createElement('div');
    cell.className = 'ttt-cell';
    cell.dataset.index = i;
    cell.addEventListener('click', () => handleCellClick(i));
    boardEl.appendChild(cell);
  }
}

function renderBoard() {
  const cells = document.querySelectorAll('.ttt-cell');
  board.forEach((val, i) => {
    cells[i].textContent = val || '';
    cells[i].className = 'ttt-cell';
    if (val === 'X') cells[i].classList.add('x');
    if (val === 'O') cells[i].classList.add('o');
    if (val) cells[i].classList.add('taken');
  });
}

function newGame() {
  board = Array(9).fill(null);
  isGameOver = false;
  isAiTurn = false;
  lastAiAnalysis = [];

  humanPlayer = document.getElementById('player-select').value;
  aiPlayer = humanPlayer === 'X' ? 'O' : 'X';

  renderBoard();
  document.getElementById('analysis-panel').style.display = 'none';
  resetStats();

  if (aiPlayer === 'X') {
    setStatus('🤖', "AI's turn (X). Thinking...");
    isAiTurn = true;
    setTimeout(() => makeAiMove(), 500);
  } else {
    setStatus('🟢', `Your turn! You are <strong>${humanPlayer}</strong>. Click a cell to play.`);
  }
}

function handleCellClick(index) {
  if (isGameOver || isAiTurn || board[index]) return;

  board[index] = humanPlayer;
  renderBoard();

  const result = checkWinner();
  if (result) {
    endGame(result);
    return;
  }

  isAiTurn = true;
  setStatus('🤖', 'AI is thinking...');
  setTimeout(() => makeAiMove(), 400);
}

function makeAiMove() {
  if (isGameOver) return;

  const difficulty = document.getElementById('difficulty-select').value;
  const startTime = performance.now();
  let move, stats;

  switch (difficulty) {
    case 'easy':
      move = getRandomMove();
      stats = { nodes: 1, pruned: 0, bestScore: '—' };
      break;
    case 'medium':
      move = getMediumMove();
      stats = { nodes: '—', pruned: 0, bestScore: '—' };
      break;
    case 'hard':
      const minimaxResult = getBestMoveMinimax();
      move = minimaxResult.move;
      stats = minimaxResult.stats;
      break;
    case 'expert':
      const abResult = getBestMoveAlphaBeta();
      move = abResult.move;
      stats = abResult.stats;
      break;
  }

  const elapsed = (performance.now() - startTime).toFixed(1);

  board[move] = aiPlayer;
  renderBoard();

  document.getElementById('stat-nodes').textContent = stats.nodes.toLocaleString ? stats.nodes.toLocaleString() : stats.nodes;
  document.getElementById('stat-pruned').textContent = stats.pruned;
  document.getElementById('stat-best').textContent = stats.bestScore;
  document.getElementById('stat-time').textContent = elapsed + 'ms';

  if (difficulty === 'hard' || difficulty === 'expert') {
    showAnalysis();
  }

  const result = checkWinner();
  if (result) {
    endGame(result);
    return;
  }

  isAiTurn = false;
  setStatus('🟢', `Your turn! Click a cell to play.`);
}

// ===== Move Strategies =====
function getRandomMove() {
  const empty = board.map((v, i) => v === null ? i : null).filter(v => v !== null);
  return empty[Math.floor(Math.random() * empty.length)];
}

function getMediumMove() {
  // Check if AI can win
  for (const combo of WIN_COMBOS) {
    const move = findWinningMove(combo, aiPlayer);
    if (move !== null) return move;
  }
  // Block human win
  for (const combo of WIN_COMBOS) {
    const move = findWinningMove(combo, humanPlayer);
    if (move !== null) return move;
  }
  // Take center
  if (board[4] === null) return 4;
  // Take corners
  const corners = [0, 2, 6, 8].filter(i => board[i] === null);
  if (corners.length > 0) return corners[Math.floor(Math.random() * corners.length)];
  // Random
  return getRandomMove();
}

function findWinningMove(combo, player) {
  const values = combo.map(i => board[i]);
  const playerCount = values.filter(v => v === player).length;
  const nullCount = values.filter(v => v === null).length;
  if (playerCount === 2 && nullCount === 1) {
    return combo[values.indexOf(null)];
  }
  return null;
}

// ===== Minimax =====
function getBestMoveMinimax() {
  let bestScore = -Infinity;
  let bestMove = null;
  let nodesEvaluated = 0;
  lastAiAnalysis = [];

  const empty = board.map((v, i) => v === null ? i : null).filter(v => v !== null);

  for (const move of empty) {
    board[move] = aiPlayer;
    const score = minimax(board, 0, false, { count: 0 });
    nodesEvaluated += score.nodes || 0;
    board[move] = null;

    lastAiAnalysis.push({ move, score: score.value });

    if (score.value > bestScore) {
      bestScore = score.value;
      bestMove = move;
    }
  }

  return {
    move: bestMove,
    stats: { nodes: nodesEvaluated, pruned: 0, bestScore: bestScore }
  };
}

function minimax(board, depth, isMaximizing, counter) {
  const winner = evaluateBoard();
  counter = counter || { count: 0 };
  counter.count++;

  if (winner !== null) {
    const val = winner === aiPlayer ? 10 - depth : winner === humanPlayer ? depth - 10 : 0;
    return { value: val, nodes: counter.count };
  }

  if (isMaximizing) {
    let best = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (board[i] === null) {
        board[i] = aiPlayer;
        const result = minimax(board, depth + 1, false, counter);
        best = Math.max(best, result.value);
        board[i] = null;
      }
    }
    return { value: best, nodes: counter.count };
  } else {
    let best = Infinity;
    for (let i = 0; i < 9; i++) {
      if (board[i] === null) {
        board[i] = humanPlayer;
        const result = minimax(board, depth + 1, true, counter);
        best = Math.min(best, result.value);
        board[i] = null;
      }
    }
    return { value: best, nodes: counter.count };
  }
}

// ===== Alpha-Beta Pruning =====
function getBestMoveAlphaBeta() {
  let bestScore = -Infinity;
  let bestMove = null;
  let nodesEvaluated = 0;
  let branchesPruned = 0;
  lastAiAnalysis = [];

  const empty = board.map((v, i) => v === null ? i : null).filter(v => v !== null);

  for (const move of empty) {
    board[move] = aiPlayer;
    const result = alphaBeta(board, 0, -Infinity, Infinity, false);
    nodesEvaluated += result.nodes;
    branchesPruned += result.pruned;
    board[move] = null;

    lastAiAnalysis.push({ move, score: result.value });

    if (result.value > bestScore) {
      bestScore = result.value;
      bestMove = move;
    }
  }

  return {
    move: bestMove,
    stats: { nodes: nodesEvaluated, pruned: branchesPruned, bestScore: bestScore }
  };
}

function alphaBeta(board, depth, alpha, beta, isMaximizing) {
  const winner = evaluateBoard();
  let nodes = 1;
  let pruned = 0;

  if (winner !== null) {
    const val = winner === aiPlayer ? 10 - depth : winner === humanPlayer ? depth - 10 : 0;
    return { value: val, nodes, pruned };
  }

  if (isMaximizing) {
    let best = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (board[i] === null) {
        board[i] = aiPlayer;
        const result = alphaBeta(board, depth + 1, alpha, beta, false);
        nodes += result.nodes;
        pruned += result.pruned;
        best = Math.max(best, result.value);
        board[i] = null;
        alpha = Math.max(alpha, best);
        if (beta <= alpha) {
          pruned++;
          break; // Beta cutoff
        }
      }
    }
    return { value: best, nodes, pruned };
  } else {
    let best = Infinity;
    for (let i = 0; i < 9; i++) {
      if (board[i] === null) {
        board[i] = humanPlayer;
        const result = alphaBeta(board, depth + 1, alpha, beta, true);
        nodes += result.nodes;
        pruned += result.pruned;
        best = Math.min(best, result.value);
        board[i] = null;
        beta = Math.min(beta, best);
        if (beta <= alpha) {
          pruned++;
          break; // Alpha cutoff
        }
      }
    }
    return { value: best, nodes, pruned };
  }
}

function evaluateBoard() {
  for (const combo of WIN_COMBOS) {
    const [a, b, c] = combo;
    if (board[a] && board[a] === board[b] && board[b] === board[c]) {
      return board[a];
    }
  }
  if (board.every(cell => cell !== null)) return 'draw';
  return null;
}

// ===== Game End =====
function checkWinner() {
  for (const combo of WIN_COMBOS) {
    const [a, b, c] = combo;
    if (board[a] && board[a] === board[b] && board[b] === board[c]) {
      highlightWin(combo);
      return board[a];
    }
  }
  if (board.every(cell => cell !== null)) return 'draw';
  return null;
}

function highlightWin(combo) {
  const cells = document.querySelectorAll('.ttt-cell');
  combo.forEach(i => cells[i].classList.add('win'));
}

function endGame(result) {
  isGameOver = true;
  isAiTurn = false;

  if (result === 'draw') {
    scores.draw++;
    setStatus('🤝', "It's a draw!");
  } else if (result === humanPlayer) {
    scores.player++;
    setStatus('🎉', 'You win! Congratulations!', 'success');
  } else {
    scores.ai++;
    setStatus('🤖', 'AI wins! Better luck next time.', 'error');
  }

  document.getElementById('score-player').textContent = scores.player;
  document.getElementById('score-draw').textContent = scores.draw;
  document.getElementById('score-ai').textContent = scores.ai;
}

// ===== AI Analysis Display =====
function showAnalysis() {
  const panel = document.getElementById('analysis-panel');
  const content = document.getElementById('analysis-content');
  panel.style.display = 'block';

  const posLabels = ['Top-L', 'Top-M', 'Top-R', 'Mid-L', 'Center', 'Mid-R', 'Bot-L', 'Bot-M', 'Bot-R'];

  let html = '<div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:8px;">';
  lastAiAnalysis.sort((a,b) => b.score - a.score).forEach(item => {
    const isBest = item.score === Math.max(...lastAiAnalysis.map(a => a.score));
    const color = item.score > 0 ? 'var(--accent-green)' : item.score < 0 ? 'var(--accent-red)' : 'var(--text-muted)';
    html += `<div style="padding:8px; background:var(--bg-card); border-radius:8px; border:1px solid ${isBest ? 'var(--accent-green)' : 'var(--border-glass)'}; text-align:center;">
      <div style="font-size:0.75rem; color:var(--text-muted);">${posLabels[item.move]}</div>
      <div style="font-size:1.1rem; font-weight:700; color:${color};">${item.score}</div>
      ${isBest ? '<div style="font-size:0.65rem; color:var(--accent-green);">CHOSEN</div>' : ''}
    </div>`;
  });
  html += '</div>';
  content.innerHTML = html;
}

function resetStats() {
  ['stat-nodes', 'stat-pruned', 'stat-best', 'stat-time'].forEach(id => {
    document.getElementById(id).textContent = '—';
  });
}

function updateAlgoInfo() {
  const diff = document.getElementById('difficulty-select').value;
  const info = document.getElementById('algo-info');
  const descriptions = {
    easy: '<strong>Random:</strong><br>AI picks a random empty cell. No strategy — easy to beat!',
    medium: '<strong>Basic Strategy:</strong><br>AI follows simple rules: win if possible, block opponent, take center, then corners. Beatable with good strategy.',
    hard: '<strong>Minimax:</strong><br>Explores ALL possible game outcomes. Maximizes AI score, minimizes opponent score. Guaranteed optimal play — impossible to beat (at best you can draw).',
    expert: '<strong>Alpha-Beta Pruning:</strong><br>Optimized Minimax that prunes branches that can\'t affect the outcome. Same optimal result with fewer computations. Watch the "Branches Pruned" stat!'
  };
  info.innerHTML = descriptions[diff];
}

function setStatus(icon, message, type = '') {
  const bar = document.getElementById('status-bar');
  bar.innerHTML = `<span>${icon}</span> ${message}`;
  bar.className = 'status-bar' + (type ? ' ' + type : '');
}

init();
