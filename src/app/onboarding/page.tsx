"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useMomentum } from "@/lib/momentum-context";
import type { TrackMetric, TrackPlatform } from "@/lib/types";

type OnboardingData = {
  northStar: string;
  tracks: string[];
  platforms: string[];
  pillars: string[];
  metrics: string[];
  reminderTimes: string[];
};

const ALL_TRACKS = ["Writing", "Video", "Design", "Music", "Community"];
const ALL_PLATFORMS = [
  "YouTube",
  "TikTok",
  "Instagram",
  "X/Twitter",
  "LinkedIn",
  "Newsletter",
];
const ALL_PILLARS = [
  "Education",
  "Inspiration",
  "Behind-the-scenes",
  "Opinion",
  "Case Study",
];
const ALL_METRICS = [
  "Posts",
  "Views",
  "Saves",
  "Comments",
  "Followers",
  "Watch Time",
];

export default function OnboardingPage() {
  const router = useRouter();
  const { state, actions, ready } = useMomentum();
  const [step, setStep] = useState(0);
  const [data, setData] = useState<OnboardingData>(() => defaultData());

  useEffect(() => {
    if (!ready) return;
    const existingTracks = Object.values(state.tracks);
    if (!existingTracks.length && !state.profile.northStar) return;

    const firstTrack = existingTracks[0];
    setData((prev) => ({
      ...prev,
      northStar: state.profile.northStar || prev.northStar,
      reminderTimes: state.profile.reminderTimes?.length
        ? state.profile.reminderTimes
        : prev.reminderTimes,
      tracks: existingTracks.length
        ? existingTracks.map((track) => track.name)
        : prev.tracks,
      pillars: firstTrack?.pillars?.length ? firstTrack.pillars : prev.pillars,
      platforms: firstTrack?.platforms?.map((platform) => platform.name)?.length
        ? firstTrack.platforms.map((platform) => platform.name)
        : prev.platforms,
      metrics: firstTrack?.metrics?.map((metric) => metric.label)?.length
        ? firstTrack.metrics.map((metric) => metric.label)
        : prev.metrics,
    }));
  }, [ready, state]);

  const steps = useMemo(
    () => [
      { name: "North Star", description: "Define your guiding goal" },
      { name: "Tracks", description: "Choose creative lanes" },
      { name: "Platforms", description: "Where you publish" },
      { name: "Pillars", description: "Your content pillars" },
      { name: "Metrics", description: "What you measure" },
      { name: "Reminders", description: "When to nudge you" },
    ],
    [],
  );

  function next() {
    if (step < steps.length - 1) setStep((s) => s + 1);
    else completeOnboarding();
  }

  function prev() {
    if (step > 0) setStep((s) => s - 1);
  }

  function completeOnboarding() {
    const cleanReminderTimes = data.reminderTimes.length
      ? data.reminderTimes
      : ["09:00", "14:00"];

    actions.updateProfile({
      northStar: data.northStar,
      reminderTimes: cleanReminderTimes,
    });

    const existingTracksByName = new Map(
      Object.values(state.tracks).map((track) => [
        track.name.toLowerCase(),
        track,
      ]),
    );

    const createdTrackIds: string[] = [];

    data.tracks.forEach((trackName) => {
      const lookupKey = trackName.trim().toLowerCase();
      const existing = existingTracksByName.get(lookupKey);
      const trackId = existing?.id ?? `track-${crypto.randomUUID()}`;
      const platforms = buildPlatforms(data.platforms);
      const metrics = buildMetrics(data.metrics);

      actions.upsertTrack({
        id: trackId,
        name: trackName,
        northStar: data.northStar,
        emoji: existing?.emoji,
        color: existing?.color,
        pillars: data.pillars,
        platforms,
        metrics,
        reminderTimes: cleanReminderTimes,
        createdAt: existing?.createdAt,
      });

      createdTrackIds.push(trackId);
    });

    if (createdTrackIds.length) {
      actions.setActiveTrack(createdTrackIds[0]);
    }

    router.push("/dashboard");
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-8">
      <h1 className="text-2xl font-bold">Onboarding</h1>
      <p className="text-muted-foreground">
        Set your North Star and preferences. Everything stays on-device.
      </p>

      <ol className="mt-6 grid grid-cols-3 md:grid-cols-6 gap-2 text-xs">
        {steps.map((s, i) => (
          <li
            key={s.name}
            className={`rounded border p-2 ${i === step ? "bg-secondary" : ""}`}
          >
            <div className="font-medium truncate">{s.name}</div>
            <div className="text-muted-foreground truncate">
              {s.description}
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-8 rounded-lg border p-6">
        {step === 0 && (
          <div className="space-y-3">
            <label className="block text-sm font-medium">Your North Star</label>
            <input
              className="w-full rounded-md border px-3 py-2"
              placeholder="e.g., Ship 3 high-signal pieces weekly"
              value={data.northStar}
              onChange={(e) => setData({ ...data, northStar: e.target.value })}
            />
          </div>
        )}

        {step === 1 && (
          <MultiSelect
            label="Select your tracks"
            options={ALL_TRACKS}
            value={data.tracks}
            onChange={(v) => setData({ ...data, tracks: v })}
          />
        )}

        {step === 2 && (
          <MultiSelect
            label="Select platforms"
            options={ALL_PLATFORMS}
            value={data.platforms}
            onChange={(v) => setData({ ...data, platforms: v })}
          />
        )}

        {step === 3 && (
          <MultiSelect
            label="Choose content pillars"
            options={ALL_PILLARS}
            value={data.pillars}
            onChange={(v) => setData({ ...data, pillars: v })}
          />
        )}

        {step === 4 && (
          <MultiSelect
            label="Pick the metrics to track"
            options={ALL_METRICS}
            value={data.metrics}
            onChange={(v) => setData({ ...data, metrics: v.slice(0, 5) })}
          />
        )}

        {step === 5 && (
          <ReminderTimes
            value={data.reminderTimes}
            onChange={(v) => setData({ ...data, reminderTimes: v })}
          />
        )}

        <div className="mt-6 flex items-center justify-between">
          <button
            onClick={prev}
            className="rounded-md border px-4 py-2 text-sm"
            disabled={step === 0}
          >
            Back
          </button>
          <button
            onClick={next}
            className="rounded-md bg-black text-white px-4 py-2 text-sm dark:bg-white dark:text-black"
          >
            {step === steps.length - 1 ? "Finish" : "Next"}
          </button>
        </div>
      </div>
    </main>
  );
}

function defaultData(): OnboardingData {
  return {
    northStar: "",
    tracks: ["Video"],
    platforms: ["YouTube"],
    pillars: ["Education"],
    metrics: ["Posts", "Views", "Saves"],
    reminderTimes: ["09:00", "14:00"],
  };
}

function MultiSelect({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: string[];
  onChange: (v: string[]) => void;
}) {
  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium">{label}</label>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const active = value.includes(opt);
          return (
            <button
              key={opt}
              type="button"
              onClick={() =>
                onChange(
                  active ? value.filter((v) => v !== opt) : [...value, opt],
                )
              }
              className={`rounded-full border px-3 py-1 text-sm ${active ? "bg-black text-white dark:bg-white dark:text-black" : ""}`}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ReminderTimes({
  value,
  onChange,
}: {
  value: string[];
  onChange: (v: string[]) => void;
}) {
  const [time, setTime] = useState("");
  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium">Reminder times</label>
      <div className="flex gap-2">
        <input
          type="time"
          className="rounded-md border px-3 py-2"
          value={time}
          onChange={(e) => setTime(e.target.value)}
        />
        <button
          type="button"
          className="rounded-md border px-3 py-2 text-sm"
          onClick={() => {
            if (!time) return;
            if (!value.includes(time)) onChange([...value, time]);
            setTime("");
          }}
        >
          Add
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {value.map((t) => (
          <span
            key={t}
            className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm"
          >
            {t}
            <button
              onClick={() => onChange(value.filter((x) => x !== t))}
              className="text-muted-foreground hover:text-foreground"
            >
              ×
            </button>
          </span>
        ))}
      </div>
    </div>
  );
}

function buildPlatforms(names: string[]): TrackPlatform[] {
  if (!names.length) return [];
  const cadence = Math.max(1, Math.min(9, Math.round(9 / names.length)));
  return names.map((name) => ({
    id: slugify(name),
    name,
    cadencePerWeek: cadence,
  }));
}

function buildMetrics(names: string[]): TrackMetric[] {
  return names.slice(0, 5).map((name) => ({
    id: slugify(name),
    label: name,
    unit: inferMetricUnit(name),
  }));
}

function inferMetricUnit(label: string): TrackMetric["unit"] {
  const lower = label.toLowerCase();
  if (lower.includes("rate")) return "percent";
  if (lower.includes("time")) return "time";
  return "count";
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}
