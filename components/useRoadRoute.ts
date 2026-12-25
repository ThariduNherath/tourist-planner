"use client";
import { useEffect, useState } from "react";
import type { Place } from "@/lib/types";
import { roadRoute, type Route } from "@/lib/routing";

export function useRoadRoute(stops: Place[]) {
  const [route, setRoute] = useState<Route | null>(null);
  const key = stops.map((s) => s.id).join(",");
  useEffect(() => {
    setRoute(null);
    if (stops.length < 2) return;
    const ctl = new AbortController();
    roadRoute(stops, ctl.signal).then((r) => { if (r) setRoute(r); });
    return () => ctl.abort();   // plan එක වෙනස් වුණොත් පරණ request එක නවත්වනවා
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return route;
}