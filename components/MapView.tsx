"use client";

import { useEffect } from "react";
import Link from "next/link";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import type { Place } from "@/lib/types";
import { usePlan } from "@/components/PlanContext";
import { hoursText } from "@/lib/utils";

type LL = [number, number];
interface Leg { km: number; min: number; }

const pin = (label: string | number) =>
  L.divIcon({
    className: "", iconSize: [30, 30], iconAnchor: [15, 15], popupAnchor: [0, -14],
    html: `<div style="width:30px;height:30px;border-radius:50%;background:#E3AF62;border:3px solid #12211C;box-shadow:0 2px 8px #0008;display:flex;align-items:center;justify-content:center;font:700 13px sans-serif;color:#12211C">${label}</div>`,
  });

const arrow = (deg: number) =>
  L.divIcon({
    className: "", iconSize: [16, 16], iconAnchor: [8, 8],
    html: `<div style="transform:rotate(${deg}deg);color:#12211C;font-size:13px;line-height:16px;text-align:center;text-shadow:0 0 3px #fff,0 0 3px #fff">▲</div>`,
  });

const label = (text: string) =>
  L.divIcon({
    className: "", iconSize: [0, 0], iconAnchor: [0, 0],
    html: `<div style="transform:translate(-50%,-50%);white-space:nowrap;background:#12211C;color:#F5F1E6;border:1px solid #E3AF62;border-radius:999px;padding:2px 9px;font:600 11px sans-serif;box-shadow:0 2px 6px #0006">${text}</div>`,
  });

function Fit({ pts }: { pts: LL[] }) {
  const map = useMap();
  const key = pts.length + ":" + (pts[0]?.join() ?? "") + ":" + (pts[pts.length - 1]?.join() ?? "");
  useEffect(() => {
    if (!map) return;
    if (pts.length > 1) map.fitBounds(pts, { padding: [40, 40], animate: false });
    else if (pts.length === 1) map.setView(pts[0], 14, { animate: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, map]);
  return null;
}

// road line එකේ stop එකට ලඟම point එකේ index එක (කලින් stop එකෙන් පස්සේ පමණක් හොයනවා)
function nearestIdx(line: LL[], p: LL, from: number) {
  let best = from, d = Infinity;
  for (let i = from; i < line.length; i++) {
    const dx = line[i][0] - p[0], dy = line[i][1] - p[1], dd = dx * dx + dy * dy;
    if (dd < d) { d = dd; best = i; }
  }
  return best;
}
const bearing = (a: LL, b: LL) =>
  (Math.atan2((b[1] - a[1]) * Math.cos((a[0] * Math.PI) / 180), b[0] - a[0]) * 180) / Math.PI;

interface Props { places: Place[]; height?: string; route?: boolean; wheel?: boolean; path?: LL[]; legs?: Leg[]; }

export default function MapView({ places, height = "400px", route = false, wheel = false, path, legs }: Props) {
  const { has, toggle } = usePlan();
  const pts = places.map((p) => [p.latitude, p.longitude] as LL);
  const hasRoad = route && !!path && path.length > 1;

  // road path එකේ ඊතල සහ leg labels ගණනය
  const arrows: { pos: LL; deg: number }[] = [];
  const labels: { pos: LL; text: string }[] = [];
  if (hasRoad) {
    let from = 0;
    const idx = pts.map((p) => (from = nearestIdx(path!, p, from)));
    for (let k = 0; k < idx.length - 1; k++) {
      const a = idx[k], b = idx[k + 1];
      if (b - a < 4) continue;
      const step = Math.max(6, Math.floor((b - a) / 5));
      for (let j = a + step; j < b - 2; j += step) arrows.push({ pos: path![j], deg: bearing(path![j], path![j + 2]) });
      const l = legs?.[k];
      if (l) labels.push({ pos: path![Math.floor((a + b) / 2)], text: `${l.km.toFixed(1)} km · ${l.min} min` });
    }
  }

  return (
    <div style={{ height }}>
      <MapContainer center={[7.2936, 80.6413]} zoom={11} scrollWheelZoom={wheel} zoomAnimation={false} fadeAnimation={false} markerZoomAnimation={false}>
        <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <Fit pts={hasRoad ? path! : pts} />

        {hasRoad && (
          <>
            <Polyline positions={path!} pathOptions={{ color: "#12211C", weight: 10, opacity: 0.85, lineCap: "round", lineJoin: "round" }} />
            <Polyline positions={path!} pathOptions={{ color: "#E3AF62", weight: 6, opacity: 1, lineCap: "round", lineJoin: "round" }} />
            <Polyline positions={path!} pathOptions={{ color: "#FFFFFF", weight: 2, opacity: 0.9, dashArray: "1 14", lineCap: "round", className: "route-flow" }} />
            {arrows.map((a, i) => <Marker key={`a${i}`} position={a.pos} icon={arrow(a.deg)} interactive={false} keyboard={false} />)}
            {labels.map((l, i) => <Marker key={`l${i}`} position={l.pos} icon={label(l.text)} interactive={false} keyboard={false} zIndexOffset={500} />)}
          </>
        )}
        {route && !hasRoad && pts.length > 1 && <Polyline positions={pts} pathOptions={{ color: "#C98B5E", weight: 4, dashArray: "8 8" }} />}

        {places.map((p, i) => (
          <Marker key={p.id} position={[p.latitude, p.longitude]} icon={pin(route ? i + 1 : "")} zIndexOffset={1000}>
            <Popup>
              <strong>{p.name}</strong><br />{p.category} · {hoursText(p)}
              <div style={{ marginTop: 6, display: "flex", gap: 10 }}>
                <Link href={`/places/${p.id}`} style={{ color: "#2E7350", textDecoration: "underline" }}>Details</Link>
                <button onClick={() => toggle(p.id)} style={{ color: "#C98B5E", textDecoration: "underline" }}>{has(p.id) ? "Remove from plan" : "Add to plan"}</button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}