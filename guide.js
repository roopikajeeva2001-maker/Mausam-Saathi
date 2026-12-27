// Visitor tabs: Must visit, Take home, First time here. Self-contained.
const HUBS = [["Airport", 32.689, 74.837], ["Jammu Tawi station", 32.706, 74.880], ["General bus stand", 32.732, 74.866]];
const PLACES_TO_SEE = [
  ["In the city", "Raghunath Temple", 32.7306, 74.8640, "Large 19th-century temple in the old city, beside Raghunath Bazaar.", "Raghunath Temple Jammu"],
  ["In the city", "Bahu Fort & Bagh-e-Bahu", 32.7256, 74.8747, "Fort and gardens above the Tawi river.", "Bahu Fort Jammu"],
  ["In the city", "Mubarak Mandi Palace", 32.7315, 74.8700, "Old Dogra royal palace. Winter hours 10:30 am to 4:30 pm, closed Mondays.", "Mubarak Mandi Palace Jammu"],
  ["In the city", "Amar Mahal Museum", 32.7470, 74.8720, "Palace museum overlooking the Tawi.", "Amar Mahal Museum Jammu"],
  ["In the city", "Ranbireshwar Temple", 32.7276, 74.8630, "Well-known Shiva temple near the old city.", "Ranbireshwar Temple Jammu"],
  ["A short drive", "Suchetgarh Border", 32.5650, 74.6700, "Village on the international border. Carry photo ID and check entry timings.", "Suchetgarh Border"],
  ["A short drive", "Akhnoor Fort", 32.8930, 74.7380, "Riverside fort on the Chenab.", "Akhnoor Fort"],
  ["A short drive", "Mansar Lake", 32.6960, 75.1470, "Quiet lake with a temple, good for a half day.", "Mansar Lake Jammu"],
  ["Day trips", "Katra (base for Vaishno Devi)", 32.9917, 74.9318, "Check the yatra status before you leave.", "Katra bus stand"],
  ["Day trips", "Shiv Khori", 33.1724, 74.6150, "Cave shrine in Reasi district. Check timings and road status.", "Shiv Khori"],
  ["Day trips", "Patnitop", 33.0880, 75.3290, "Hill station. Carry warm layers and check the road in snow.", "Patnitop"]
];
const BUY = [
  ["Bhaderwah rajma", "Small red kidney beans, a Jammu kitchen favourite.", "Dry fruit and grocery shops in Raghunath Bazaar"],
  ["Anardana", "Dried pomegranate seeds, tangy. Ramban's is prized.", "Raghunath Bazaar, Hari Market"],
  ["Walnuts and dry fruits", "Easy to pack and share. Taste before you buy.", "Raghunath Bazaar"],
  ["Basohli painting", "Bold, bright miniature art from Kathua district.", "Government emporiums. Ask for the GI-tagged product"],
  ["Pashmina or wool shawl", "Ask what it is made of. Buy pashmina only from a trusted seller.", "J&K Government Arts Emporium, Raghunath Bazaar"],
  ["Kashmiri saffron", "Buy small packs from a reputed store, as fakes are common.", "Government emporiums and established dry fruit shops"],
  ["Walnut wood and papier-mâché", "Boxes, trays and décor made by hand.", "J&K Government Arts Emporium, Residency Road"]
];
const KIT = [
  ["📱 Phone and internet", ["Prepaid SIMs from outside J&K don't work here.", "A postpaid SIM from another state works. If you are on prepaid, switch to postpaid before you travel.", "Or get a local SIM after arriving. Carry photo ID and a passport photo.", "Signal can be weak in the hills, so save maps and tickets offline."]],
  ["🚕 Getting around", ["Cab apps: ZenCabs works in Jammu and Kashmir. Uber lists Uber Go in Jammu.", "Autos are handy for short city trips. Agree the fare first.", "Keep the hotel address and some cash ready."]],
  ["☂️ Pack for the weather", ["Winter: warm layers, waterproof jacket, grippy shoes, gloves and cap.", "Monsoon: umbrella and raincoat.", "Summer: water, cap and sunscreen.", "Carry your regular medicines with a few days spare."]],
  ["🛣️ Before a road trip", ["Check official road status in the alerts card on this page.", "In snow or heavy rain, keep a spare day and avoid night driving.", "Carry water, snacks, a charged power bank and warm clothes."]],
  ["🪪 Good to know", ["Carry an original photo ID at all times.", "Foreign visitors must complete registration on arrival, so ask your hotel.", "Ask before photographing people. Don't photograph security installations.", "Dress modestly at shrines and follow their rules.", "Emergency: 112."]]
];

const el = (tag, text, cls) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; };
const link = (text, href) => { const a = el("a", text, "go"); Object.assign(a, { href, target: "_blank", rel: "noopener" }); return a; };
const maps = q => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q);
const route = (hub, dest) => `https://www.google.com/maps/dir/?api=1&origin=${hub[1]},${hub[2]}&destination=${encodeURIComponent(dest)}`;
const straight = (a, b) => Math.hypot(a[1] - b[0], (a[2] - b[1]) * 0.84) * 111;

// Road distances from each hub in one request; null if unavailable.
let table;
function distances() {
  return table ??= (async () => {
    const pts = [...HUBS.map(h => [h[2], h[1]]), ...PLACES_TO_SEE.map(p => [p[3], p[2]])].map(p => p.join()).join(";");
    const res = await fetch(`https://router.project-osrm.org/table/v1/driving/${pts}?sources=0;1;2&annotations=distance`, { signal: AbortSignal.timeout(12000) });
    if (!res.ok) throw new Error(res.status);
    return (await res.json()).distances;
  })().catch(() => { table = undefined; return null; });
}

async function showPlaces(box) {
  const d = await distances();
  box.replaceChildren(el("p", d ? "Approximate road distance in km. Tap a distance for directions." : "Road distances are unavailable, so these are straight-line km. Tap for the real route.", "small"));
  let group;
  PLACES_TO_SEE.forEach(([g, name, lat, lon, about, query], i) => {
    if (g !== group) box.append(el("h2", group = g));
    const card = el("article", undefined, "card"), row = el("div", undefined, "hubs");
    HUBS.forEach((hub, h) => {
      const m = d?.[h]?.[HUBS.length + i];
      const a = link("", route(hub, query));
      const km = m != null ? m / 1000 : straight(hub, [lat, lon]);
      a.append(el("b", km < 1 ? "under 1 km" : `${Math.round(km)} km`), el("span", "from " + hub[0]));
      row.append(a);
    });
    card.append(el("h3", name), el("p", about), row);
    box.append(card);
  });
}
function showBuy(box) {
  box.replaceChildren(el("h2", "Don't leave without these"), ...BUY.map(([name, about, where]) => {
    const card = el("article", undefined, "card");
    card.append(el("h3", name), el("p", about), el("p", "📍 " + where, "small"), link("Find on map", maps(where.split(".")[0].split(",")[0] + " Jammu")));
    return card;
  }));
}
function showKit(box) {
  box.replaceChildren(el("h2", "First time in Jammu & Kashmir?"), ...KIT.map(([title, items], i) => {
    const d = el("details", undefined, "card"), list = el("ul");
    d.open = i === 0;
    items.forEach(t => list.append(el("li", t)));
    d.append(el("summary", title), list);
    return d;
  }));
}

const style = el("style", `
#tab-kit{grid-column:1/-1}
.guide h3{margin:0 0 4px;font-family:Fraunces,serif}.guide p{margin:4px 0}
.guide summary{font-weight:700;cursor:pointer}.guide li{margin:6px 0}
.hubs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px}
.hubs a{background:#fff8;border-radius:10px;padding:8px 4px;text-align:center;text-decoration:none;color:var(--walnut)}
.hubs b{display:block;color:var(--rust);font-size:1.1rem}.hubs span{font-size:.75rem}
a.go{color:var(--rust)}
.now b{font:600 2.2rem Fraunces,serif;color:var(--rust);margin-right:8px}
#chart svg{width:100%;height:auto;display:block}`);
document.head.append(style);

const nav = document.querySelector("nav");
const mine = [["places", "Must visit", showPlaces], ["buy", "Take home", showBuy], ["kit", "First time here", showKit]].map(([id, title, show]) => {
  const button = el("button", title), view = el("section", undefined, "guide");
  button.id = "tab-" + id; view.id = "view-" + id; view.hidden = true;
  nav.append(button);
  (document.querySelector("main > p.small:last-of-type")).before(view);
  return { button, view, show };
});
nav.addEventListener("click", e => {
  const chosen = mine.find(m => m.button === e.target.closest("button"));
  mine.forEach(m => { m.view.hidden = m !== chosen; m.button.classList.toggle("on", m === chosen); });
  if (!chosen) return;
  document.querySelectorAll('main > section[id^="view-"]').forEach(s => { if (s !== chosen.view) s.hidden = true; });
  nav.querySelectorAll("button").forEach(b => b.classList.toggle("on", b === chosen.button));
  chosen.show(chosen.view);
  nav.scrollIntoView({ behavior: "smooth" });
});
