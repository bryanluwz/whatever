// Gamxia ChatGPT
import { CellState } from '../typings/pages/TicTacNoePage';

const SIZE = 5;

const DIRECTIONS = [
  [0, 1], // Horizontal
  [1, 0], // Vertical
  [1, 1], // Diagonal down-right
  [1, -1], // Diagonal down-left
];

const winningLines: number[][] = [];

for (let row = 0; row < SIZE; row++) {
  for (let col = 0; col < SIZE; col++) {
    for (const [dr, dc] of DIRECTIONS) {
      const endRow = row + dr * 2;
      const endCol = col + dc * 2;

      if (endRow >= 0 && endRow < SIZE && endCol >= 0 && endCol < SIZE) {
        winningLines.push([row * SIZE + col, (row + dr) * SIZE + col + dc, endRow * SIZE + endCol]);
      }
    }
  }
}

const randomChoice = (cells: number[]) => cells[Math.floor(Math.random() * cells.length)];

const LEGAL_CELLS = [6, 7, 8, 11, 12, 13, 16, 17, 18];

const ALL_CELLS = Array.from({ length: 25 }, (_, i) => i);

function findWinningMove(
  board: CellState[],
  player: CellState,
  candidates: number[]
): number | null {
  for (const index of candidates) {
    if (board[index] !== CellState.EMPTY) continue;

    const winningLine = winningLines.some(
      (line) =>
        line.includes(index) && line.every((cell) => cell === index || board[cell] === player)
    );

    if (winningLine) return index;
  }

  return null;
}

// Find a legal empty cell closest to an existing bot mark.
// Diagonal neighbours count as adjacent.
function findAdjacentMove(board: CellState[]): number | null {
  const botCells = board
    .map((state, index) => (state === CellState.COMP ? index : -1))
    .filter((index) => index !== -1);

  if (botCells.length === 0) return null;

  const emptyLegalCells = LEGAL_CELLS.filter((index) => board[index] === CellState.EMPTY);

  if (emptyLegalCells.length === 0) return null;

  const distances = emptyLegalCells.map((index) => {
    const row = Math.floor(index / 5);
    const col = index % 5;

    return {
      index,
      distance: Math.min(
        ...botCells.map((botIndex) => {
          const botRow = Math.floor(botIndex / 5);
          const botCol = botIndex % 5;

          return Math.max(Math.abs(row - botRow), Math.abs(col - botCol));
        })
      ),
    };
  });

  const nearestDistance = Math.min(...distances.map((item) => item.distance));

  // Only choose adjacent cells.
  if (nearestDistance !== 1) return null;

  return randomChoice(
    distances.filter((item) => item.distance === nearestDistance).map((item) => item.index)
  );
}

function findUserAdjacentMove(board: CellState[]): number | null {
  const userCells = board
    .map((state, index) => (state === CellState.USER ? index : -1))
    .filter((index) => index !== -1);

  const candidates = LEGAL_CELLS.filter((index) => {
    if (board[index] !== CellState.EMPTY) return false;

    const row = Math.floor(index / 5);
    const col = index % 5;

    return userCells.some((userIndex) => {
      const userRow = Math.floor(userIndex / 5);
      const userCol = userIndex % 5;

      return Math.max(Math.abs(row - userRow), Math.abs(col - userCol)) === 1;
    });
  });

  return candidates.length > 0 ? randomChoice(candidates) : null;
}

// Main bot decision function.
export function getBotMove(grid: CellState[]): number | null {
  const emptyLegal = LEGAL_CELLS.filter((index) => grid[index] === CellState.EMPTY);

  const emptyIllegal = ALL_CELLS.filter(
    (index) => !LEGAL_CELLS.includes(index) && grid[index] === CellState.EMPTY
  );

  if (emptyLegal.length === 0 && emptyIllegal.length === 0) {
    return null;
  }

  // Priority 1: Win using a legal cell.
  const legalWin = findWinningMove(grid, CellState.COMP, emptyLegal);
  if (legalWin !== null) return legalWin;

  // Priority 2: Win using an illegal cell.
  const illegalWin = findWinningMove(grid, CellState.COMP, emptyIllegal);
  if (illegalWin !== null) return illegalWin;

  // Priority 3: Block the user's winning move.
  const userThreat = findWinningMove(grid, CellState.USER, emptyLegal);
  if (userThreat !== null) return userThreat;

  // Priority 4: Play adjacent to the nearest bot mark.
  const adjacentMove = findAdjacentMove(grid);
  if (adjacentMove !== null) return adjacentMove;

  // Priority 5: Place adjacent to a user mark.
  const userAdjacentMove = findUserAdjacentMove(grid);
  if (userAdjacentMove !== null) return userAdjacentMove;

  // Fallback: Random legal move.
  if (emptyLegal.length > 0) {
    return randomChoice(emptyLegal);
  }

  // No legal moves remaining.
  return null;
}
