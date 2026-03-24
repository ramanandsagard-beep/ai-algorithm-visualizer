// ===== Intelligent Agent Info — PEAS & Agent Types =====

const PEAS_DATA = [
  {
    module: '🧩 8-Puzzle Solver',
    icon: '🧩',
    color: 'var(--accent-cyan)',
    peas: {
      performance: 'Minimize the number of moves to reach the goal state; minimize computation time and nodes explored.',
      environment: '3×3 grid with 8 numbered tiles (1–8) and one blank space. The tiles can be slid up, down, left, or right into the blank space.',
      actuators: 'Move the blank tile in one of four directions: Up, Down, Left, Right (effectively sliding an adjacent tile).',
      sensors: 'Current configuration of all 9 positions in the grid; position of the blank tile; goal state for comparison.'
    }
  },
  {
    module: '👑 N-Queens Solver',
    icon: '👑',
    color: 'var(--accent-purple)',
    peas: {
      performance: 'Successfully place all N queens on the board with zero conflicts (no two queens attacking each other).',
      environment: 'N×N chessboard where queens can be placed in any cell. Queens attack along rows, columns, and diagonals.',
      actuators: 'Place a queen in a specific row and column; remove a queen from a position during backtracking.',
      sensors: 'Current positions of all placed queens; which rows, columns, and diagonals are under attack.'
    }
  },
  {
    module: '🔐 Cryptarithmetic Solver',
    icon: '🔐',
    color: 'var(--accent-green)',
    peas: {
      performance: 'Find a valid digit assignment such that the arithmetic equation holds true, with all digits being unique.',
      environment: 'A set of unique letters from the puzzle words and an arithmetic constraint (e.g., SEND + MORE = MONEY). Digit domain: 0–9.',
      actuators: 'Assign a digit (0–9) to a letter; undo an assignment during backtracking.',
      sensors: 'Current letter-to-digit mapping; which digits are already used; whether constraints are satisfied or violated.'
    }
  },
  {
    module: '🟦 Sudoku Solver',
    icon: '🟦',
    color: 'var(--accent-cyan)',
    peas: {
      performance: 'Fill all 81 cells correctly, satisfying all row, column, and 3×3 box constraints.',
      environment: '9×9 grid partially filled with digits 1–9. Each row, column, and 3×3 sub-grid must contain all digits 1–9 exactly once.',
      actuators: 'Place a digit (1–9) in an empty cell; remove a digit during backtracking.',
      sensors: 'Current grid state; which cells are empty; which digits are valid for each empty cell based on row/column/box constraints.'
    }
  },
  {
    module: '🎮 Tic-Tac-Toe AI',
    icon: '🎮',
    color: 'var(--accent-orange)',
    peas: {
      performance: 'Win the game by getting 3 in a row, or at minimum achieve a draw. Never lose.',
      environment: '3×3 game board shared with an opponent. Two players alternate placing X and O marks.',
      actuators: 'Place the AI\'s mark (X or O) in an empty cell on the board.',
      sensors: 'Current board state (positions of X and O marks); whose turn it is; which cells are empty; detection of win/loss/draw.'
    }
  }
];

const AGENT_TYPES = [
  {
    name: 'Simple Reflex Agent',
    icon: '⚡',
    color: 'var(--accent-yellow)',
    description: 'Selects actions based only on the current percept, ignoring history. Uses condition-action rules (if-then).',
    example: 'Tic-Tac-Toe on Easy mode — picks a random empty cell without considering consequences.',
    diagram: 'Percept → Rules → Action',
    pros: 'Simple, fast, low computation',
    cons: 'Cannot handle complex environments; no memory of past states'
  },
  {
    name: 'Model-Based Reflex Agent',
    icon: '🗺️',
    color: 'var(--accent-cyan)',
    description: 'Maintains an internal model of the world\'s state. Tracks how the world evolves and what each action does.',
    example: '8-Puzzle Solver — tracks visited states to avoid revisiting them (uses a "closed set" as its model).',
    diagram: 'Percept + State → Model → Rules → Action',
    pros: 'Can handle partially observable environments; avoids repeated states',
    cons: 'More complex; needs accurate world model'
  },
  {
    name: 'Goal-Based Agent',
    icon: '🎯',
    color: 'var(--accent-green)',
    description: 'Uses goal information to determine desirable situations. Searches for action sequences to achieve the goal.',
    example: 'N-Queens — works toward the goal of placing all N queens without conflicts using backtracking.',
    diagram: 'Percept + State + Goal → Search → Action',
    pros: 'Flexible; can handle different goals; plans ahead',
    cons: 'Search can be expensive; may not find the optimal solution'
  },
  {
    name: 'Utility-Based Agent',
    icon: '📊',
    color: 'var(--accent-purple)',
    description: 'Uses a utility function to evaluate the "happiness" of different states. Chooses actions that maximize expected utility.',
    example: 'A* in 8-Puzzle — uses Manhattan Distance as utility to pick the best path. Tic-Tac-Toe Minimax — evaluates game states with scores.',
    diagram: 'Percept + State + Utility Function → Maximize → Action',
    pros: 'Makes optimal decisions; handles trade-offs and uncertainty',
    cons: 'Utility function can be hard to define; more computationally intensive'
  }
];

function init() {
  renderPEAS();
  renderAgentTypes();
}

function renderPEAS() {
  const container = document.getElementById('peas-accordion');

  PEAS_DATA.forEach((item, idx) => {
    const div = document.createElement('div');
    div.className = 'accordion-item' + (idx === 0 ? ' open' : '');
    div.innerHTML = `
      <div class="accordion-header" onclick="toggleAccordion(this)">
        <span>${item.module}</span>
        <span class="icon">▼</span>
      </div>
      <div class="accordion-body">
        <div class="accordion-content">
          <table class="info-table">
            <thead>
              <tr>
                <th style="width: 140px;">Component</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong style="color:var(--accent-cyan)">P</strong> — Performance</td>
                <td>${item.peas.performance}</td>
              </tr>
              <tr>
                <td><strong style="color:var(--accent-purple)">E</strong> — Environment</td>
                <td>${item.peas.environment}</td>
              </tr>
              <tr>
                <td><strong style="color:var(--accent-green)">A</strong> — Actuators</td>
                <td>${item.peas.actuators}</td>
              </tr>
              <tr>
                <td><strong style="color:var(--accent-orange)">S</strong> — Sensors</td>
                <td>${item.peas.sensors}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    `;
    container.appendChild(div);
  });
}

function renderAgentTypes() {
  const container = document.getElementById('agent-types-accordion');

  AGENT_TYPES.forEach((agent, idx) => {
    const div = document.createElement('div');
    div.className = 'accordion-item' + (idx === 0 ? ' open' : '');
    div.innerHTML = `
      <div class="accordion-header" onclick="toggleAccordion(this)">
        <span>${agent.icon} ${agent.name}</span>
        <span class="icon">▼</span>
      </div>
      <div class="accordion-body">
        <div class="accordion-content">
          <p style="color: var(--text-secondary); line-height: 1.7; margin-bottom: var(--space-md);">
            ${agent.description}
          </p>
          <div style="padding: var(--space-sm) var(--space-md); background: var(--bg-card); border-radius: var(--radius-sm); font-family: monospace; color: ${agent.color}; margin-bottom: var(--space-md); text-align: center;">
            ${agent.diagram}
          </div>
          <div style="font-size: 0.85rem; color: var(--text-secondary); margin-bottom: var(--space-sm);">
            <strong style="color: var(--accent-green);">Example in our project:</strong> ${agent.example}
          </div>
          <div style="display: flex; gap: var(--space-md); margin-top: var(--space-md);">
            <div style="flex:1; padding: var(--space-sm) var(--space-md); background: rgba(52, 211, 153, 0.08); border-radius: var(--radius-sm); font-size: 0.8rem;">
              <strong style="color: var(--accent-green);">✅ Pros:</strong>
              <span style="color: var(--text-secondary);"> ${agent.pros}</span>
            </div>
            <div style="flex:1; padding: var(--space-sm) var(--space-md); background: rgba(248, 113, 113, 0.08); border-radius: var(--radius-sm); font-size: 0.8rem;">
              <strong style="color: var(--accent-red);">❌ Cons:</strong>
              <span style="color: var(--text-secondary);"> ${agent.cons}</span>
            </div>
          </div>
        </div>
      </div>
    `;
    container.appendChild(div);
  });
}

function toggleAccordion(header) {
  const item = header.parentElement;
  item.classList.toggle('open');
}

init();
