import { experiences } from '../src/experiences/content.ts'
const urls = new Map()
for (const e of experiences) for (const s of e.sources) if (s.url) urls.set(s.url, e.day)
const bad = []
await Promise.all([...urls].map(async ([u, day]) => {
  try {
    const r = await fetch(u, { redirect: 'follow', headers: { 'user-agent': 'Mozilla/5.0 kervmas-source-check' } })
    if (!r.ok) bad.push(`${r.status} day${day} ${u}`)
  } catch (err) { bad.push(`ERR day${day} ${u} ${err.message}`) }
}))
console.log(urls.size, 'urls checked;', bad.length, 'problems'); bad.sort().forEach((b) => console.log(b))
