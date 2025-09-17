"use client";

import Link from "next/link";
import { useMomentum } from "@/lib/momentum-context";
import { useActiveTrack } from "@/lib/use-active-track";

export default function LogPage() {
  const { ready, state } = useMomentum();
  const activeTrack = useActiveTrack();

  const showCreateTrackCta = ready && Object.keys(state.tracks).length === 0;

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-6 py-8">
      <header>
        <h1 className="text-3xl font-semibold">Log</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Quick metric captures and reflections live here. OCR and screenshot
          parsing arrive once the core loop is stable.
        </p>
      </header>

      {showCreateTrackCta ? (
        <div className="rounded-lg border p-6">
          <h2 className="text-lg font-medium">Let’s define your tracks</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Metrics stick per track. Set them up in onboarding so the Log knows
            which numbers to surface.
          </p>
          <Link
            href="/onboarding"
            className="mt-4 inline-flex items-center rounded-md border px-4 py-2 text-sm"
          >
            Open Onboarding
          </Link>
        </div>
      ) : (
        <section className="rounded-lg border p-6 text-sm text-muted-foreground">
          Logging UI arrives next phase. Until then, jot your numbers elsewhere
          knowing the planner and review surfaces are taking shape.
        </section>
      )}
    </main>
  );
}
