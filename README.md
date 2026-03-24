# 🧠 AI Algorithm Visualizer

> **Interactive Web-Based Platform for Visualizing AI Search and Problem-Solving Algorithms**

An interactive web application that visualizes and compares key AI algorithms through classic problem domains. Built with pure HTML, CSS, and JavaScript — no frameworks needed.

![Dashboard](https://img.shields.io/badge/Modules-6-blue?style=for-the-badge)
![Tech](https://img.shields.io/badge/Tech-HTML%20%7C%20CSS%20%7C%20JS-orange?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

---

## 📋 Modules

| # | Module | Problem Domain | AI Concepts |
|---|--------|---------------|-------------|
| 1 | 🧩 **8-Puzzle Solver** | Sliding tile puzzle | BFS, DFS, A* (Manhattan Distance, Misplaced Tiles), Custom Goal States |
| 2 | 👑 **N-Queens Solver** | Queen placement | Backtracking, CSP, User-placed Queen Constraints |
| 3 | 🔐 **Cryptarithmetic Solver** | SEND+MORE=MONEY | CSP, Constraint Propagation, Backtracking |
| 4 | 🟦 **Sudoku Solver** | 9×9 Sudoku grid | Backtracking, CSP |
| 5 | 🎮 **Tic-Tac-Toe AI** | Game playing | Minimax, Alpha-Beta Pruning, Adversarial Search |
| 6 | 🤖 **Intelligent Agent Info** | Agent theory | PEAS Descriptions, Agent Types & Architectures |

---

## 🚀 Features

- **Step-by-step animated visualization** of each algorithm
- **Algorithm comparison** with stats (nodes explored, time, path length)
- **Interactive input** — click to place queens, slide tiles, play games
- **Custom goal states** in 8-Puzzle (Standard, Reverse, Spiral, Custom)
- **User-placed constraints** in N-Queens with conflict detection
- **Multiple difficulty levels** in Tic-Tac-Toe (Easy → Expert)
- **Highest-digit-first optimization** in Cryptarithmetic
- **Dark theme** with glassmorphism UI and smooth animations
- **Fully responsive** — works on desktop and mobile

---

## 🛠️ Tech Stack

- **HTML5** — Semantic structure
- **CSS3** — Custom properties, glassmorphism, animations, responsive grid
- **JavaScript (ES6+)** — All algorithms implemented in vanilla JS
- **No frameworks or dependencies** — runs entirely in the browser

---

## 📂 Project Structure

```
ai-algorithm-visualizer/
├── index.html                    # Dashboard / Landing page
├── css/
│   └── styles.css                # Global design system
├── js/
│   ├── eight-puzzle.js           # BFS, DFS, A* algorithms
│   ├── nqueens.js                # Backtracking with user constraints
│   ├── cryptarithmetic.js        # CSP solver (highest-digit-first)
│   ├── sudoku.js                 # Backtracking + CSP
│   ├── tictactoe.js              # Minimax & Alpha-Beta Pruning
│   └── agent-info.js             # PEAS tables & Agent types
└── pages/
    ├── eight-puzzle.html
    ├── nqueens.html
    ├── cryptarithmetic.html
    ├── sudoku.html
    ├── tictactoe.html
    └── agent-info.html
```

---

## 🎯 Algorithms Covered

### Search Algorithms
- **BFS (Breadth-First Search)** — Guaranteed shortest path using FIFO queue
- **DFS (Depth-First Search)** — Memory-efficient depth exploration using LIFO stack
- **A\* Search** — Optimal pathfinding with heuristics (Manhattan Distance, Misplaced Tiles)

### Constraint Satisfaction (CSP)
- **Backtracking** — Systematic constraint-aware search
- **Constraint Propagation** — Reducing domains before search

### Adversarial Search
- **Minimax** — Optimal game-playing by maximizing/minimizing scores
- **Alpha-Beta Pruning** — Optimized Minimax with branch pruning

### Intelligent Agents
- **PEAS Framework** — Performance, Environment, Actuators, Sensors
- **Agent Types** — Simple Reflex, Model-Based, Goal-Based, Utility-Based

---

## 🏃 How to Run

1. **Clone the repository:**
   ```bash
   git clone https://github.com/ramanandsagard-beep/ai-algorithm-visualizer.git
   ```

2. **Open in browser:**
   ```bash
   # Simply open index.html in any browser
   # Or use a local server:
   npx http-server . -p 8080
   ```

3. **Visit:** `http://localhost:8080`

---

## 📸 Screenshots

### Dashboard
Modern dark-themed landing page with 6 module cards.

### 8-Puzzle Solver
Solve with BFS, DFS, or A* — watch animated step-by-step solutions.

### N-Queens
Click to place queens → see attack zones → solve with constraints.

### Tic-Tac-Toe AI
Play against Minimax/Alpha-Beta AI — see evaluated moves and scores.

---

## 🤖 PEAS Descriptions

| Module | Performance | Environment | Actuators | Sensors |
|--------|-------------|-------------|-----------|---------|
| 8-Puzzle | Min moves & time | 3×3 grid | Slide tiles | Grid state |
| N-Queens | Zero conflicts | N×N board | Place/remove queens | Queen positions |
| Cryptarithmetic | Valid digit mapping | Letters + equation | Assign digits | Constraint violations |
| Sudoku | Fill all cells correctly | 9×9 grid | Place digits | Row/col/box constraints |
| Tic-Tac-Toe | Win or draw | 3×3 board + opponent | Place X/O | Board state |

---

## 👨‍💻 Author

**Ramanand Sagar D**

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
