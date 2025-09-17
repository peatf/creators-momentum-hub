"use client";

import Link from "next/link";
import { useMomentum } from "@/lib/momentum-context";
import { useActiveTrack } from "@/lib/use-active-track";

export default function IdeaFoundryPage() {
  const { ready, state } = useMomentum();
  const activeTrack = useActiveTrack();

  const trackName = activeTrack?.name ?? "All Tracks";
  const showCreateTrackCta = ready && Object.keys(state.tracks).length === 0;

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-6 py-8">
      <header>
        <p className="text-xs uppercase tracking-wide text-muted-foreground">
          Trend Radar → Idea Foundry → Planner
        </p>
        <h1 className="mt-1 text-3xl font-semibold">Idea Foundry</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Capture hooks and mini-series ideas scoped to {trackName}. AI-free for
          now—manual notes keep momentum while we wire the coach.
        </p>
      </header>

      {showCreateTrackCta ? (
        <div className="rounded-lg border p-6">
          <h2 className="text-lg font-medium">Kick off a track first</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Add at least one track in onboarding so Idea Foundry knows where to
            drop your prompts. You can add tracks or update your North Star
            anytime.
          </p>
          <Link
            href="/onboarding"
            className="mt-4 inline-flex items-center rounded-md border px-4 py-2 text-sm"
          >
            Go to Onboarding
          </Link>
        </div>
      ) : (
        <div className="rounded-lg border p-6 text-sm text-muted-foreground">
          Idea prompts, trend radar, and the mini-series generator will land
          here in Phase 1. For now, jot ideas inside the Planner while we finish
          the coach wiring.
        </div>
      )}
    </main>
  );
}
