package main

import (
	"context"
	"log"
	"os"
	"strings"

	"github.com/spaceclone/wordle-with-friends/backend/internal/seed"
	"github.com/spaceclone/wordle-with-friends/backend/internal/store"
)

func main() {
	if strings.EqualFold(strings.TrimSpace(os.Getenv("APP_ENV")), "production") {
		log.Fatal("refusing to seed users in production")
	}
	if !seedEnabled() {
		log.Fatal("SEED_DEV_USERS is not enabled")
	}

	databaseURL := os.Getenv("DATABASE_URL")
	if databaseURL == "" {
		log.Fatal("DATABASE_URL is required")
	}

	ctx := context.Background()
	st, err := store.New(ctx, databaseURL)
	if err != nil {
		log.Fatalf("database: %v", err)
	}
	defer st.Close()

	if err := seed.Dev(ctx, st); err != nil {
		log.Fatalf("seed: %v", err)
	}
}

func seedEnabled() bool {
	v := strings.ToLower(strings.TrimSpace(os.Getenv("SEED_DEV_USERS")))
	return v == "1" || v == "true" || v == "yes"
}
