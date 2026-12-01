/** Win points. Normal: 7 − n (1 guess = 6, 6 guesses = 1). Berserk adds 2. A loss is 0. */
export function pointsIfWonOnGuess(guessNum: number, berserk: boolean): number {
  const points = 7 - guessNum;
  return berserk ? points + 2 : points;
}
