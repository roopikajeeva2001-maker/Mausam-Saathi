// Road status copied by hand from reports. It does NOT update itself.
// To update: change CHECKED and ROADS, then deploy.
export const CHECKED = "2026-12-27T07:30:00+05:30";
export const SOURCE = { name: "Kashmir Observer, 27 Dec 2026", url: "https://kashmirobserver.net/2026/12/27/kashmir-highways-shut-40-flights-grounded-in-srinagar/" };
export const ROADS = [
  { road: "Jammu–Srinagar highway (NH-44)", status: "Closed", why: "snow and slippery road near Navyug Tunnel, Qazigund", near: [[33.24, 75.24], [33.43, 75.19], [33.59, 75.15]] },
  { road: "Mughal Road", status: "Closed", why: "heavy snow at Peer Ki Gali", near: [[33.63, 74.53]] },
  { road: "Srinagar–Sonamarg–Gumri road", status: "Closed", why: "snow on the Zojila axis", near: [[34.30, 75.29]] },
  { road: "Kishtwar–Sinthan–Anantnag road", status: "Affected", why: "snow", near: [[33.58, 75.51]] }
];

const checked = () => new Date(CHECKED).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const old = () => Date.now() - Date.parse(CHECKED) > 12 * 36e5;
const warning = () => old() ? "This update is old. Check again before travelling." : "It can change at any time. Confirm before travelling.";

const el = (tag, text, cls) => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; return e; };

export function showRoads(box) {
  const link = el("a", `Source: ${SOURCE.name}`);
  Object.assign(link, { href: SOURCE.url, target: "_blank", rel: "noopener" });
  box.replaceChildren(el("h2", "Road closures"), el("p", `Last checked ${checked()} IST. ${warning()}`, "small"),
    ...ROADS.map(r => el("div", `${r.road}: ${r.status} (${r.why})`, "flag severe")), link);
}

// Listed roads that pass within about 12 km of any stop: [name, lat, lon, ...]
export function closuresOn(stops) {
  return ROADS.filter(r => r.near.some(([a, b]) => stops.some(s => Math.hypot(s[1] - a, (s[2] - b) * 0.84) < 0.11)))
    .map(r => el("div", `${r.road} was reported ${r.status.toLowerCase()} (checked ${checked()}). ${warning()}`, "flag severe"));
}

export const roadFacts = () => `ROAD REPORTS, checked ${checked()} IST from ${SOURCE.name}. ${warning()}\n` +
  ROADS.map(r => `${r.road}: ${r.status}, ${r.why}`).join("\n") + "\nRoads not listed: status unknown.";
