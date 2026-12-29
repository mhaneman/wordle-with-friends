export type LetterState = "correct" | "present" | "absent";

export interface User {
  id: string;
  username: string;
}

export interface GuessRow {
  word: string;
  states: LetterState[];
}

export interface GameToday {
  puzzleDate: string;
  maxGuesses: number;
  berserk: boolean;
  berserkDeclined?: boolean;
  guesses: GuessRow[];
  status: "in_progress" | "won" | "lost";
  guessCount?: number;
  points?: number;
  answer?: string;
}

export interface GuessResponse extends GameToday {
  word: string;
  states: LetterState[];
  guessNum: number;
  answer?: string;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  username: string;
  guessCount: number;
  points: number;
  berserk: boolean;
  completedAt: string;
}

export interface LeaderboardToday {
  puzzleDate: string;
  entries: LeaderboardEntry[];
  myRank?: number;
  viewerFinished: boolean;
}

export interface PlayerTodayGuesses {
  userId: string;
  username: string;
  puzzleDate: string;
  maxGuesses: number;
  berserk: boolean;
  guesses: GuessRow[];
  status: "won" | "lost";
  guessCount: number;
  points: number;
  answer?: string;
}

export interface WeeklyLeaderboardEntry {
  rank: number;
  userId: string;
  username: string;
  totalPoints: number;
  gamesPlayed: number;
}

export interface LeaderboardWeek {
  weekStart: string;
  weekEnd: string;
  entries: WeeklyLeaderboardEntry[];
  myRank?: number;
}

export interface HighestWeeklyEntry {
  rank: number;
  userId: string;
  username: string;
  totalPoints: number;
  weekStart: string;
  weekEnd: string;
}

export interface LeaderboardHighestWeekly {
  entries: HighestWeeklyEntry[];
  myRank?: number;
}
