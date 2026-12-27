// Spelling-tolerant matching of place names.
const clean = s => s.toLowerCase().replace(/[^a-z]/g, "");
function distance(a, b) {
  let row = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}
const allowed = n => n.length < 4 ? 0 : n.length < 6 ? 1 : 2;

// Names that look like what was typed, best first.
export function closest(query, names) {
  const q = clean(query);
  if (q.length < 2) return [];
  return names.map(name => {
    const n = clean(name.split(",")[0]);
    return { name, d: n.startsWith(q) ? 0 : distance(q, n) };
  }).filter(x => x.d <= allowed(q)).sort((a, b) => a.d - b.d).map(x => x.name);
}

// Names mentioned inside a sentence, allowing small mistakes.
export function mentioned(sentence, names) {
  const words = sentence.toLowerCase().match(/[a-z.]+/g) || [];
  const chunks = [...words, ...words.slice(1).map((w, i) => words[i] + w)].map(clean);
  return names.filter(name => {
    const n = clean(name);
    return chunks.some(c => c === n || (n.length >= 6 && c.length >= 5 && distance(c, n) <= (n.length >= 8 ? 2 : 1)));
  });
}
