// ===== Cryptarithmetic Solver — CSP with Backtracking =====

let isSolving = false;
let solvingSteps = [];

function init() {
  const presetSelect = document.getElementById('preset-select');
  presetSelect.addEventListener('change', () => {
    const val = presetSelect.value;
    document.getElementById('custom-input').style.display = val === 'custom' ? 'block' : 'none';
    if (val !== 'custom') {
      displayEquation(val);
    }
  });
  displayEquation('SEND+MORE=MONEY');
}

function displayEquation(puzzle) {
  const parts = parsePuzzle(puzzle);
  if (!parts) return;
  const display = document.getElementById('equation-display');
  display.innerHTML = `
    <span style="color: var(--accent-cyan)">${parts.word1}</span>
    <span style="color: var(--text-muted)"> + </span>
    <span style="color: var(--accent-purple)">${parts.word2}</span>
    <span style="color: var(--text-muted)"> = </span>
    <span style="color: var(--accent-pink)">${parts.result}</span>
  `;
  document.getElementById('numeric-display').innerHTML = '';
  updateMappingDisplay({});
}

function parsePuzzle(puzzle) {
  if (!puzzle || puzzle === 'custom') return null;
  const match = puzzle.replace(/\s/g, '').match(/^([A-Z]+)\+([A-Z]+)=([A-Z]+)$/i);
  if (!match) return null;
  return {
    word1: match[1].toUpperCase(),
    word2: match[2].toUpperCase(),
    result: match[3].toUpperCase()
  };
}

function getPuzzleString() {
  const preset = document.getElementById('preset-select').value;
  if (preset === 'custom') {
    const w1 = document.getElementById('word1').value.trim().toUpperCase();
    const w2 = document.getElementById('word2').value.trim().toUpperCase();
    const w3 = document.getElementById('word3').value.trim().toUpperCase();
    if (!w1 || !w2 || !w3) return null;
    return `${w1}+${w2}=${w3}`;
  }
  return preset;
}

function updateMappingDisplay(mapping) {
  const grid = document.getElementById('mapping-grid');
  grid.innerHTML = '';
  const letters = Object.keys(mapping);
  if (letters.length === 0) return;

  letters.sort().forEach(letter => {
    const chip = document.createElement('div');
    chip.style.cssText = `
      display: flex; align-items: center; gap: 6px;
      padding: 6px 14px; background: var(--bg-card);
      border: 1px solid var(--border-glass); border-radius: 50px;
      font-family: monospace; font-size: 0.9rem;
    `;
    chip.innerHTML = `<span style="color: var(--accent-cyan); font-weight: 700;">${letter}</span>
      <span style="color: var(--text-muted)">→</span>
      <span style="color: var(--accent-green); font-weight: 700;">${mapping[letter] !== undefined ? mapping[letter] : '?'}</span>`;
    grid.appendChild(chip);
  });
}

function displayNumericResult(parts, mapping) {
  const numDisplay = document.getElementById('numeric-display');
  const toNum = word => word.split('').map(l => mapping[l]).join('');
  numDisplay.innerHTML = `${toNum(parts.word1)} + ${toNum(parts.word2)} = ${toNum(parts.result)}`;
}

// ===== CSP Solver =====
function solvePuzzle() {
  if (isSolving) return;

  const puzzleStr = getPuzzleString();
  if (!puzzleStr) {
    setStatus('❌', 'Please enter a valid puzzle.', 'error');
    return;
  }

  const parts = parsePuzzle(puzzleStr);
  if (!parts) {
    setStatus('❌', 'Invalid puzzle format. Use FORMAT: WORD1 + WORD2 = RESULT', 'error');
    return;
  }

  displayEquation(puzzleStr);

  // Extract unique letters
  const allLetters = new Set((parts.word1 + parts.word2 + parts.result).split(''));
  if (allLetters.size > 10) {
    setStatus('❌', 'Too many unique letters (max 10).', 'error');
    return;
  }

  const letters = [...allLetters];
  const leadingLetters = new Set([parts.word1[0], parts.word2[0], parts.result[0]]);

  isSolving = true;
  document.getElementById('solve-btn').disabled = true;
  setStatus('⏳', 'Solving using CSP with backtracking...', 'solving');
  solvingSteps = [];

  document.getElementById('stat-letters').textContent = letters.length;

  setTimeout(() => {
    const startTime = performance.now();
    let assignments = 0;
    let backtracks = 0;

    function wordToNumber(word, mapping) {
      let num = 0;
      for (const ch of word) {
        num = num * 10 + mapping[ch];
      }
      return num;
    }

    function isConsistent(mapping) {
      // Check if all assigned values are unique
      const used = Object.values(mapping);
      if (new Set(used).size !== used.length) return false;

      // Check leading zeros
      for (const l of leadingLetters) {
        if (mapping[l] === 0) return false;
      }

      // If all letters assigned, check equation
      if (Object.keys(mapping).length === letters.length) {
        const v1 = wordToNumber(parts.word1, mapping);
        const v2 = wordToNumber(parts.word2, mapping);
        const vr = wordToNumber(parts.result, mapping);
        return v1 + v2 === vr;
      }
      return true;
    }

    function backtrack(index, mapping) {
      if (index === letters.length) {
        const v1 = wordToNumber(parts.word1, mapping);
        const v2 = wordToNumber(parts.word2, mapping);
        const vr = wordToNumber(parts.result, mapping);
        if (v1 + v2 === vr) {
          solvingSteps.push({ type: 'solution', mapping: { ...mapping } });
          return true;
        }
        return false;
      }

      const letter = letters[index];
      const usedDigits = new Set(Object.values(mapping));

      for (let d = 9; d >= 0; d--) {
        if (usedDigits.has(d)) continue;
        if (d === 0 && leadingLetters.has(letter)) continue;

        assignments++;
        mapping[letter] = d;
        solvingSteps.push({ type: 'assign', letter, digit: d, mapping: { ...mapping } });

        if (isConsistent(mapping)) {
          if (backtrack(index + 1, mapping)) return true;
        }

        delete mapping[letter];
        backtracks++;
        solvingSteps.push({ type: 'backtrack', letter, digit: d, mapping: { ...mapping } });
      }
      return false;
    }

    const result = backtrack(0, {});
    const elapsed = (performance.now() - startTime).toFixed(1);

    document.getElementById('stat-assignments').textContent = assignments.toLocaleString();
    document.getElementById('stat-backtracks').textContent = backtracks.toLocaleString();
    document.getElementById('stat-time').textContent = elapsed;

    if (result) {
      const solution = solvingSteps.find(s => s.type === 'solution');
      updateMappingDisplay(solution.mapping);
      displayNumericResult(parts, solution.mapping);
      showStepsLog();
      setStatus('✅', 'Solution found!', 'success');
    } else {
      setStatus('❌', 'No solution exists for this puzzle.', 'error');
    }

    isSolving = false;
    document.getElementById('solve-btn').disabled = false;
  }, 50);
}

function showStepsLog() {
  const panel = document.getElementById('steps-panel');
  const log = document.getElementById('steps-log');
  panel.style.display = 'block';
  log.innerHTML = '';

  const maxSteps = Math.min(solvingSteps.length, 500);
  for (let i = 0; i < maxSteps; i++) {
    const step = solvingSteps[i];
    const line = document.createElement('div');
    line.style.padding = '2px 0';

    if (step.type === 'assign') {
      line.innerHTML = `<span style="color: var(--accent-cyan)">↳ Assign</span> ${step.letter} = ${step.digit}`;
    } else if (step.type === 'backtrack') {
      line.innerHTML = `<span style="color: var(--accent-red)">↩ Backtrack</span> ${step.letter} ≠ ${step.digit}`;
    } else if (step.type === 'solution') {
      line.innerHTML = `<span style="color: var(--accent-green)">✅ Solution Found!</span>`;
    }
    log.appendChild(line);
  }

  if (solvingSteps.length > maxSteps) {
    const more = document.createElement('div');
    more.style.color = 'var(--text-muted)';
    more.textContent = `... ${solvingSteps.length - maxSteps} more steps`;
    log.appendChild(more);
  }
}

function resetPuzzle() {
  isSolving = false;
  document.getElementById('solve-btn').disabled = false;
  document.getElementById('numeric-display').innerHTML = '';
  document.getElementById('steps-panel').style.display = 'none';
  document.getElementById('mapping-grid').innerHTML = '';
  solvingSteps = [];
  ['stat-assignments', 'stat-backtracks', 'stat-letters', 'stat-time'].forEach(id => {
    document.getElementById(id).textContent = '—';
  });
  setStatus('🟢', 'Ready — Select a puzzle or enter a custom one, then click Solve.');
  const preset = document.getElementById('preset-select').value;
  if (preset !== 'custom') displayEquation(preset);
}

function setStatus(icon, message, type = '') {
  const bar = document.getElementById('status-bar');
  bar.innerHTML = `<span>${icon}</span> ${message}`;
  bar.className = 'status-bar' + (type ? ' ' + type : '');
}

init();
