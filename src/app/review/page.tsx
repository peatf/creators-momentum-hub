"use client";

import Link from "next/link";
import { useMomentum } from "@/lib/momentum-context";
import { useActiveTrack } from "@/lib/use-active-track";

export default function ReviewPage() {
  const { ready, state } = useMomentum();
  const activeTrack = useActiveTrack();

  const showCreateTrackCta = ready && Object.keys(state.tracks).length === 0;
  const trackName = activeTrack?.name ?? "All Tracks";

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-6 py-8">
      <header>
        <p className="text-xs uppercase tracking-wide text-muted-foreground">
          Weekly Reset → Keep / Drop / Test
        </p>
        <h1 className="mt-1 text-3xl font-semibold">Review</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Weekly Momentum, keep/drop/test, and coach summaries will live here.
          All views stay scoped to {trackName} with an all-tracks rollup coming
          soon.
        </p>
      </header>

      {showCreateTrackCta ? (
        <div className="rounded-lg border p-6">
          <h2 className="text-lg font-medium">
            Create a track to unlock reviews
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            We need at least one track with metrics to chart progress. Jump into
            onboarding to set that up.
          </p>
          <Link
            href="/onboarding"
            className="mt-4 inline-flex items-center rounded-md border px-4 py-2 text-sm"
          >
            Set up my track
          </Link>
        </div>
      ) : (
        <section className="rounded-lg border p-6 text-sm text-muted-foreground">
          Charts, Momentum scores, and the coach summary will appear once the
          core data loop is ready. For now, finish the Planner and Log so Review
          has something to crunch.
        </section>
      )}
    </main>
  );
}
