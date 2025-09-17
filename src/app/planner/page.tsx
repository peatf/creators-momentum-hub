"use client";

import Link from "next/link";
import { useMomentum } from "@/lib/momentum-context";
import { useActiveTrack } from "@/lib/use-active-track";

export default function PlannerPage() {
  const { ready, state } = useMomentum();
  const activeTrack = useActiveTrack();

  const showCreateTrackCta = ready && Object.keys(state.tracks).length === 0;

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-6 py-8">
      <header>
        <h1 className="text-3xl font-semibold">Planner</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This Kanban + weekly calendar will help you stage ideas from spark to
          posted. Track-level filtering and caps arrive next phase.
        </p>
      </header>

      {showCreateTrackCta ? (
        <div className="rounded-lg border p-6">
          <h2 className="text-lg font-medium">Start with onboarding</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Set up a track so the Planner can cap weekly output and scope tasks.
            You can always adjust cadence later.
          </p>
          <Link
            href="/onboarding"
            className="mt-4 inline-flex items-center rounded-md border px-4 py-2 text-sm"
          >
            Create your first track
          </Link>
        </div>
      ) : (
        <section className="rounded-lg border p-6 text-sm text-muted-foreground">
          Planner swimlanes, drag + drop, and the weekly grid are in progress.
          For now, capture key actions on the Today page and note due dates
          manually.
        </section>
      )}
    </main>
  );
}
