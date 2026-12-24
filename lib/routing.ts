import type { Place } from "./types";

export interface Leg { km: number; min: number; }
const cache = new Map<string, Leg>();

// OSRM public demo server (නොමිලේ, key ඕන නැහැ, සැහැල්ලු භාවිතයට පමණි)
export async function roadLeg(a: Place, b: Place): Promise<Leg | null> {
  const key = `${a.id}>${b.id}`;
  if (cache.has(key)) return cache.get(key)!;
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${a.longitude},${a.latitude};${b.longitude},${b.latitude}?overview=false`;
    const json = await (await fetch(url)).json();
    const r = json.routes?.[0];
    if (!r) return null;
    const leg = { km: r.distance / 1000, min: Math.max(5, Math.round(r.duration / 60 / 5) * 5) };
    cache.set(key, leg);
    return leg;
  } catch {
    return null;   // network error: plan page falls back to the estimate
  }
}