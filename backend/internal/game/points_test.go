package game

import "testing"

func TestAwardedPoints(t *testing.T) {
	tests := []struct {
		name       string
		won        bool
		guessCount int
		berserk    bool
		want       int
	}{
		{name: "one guess", won: true, guessCount: 1, want: 6},
		{name: "six guesses", won: true, guessCount: 6, want: 1},
		{name: "normal win", won: true, guessCount: 3, want: 4},
		{name: "berserk one guess", won: true, guessCount: 1, berserk: true, want: 8},
		{name: "berserk four guesses", won: true, guessCount: 4, berserk: true, want: 5},
		{name: "berserk win", won: true, guessCount: 2, berserk: true, want: 7},
		{name: "loss", want: 0},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got := AwardedPoints(tt.won, tt.guessCount, tt.berserk)
			if got != tt.want {
				t.Fatalf("AwardedPoints() = %d, want %d", got, tt.want)
			}
		})
	}
}
