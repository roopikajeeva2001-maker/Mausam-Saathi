// Phone-first order: choices, tabs, results, then map and road cards.
const $ = s => document.querySelector(s);
const controls = $("main > section.controls"), nav = $("nav");
const mapCard = $("#map").closest("section");
mapCard.id = "map-card";

controls.after(nav);
// Order on My day: weather, to-do, reminder, map, road closures, then graph and sharing.
const result = $("#result"), todo = $("#todo"), more = document.createElement("div");
// The calendar reminder card stays right under the to-do list.
const reminderCard = $("#remind").closest(".card");
while (reminderCard.nextSibling) more.append(reminderCard.nextSibling);
result.after(...[mapCard, $("#roads"), more, $(".alerts")].filter(Boolean));
const sync = () => { more.hidden = result.hidden; };
new MutationObserver(sync).observe(result, { attributes: true, attributeFilter: ["hidden"] });
sync();

// After a search result or map tap, go back up to the forecast.
new MutationObserver(() => {
  if ($("#matches").textContent.startsWith("Showing:")) controls.scrollIntoView({ behavior: "smooth" });
}).observe($("#matches"), { childList: true, characterData: true, subtree: true });

const style = document.createElement("style");
style.textContent = `
main > section.controls{display:grid;grid-template-columns:1fr 1fr;gap:8px}
main > section.controls label{min-width:0;margin:0}
main > section.controls label:first-child{grid-column:1/-1}
main > section.controls select,main > section.controls input{width:100%;box-sizing:border-box}
#map{height:200px!important}
#roads h2{margin-top:0}
#roads .flag{padding:8px 10px;font-size:.9rem}
nav{display:flex!important;overflow-x:auto;gap:6px;margin:8px 0;padding-bottom:4px}
nav button{flex:0 0 auto;white-space:nowrap}`;
document.head.append(style);
const alerts = $(".alerts"); if (alerts) alerts.open = true;
