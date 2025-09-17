"use client";

import { useMemo } from "react";
import { useMomentum } from "./momentum-context";

export function useActiveTrack() {
  const { state } = useMomentum();
  return useMemo(() => {
    const explicit = state.ui.activeTrackId
      ? state.tracks[state.ui.activeTrackId]
      : undefined;
    if (explicit) return explicit;
    const tracks = Object.values(state.tracks);
    return tracks.length ? tracks[0] : undefined;
  }, [state.tracks, state.ui.activeTrackId]);
}
