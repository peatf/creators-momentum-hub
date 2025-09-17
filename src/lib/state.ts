import { Idea, MomentumAction, MomentumState, PlanItem, Track, TrackMetric, TrackPlatform } from "./types";

export const STATE_VERSION = 1;
export const STORAGE_KEY = "momentum-hub:v" + STATE_VERSION;

export function createDefaultState(): MomentumState {
  return {
    version: STATE_VERSION,
    profile: {
      northStar: "",
      reminderTimes: ["09:00"],
    },
    tracks: {},
    planItems: {},
    ideas: {},
    metricSnapshots: {},
    reflections: {},
    shipChecks: {},
    reviews: {},
    ui: {},
  };
}

function removeTrackSideEffects(state: MomentumState, trackId: string) {
  const planItems = Object.fromEntries(
    Object.entries(state.planItems).filter(
      ([, item]) => item.trackId !== trackId,
    ),
  );
  const ideas = Object.fromEntries(
    Object.entries(state.ideas).filter(([, idea]) => idea.trackId !== trackId),
  );
  const metricSnapshots = Object.fromEntries(
    Object.entries(state.metricSnapshots).filter(
      ([, snap]) => snap.trackId !== trackId,
    ),
  );
  const reflections = Object.fromEntries(
    Object.entries(state.reflections).filter(
      ([, log]) => log.trackId !== trackId,
    ),
  );
  const shipChecks = Object.fromEntries(
    Object.entries(state.shipChecks).filter(
      ([, entry]) => entry.trackId !== trackId,
    ),
  );
  const reviews = Object.fromEntries(
    Object.entries(state.reviews).filter(
      ([, review]) => review.trackId !== trackId,
    ),
  );

  return {
    ...state,
    tracks: Object.fromEntries(
      Object.entries(state.tracks).filter(([id]) => id !== trackId),
    ),
    planItems,
    ideas,
    metricSnapshots,
    reflections,
    shipChecks,
    reviews,
    ui: {
      ...state.ui,
      activeTrackId:
        state.ui.activeTrackId === trackId ? undefined : state.ui.activeTrackId,
    },
  } satisfies MomentumState;
}

function upsert<T extends { id: string }>(
  collection: Record<string, T>,
  value: T,
) {
  return {
    ...collection,
    [value.id]: value,
  };
}

export function momentumReducer(
  state: MomentumState,
  action: MomentumAction,
): MomentumState {
  switch (action.type) {
    case "LOAD":
      return {
        ...action.payload,
        version: STATE_VERSION,
      };
    case "UPDATE_PROFILE":
      return {
        ...state,
        profile: {
          ...state.profile,
          ...action.profile,
          reminderTimes: action.profile.reminderTimes?.length
            ? action.profile.reminderTimes
            : state.profile.reminderTimes,
        },
      };
    case "RESET":
      return createDefaultState();
    case "SET_ACTIVE_TRACK":
      return {
        ...state,
        ui: {
          ...state.ui,
          activeTrackId: action.trackId,
        },
      };
    case "UPSERT_TRACK": {
      const track = normaliseTrack(action.track);
      return {
        ...state,
        tracks: upsert(state.tracks, track),
        ui: {
          ...state.ui,
          activeTrackId: state.ui.activeTrackId ?? track.id,
        },
      };
    }
    case "REMOVE_TRACK":
      return removeTrackSideEffects(state, action.trackId);
    case "UPSERT_PLAN_ITEM": {
      const item = normalisePlanItem(action.item);
      return {
        ...state,
        planItems: upsert(state.planItems, item),
      };
    }
    case "REMOVE_PLAN_ITEM": {
      const { [action.id]: _, ...rest } = state.planItems;
      return {
        ...state,
        planItems: rest,
      };
    }
    case "UPSERT_IDEA": {
      const idea = normaliseIdea(action.idea);
      return {
        ...state,
        ideas: upsert(state.ideas, idea),
      };
    }
    case "REMOVE_IDEA": {
      const { [action.id]: _, ...rest } = state.ideas;
      return {
        ...state,
        ideas: rest,
      };
    }
    case "UPSERT_METRIC":
      return {
        ...state,
        metricSnapshots: upsert(state.metricSnapshots, action.snapshot),
      };
    case "REMOVE_METRIC": {
      const { [action.id]: _, ...rest } = state.metricSnapshots;
      return {
        ...state,
        metricSnapshots: rest,
      };
    }
    case "UPSERT_REFLECTION":
      return {
        ...state,
        reflections: upsert(state.reflections, action.reflection),
      };
    case "UPSERT_REVIEW":
      return {
        ...state,
        reviews: upsert(state.reviews, action.review),
      };
    case "UPSERT_SHIP_CHECK":
      return {
        ...state,
        shipChecks: upsert(state.shipChecks, action.check),
      };
    default:
      return state;
  }
}

function normaliseTrack(track: Track): Track {
  const now = new Date().toISOString();
  const platforms = (track.platforms ?? []).map((platform) =>
    normalisePlatform(platform),
  );

  const metricMap = new Map<string, TrackMetric>();
  for (const platform of platforms) {
    for (const metric of platform.metrics) {
      const enriched = {
        ...metric,
        platformId: metric.platformId ?? platform.id,
      };
      metricMap.set(enriched.id, enriched);
    }
  }

  for (const metric of track.metrics ?? []) {
    const normalised = normaliseMetric(metric);
    if (!metricMap.has(normalised.id)) {
      metricMap.set(normalised.id, normalised);
    }
  }

  const reminderTimes = (track.reminderTimes ?? []).filter(Boolean);

  return {
    ...track,
    createdAt: track.createdAt ?? now,
    updatedAt: now,
    reminderTimes: reminderTimes.length ? reminderTimes : ['09:00'],
    platforms,
    metrics: Array.from(metricMap.values()),
  };
}

function normalisePlatform(input: TrackPlatform): TrackPlatform {
  const cadencePerWeek = clampNumber(input.cadencePerWeek ?? 0, 0, 9);
  const cadenceDays = input.cadenceDays?.filter(Boolean);
  const rawMetrics = ((input as unknown as TrackPlatform & { metrics?: TrackMetric[] }).metrics ?? []).map((metric) =>
    normaliseMetric(metric, input.id),
  );
  const metricMap = new Map<string, TrackMetric>();
  for (const metric of rawMetrics) {
    metricMap.set(metric.id, metric);
  }

  return {
    ...input,
    cadencePerWeek,
    cadenceDays,
    metrics: Array.from(metricMap.values()),
  };
}

function normaliseMetric(metric: TrackMetric, fallbackPlatformId?: string): TrackMetric {
  const label = metric.label?.trim() ?? '';
  const id = metric.id?.trim() || slugify(label) || (fallbackPlatformId ? `${fallbackPlatformId}-metric` : 'metric');
  return {
    ...metric,
    id,
    label,
    unit: metric.unit ?? 'count',
    platformId: metric.platformId ?? fallbackPlatformId,
  };
}

function clampNumber(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

function normalisePlanItem(item: PlanItem): PlanItem {
  const now = new Date().toISOString();
  return {
    ...item,
    createdAt: item.createdAt ?? now,
    updatedAt: now,
  };
}

function normaliseIdea(idea: Idea): Idea {
  const now = new Date().toISOString();
  return {
    ...idea,
    createdAt: idea.createdAt ?? now,
    updatedAt: now,
    status: idea.status ?? "new",
  };
}

export function migrateState(input: unknown): MomentumState {
  if (!input || typeof input !== "object") {
    return createDefaultState();
  }
  const raw = input as Partial<MomentumState>;
  return {
    ...createDefaultState(),
    ...raw,
    version: STATE_VERSION,
    profile: {
      ...createDefaultState().profile,
      ...(raw.profile ?? {}),
    },
    tracks: raw.tracks ?? {},
    planItems: raw.planItems ?? {},
    ideas: raw.ideas ?? {},
    metricSnapshots: raw.metricSnapshots ?? {},
    reflections: raw.reflections ?? {},
    shipChecks: raw.shipChecks ?? {},
    reviews: raw.reviews ?? {},
    ui: {
      ...createDefaultState().ui,
      ...(raw.ui ?? {}),
    },
  };
}
