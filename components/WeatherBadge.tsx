"use client";

import { useEffect, useState } from "react";

const CODES: Record<number, string> = {
  0: "Clear ☀️", 1: "Mostly clear 🌤️", 2: "Partly cloudy ⛅", 3: "Cloudy ☁️", 45: "Fog 🌫️", 48: "Fog 🌫️",
  51: "Light drizzle 🌦️", 53: "Drizzle 🌦️", 55: "Drizzle 🌦️", 61: "Light rain 🌧️", 63: "Rain 🌧️", 65: "Heavy rain 🌧️",
  80: "Showers 🌦️", 81: "Showers 🌦️", 82: "Heavy showers ⛈️", 95: "Thunderstorm ⛈️", 96: "Thunderstorm ⛈️", 99: "Thunderstorm ⛈️",
};

export default function WeatherBadge({ lat, lng }: { lat: number; lng: number }) {
  const [w, setW] = useState<{ t: number; code: number; rain: number } | null>(null);

  useEffect(() => {
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,weather_code&daily=precipitation_probability_max&timezone=auto`)
      .then((r) => r.json())
      .then((j) => setW({ t: j.current.temperature_2m, code: j.current.weather_code, rain: j.daily.precipitation_probability_max[0] }))
      .catch(() => setW(null));
  }, [lat, lng]);

  return (
    <div className="bg-surface border border-border rounded-lg p-3">
      <p className="text-muted text-xs font-mono uppercase tracking-wide">Weather now</p>
      {w ? (
        <p className="text-ink mt-1 font-mono text-sm">{Math.round(w.t)}°C · {CODES[w.code] ?? "—"} · rain {w.rain}%</p>
      ) : (
        <p className="text-muted mt-1 text-sm">Not available</p>
      )}
    </div>
  );
}