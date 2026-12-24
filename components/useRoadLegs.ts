"use client";
import { useEffect, useState } from "react";
import type { Place } from "@/lib/types";
import { roadLeg, type Leg } from "@/lib/routing";

export function useRoadLegs(stops: Place[]) {
  const [legs, setLegs] = useState<Record<string, Leg>>({});
  const key = stops.map((s) => s.id).join(",");
  useEffect(() => {
    stops.forEach((b, i) => {
      if (i === 0) return;
      const a = stops[i - 1];
      roadLeg(a, b).then((l) => { if (l) setLegs((prev) => ({ ...prev, [`${a.id}>${b.id}`]: l })); });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return legs;
}