package game

const (
	MaxGuesses        = 6
	BerserkMaxGuesses = 4
)

func MaxGuessesForGame(berserk bool) int {
	if berserk {
		return BerserkMaxGuesses
	}
	return MaxGuesses
}

// PointsFromGuessCount returns points for a win.
// Normal: 7 − guesses (1 guess = 6, 6 guesses = 1). Berserk adds 2.
func PointsFromGuessCount(guessCount int, berserk bool) int {
	points := 7 - guessCount
	if berserk {
		points += 2
	}
	return points
}

// AwardedPoints is the score for a finished game.
// A win is 6 down to 1. A loss is 0. Keep in sync with store.gamePointsSQL.
func AwardedPoints(won bool, guessCount int, berserk bool) int {
	if !won {
		return 0
	}
	return PointsFromGuessCount(guessCount, berserk)
}
