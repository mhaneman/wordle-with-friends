import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import type {
  LeaderboardHighestWeekly,
  LeaderboardToday,
  LeaderboardWeek,
} from "../api/types";
import { useAuth } from "../hooks/useAuth";
import { useDelayedLoading } from "../hooks/useDelayedLoading";

type Period = "today" | "week";

const tabClass = ({ isActive }: { isActive: boolean }) =>
  `px-3 py-1 text-sm font-semibold uppercase tracking-wide rounded ${
    isActive
      ? "bg-surface-raised text-ink"
      : "text-muted hover:text-ink"
  }`;

export function LeaderboardPage() {
  const [period, setPeriod] = useState<Period>("today");
  const [today, setToday] = useState<LeaderboardToday | null>(null);
  const [week, setWeek] = useState<LeaderboardWeek | null>(null);
  const [highestWeekly, setHighestWeekly] =
    useState<LeaderboardHighestWeekly | null>(null);
  const [error, setError] = useState("");
  const [highestWeeklyError, setHighestWeeklyError] = useState("");
  const [loading, setLoading] = useState(true);
  const [highestWeeklyLoading, setHighestWeeklyLoading] = useState(true);
  const { user } = useAuth();

  const periodData = period === "today" ? today : week;
  // Only show loading when there is nothing to display yet (not on tab refresh).
  const showLoading = useDelayedLoading(loading && periodData == null);
  const showHighestWeeklyLoading = useDelayedLoading(
    highestWeeklyLoading && highestWeekly == null,
  );

  useEffect(() => {
    const hasCached = (period === "today" ? today : week) != null;
    if (!hasCached) {
      setLoading(true);
    }
    setError("");
    const load =
      period === "today"
        ? api<LeaderboardToday>("/api/v1/leaderboard/today").then(setToday)
        : api<LeaderboardWeek>("/api/v1/leaderboard/week").then(setWeek);
    load
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Failed to load"),
      )
      .finally(() => setLoading(false));
    // Refetch when the tab changes only; today/week are read for cache check.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional
  }, [period]);

  useEffect(() => {
    setHighestWeeklyLoading(true);
    setHighestWeeklyError("");
    api<LeaderboardHighestWeekly>("/api/v1/leaderboard/highest-weekly")
      .then(setHighestWeekly)
      .catch((err) =>
        setHighestWeeklyError(
          err instanceof Error ? err.message : "Failed to load",
        ),
      )
      .finally(() => setHighestWeeklyLoading(false));
  }, []);

  const myRank = period === "today" ? today?.myRank : week?.myRank;
  const subtitle =
    period === "today"
      ? today
        ? `${today.puzzleDate} · Today's points`
        : ""
      : week
        ? `${week.weekStart} – ${week.weekEnd} · Weekly total`
        : "";

  return (
    <div className="w-full max-w-md py-4 pb-8">
      <h1 className="text-xl font-bold text-center mb-4">Leaderboard</h1>

      <div className="flex justify-center gap-2 mb-4">
        <button type="button" onClick={() => setPeriod("today")} className={tabClass({ isActive: period === "today" })}>
          Today
        </button>
        <button type="button" onClick={() => setPeriod("week")} className={tabClass({ isActive: period === "week" })}>
          This week
        </button>
      </div>

      {subtitle && (
        <p className="text-faint text-xs text-center mb-6">{subtitle}</p>
      )}

      {myRank != null && (
        <p className="text-correct text-sm text-center mb-4">
          Your rank: #{myRank}
        </p>
      )}

      {showLoading && (
        <p className="text-muted text-center">Loading…</p>
      )}
      {error && <p className="text-danger text-center text-sm">{error}</p>}

      {!error && period === "today" && today && (
        <LeaderboardDailyTable
          entries={today.entries}
          userId={user?.id}
          canViewGuesses={today.viewerFinished}
        />
      )}

      {!error && period === "week" && week && (
        <LeaderboardWeeklyTable entries={week.entries} userId={user?.id} />
      )}

      <section className="mt-10">
        <h2 className="text-lg font-bold text-center mb-1">
          Highest weekly score
        </h2>
        <p className="text-faint text-xs text-center mb-6">
          Top 3 weeks of all time
        </p>

        {highestWeekly?.myRank != null && (
          <p className="text-correct text-sm text-center mb-4">
            Your rank: #{highestWeekly.myRank}
          </p>
        )}

        {showHighestWeeklyLoading && (
          <p className="text-muted text-center">Loading…</p>
        )}
        {highestWeeklyError && (
          <p className="text-danger text-center text-sm">{highestWeeklyError}</p>
        )}
        {!highestWeeklyError && highestWeekly && (
          <LeaderboardHighestWeeklyTable
            entries={highestWeekly.entries}
            userId={user?.id}
          />
        )}
      </section>
    </div>
  );
}

function LeaderboardDailyTable({
  entries,
  userId,
  canViewGuesses,
}: {
  entries: LeaderboardToday["entries"];
  userId?: string;
  canViewGuesses: boolean;
}) {
  if (entries.length === 0) {
    return (
      <p className="text-muted text-center text-sm">
        No completed games yet today.
      </p>
    );
  }
  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="text-faint border-b border-line">
          <th className="py-2 pl-4 text-left w-12">#</th>
          <th className="py-2 text-left">Player</th>
          <th className="py-2 pr-4 text-right w-16">Pts</th>
          {canViewGuesses && <th className="py-2 pr-4 text-right w-20" />}
        </tr>
      </thead>
      <tbody>
        {entries.map((e) => (
          <tr
            key={e.userId}
            className={`border-b border-line-subtle ${
              userId === e.userId ? "bg-surface/50" : ""
            }`}
          >
            <td className="py-2.5 pl-4 text-muted">{e.rank}</td>
            <td className="py-2.5 font-medium">
              {e.username}
              {e.berserk && (
                <span className="ml-1.5 text-warning text-xs font-semibold">
                  ⚡
                </span>
              )}
            </td>
            <td className="py-2.5 pr-4 text-right font-bold">{e.points}</td>
            {canViewGuesses && (
              <td className="py-2.5 pr-4 text-right">
                <Link
                  to={`/leaderboard/${e.userId}`}
                  className="text-correct text-xs font-semibold hover:underline"
                >
                  Guesses
                </Link>
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function LeaderboardHighestWeeklyTable({
  entries,
  userId,
}: {
  entries: LeaderboardHighestWeekly["entries"];
  userId?: string;
}) {
  if (entries.length === 0) {
    return (
      <p className="text-muted text-center text-sm">
        No weekly scores yet.
      </p>
    );
  }
  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="text-faint border-b border-line">
          <th className="py-2 pl-4 text-left w-12">#</th>
          <th className="py-2 text-left">Player</th>
          <th className="py-2 pr-4 text-right w-16">Pts</th>
        </tr>
      </thead>
      <tbody>
        {entries.map((e) => (
          <tr
            key={`${e.userId}-${e.weekStart}`}
            className={`border-b border-line-subtle ${
              userId === e.userId ? "bg-surface/50" : ""
            }`}
          >
            <td className="py-2.5 pl-4 text-muted">{e.rank}</td>
            <td className="py-2.5">
              <div className="font-medium">{e.username}</div>
              <div className="text-faint text-xs">
                {e.weekStart.slice(0, 10)} – {e.weekEnd.slice(0, 10)}
              </div>
            </td>
            <td className="py-2.5 pr-4 text-right font-bold">{e.totalPoints}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function LeaderboardWeeklyTable({
  entries,
  userId,
}: {
  entries: LeaderboardWeek["entries"];
  userId?: string;
}) {
  if (entries.length === 0) {
    return (
      <p className="text-muted text-center text-sm">
        No completed games this week yet.
      </p>
    );
  }
  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="text-faint border-b border-line">
          <th className="py-2 pl-4 text-left w-12">#</th>
          <th className="py-2 text-left">Player</th>
          <th className="py-2 pr-6 text-right w-20">Days</th>
          <th className="py-2 pr-4 text-right w-14">Pts</th>
        </tr>
      </thead>
      <tbody>
        {entries.map((e) => (
          <tr
            key={e.userId}
            className={`border-b border-line-subtle ${
              userId === e.userId ? "bg-surface/50" : ""
            }`}
          >
            <td className="py-2.5 pl-4 text-muted">{e.rank}</td>
            <td className="py-2.5 font-medium">{e.username}</td>
            <td className="py-2.5 pr-6 text-right text-muted">
              {e.gamesPlayed}
            </td>
            <td className="py-2.5 pr-4 text-right font-bold">{e.totalPoints}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
