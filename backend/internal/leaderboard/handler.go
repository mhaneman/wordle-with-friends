package leaderboard

import (
	"encoding/json"
	"errors"
	"net/http"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/spaceclone/wordle-with-friends/backend/internal/auth"
	"github.com/spaceclone/wordle-with-friends/backend/internal/game"
	"github.com/spaceclone/wordle-with-friends/backend/internal/store"
)

type Handler struct {
	store *store.Store
}

func NewHandler(st *store.Store) *Handler {
	return &Handler{store: st}
}

func (h *Handler) Today(w http.ResponseWriter, r *http.Request) {
	date := game.TodayPuzzleDate()
	entries, err := h.store.GetLeaderboard(r.Context(), date, 50)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "leaderboard error")
		return
	}
	if entries == nil {
		entries = []store.LeaderboardEntry{}
	}
	resp := map[string]interface{}{
		"puzzleDate":     date.Format("2006-01-02"),
		"entries":        entries,
		"viewerFinished": false,
	}
	if user := auth.UserFromContext(r.Context()); user != nil {
		for _, e := range entries {
			if e.UserID == user.ID {
				resp["myRank"] = e.Rank
				break
			}
		}
		if finished, err := h.viewerFinishedToday(r, user.ID, date); err != nil {
			writeError(w, http.StatusInternalServerError, "leaderboard error")
			return
		} else {
			resp["viewerFinished"] = finished
		}
	}
	writeJSON(w, http.StatusOK, resp)
}

func (h *Handler) TodayGuesses(w http.ResponseWriter, r *http.Request) {
	viewer := auth.UserFromContext(r.Context())
	if viewer == nil {
		writeError(w, http.StatusUnauthorized, "not authenticated")
		return
	}
	targetID, err := uuid.Parse(chi.URLParam(r, "userId"))
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid id")
		return
	}

	date := game.TodayPuzzleDate()
	finished, err := h.viewerFinishedToday(r, viewer.ID, date)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "leaderboard error")
		return
	}
	if !finished {
		writeError(w, http.StatusForbidden, "finish today's puzzle first")
		return
	}

	target, err := h.store.FindUserByID(r.Context(), targetID)
	if errors.Is(err, store.ErrNotFound) {
		writeError(w, http.StatusNotFound, "player not found")
		return
	}
	if err != nil {
		writeError(w, http.StatusInternalServerError, "leaderboard error")
		return
	}

	gr, err := h.store.GetGame(r.Context(), target.ID, date)
	if errors.Is(err, store.ErrNotFound) || (err == nil && gr.InProgress) {
		writeError(w, http.StatusNotFound, "guesses not available")
		return
	}
	if err != nil {
		writeError(w, http.StatusInternalServerError, "leaderboard error")
		return
	}

	guessCount := 0
	if gr.GuessCount != nil {
		guessCount = *gr.GuessCount
	} else {
		guessCount = len(gr.Guesses)
	}
	status := "lost"
	if gr.Won {
		status = "won"
	}
	resp := map[string]interface{}{
		"userId":     target.ID,
		"username":   target.Username,
		"puzzleDate": date.Format("2006-01-02"),
		"maxGuesses": game.MaxGuessesForGame(gr.Berserk),
		"berserk":    gr.Berserk,
		"guesses":    gr.Guesses,
		"status":     status,
		"guessCount": guessCount,
		"points":     game.AwardedPoints(gr.Won, guessCount, gr.Berserk),
	}
	if !gr.Won {
		if answer, err := h.store.GetDailyPuzzleWord(r.Context(), date); err == nil {
			resp["answer"] = answer
		}
	}
	writeJSON(w, http.StatusOK, resp)
}

func (h *Handler) viewerFinishedToday(r *http.Request, userID uuid.UUID, date time.Time) (bool, error) {
	gr, err := h.store.GetGame(r.Context(), userID, date)
	if errors.Is(err, store.ErrNotFound) {
		return false, nil
	}
	if err != nil {
		return false, err
	}
	return !gr.InProgress, nil
}

func (h *Handler) Week(w http.ResponseWriter, r *http.Request) {
	weekStart, weekEnd := game.WeekRange(time.Now())
	entries, err := h.store.GetWeeklyLeaderboard(r.Context(), weekStart, weekEnd, 50)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "leaderboard error")
		return
	}
	if entries == nil {
		entries = []store.WeeklyLeaderboardEntry{}
	}
	resp := map[string]interface{}{
		"weekStart": weekStart.Format("2006-01-02"),
		"weekEnd":   weekEnd.Format("2006-01-02"),
		"entries":   entries,
	}
	if user := auth.UserFromContext(r.Context()); user != nil {
		for _, e := range entries {
			if e.UserID == user.ID {
				resp["myRank"] = e.Rank
				break
			}
		}
	}
	writeJSON(w, http.StatusOK, resp)
}

func (h *Handler) HighestWeekly(w http.ResponseWriter, r *http.Request) {
	entries, err := h.store.GetHighestWeeklyScores(r.Context(), 3)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "leaderboard error")
		return
	}
	if entries == nil {
		entries = []store.HighestWeeklyEntry{}
	}
	resp := map[string]interface{}{
		"entries": entries,
	}
	if user := auth.UserFromContext(r.Context()); user != nil {
		for _, e := range entries {
			if e.UserID == user.ID {
				resp["myRank"] = e.Rank
				break
			}
		}
	}
	writeJSON(w, http.StatusOK, resp)
}

func writeJSON(w http.ResponseWriter, status int, v interface{}) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}

func writeError(w http.ResponseWriter, status int, msg string) {
	writeJSON(w, status, map[string]string{"error": msg})
}
