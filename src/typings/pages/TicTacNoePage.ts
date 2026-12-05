export const CellState = {
  EMPTY: 'EMPTY',
  USER: 'USER',
  COMP: 'COMP',
} as const;

export type CellState = (typeof CellState)[keyof typeof CellState];
