// ===== 8-Puzzle Solver — BFS, DFS, A* with Custom Goal State =====

let goalState = [1, 2, 3, 4, 5, 6, 7, 8, 0];
let currentState = [1, 2, 3, 4, 5, 6, 7, 8, 0];
let isSolving = false;
let animationTimer = null;
let editingGoal = false;

// ===== Initialization =====
function init() {
  renderGrid();
  renderGoalGrid();
  document.getElementById('speed-slider').addEventListener('input', (e) => {
    document.getElementById('speed-label').textContent = e.target.value + 'x';
  });
  document.getElementById('algorithm-select').addEventListener('change', updateAlgoInfo);
}

function renderGrid() {
  const grid = document.getElementById('puzzle-grid');
  grid.innerHTML = '';
  currentState.forEach((val, i) => {
    const cell = document.createElement('div');
    cell.className = 'puzzle-cell' + (val === 0 ? ' empty' : '');
    cell.textContent = val === 0 ? '' : val;
    cell.dataset.index = i;
    cell.addEventListener('click', () => handleTileClick(i));
    grid.appendChild(cell);
  });
}

function renderGoalGrid() {
  const grid = document.getElementById('goal-grid');
  if (!grid) return;
  grid.innerHTML = '';
  goalState.forEach((val, i) => {
    const cell = document.createElement('div');
    cell.className = 'puzzle-cell' + (val === 0 ? ' empty' : '');
    cell.textContent = val === 0 ? '' : val;
    cell.style.width = '48px';
    cell.style.height = '48px';
    cell.style.fontSize = '1.1rem';
    cell.dataset.index = i;
    if (editingGoal) {
      cell.style.cursor = 'pointer';
      cell.addEventListener('click', () => handleGoalTileClick(i));
    }
    grid.appendChild(cell);
  });
}

function handleTileClick(index) {
  if (isSolving) return;
  const blankIndex = currentState.indexOf(0);
  const neighbors = getNeighbors(blankIndex);
  if (neighbors.includes(index)) {
    [currentState[blankIndex], currentState[index]] = [currentState[index], currentState[blankIndex]];
    renderGrid();
  }
}

function handleGoalTileClick(index) {
  if (!editingGoal) return;
  const blankIndex = goalState.indexOf(0);
  const neighbors = getNeighbors(blankIndex);
  if (neighbors.includes(index)) {
    [goalState[blankIndex], goalState[index]] = [goalState[index], goalState[blankIndex]];
    renderGoalGrid();
  }
}

// ===== Goal State Selection =====
function setGoalPreset(preset) {
  editingGoal = false;
  switch (preset) {
    case 'standard':
      goalState = [1, 2, 3, 4, 5, 6, 7, 8, 0];
      break;
    case 'reverse':
      goalState = [8, 7, 6, 5, 4, 3, 2, 1, 0];
      break;
    case 'spiral':
      goalState = [1, 2, 3, 8, 0, 4, 7, 6, 5];
      break;
    case 'custom':
      editingGoal = true;
      setStatus('🎯', 'Click tiles on the goal grid to rearrange them (slide tiles like the puzzle).');
      break;
  }
  renderGoalGrid();
  updateGoalDisplay();
}

function updateGoalDisplay() {
  const label = document.getElementById('goal-label');
  if (label) {
    const goalStr = goalState.map(v => v === 0 ? '_' : v).join(' ');
    label.textContent = editingGoal ? 'Click to rearrange ↓' : `Goal: ${goalStr}`;
  }
}

// ===== Puzzle Operations =====
function shufflePuzzle() {
  if (isSolving) return;
  // Perform random valid moves to ensure solvability
  let state = [...goalState];
  for (let i = 0; i < 200; i++) {
    const blank = state.indexOf(0);
    const neighbors = getNeighbors(blank);
    const randomNeighbor = neighbors[Math.floor(Math.random() * neighbors.length)];
    [state[blank], state[randomNeighbor]] = [state[randomNeighbor], state[blank]];
  }
  currentState = state;
  renderGrid();
  resetStats();
  setStatus('🟢', 'Puzzle shuffled. Select an algorithm and click Solve.');
}

function resetPuzzle() {
  if (animationTimer) clearTimeout(animationTimer);
  isSolving = false;
  currentState = [...goalState];
  renderGrid();
  resetStats();
  setStatus('🟢', 'Ready — Shuffle or arrange the puzzle, then click Solve.');
  document.getElementById('step-counter').textContent = '';
  document.getElementById('solve-btn').disabled = false;
}

function resetStats() {
  ['stat-nodes', 'stat-path', 'stat-time', 'stat-frontier'].forEach(id => {
    document.getElementById(id).textContent = '—';
  });
}

// ===== Grid Helpers =====
function getNeighbors(index) {
  const row = Math.floor(index / 3);
  const col = index % 3;
  const neighbors = [];
  if (row > 0) neighbors.push(index - 3);
  if (row < 2) neighbors.push(index + 3);
  if (col > 0) neighbors.push(index - 1);
  if (col < 2) neighbors.push(index + 1);
  return neighbors;
}

function stateToString(state) {
  return state.join(',');
}

function isGoal(state) {
  return stateToString(state) === stateToString(goalState);
}

// ===== Heuristics =====
function manhattanDistance(state) {
  let dist = 0;
  for (let i = 0; i < 9; i++) {
    if (state[i] !== 0) {
      const goalIndex = goalState.indexOf(state[i]);
      const currentRow = Math.floor(i / 3);
      const currentCol = i % 3;
      const goalRow = Math.floor(goalIndex / 3);
      const goalCol = goalIndex % 3;
      dist += Math.abs(currentRow - goalRow) + Math.abs(currentCol - goalCol);
    }
  }
  return dist;
}

function misplacedTiles(state) {
  let count = 0;
  for (let i = 0; i < 9; i++) {
    if (state[i] !== 0 && state[i] !== goalState[i]) count++;
  }
  return count;
}

// ===== Solver =====
function solvePuzzle() {
  if (isSolving) return;
  editingGoal = false;
  renderGoalGrid();

  if (isGoal(currentState)) {
    setStatus('✅', 'Puzzle is already in the goal state!', 'success');
    return;
  }

  const algorithm = document.getElementById('algorithm-select').value;
  isSolving = true;
  document.getElementById('solve-btn').disabled = true;
  setStatus('⏳', 'Solving...', 'solving');

  setTimeout(() => {
    const startTime = performance.now();
    let result;

    switch (algorithm) {
      case 'bfs': result = solveBFS([...currentState]); break;
      case 'dfs': result = solveDFS([...currentState]); break;
      case 'astar-manhattan': result = solveAStar([...currentState], manhattanDistance); break;
      case 'astar-misplaced': result = solveAStar([...currentState], misplacedTiles); break;
    }

    const elapsed = (performance.now() - startTime).toFixed(1);

    if (result) {
      document.getElementById('stat-nodes').textContent = result.nodesExplored.toLocaleString();
      document.getElementById('stat-path').textContent = result.path.length - 1;
      document.getElementById('stat-time').textContent = elapsed;
      document.getElementById('stat-frontier').textContent = result.maxFrontier.toLocaleString();
      animateSolution(result.path);
    } else {
      setStatus('❌', 'No solution found. The puzzle may be unsolvable with this goal state.', 'error');
      isSolving = false;
      document.getElementById('solve-btn').disabled = false;
    }
  }, 50);
}

// ===== BFS =====
function solveBFS(startState) {
  const queue = [{ state: startState, path: [startState] }];
  const visited = new Set([stateToString(startState)]);
  let nodesExplored = 0;
  let maxFrontier = 1;

  while (queue.length > 0) {
    if (nodesExplored > 200000) return null;
    const { state, path } = queue.shift();
    nodesExplored++;

    if (isGoal(state)) {
      return { path, nodesExplored, maxFrontier };
    }

    const blank = state.indexOf(0);
    for (const neighbor of getNeighbors(blank)) {
      const newState = [...state];
      [newState[blank], newState[neighbor]] = [newState[neighbor], newState[blank]];
      const key = stateToString(newState);
      if (!visited.has(key)) {
        visited.add(key);
        queue.push({ state: newState, path: [...path, newState] });
      }
    }
    maxFrontier = Math.max(maxFrontier, queue.length);
  }
  return null;
}

// ===== DFS =====
function solveDFS(startState) {
  const stack = [{ state: startState, path: [startState] }];
  const visited = new Set([stateToString(startState)]);
  let nodesExplored = 0;
  let maxFrontier = 1;
  const MAX_DEPTH = 50;

  while (stack.length > 0) {
    if (nodesExplored > 200000) return null;
    const { state, path } = stack.pop();
    nodesExplored++;

    if (isGoal(state)) {
      return { path, nodesExplored, maxFrontier };
    }

    if (path.length > MAX_DEPTH) continue;

    const blank = state.indexOf(0);
    for (const neighbor of getNeighbors(blank)) {
      const newState = [...state];
      [newState[blank], newState[neighbor]] = [newState[neighbor], newState[blank]];
      const key = stateToString(newState);
      if (!visited.has(key)) {
        visited.add(key);
        stack.push({ state: newState, path: [...path, newState] });
      }
    }
    maxFrontier = Math.max(maxFrontier, stack.length);
  }
  return null;
}

// ===== A* =====
function solveAStar(startState, heuristic) {
  const openList = [{
    state: startState,
    path: [startState],
    g: 0,
    f: heuristic(startState)
  }];
  const visited = new Set();
  let nodesExplored = 0;
  let maxFrontier = 1;

  while (openList.length > 0) {
    if (nodesExplored > 300000) return null;

    let bestIdx = 0;
    for (let i = 1; i < openList.length; i++) {
      if (openList[i].f < openList[bestIdx].f) bestIdx = i;
    }
    const current = openList.splice(bestIdx, 1)[0];
    const key = stateToString(current.state);

    if (visited.has(key)) continue;
    visited.add(key);
    nodesExplored++;

    if (isGoal(current.state)) {
      return { path: current.path, nodesExplored, maxFrontier };
    }

    const blank = current.state.indexOf(0);
    for (const neighbor of getNeighbors(blank)) {
      const newState = [...current.state];
      [newState[blank], newState[neighbor]] = [newState[neighbor], newState[blank]];
      const newKey = stateToString(newState);
      if (!visited.has(newKey)) {
        const g = current.g + 1;
        const h = heuristic(newState);
        openList.push({
          state: newState,
          path: [...current.path, newState],
          g: g,
          f: g + h
        });
      }
    }
    maxFrontier = Math.max(maxFrontier, openList.length);
  }
  return null;
}

// ===== Animation =====
function animateSolution(path) {
  let step = 0;
  const speed = 11 - document.getElementById('speed-slider').value;
  const delay = speed * 80;

  setStatus('🎬', `Animating solution (${path.length - 1} moves)...`, 'solving');

  function animate() {
    if (step >= path.length) {
      setStatus('✅', `Solved in ${path.length - 1} moves!`, 'success');
      isSolving = false;
      document.getElementById('solve-btn').disabled = false;
      return;
    }
    currentState = [...path[step]];
    renderGrid();
    document.getElementById('step-counter').textContent = `Step ${step} / ${path.length - 1}`;

    if (step > 0) {
      const cells = document.querySelectorAll('.puzzle-cell');
      const prevBlank = path[step - 1].indexOf(0);
      if (cells[prevBlank]) cells[prevBlank].classList.add('highlight');
    }

    step++;
    animationTimer = setTimeout(animate, delay);
  }
  animate();
}

// ===== UI Helpers =====
function setStatus(icon, message, type = '') {
  const bar = document.getElementById('status-bar');
  bar.innerHTML = `<span>${icon}</span> ${message}`;
  bar.className = 'status-bar' + (type ? ' ' + type : '');
}

function updateAlgoInfo() {
  const algo = document.getElementById('algorithm-select').value;
  const info = document.getElementById('algo-info');
  const descriptions = {
    'bfs': '<strong>BFS (Breadth-First Search)</strong><br>Explores all nodes at current depth before moving deeper. Guarantees shortest path. Uses a queue (FIFO). Complete and optimal for uniform costs.',
    'dfs': '<strong>DFS (Depth-First Search)</strong><br>Explores as deep as possible before backtracking. Uses a stack (LIFO). Uses less memory than BFS but may not find the shortest path. Depth-limited to 50.',
    'astar-manhattan': '<strong>A* (Manhattan Distance)</strong><br>Uses f(n) = g(n) + h(n) where h(n) is the sum of Manhattan distances of each tile from its goal position. Optimal and complete.',
    'astar-misplaced': '<strong>A* (Misplaced Tiles)</strong><br>Uses f(n) = g(n) + h(n) where h(n) counts tiles not in their goal position. Admissible but less informed than Manhattan distance.'
  };
  info.innerHTML = descriptions[algo];
}

// Initialize
init();
