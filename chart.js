// Hourly temperature graph with labels and a "now" marker.
export function chart(hours) {
  const box = document.getElementById("chart");
  const pts = hours.filter(h => h.temp !== null).map(h => ({ h: Number(h.time.slice(-5, -3)), t: h.temp }));
  if (!pts.length) { box.textContent = "No hourly data for this day."; return; }
  const min = Math.min(...pts.map(p => p.t)), max = Math.max(...pts.map(p => p.t)), span = max - min || 1;
  const x = h => 26 + h * 15.1, y = t => 118 - (t - min) / span * 76;
  const ist = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(Date.now());
  const hour = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit" }).format(Date.now()));
  const now = document.getElementById("day").value === ist ? pts.find(p => p.h === hour) : null;
  const clock = h => `${h % 12 || 12}${h < 12 ? "am" : "pm"}`;
  const text = (a, b, s, size = 12, fill = "#3B2A20", bold = 400) => `<text x="${a}" y="${b}" text-anchor="middle" font-size="${size}" font-weight="${bold}" fill="${fill}">${s}</text>`;
  const line = pts.map(p => `${x(p.h)},${y(p.t)}`).join(" ");
  const marks = pts.filter(p => p.h % 3 === 0).map(p =>
    `<circle cx="${x(p.h)}" cy="${y(p.t)}" r="4" fill="#B4532A"/>` + text(x(p.h), y(p.t) - 10, `${Math.round(p.t)}°`, 13, "#3B2A20", 700) + text(x(p.h), 152, clock(p.h), 11)).join("");
  const head = now ? `<div class="now"><b>${Math.round(now.t)}°C</b><span>now, ${clock(hour)} (forecast)</span></div>`
    : `<div class="now"><b>${Math.round(min)}° to ${Math.round(max)}°C</b><span>across this day</span></div>`;
  box.innerHTML = `${head}<svg viewBox="0 0 400 160" role="img" aria-label="Hourly temperature, ${Math.round(min)} to ${Math.round(max)} degrees Celsius">
    <defs><linearGradient id="warm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B4532A" stop-opacity=".35"/><stop offset="1" stop-color="#B4532A" stop-opacity="0"/></linearGradient></defs>
    <polygon fill="url(#warm)" points="${x(pts[0].h)},134 ${line} ${x(pts.at(-1).h)},134"/>
    ${now ? `<line x1="${x(now.h)}" x2="${x(now.h)}" y1="20" y2="134" stroke="#2E7D84" stroke-width="2" stroke-dasharray="4 4"/><circle cx="${x(now.h)}" cy="${y(now.t)}" r="7" fill="#2E7D84"/>` : ""}
    <polyline fill="none" stroke="#B4532A" stroke-width="3" stroke-linejoin="round" points="${line}"/>${marks}</svg>`;
}
