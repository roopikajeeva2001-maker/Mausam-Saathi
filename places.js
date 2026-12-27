// Search and map picking. Any chosen spot is added to the place list, so every tab can use it.
import { PLACES } from "./logic.js";
import { closest } from "./fuzzy.js";

Object.assign(PLACES, {
  "Pathankot": [32.27, 75.65], "Gurdaspur": [32.04, 75.41], "Amritsar": [31.63, 74.87], "Jalandhar": [31.33, 75.58],
  "Hoshiarpur": [31.53, 75.91], "Ludhiana": [30.90, 75.86], "Chandigarh": [30.73, 76.78], "Dalhousie": [32.54, 75.97],
  "Chamba": [32.56, 76.13], "Dharamshala": [32.22, 76.32], "McLeod Ganj": [32.24, 76.32], "Kangra": [32.10, 76.27],
  "Mandi": [31.71, 76.93], "Kullu": [31.96, 77.11], "Manali": [32.24, 77.19], "Shimla": [31.10, 77.17], "Keylong": [32.57, 77.03]
});

const BOX = { south: 29.5, north: 35.1, west: 73.7, east: 79.0 }; // J&K, Punjab, Himachal and around
const inArea = (lat, lon) => lat >= BOX.south && lat <= BOX.north && lon >= BOX.west && lon <= BOX.east;
const PHOTON = "https://photon.komoot.io";

const label = p => [p.name || p.city || p.county, p.county && p.county !== p.name ? p.county : p.state].filter(Boolean).join(", ");

async function photon(path) {
  const res = await fetch(PHOTON + path, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(res.status);
  return (await res.json()).features;
}

async function nameOf(lat, lon) {
  try {
    const p = (await photon(`/reverse?lat=${lat}&lon=${lon}&lang=en`))[0]?.properties;
    const place = p && (p.city || p.town || p.village || p.locality || p.name || p.county);
    if (place) return `Near ${place}${p.state && p.state !== place ? ", " + p.state : ""}`;
  } catch { /* fall back to coordinates */ }
  return `Pinned spot (${lat.toFixed(2)}, ${lon.toFixed(2)})`;
}

export function setupPlaces(choose) {
  const $ = id => document.getElementById(id);
  let map, marker, clicks = 0;
  const listed = new Set([...$("place").options].map(o => o.value));
  Object.keys(PLACES).filter(p => !listed.has(p)).forEach(p => $("place").append(new Option(p)));

  const show = name => { if (map) { marker.setLatLng(PLACES[name]); map.setView(PLACES[name], Math.max(map.getZoom(), 10)); } };
  const pick = (name, lat, lon) => {
    const same = () => PLACES[name] && Math.hypot(PLACES[name][0] - lat, PLACES[name][1] - lon) > 0.05;
    if (same()) name += ` (${lat.toFixed(2)}, ${lon.toFixed(2)})`;
    if (!PLACES[name]) { PLACES[name] = [lat, lon]; $("place").append(new Option(name)); }
    $("place").value = name; $("matches").textContent = `Showing: ${name}`; show(name); choose();
  };

  if (window.L) {
    map = L.map("map", { scrollWheelZoom: false }).setView(PLACES["Jammu"], 8);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 17, attribution: "&copy; OpenStreetMap contributors" }).addTo(map);
    marker = L.marker(PLACES["Jammu"]).addTo(map);
    map.on("click", async e => {
      const { lat, lng } = e.latlng, run = ++clicks;
      if (!inArea(lat, lng)) return void ($("matches").textContent = "Pick a spot in J&K, Punjab, Himachal or nearby.");
      $("matches").textContent = "Finding the place name…";
      const name = await nameOf(lat, lng);
      if (run === clicks) pick(name, lat, lng);
    });
    $("place").addEventListener("change", () => show($("place").value));
  } else $("map").hidden = true;

  const search = async () => {
    const q = $("query").value.trim(), box = $("matches");
    if (q.length < 2) return void (box.textContent = "Type at least two letters.");
    box.textContent = "Searching…";
    const hits = closest(q, Object.keys(PLACES)).slice(0, 3).map(n => ({ name: n, at: PLACES[n] }));
    let failed = false;
    try {
      const bbox = [BOX.west, BOX.south, BOX.east, BOX.north].join();
      for (const f of await photon(`/api/?q=${encodeURIComponent(q)}&limit=10&lang=en&lat=32.73&lon=74.86&bbox=${bbox}`)) {
        const [lon, lat] = f.geometry.coordinates, name = label(f.properties);
        if (f.properties.countrycode === "IN" && name && !hits.some(h => h.name === name || Math.hypot(h.at[0] - lat, h.at[1] - lon) < 0.05))
          hits.push({ name, at: [lat, lon] });
      }
    } catch { failed = true; }
    if (!hits.length) return void (box.textContent = failed ? "Search isn't working right now. Tap the map instead." : "Not found. Try another spelling, or tap the map.");
    box.replaceChildren(...hits.slice(0, 6).map(h => {
      const b = document.createElement("button");
      b.textContent = h.name; b.onclick = () => pick(h.name, ...h.at); return b;
    }));
  };
  $("find").onclick = search;
  $("query").onkeydown = e => { if (e.key === "Enter") search(); };
}
