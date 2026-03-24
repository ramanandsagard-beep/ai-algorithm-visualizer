// ===== Sudoku Solver — Backtracking + CSP =====

let grid = Array(9).fill(null).map(() => Array(9).fill(0));
let givenCells = new Set();
let isSolving = false;
let animationTimer = null;
let selectedCell = null;

const PRESETS = {
  easy: [
    [5,3,0,0,7,0,0,0,0],
    [6,0,0,1,9,5,0,0,0],
    [0,9,8,0,0,0,0,6,0],
    [8,0,0,0,6,0,0,0,3],
    [4,0,0,8,0,3,0,0,1],
    [7,0,0,0,2,0,0,0,6],
    [0,6,0,0,0,0,2,8,0],
    [0,0,0,4,1,9,0,0,5],
    [0,0,0,0,8,0,0,7,9]
  ],
  medium: [
    [0,0,0,6,0,0,4,0,0],
    [7,0,0,0,0,3,6,0,0],
    [0,0,0,0,9,1,0,8,0],
    [0,0,0,0,0,0,0,0,0],
    [0,5,0,1,8,0,0,0,3],
    [0,0,0,3,0,6,0,4,5],
    [0,4,0,2,0,0,0,6,0],
    [9,0,3,0,0,0,0,0,0],
    [0,2,0,0,0,0,1,0,0]
  ],
  hard: [
    [0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,3,0,8,5],
    [0,0,1,0,2,0,0,0,0],
    [0,0,0,5,0,7,0,0,0],
    [0,0,4,0,0,0,1,0,0],
    [0,9,0,0,0,0,0,0,0],
    [5,0,0,0,0,0,0,7,3],
    [0,0,2,0,1,0,0,0,0],
    [0,0,0,0,4,0,0,0,9]
  ],
  expert: [
    [8,0,0,0,0,0,0,0,0],
    [0,0,3,6,0,0,0,0,0],
    [0,7,0,0,9,0,2,0,0],
    [0,5,0,0,0,7,0,0,0],
    [0,0,0,0,4,5,7,0,0],
    [0,0,0,1,0,0,0,3,0],
    [0,0,1,0,0,0,0,6,8],
    [0,0,8,5,0,0,0,1,0],
    [0,9,0,0,0,0,4,0,0]
  ]
};

function init() {
  createGrid();
  loadPreset();

  document.getElementById('preset-select').addEventListener('change', loadPreset);
  document.getElementById('speed-slider').addEventListener('input', (e) => {
    document.getElementById('speed-label').textContent = e.target.value + 'x';
  });

  document.addEventListener('keydown', handleKeyPress);
}

function createGrid() {
  const gridEl = document.getElementById('sudoku-grid');
  gridEl.innerHTML = '';
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const cell = document.createElement('div');
      cell.className = 'sudoku-cell';
      cell.dataset.row = r;
      cell.dataset.col = c;
      cell.tabIndex = 0;
      cell.addEventListener('click', () => selectCell(r, c));
      gridEl.appendChild(cell);
    }
  }
}

function selectCell(r, c) {
  if (isSolving || givenCells.has(`${r},${c}`)) return;
  selectedCell = { r, c };
  renderGrid();
  const cells = document.querySelectorAll('.sudoku-cell');
  cells[r * 9 + c].focus();
}

function handleKeyPress(e) {
  if (!selectedCell || isSolving) return;
  const { r, c } = selectedCell;
  if (givenCells.has(`${r},${c}`)) return;

  if (e.key >= '1' && e.key <= '9') {
    grid[r][c] = parseInt(e.key);
    renderGrid();
  } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
    grid[r][c] = 0;
    renderGrid();
  } else if (e.key === 'ArrowUp' && r > 0) { selectCell(r-1, c); }
  else if (e.key === 'ArrowDown' && r < 8) { selectCell(r+1, c); }
  else if (e.key === 'ArrowLeft' && c > 0) { selectCell(r, c-1); }
  else if (e.key === 'ArrowRight' && c < 8) { selectCell(r, c+1); }
}

function renderGrid() {
  const cells = document.querySelectorAll('.sudoku-cell');
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const cell = cells[r * 9 + c];
      const val = grid[r][c];
      cell.textContent = val === 0 ? '' : val;
      cell.className = 'sudoku-cell';
      if (givenCells.has(`${r},${c}`)) cell.classList.add('given');
      if (selectedCell && selectedCell.r === r && selectedCell.c === c) {
        cell.style.boxShadow = 'inset 0 0 0 2px var(--accent-cyan)';
        cell.style.background = 'rgba(0, 212, 255, 0.12)';
      } else {
        cell.style.boxShadow = '';
        cell.style.background = '';
      }
    }
  }
}

function loadPreset() {
  const preset = document.getElementById('preset-select').value;
  givenCells = new Set();

  if (preset === 'empty') {
    grid = Array(9).fill(null).map(() => Array(9).fill(0));
  } else if (PRESETS[preset]) {
    grid = PRESETS[preset].map(row => [...row]);
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (grid[r][c] !== 0) givenCells.add(`${r},${c}`);
      }
    }
  }

  selectedCell = null;
  renderGrid();
  resetStats();
  setStatus('🟢', 'Ready — Enter numbers or load a preset, then click Solve.');
}

function clearGrid() {
  if (animationTimer) clearTimeout(animationTimer);
  isSolving = false;
  grid = Array(9).fill(null).map(() => Array(9).fill(0));
  givenCells = new Set();
  selectedCell = null;
  renderGrid();
  resetStats();
  document.getElementById('step-counter').textContent = '';
  document.getElementById('solve-btn').disabled = false;
  setStatus('🟢', 'Grid cleared. Enter numbers or load a preset.');
}

function resetStats() {
  ['stat-steps', 'stat-backtracks', 'stat-filled', 'stat-time'].forEach(id => {
    document.getElementById(id).textContent = '—';
  });
}

// ===== Solver =====
function isValid(grid, row, col, num) {
  // Row check
  for (let c = 0; c < 9; c++) {
    if (grid[row][c] === num) return false;
  }
  // Column check
  for (let r = 0; r < 9; r++) {
    if (grid[r][col] === num) return false;
  }
  // 3x3 box check
  const boxR = Math.floor(row / 3) * 3;
  const boxC = Math.floor(col / 3) * 3;
  for (let r = boxR; r < boxR + 3; r++) {
    for (let c = boxC; c < boxC + 3; c++) {
      if (grid[r][c] === num) return false;
    }
  }
  return true;
}

function solveSudoku() {
  if (isSolving) return;
  isSolving = true;
  selectedCell = null;
  document.getElementById('solve-btn').disabled = true;
  setStatus('⏳', 'Solving using Backtracking + CSP...', 'solving');

  // Save given cells
  givenCells = new Set();
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (grid[r][c] !== 0) givenCells.add(`${r},${c}`);
    }
  }

  const workingGrid = grid.map(row => [...row]);
  const steps = [];
  let backtracks = 0;
  let stepsCount = 0;

  const startTime = performance.now();

  function backtrack() {
    // Find next empty cell
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (workingGrid[r][c] === 0) {
          for (let num = 1; num <= 9; num++) {
            stepsCount++;
            if (isValid(workingGrid, r, c, num)) {
              workingGrid[r][c] = num;
              steps.push({ row: r, col: c, val: num, type: 'place' });

              if (backtrack()) return true;

              workingGrid[r][c] = 0;
              backtracks++;
              steps.push({ row: r, col: c, val: 0, type: 'backtrack' });
            }
          }
          return false;
        }
      }
    }
    return true; // All cells filled
  }

  setTimeout(() => {
    const solved = backtrack();
    const elapsed = (performance.now() - startTime).toFixed(1);

    const emptyCells = 81 - givenCells.size;
    document.getElementById('stat-steps').textContent = stepsCount.toLocaleString();
    document.getElementById('stat-backtracks').textContent = backtracks.toLocaleString();
    document.getElementById('stat-filled').textContent = emptyCells;
    document.getElementById('stat-time').textContent = elapsed;

    if (solved) {
      animateSolution(steps);
    } else {
      setStatus('❌', 'No solution exists for this puzzle.', 'error');
      isSolving = false;
      document.getElementById('solve-btn').disabled = false;
    }
  }, 50);
}

function animateSolution(steps) {
  let i = 0;
  const speed = 11 - document.getElementById('speed-slider').value;
  const delay = Math.max(speed * 5, 5);
  const cells = document.querySelectorAll('.sudoku-cell');

  setStatus('🎬', `Animating solution (${steps.length} steps)...`, 'solving');

  function animate() {
    // Process multiple steps per frame for speed
    const batchSize = Math.max(1, Math.floor(steps.length / 200));
    for (let b = 0; b < batchSize && i < steps.length; b++, i++) {
      const step = steps[i];
      grid[step.row][step.col] = step.val;
      const cell = cells[step.row * 9 + step.col];
      cell.textContent = step.val === 0 ? '' : step.val;
      cell.className = 'sudoku-cell';

      if (step.type === 'place') {
        cell.classList.add('solved');
      } else if (step.type === 'backtrack') {
        cell.classList.add('error');
      }
    }

    document.getElementById('step-counter').textContent = `Step ${i} / ${steps.length}`;

    if (i < steps.length) {
      animationTimer = setTimeout(animate, delay);
    } else {
      // Final render
      renderGrid();
      // Mark all non-given cells as solved
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          if (!givenCells.has(`${r},${c}`) && grid[r][c] !== 0) {
            cells[r * 9 + c].classList.add('solved');
          }
        }
      }
      setStatus('✅', 'Puzzle solved!', 'success');
      isSolving = false;
      document.getElementById('solve-btn').disabled = false;
    }
  }
  animate();
}

function setStatus(icon, message, type = '') {
  const bar = document.getElementById('status-bar');
  bar.innerHTML = `<span>${icon}</span> ${message}`;
  bar.className = 'status-bar' + (type ? ' ' + type : '');
}

init();
