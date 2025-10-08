export function computeMetrics(trades = []) {
  if (!trades.length) return { winRate: 0, totalPL: 0, avgRR: 0 }
  const wins = trades.filter((t) => Number(t.pl) > 0).length
  const totalPL = trades.reduce((a, t) => a + Number(t.pl || 0), 0)
  const avgRR = trades.length > 0 ? trades.reduce((a, t) => a + Number(t.rr || 0), 0) / trades.length : 0
  const winRate = (wins / trades.length) * 100
  return { winRate, totalPL, avgRR }
}

export function balanceSeries(trades = []) {
  let balance = 0
  return trades
    .slice()
    .reverse()
    .map((t, idx) => {
      balance += Number(t.pl || 0)
      return { idx, balance }
    })
}

export function monthlyPLSeries(trades = []) {
  const map = new Map()
  for (const t of trades) {
    const month = (t.createdAt || "").slice(0, 7) || "Unknown"
    map.set(month, (map.get(month) || 0) + Number(t.pl || 0))
  }
  return [...map.entries()].sort(([a], [b]) => (a > b ? 1 : -1)).map(([month, pl]) => ({ month, pl }))
}
