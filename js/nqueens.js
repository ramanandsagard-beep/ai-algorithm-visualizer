// ===== N-Queens Solver — Backtracking with User-Placed Queens =====

let N = 8;
let board = [];
let userQueens = []; // Queens placed by user
let isSolving = false;
let animationTimer = null;
let allSolutions = [];

function init() {
  N = parseInt(document.getElementById('n-select').value);
  board = new Array(N).fill(-1);
  userQueens = [];
  renderBoard();

  document.getElementById('n-select').addEventListener('change', () => {
    resetBoard();
  });
  document.getElementById('speed-slider').addEventListener('input', (e) => {
    document.getElementById('speed-label').textContent = e.target.value + 'x';
  });
}

function renderBoard(queens = null, attacked = new Set(), currentRow = -1, currentCol = -1) {
  const displayQueens = queens || userQueens;
  const chessboard = document.getElementById('chessboard');
  chessboard.innerHTML = '';
  chessboard.style.gridTemplateColumns = `repeat(${N}, 52px)`;

  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      const cell = document.createElement('div');
      const isDark = (r + c) % 2 === 1;
      cell.className = 'chess-cell ' + (isDark ? 'dark' : 'light');

      const isQueen = displayQueens.some(q => q[0] === r && q[1] === c);
      const isUserQueen = userQueens.some(q => q[0] === r && q[1] === c);
      const isAttacked = attacked.has(`${r},${c}`);
      const isCurrent = r === currentRow && c === currentCol;

      if (isQueen) {
        cell.classList.add('queen');
        cell.textContent = '♛';
        if (isUserQueen && !queens) {
          cell.style.textShadow = '0 0 12px rgba(0, 212, 255, 0.8)';
          cell.style.color = 'var(--accent-cyan)';
        }
      } else if (isCurrent) {
        cell.style.background = 'rgba(251, 191, 36, 0.2)';
        cell.style.boxShadow = 'inset 0 0 10px rgba(251, 191, 36, 0.3)';
      } else if (isAttacked && !queens) {
        // Show attacked squares for user-placed queens only in interactive mode
        cell.classList.add('attacked');
      } else if (isAttacked && queens) {
        cell.classList.add('attacked');
      }

      // Allow clicking to place/remove queens in interactive mode
      if (!isSolving && !queens) {
        cell.style.cursor = 'pointer';
        cell.addEventListener('click', () => toggleQueen(r, c));
      }

      chessboard.appendChild(cell);
    }
  }
}

function toggleQueen(row, col) {
  if (isSolving) return;

  const existingIdx = userQueens.findIndex(q => q[0] === row && q[1] === col);
  if (existingIdx !== -1) {
    // Remove queen
    userQueens.splice(existingIdx, 1);
  } else {
    // Place queen
    userQueens.push([row, col]);
  }

  // Show attacked squares
  const attacked = getAttackedSquares(userQueens);
  renderBoard(null, attacked);

  // Check for conflicts and update status
  const conflicts = checkConflicts(userQueens);
  if (userQueens.length === 0) {
    setStatus('🟢', 'Click on cells to place queens, then click Solve to find a complete solution.');
  } else if (conflicts.length > 0) {
    setStatus('⚠️', `${userQueens.length} queen(s) placed — ${conflicts.length} conflict(s) detected! Remove conflicting queens.`, 'error');
  } else {
    setStatus('👑', `${userQueens.length} queen(s) placed, no conflicts. Click Solve to complete the placement.`);
  }
}

function checkConflicts(queens) {
  const conflicts = [];
  for (let i = 0; i < queens.length; i++) {
    for (let j = i + 1; j < queens.length; j++) {
      const [r1, c1] = queens[i];
      const [r2, c2] = queens[j];
      if (r1 === r2 || c1 === c2 || Math.abs(r1 - r2) === Math.abs(c1 - c2)) {
        conflicts.push([i, j]);
      }
    }
  }
  return conflicts;
}

function resetBoard() {
  if (animationTimer) clearTimeout(animationTimer);
  isSolving = false;
  N = parseInt(document.getElementById('n-select').value);
  board = new Array(N).fill(-1);
  userQueens = [];
  allSolutions = [];
  renderBoard();
  resetStats();
  setStatus('🟢', 'Click on cells to place queens, then click Solve. Or just click Solve for auto-solve.');
  document.getElementById('step-counter').textContent = '';
  document.getElementById('solve-btn').disabled = false;
  document.getElementById('solutions-container').style.display = 'none';
}

function resetStats() {
  ['stat-steps', 'stat-backtracks', 'stat-solutions', 'stat-time'].forEach(id => {
    document.getElementById(id).textContent = '—';
  });
}

// ===== Check if queen placement is safe =====
function isSafe(queens, row, col) {
  for (const [qr, qc] of queens) {
    if (qr === row && qc === col) continue; // Skip self
    if (qc === col) return false; // same column
    if (qr === row) return false; // same row
    if (Math.abs(qr - row) === Math.abs(qc - col)) return false; // same diagonal
  }
  return true;
}

// ===== Get attacked squares =====
function getAttackedSquares(queens) {
  const attacked = new Set();
  for (const [qr, qc] of queens) {
    for (let i = 0; i < N; i++) {
      attacked.add(`${qr},${i}`);
      attacked.add(`${i},${qc}`);
    }
    for (let i = -N; i < N; i++) {
      if (qr + i >= 0 && qr + i < N && qc + i >= 0 && qc + i < N)
        attacked.add(`${qr + i},${qc + i}`);
      if (qr + i >= 0 && qr + i < N && qc - i >= 0 && qc - i < N)
        attacked.add(`${qr + i},${qc - i}`);
    }
  }
  return attacked;
}

// ===== Solve with Backtracking (with user-placed queens as constraints) =====
function solveNQueens() {
  if (isSolving) return;

  // Check if user-placed queens have conflicts
  const conflicts = checkConflicts(userQueens);
  if (conflicts.length > 0) {
    setStatus('❌', 'Cannot solve — your placed queens have conflicts! Remove conflicting queens first.', 'error');
    return;
  }

  isSolving = true;
  document.getElementById('solve-btn').disabled = true;
  document.getElementById('solutions-container').style.display = 'none';
  setStatus('⏳', 'Solving with your placed queens as constraints...', 'solving');

  N = parseInt(document.getElementById('n-select').value);

  // Build the set of rows that already have user-placed queens
  const fixedRows = new Set(userQueens.map(q => q[0]));
  const startQueens = [...userQueens];

  const steps = [];
  let backtracks = 0;
  let stepsCount = 0;
  const startTime = performance.now();

  function isSafeForSolve(queens, row, col) {
    for (const [qr, qc] of queens) {
      if (qc === col) return false;
      if (qr === row) return false;
      if (Math.abs(qr - row) === Math.abs(qc - col)) return false;
    }
    return true;
  }

  function backtrack(row, queens) {
    if (row === N) {
      if (queens.length === N) {
        steps.push({ queens: [...queens], type: 'solution' });
        return true;
      }
      return false;
    }

    // If this row already has a user-placed queen, skip to next row
    if (fixedRows.has(row)) {
      return backtrack(row + 1, queens);
    }

    for (let col = 0; col < N; col++) {
      stepsCount++;
      const safe = isSafeForSolve(queens, row, col);
      steps.push({
        queens: [...queens],
        row, col,
        type: safe ? 'place' : 'try',
        safe
      });

      if (safe) {
        queens.push([row, col]);
        steps.push({ queens: [...queens], type: 'placed' });
        if (backtrack(row + 1, queens)) return true;
        queens.pop();
        backtracks++;
        steps.push({ queens: [...queens], type: 'backtrack', row, col });
      }
    }
    return false;
  }

  const solved = backtrack(0, [...startQueens]);
  const elapsed = (performance.now() - startTime).toFixed(1);

  document.getElementById('stat-steps').textContent = stepsCount;
  document.getElementById('stat-backtracks').textContent = backtracks;
  document.getElementById('stat-time').textContent = elapsed;

  if (solved) {
    // Count all solutions with these constraints
    const totalSolutions = countConstrainedSolutions(N, startQueens, fixedRows);
    document.getElementById('stat-solutions').textContent = totalSolutions;
    animateSteps(steps);
  } else {
    setStatus('❌', `No solution exists with your ${userQueens.length} placed queen(s) on a ${N}×${N} board!`, 'error');
    document.getElementById('stat-solutions').textContent = '0';
    isSolving = false;
    document.getElementById('solve-btn').disabled = false;
  }
}

function countConstrainedSolutions(n, fixedQueens, fixedRows) {
  allSolutions = [];

  function isSafeForCount(queens, row, col) {
    for (const [qr, qc] of queens) {
      if (qc === col || qr === row || Math.abs(qr - row) === Math.abs(qc - col)) return false;
    }
    return true;
  }

  function backtrack(row, queens) {
    if (row === n) {
      if (queens.length === n) allSolutions.push([...queens]);
      return;
    }
    if (fixedRows.has(row)) {
      backtrack(row + 1, queens);
      return;
    }
    for (let col = 0; col < n; col++) {
      if (isSafeForCount(queens, row, col)) {
        queens.push([row, col]);
        backtrack(row + 1, queens);
        queens.pop();
      }
    }
  }
  backtrack(0, [...fixedQueens]);
  return allSolutions.length;
}

function countAllSolutions(n) {
  return countConstrainedSolutions(n, [], new Set());
}

// ===== Animate Steps =====
function animateSteps(steps) {
  let i = 0;
  const speed = 11 - document.getElementById('speed-slider').value;
  const delay = speed * 40;

  function animate() {
    if (i >= steps.length) {
      const msg = userQueens.length > 0
        ? `Solved! Completed the ${N}-Queens placement with your ${userQueens.length} pre-placed queen(s).`
        : `Solved! Found a valid placement for ${N} queens.`;
      setStatus('✅', msg, 'success');
      isSolving = false;
      document.getElementById('solve-btn').disabled = false;
      return;
    }

    const step = steps[i];
    const attacked = getAttackedSquares(step.queens);

    if (step.type === 'solution') {
      renderBoard(step.queens, new Set());
      document.getElementById('step-counter').textContent = `Step ${i + 1} / ${steps.length} — ✅ Solution found!`;
    } else if (step.type === 'placed') {
      renderBoard(step.queens, attacked);
      document.getElementById('step-counter').textContent = `Step ${i + 1} / ${steps.length} — Queen placed`;
    } else if (step.type === 'backtrack') {
      renderBoard(step.queens, attacked, step.row, step.col);
      document.getElementById('step-counter').textContent = `Step ${i + 1} / ${steps.length} — Backtracking`;
    } else {
      renderBoard(step.queens, attacked, step.row, step.col);
      document.getElementById('step-counter').textContent = `Step ${i + 1} / ${steps.length} — Trying row ${step.row + 1}, col ${step.col + 1}`;
    }

    i++;
    animationTimer = setTimeout(animate, delay);
  }
  animate();
}

// ===== Show All Solutions =====
function showAllSolutions() {
  if (isSolving) return;
  N = parseInt(document.getElementById('n-select').value);

  const fixedRows = new Set(userQueens.map(q => q[0]));
  const totalSolutions = countConstrainedSolutions(N, userQueens, fixedRows);

  document.getElementById('stat-solutions').textContent = totalSolutions;

  if (totalSolutions === 0) {
    setStatus('❌', `No solutions exist${userQueens.length > 0 ? ' with your placed queens' : ''} for ${N}-Queens.`, 'error');
    return;
  }

  const container = document.getElementById('solutions-container');
  const grid = document.getElementById('solutions-grid');
  grid.innerHTML = '';
  container.style.display = 'block';

  const maxShow = Math.min(allSolutions.length, 20);
  for (let s = 0; s < maxShow; s++) {
    const miniBoard = document.createElement('div');
    miniBoard.style.display = 'grid';
    miniBoard.style.gridTemplateColumns = `repeat(${N}, 24px)`;
    miniBoard.style.gap = '0';
    miniBoard.style.borderRadius = '6px';
    miniBoard.style.overflow = 'hidden';
    miniBoard.style.border = '1px solid var(--border-glass)';

    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const cell = document.createElement('div');
        cell.style.width = '24px';
        cell.style.height = '24px';
        cell.style.display = 'flex';
        cell.style.alignItems = 'center';
        cell.style.justifyContent = 'center';
        cell.style.fontSize = '0.7rem';
        cell.style.background = (r + c) % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.02)';

        const isQueen = allSolutions[s].some(q => q[0] === r && q[1] === c);
        const isUserQueen = userQueens.some(q => q[0] === r && q[1] === c);
        if (isQueen) {
          cell.textContent = '♛';
          cell.style.color = isUserQueen ? 'var(--accent-cyan)' : 'var(--accent-yellow)';
        }
        miniBoard.appendChild(cell);
      }
    }

    const wrapper = document.createElement('div');
    wrapper.style.textAlign = 'center';
    const label = document.createElement('div');
    label.textContent = `#${s + 1}`;
    label.style.fontSize = '0.7rem';
    label.style.color = 'var(--text-muted)';
    label.style.marginTop = '4px';
    wrapper.appendChild(miniBoard);
    wrapper.appendChild(label);
    grid.appendChild(wrapper);
  }

  if (allSolutions.length > maxShow) {
    const more = document.createElement('div');
    more.textContent = `...and ${allSolutions.length - maxShow} more`;
    more.style.color = 'var(--text-muted)';
    more.style.fontSize = '0.85rem';
    more.style.alignSelf = 'center';
    grid.appendChild(more);
  }

  const msg = userQueens.length > 0
    ? `Found ${totalSolutions} solutions with your ${userQueens.length} pre-placed queen(s).`
    : `Found ${totalSolutions} total solutions for ${N}-Queens.`;
  setStatus('📋', msg, 'success');
}

// ===== UI Helpers =====
function setStatus(icon, message, type = '') {
  const bar = document.getElementById('status-bar');
  bar.innerHTML = `<span>${icon}</span> ${message}`;
  bar.className = 'status-bar' + (type ? ' ' + type : '');
}

init();
