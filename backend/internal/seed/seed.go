package seed

import (
	"context"
	"errors"
	"fmt"
	"log"

	"github.com/spaceclone/wordle-with-friends/backend/internal/auth"
	"github.com/spaceclone/wordle-with-friends/backend/internal/store"
)

// DevUsers are local-only accounts created for testing.
var DevUsers = []struct {
	Username string
	Password string
}{
	{Username: "alice", Password: "test"},
	{Username: "bob", Password: "test"},
}

// Dev inserts the local test users if they do not already exist.
// Existing rows are left unchanged, including their passwords.
func Dev(ctx context.Context, st *store.Store) error {
	for _, u := range DevUsers {
		if _, err := st.FindUserByUsername(ctx, u.Username); err == nil {
			log.Printf("seed: user %s already exists", u.Username)
			continue
		} else if !errors.Is(err, store.ErrNotFound) {
			return fmt.Errorf("lookup %s: %w", u.Username, err)
		}

		hash, err := auth.HashPassword(u.Password)
		if err != nil {
			return fmt.Errorf("hash password for %s: %w", u.Username, err)
		}
		if _, err := st.CreateUser(ctx, u.Username, &hash); err != nil {
			if errors.Is(err, store.ErrUsernameExists) {
				log.Printf("seed: user %s already exists", u.Username)
				continue
			}
			return fmt.Errorf("create %s: %w", u.Username, err)
		}
		log.Printf("seed: created user %s", u.Username)
	}
	return nil
}
