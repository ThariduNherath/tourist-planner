import type { Place } from "./types";

export interface Leg { km: number; min: number; }
export interface Route { line: [number, number][]; legs: Leg[]; }

// OSRM: stops ගණන කීයක් වුණත් එක request එකකින් road path + legs ගන්නවා
export async function roadRoute(stops: Place[], signal?: AbortSignal): Promise<Route | null> {
  if (stops.length < 2) return null;
  try {
    const coords = stops.map((s) => `${s.longitude},${s.latitude}`).join(";");
    const url = `https://router.project-osrm.org/route/v1/driving/${coords}?overview=full&geometries=geojson&steps=false`;
    const json = await (await fetch(url, { signal })).json();
    const r = json.routes?.[0];
    if (!r) return null;
    return {
      line: r.geometry.coordinates.map(([lng, lat]: number[]) => [lat, lng] as [number, number]),   // OSRM is [lng,lat], Leaflet wants [lat,lng]
      legs: r.legs.map((l: { distance: number; duration: number }) => ({
        km: l.distance / 1000,
        min: Math.max(5, Math.round(l.duration / 60 / 5) * 5),
      })),
    };
  } catch {
    return null;   // network error: page falls back to the straight-line estimate
  }
}