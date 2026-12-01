/** Matches backend game.PointsFromGuessCount. Normal: 7 − n (1 guess = 6). Berserk is 9 − n. */
export function regularWinPoints(guessCount: number): number {
  return 7 - guessCount;
}

export function berserkWinPoints(guessCount: number): number {
  return 9 - guessCount;
}

export const REGULAR_MAX_GUESSES = 6;
export const BERSERK_MAX_GUESSES = 4;
