"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
} from "react";
import { createDefaultState, momentumReducer } from "./state";
import { loadMomentumState, persistMomentumState } from "./storage";
import type {
  Idea,
  MomentumAction,
  MomentumState,
  PlanItem,
  Track,
  MetricSnapshot,
  ReflectionLog,
  ReviewSummary,
  ShipCheck,
} from "./types";

const MomentumContext = createContext<{
  state: MomentumState;
  dispatch: React.Dispatch<MomentumAction>;
  actions: MomentumActions;
  ready: boolean;
} | null>(null);

export function MomentumProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(
    momentumReducer,
    undefined,
    createDefaultState,
  );
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const loaded = loadMomentumState();
    dispatch({ type: "LOAD", payload: loaded });
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    persistMomentumState(state);
  }, [state, ready]);

  const actions = useMemo(() => createActions(dispatch), [dispatch]);

  const value = useMemo(
    () => ({ state, dispatch, actions, ready }),
    [state, actions, ready],
  );

  return (
    <MomentumContext.Provider value={value}>
      {children}
    </MomentumContext.Provider>
  );
}

export function useMomentum() {
  const context = useContext(MomentumContext);
  if (!context) {
    throw new Error("useMomentum must be used within a MomentumProvider");
  }
  return context;
}

function createActions(
  dispatch: React.Dispatch<MomentumAction>,
): MomentumActions {
  return {
    setActiveTrack(trackId) {
      dispatch({ type: "SET_ACTIVE_TRACK", trackId });
    },
    updateProfile(profile) {
      dispatch({ type: "UPDATE_PROFILE", profile });
    },
    upsertTrack(track) {
      dispatch({ type: "UPSERT_TRACK", track });
    },
    removeTrack(trackId) {
      dispatch({ type: "REMOVE_TRACK", trackId });
    },
    upsertPlanItem(item) {
      dispatch({ type: "UPSERT_PLAN_ITEM", item });
    },
    removePlanItem(id) {
      dispatch({ type: "REMOVE_PLAN_ITEM", id });
    },
    upsertIdea(idea) {
      dispatch({ type: "UPSERT_IDEA", idea });
    },
    removeIdea(id) {
      dispatch({ type: "REMOVE_IDEA", id });
    },
    upsertMetric(snapshot) {
      dispatch({ type: "UPSERT_METRIC", snapshot });
    },
    removeMetric(id) {
      dispatch({ type: "REMOVE_METRIC", id });
    },
    upsertReflection(reflection) {
      dispatch({ type: "UPSERT_REFLECTION", reflection });
    },
    upsertReview(review) {
      dispatch({ type: "UPSERT_REVIEW", review });
    },
    upsertShipCheck(check) {
      dispatch({ type: "UPSERT_SHIP_CHECK", check });
    },
    reset() {
      dispatch({ type: "RESET" });
    },
  };
}

type MomentumActions = {
  setActiveTrack(trackId?: string): void;
  updateProfile(profile: MomentumState["profile"]): void;
  upsertTrack(track: Track): void;
  removeTrack(trackId: string): void;
  upsertPlanItem(item: PlanItem): void;
  removePlanItem(id: string): void;
  upsertIdea(idea: Idea): void;
  removeIdea(id: string): void;
  upsertMetric(snapshot: MetricSnapshot): void;
  removeMetric(id: string): void;
  upsertReflection(reflection: ReflectionLog): void;
  upsertReview(review: ReviewSummary): void;
  upsertShipCheck(check: ShipCheck): void;
  reset(): void;
};
