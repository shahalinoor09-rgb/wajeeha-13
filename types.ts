
export enum Move {
  ROCK = 'ROCK',
  PAPER = 'PAPER',
  SCISSORS = 'SCISSORS'
}

export enum Difficulty {
  EASY = 'EASY',
  TACTICAL = 'TACTICAL',
  MIND_READER = 'MIND_READER'
}

export enum GameResult {
  WIN = 'WIN',
  LOSS = 'LOSS',
  DRAW = 'DRAW'
}

export interface Round {
  id: string;
  userMove: Move;
  aiMove: Move;
  result: GameResult;
  timestamp: number;
  commentary?: string;
}

export interface Stats {
  wins: number;
  losses: number;
  draws: number;
  totalRounds: number;
}
