"use client";

import { useMemo } from "react";
import Link from "next/link";
import { endOfWeek, isWithinInterval, parseISO, startOfWeek } from "date-fns";
import { useMomentum } from "@/lib/momentum-context";
import { useActiveTrack } from "@/lib/use-active-track";
import type { MomentumState, PlanItem } from "@/lib/types";

export default function TodayPage() {
  const { state, actions, ready } = useMomentum();
  const activeTrack = useActiveTrack();
  const activeTrackId = activeTrack?.id;

  const focusItems = useMemo(() => {
    const items = Object.values(state.planItems).filter((item) => {
      if (activeTrackId && item.trackId !== activeTrackId) return false;
      return item.stage !== "posted";
    });

    items.sort((a, b) => {
      const aDate = resolveDate(a);
      const bDate = resolveDate(b);
      if (!aDate && !bDate) return 0;
      if (!aDate) return 1;
      if (!bDate) return -1;
      return aDate.localeCompare(bDate);
    });

    return items.slice(0, 6);
  }, [state.planItems, activeTrackId]);

  const { score, guidance } = useMemo(() => {
    return calculateMomentum(state, activeTrackId);
  }, [state, activeTrackId]);

  const showEmptyState = ready && focusItems.length === 0;

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-6 py-8">
      <header className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-wide text-muted-foreground">
            Today
          </p>
          <h1 className="text-3xl font-semibold">Momentum</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Your 1–2 most important actions stay scoped to{" "}
            {activeTrack?.name ?? "all tracks"}.
          </p>
        </div>
        <Link
          href="/planner"
          className="inline-flex items-center rounded-md border px-4 py-2 text-sm"
        >
          Open Planner
        </Link>
      </header>

      <section className="grid gap-6 md:grid-cols-[2fr_1fr]">
        <div className="rounded-lg border p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Today’s Important Actions</h2>
            <span className="text-xs text-muted-foreground">
              {focusItems.length ? `${focusItems.length} queued` : "Ready soon"}
            </span>
          </div>

          {showEmptyState ? (
            <div className="mt-6 space-y-3 text-sm text-muted-foreground">
              <p>Planner is empty for this track.</p>
              <ul className="list-inside list-disc space-y-1">
                <li>Head to Planner and drop in this week’s ideas.</li>
                <li>Set due dates to generate a focused daily queue.</li>
                <li>Ship Check will light up once a post is logged.</li>
              </ul>
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {focusItems.map((item) => (
                <TodayActionRow
                  key={item.id}
                  item={item}
                  onToggle={(nextStage) =>
                    actions.upsertPlanItem({
                      ...item,
                      stage: nextStage,
                      postedAt:
                        nextStage === "posted"
                          ? new Date().toISOString()
                          : item.postedAt,
                    })
                  }
                />
              ))}
              {!focusItems.length && (
                <li className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
                  Add at least one plan item to see it here.
                </li>
              )}
            </ul>
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-lg border p-5 text-center">
            <h2 className="font-semibold">Momentum Score</h2>
            <div className="mx-auto mt-4 flex size-32 items-center justify-center rounded-full border-4 text-3xl font-bold">
              {score}
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{guidance}</p>
          </div>
          <ShipCheckCard
            latestCheck={getLatestShipCheck(state, activeTrackId)}
            onLog={() =>
              actions.upsertShipCheck({
                id: crypto.randomUUID(),
                trackId: activeTrackId ?? "all",
                date: new Date().toISOString(),
                shipped: true,
                quality: "high",
                newFormat: false,
              })
            }
          />
        </div>
      </section>
    </main>
  );
}

function resolveDate(item: PlanItem) {
  return item.dueDate ?? item.scheduledFor ?? item.createdAt ?? undefined;
}

function TodayActionRow({
  item,
  onToggle,
}: {
  item: PlanItem;
  onToggle: (nextStage: PlanItem["stage"]) => void;
}) {
  const done = item.stage === "posted";
  return (
    <li className="flex items-center gap-3 rounded-md border p-3">
      <input
        type="checkbox"
        checked={done}
        onChange={() => onToggle(done ? "edit" : "posted")}
        className="size-4"
      />
      <div className="flex-1">
        <div className="text-sm font-medium">{item.title}</div>
        {item.description && (
          <p className="text-xs text-muted-foreground">{item.description}</p>
        )}
        {item.dueDate && (
          <p className="text-xs text-muted-foreground">
            Due {new Date(item.dueDate).toLocaleDateString()}
          </p>
        )}
      </div>
      {done && (
        <span className="text-xs uppercase tracking-wide text-green-600">
          Posted
        </span>
      )}
    </li>
  );
}

function calculateMomentum(state: MomentumState, trackId?: string) {
  const now = new Date();
  const weekStart = startOfWeek(now, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(now, { weekStartsOn: 1 });

  const relevantPlan = Object.values(state.planItems).filter((item) => {
    if (trackId && item.trackId !== trackId) return false;
    const date = resolveDate(item);
    if (!date) return false;
    try {
      const parsed = parseISO(date);
      return isWithinInterval(parsed, { start: weekStart, end: weekEnd });
    } catch {
      return false;
    }
  });

  const shipped = relevantPlan.filter((item) => item.stage === "posted");

  const consistency = relevantPlan.length
    ? shipped.length / relevantPlan.length
    : 0;

  const shipChecks = Object.values(state.shipChecks).filter((entry) => {
    if (trackId && entry.trackId !== trackId && entry.trackId !== "all")
      return false;
    try {
      const parsed = parseISO(entry.date);
      return isWithinInterval(parsed, { start: weekStart, end: weekEnd });
    } catch {
      return false;
    }
  });

  const qualityScore = shipChecks.length
    ? shipChecks.reduce((acc, entry) => {
        const weight =
          entry.quality === "high"
            ? 1
            : entry.quality === "medium"
              ? 0.66
              : 0.33;
        return acc + weight;
      }, 0) / shipChecks.length
    : 0;

  const stretchRaw = shipChecks.reduce((acc, entry) => {
    const format = entry.newFormat ? 10 : 0;
    const series = entry.seriesCompleted ? 10 : 0;
    return acc + format + series;
  }, 0);
  const stretch = Math.min(20, stretchRaw);

  const score = Math.round(consistency * 40 + qualityScore * 40 + stretch);

  const guidance = deriveGuidance(
    score,
    relevantPlan.length,
    shipChecks.length,
  );

  return { score, guidance };
}

function deriveGuidance(score: number, planCount: number, shipChecks: number) {
  if (planCount === 0) {
    return "Add this week’s plan to unlock guidance.";
  }
  if (shipChecks === 0) {
    return "Log a Ship Check to calibrate quality + stretch.";
  }
  if (score >= 80) return "Momentum is strong. Keep your cadence steady.";
  if (score >= 60) return "Consistent progress. Lock in daily Ship Checks.";
  if (score >= 40)
    return "Momentum is light. Ship one post today to regain flow.";
  return "Momentum is stalled. Pick the smallest next action and ship it.";
}

function getLatestShipCheck(state: MomentumState, trackId?: string) {
  const entries = Object.values(state.shipChecks).filter((entry) => {
    if (!trackId) return true;
    return entry.trackId === trackId || entry.trackId === "all";
  });
  entries.sort((a, b) => b.date.localeCompare(a.date));
  return entries[0];
}

function ShipCheckCard({
  latestCheck,
  onLog,
}: {
  latestCheck?: { date: string };
  onLog: () => void;
}) {
  return (
    <div className="rounded-lg border p-5">
      <h2 className="font-semibold">Ship Check</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Tap when you ship. We’ll use it to tune Momentum and Weekly Reset.
      </p>
      <button
        type="button"
        onClick={onLog}
        className="mt-4 inline-flex w-full items-center justify-center rounded-md border px-4 py-2 text-sm"
      >
        I shipped today
      </button>
      {latestCheck && (
        <p className="mt-2 text-xs text-muted-foreground">
          Last logged: {new Date(latestCheck.date).toLocaleString()}
        </p>
      )}
    </div>
  );
}
