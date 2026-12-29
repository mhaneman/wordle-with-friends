import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api/client";
import type { PlayerTodayGuesses } from "../api/types";
import { Grid } from "../components/Grid";
import { useDelayedLoading } from "../hooks/useDelayedLoading";

export function PlayerGuessesPage() {
  const { userId } = useParams<{ userId: string }>();
  const [data, setData] = useState<PlayerTodayGuesses | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const showLoading = useDelayedLoading(loading);

  useEffect(() => {
    if (!userId) {
      setError("Player not found");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    api<PlayerTodayGuesses>(`/api/v1/leaderboard/today/${userId}/guesses`)
      .then(setData)
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Failed to load"),
      )
      .finally(() => setLoading(false));
  }, [userId]);

  if (loading && !showLoading) {
    return null;
  }
  if (showLoading) {
    return <p className="text-muted m-auto">Loading guesses…</p>;
  }
  if (error || !data) {
    return (
      <div className="w-full max-w-md py-8 m-auto text-center">
        <p className="text-danger text-sm mb-4">{error || "Failed to load"}</p>
        <Link to="/leaderboard" className="text-sm text-correct hover:underline">
          Back to leaderboard
        </Link>
      </div>
    );
  }

  const resultLabel =
    data.status === "won"
      ? `${data.guessCount} ${data.guessCount === 1 ? "guess" : "guesses"} · ${data.points} ${data.points === 1 ? "point" : "points"}`
      : `Did not solve · ${data.points} points`;

  return (
    <div className="flex flex-col flex-1 min-h-0 basis-0 w-full h-full">
      <div className="shrink-0 pt-4 pb-2 text-center">
        <h1 className="text-xl font-bold">
          {data.username}
          {data.berserk && (
            <span className="ml-1.5 text-warning text-sm font-semibold">⚡</span>
          )}
        </h1>
        <p className="text-faint text-xs mt-1">{resultLabel}</p>
        <Link
          to="/leaderboard"
          className="inline-block mt-2 text-sm text-correct hover:underline"
        >
          Back to leaderboard
        </Link>
      </div>
      <div className="game-board flex flex-1 flex-col items-center justify-start w-full min-h-0 mx-auto px-2 md:px-0">
        <Grid
          guesses={data.guesses}
          currentWord=""
          maxGuesses={data.maxGuesses}
          answer={data.status === "lost" ? data.answer : undefined}
        />
      </div>
    </div>
  );
}
