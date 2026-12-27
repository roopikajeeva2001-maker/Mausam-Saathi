// Places, hazard rules and role advice. Thresholds are this app's own, not official warnings.
export const PLACES = {
  "Jammu": [32.73, 74.86], "R.S. Pura": [32.61, 74.73], "Akhnoor": [32.90, 74.73], "Samba": [32.56, 75.12],
  "Kathua": [32.37, 75.52], "Katra": [32.99, 74.93], "Udhampur": [32.92, 75.14], "Patnitop": [33.09, 75.33],
  "Ramban": [33.24, 75.19], "Banihal": [33.44, 75.20], "Rajouri": [33.38, 74.31], "Kishtwar": [33.31, 75.77],
  "Srinagar": [34.08, 74.80], "Pahalgam": [34.01, 75.32], "Gulmarg": [34.05, 74.38], "Sonamarg": [34.30, 75.29],
  "Bhaderwah": [32.98, 75.71], "Doda": [33.15, 75.55], "Poonch": [33.77, 74.09], "Mansar": [32.70, 75.15], "Sanasar": [33.13, 75.27]
};
export const HOURLY = ["temperature_2m", "precipitation", "snowfall", "visibility", "wind_gusts_10m"];

export function summarise(h, day) {
  const idx = h.time.map((t, i) => t.startsWith(day) ? i : -1).filter(i => i >= 0);
  const vals = k => idx.map(i => h[k][i]).filter(v => v !== null && v !== undefined);
  const temps = vals("temperature_2m");
  if (!temps.length) return null;
  const sum = a => a.reduce((x, y) => x + y, 0);
  const vis = vals("visibility"), gust = vals("wind_gusts_10m"), rain = vals("precipitation");
  return {
    tmin: Math.min(...temps), tmax: Math.max(...temps),
    rain: rain.length ? sum(rain) : 0, snow: sum(vals("snowfall")),
    vis: vis.length ? Math.min(...vis) : null, gust: gust.length ? Math.max(...gust) : null,
    hours: idx.map(i => ({ time: h.time[i].slice(11, 16), temp: h.temperature_2m[i] }))
  };
}

export function hazards(s) {
  const out = [], add = (key, severe, text) => out.push({ key, severe, text }), r = Math.round;
  if (s.snow >= 10) add("snow", true, `Heavy snow: about ${r(s.snow)} cm`);
  else if (s.snow > 0.5) add("snow", false, `Snow: about ${r(s.snow)} cm`);
  if (s.tmin <= 0) add("ice", false, `Freezing: low of ${r(s.tmin)}°C, ice possible`);
  if (s.rain >= 64.5 && s.snow < 1) add("rain", true, `Very wet: ${r(s.rain)} mm, flood and landslide prone`);
  else if (s.rain >= 5 && s.snow < 1) add("rain", false, `Rain: ${r(s.rain)} mm`);
  if (s.tmax >= 42) add("heat", true, `Severe heat: ${r(s.tmax)}°C`);
  else if (s.tmax >= 37) add("heat", false, `Hot: ${r(s.tmax)}°C`);
  if (s.vis !== null && s.vis < 1000) add("fog", false, `Low visibility: down to ${r(s.vis)} m`);
  if (s.gust !== null && s.gust >= 50) add("wind", false, `Strong gusts: ${r(s.gust)} km/h`);
  return out;
}

export const ADVICE = {
  "Tourist": {
    base: ["Check road status with traffic police before leaving", "Save 112, the emergency number"],
    snow: ["Keep a spare day in your plan", "Wear waterproof boots and layers"],
    ice: ["Avoid late-night and early-morning road travel"],
    rain: ["Stay away from riverbanks and steep slopes", "Carry a raincoat"],
    heat: ["Carry water; sightsee early or late"], fog: ["Confirm train and flight timings"],
    wind: ["Ask if ropeways and boat rides are running"] },
  "Driver": {
    base: ["Check the highway advisory and cut-off timings", "Tell passengers early about possible delays"],
    snow: ["Carry snow chains", "Keep fuel topped up, with blankets and food"],
    ice: ["Check antifreeze and battery", "Go slow on bridges and shaded bends"],
    rain: ["Don't cross flowing water", "Watch for falling stones on cut slopes"],
    heat: ["Check coolant and tyre pressure"], fog: ["Use low beam and fog lamps"],
    wind: ["Watch for fallen branches and wires"] },
  "Hotelier": {
    base: ["Keep guests informed of road status", "Keep a torch and first-aid kit ready"],
    snow: ["Stock heating fuel and food for stranded guests", "Plan roof and path snow clearing"],
    ice: ["Insulate or drain exposed water pipes", "Test heaters and ventilate bukhari rooms"],
    rain: ["Clear drains and check the roof for leaks"], heat: ["Test coolers; keep drinking water out"],
    fog: ["Warn guests of travel delays"], wind: ["Secure loose signs and outdoor furniture"] },
  "Resident / Student": {
    base: ["Charge your phone and power bank"],
    snow: ["Wear a winter coat and boots", "Check whether class or office timings changed"],
    ice: ["Walk carefully on frozen steps"],
    rain: ["Carry an umbrella or raincoat", "Avoid low-lying and waterlogged roads"],
    heat: ["Carry a water bottle and cap"], fog: ["Leave earlier than usual"],
    wind: ["Keep away from old trees and loose wires"] }
};

export function advice(role, found) {
  const a = ADVICE[role];
  return [...new Set([...found.flatMap(f => a[f.key] || []), ...a.base])];
}

const HINDI = { snow: "बर्फ़बारी", ice: "पाला", rain: "बारिश", heat: "गर्मी", fog: "कोहरा", wind: "तेज़ हवा" };

const DOGRI = { snow: "बर्फबारी", ice: "पानी जम्मने दा खतरा", rain: "बरखा", heat: "गर्मी", fog: "धुंध", wind: "तेज ब्हा" };

export function message(lang, place, date, s, found, tips) {
  const lo = Math.round(s.tmin), hi = Math.round(s.tmax);
  if (lang === "Dogri") {
    const flags = found.map(f => DOGRI[f.key]).join(", ") || "कोई खास मौसमी चेतावनी संकेत नेईं";
    return `${place}, ${date} दा मौसम अंदाजा\nतापमान: ${lo}°C थमां ${hi}°C तगर\nध्यान देओ: ${flags}\nसफर थमां पैह्लें सरकारी जानकारी जरूर दिक्खो। आपातकाल: 112`;
  }
  if (lang === "Hindi") {
    const flags = found.map(f => HINDI[f.key]).join(", ") || "कोई ख़ास संकेत नहीं";
    return `${place}, ${date} का पूर्वानुमान\nतापमान: ${lo}°C से ${hi}°C\nध्यान दें: ${flags}\nयात्रा से पहले आधिकारिक सूचना देखें। आपातकाल: 112`;
  }
  const flags = found.map(f => "- " + f.text).join("\n") || "- No weather flags in this forecast";
  return `${place} forecast, ${date}\n${lo}°C to ${hi}°C\n${flags}\n\nTo do:\n${tips.slice(0, 3).map(t => "- " + t).join("\n")}\n\nForecast only. Check official advisories. Emergency: 112`;
}
