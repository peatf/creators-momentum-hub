export type TrackPlatform = {
  id: string;
  name: string;
  cadencePerWeek: number;
  cadenceDays?: string[];
  metrics: TrackMetric[];
};

export type TrackMetric = {
  id: string;
  label: string;
  unit: "count" | "percent" | "time" | "score";
  platformId?: string;
};

export type Track = {
  id: string;
  name: string;
  emoji?: string;
  color?: string;
  northStar: string;
  pillars: string[];
  platforms: TrackPlatform[];
  metrics: TrackMetric[];
  reminderTimes: string[];
  createdAt?: string;
  updatedAt?: string;
};

export type PlannerStage = "idea" | "prep" | "shoot" | "edit" | "posted";

export type PlanItem = {
  id: string;
  trackId: string;
  title: string;
  description?: string;
  stage: PlannerStage;
  dueDate?: string;
  scheduledFor?: string;
  postedAt?: string;
  seriesId?: string;
  source?: "manual" | "idea" | "coach";
  createdAt?: string;
  updatedAt?: string;
};

export type Idea = {
  id: string;
  trackId: string;
  title: string;
  hook?: string;
  angle?: string;
  cta?: string;
  notes?: string;
  seriesId?: string;
  status: "new" | "planned" | "archived";
  createdAt?: string;
  updatedAt?: string;
};

export type MetricSnapshot = {
  id: string;
  trackId: string;
  metricId: string;
  date: string; // yyyy-mm-dd
  value: number;
  secondaryValue?: number;
  notes?: string;
  createdAt?: string;
};

export type ReflectionLog = {
  id: string;
  trackId: string;
  weekOf: string; // Monday ISO date
  whatWorked: string;
  obstacles: string;
  createdAt?: string;
};

export type ShipCheck = {
  id: string;
  trackId: string;
  date: string;
  shipped: boolean;
  quality: "high" | "medium" | "low";
  newFormat: boolean;
  seriesCompleted?: boolean;
};

export type ReviewSummary = {
  id: string;
  trackId: string;
  weekOf: string;
  summary: string;
  keep: string[];
  drop: string[];
  experiment?: {
    idea: string;
    successMetric: string;
  } | null;
  generatedAt: string;
};

export type MomentumState = {
  version: number;
  profile: {
    northStar: string;
    reminderTimes: string[];
  };
  tracks: Record<string, Track>;
  planItems: Record<string, PlanItem>;
  ideas: Record<string, Idea>;
  metricSnapshots: Record<string, MetricSnapshot>;
  reflections: Record<string, ReflectionLog>;
  shipChecks: Record<string, ShipCheck>;
  reviews: Record<string, ReviewSummary>;
  ui: {
    activeTrackId?: string;
  };
};

export type MomentumAction =
  | { type: "LOAD"; payload: MomentumState }
  | { type: "UPDATE_PROFILE"; profile: MomentumState["profile"] }
  | { type: "RESET" }
  | { type: "SET_ACTIVE_TRACK"; trackId?: string }
  | { type: "UPSERT_TRACK"; track: Track }
  | { type: "REMOVE_TRACK"; trackId: string }
  | { type: "UPSERT_PLAN_ITEM"; item: PlanItem }
  | { type: "REMOVE_PLAN_ITEM"; id: string }
  | { type: "UPSERT_IDEA"; idea: Idea }
  | { type: "REMOVE_IDEA"; id: string }
  | { type: "UPSERT_METRIC"; snapshot: MetricSnapshot }
  | { type: "REMOVE_METRIC"; id: string }
  | { type: "UPSERT_REFLECTION"; reflection: ReflectionLog }
  | { type: "UPSERT_REVIEW"; review: ReviewSummary }
  | { type: "UPSERT_SHIP_CHECK"; check: ShipCheck };
