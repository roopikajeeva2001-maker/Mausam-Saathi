// Route check and 7-day planner. Stop times are rough normal-day estimates, not live traffic.
import { summarise, hazards } from "./logic.js";

const TO_SRINAGAR = [["Jammu", 32.73, 74.86, 0], ["Udhampur", 32.92, 75.14, 1.5], ["Chenani", 33.04, 75.28, 2],
  ["Ramban", 33.24, 75.19, 3.5], ["Banihal", 33.44, 75.20, 4.5], ["Qazigund", 33.59, 75.17, 5], ["Srinagar", 34.08, 74.80, 7]];
const back = r => [...r].reverse().map(([n, a, o, h]) => [n, a, o, r.at(-1)[3] - h]);
const TO_KATRA = [["Jammu", 32.73, 74.86, 0], ["Katra", 32.99, 74.93, 1.5]];
export const ROUTES = {
  "Jammu → Srinagar": TO_SRINAGAR, "Srinagar → Jammu": back(TO_SRINAGAR),
  "Jammu → Katra": TO_KATRA, "Katra → Jammu": back(TO_KATRA)
};

// "2026-12-27T06:00" plus some hours, rounded to the nearest hour, in the same local form.
export const addHours = (stamp, h) => new Date(Date.parse(stamp + "Z") + Math.round(h) * 36e5).toISOString().slice(0, 16);

export function atHour(hourly, stamp) {
  const i = hourly.time.indexOf(stamp);
  if (i < 0 || hourly.temperature_2m[i] == null) return null;
  const v = k => hourly[k][i], temp = v("temperature_2m");
  const recent = hourly.snowfall.slice(Math.max(0, i - 12), i).reduce((a, b) => a + (b || 0), 0);
  const flags = [];
  let score = 0;
  const add = (points, text) => { score += points; flags.push(text); };
  if (v("snowfall") > 0.2) add(3, "snow falling");
  if (recent >= 5) add(3, "heavy recent snow");
  if (temp <= 0) add(2, "ice possible");
  if (v("precipitation") >= 4 && !(v("snowfall") > 0.2)) add(3, "heavy rain");
  else if (v("precipitation") >= 0.5 && !(v("snowfall") > 0.2)) add(1, "rain");
  if (v("visibility") != null && v("visibility") < 1000) add(2, "poor visibility");
  if (v("wind_gusts_10m") >= 50) add(1, "strong gusts");
  if (temp >= 40) add(1, "extreme heat");
  return { temp, flags, score };
}

export function week(hourly, from) {
  const out = [];
  for (let d = 0; d < 7; d++) {
    const day = addHours(from + "T00:00", d * 24).slice(0, 10), s = summarise(hourly, day);
    if (!s) { out.push({ day, level: "none", found: [] }); continue; }
    const found = hazards(s);
    const level = found.some(f => f.severe || f.key === "snow") ? "severe" : found.length ? "care" : "calm";
    out.push({ day, level, found, s });
  }
  return out;
}

export const PLAN = {
  "Tourist": ["Keep plans flexible", "Fine to plan, but recheck"],
  "Driver": ["Avoid committing to long trips", "Plan trips, but recheck"],
  "Hotelier": ["Stock up and expect changed bookings", "Normal bookings, keep checking"],
  "Resident / Student": ["Plan extra time or stay in", "Normal day, keep checking"]
};

// Custom routes: the road path comes from the public OSRM demo server, then we sample points along it.
const km = (a, b) => 111 * Math.hypot(a[0] - b[0], (a[1] - b[1]) * Math.cos(a[0] * Math.PI / 180));

export async function customStops(from, to, places) {
  const [a, b] = [places[from], places[to]];
  try {
    const res = await fetch(`https://router.project-osrm.org/route/v1/driving/${a[1]},${a[0]};${b[1]},${b[0]}?overview=full&geometries=geojson`, { signal: AbortSignal.timeout(12000) });
    if (!res.ok) throw new Error(res.status);
    const route = (await res.json()).routes[0];
    const line = route.geometry.coordinates.map(([lon, lat]) => [lat, lon]);
    const dist = [0];
    for (let i = 1; i < line.length; i++) dist.push(dist[i - 1] + km(line[i - 1], line[i]));
    const total = dist.at(-1), hours = route.duration / 3600;
    const stops = [1, 2, 3, 4, 5].map(n => {
      const i = dist.findIndex(d => d >= total * n / 6), p = line[i];
      const near = Object.entries(places).find(([name, q]) => !name.startsWith("Pinned") && km(p, q) < 6);
      return [near ? `Near ${near[0]}` : `About ${Math.round(dist[i])} km in`, p[0], p[1], hours * n / 6];
    });
    return { stops: [[from, ...a, 0], ...stops, [to, ...b, hours]], note: "" };
  } catch {
    return { stops: [[from, ...a, 0], [to, ...b, 0]], note: " Road route unavailable, so only the two ends are checked, both at the start time." };
  }
}
