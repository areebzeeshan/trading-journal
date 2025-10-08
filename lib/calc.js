export function calcRR(direction, entry, sl, tp) {
  if (!entry || !sl || !tp) return Number.NaN
  const risk = Math.abs(entry - sl)
  const reward = Math.abs(tp - entry)
  if (risk === 0) return Number.NaN
  return reward / risk
}

export function calcPL(direction, entry, exit, size) {
  if (!entry || !exit || !size) return Number.NaN
  const dir = direction === "Buy" ? 1 : -1
  const diff = (exit - entry) * dir
  // Simplified: 1 point = 1 unit * size; adapt for your instrument
  return diff * size * 100 // scale up a bit to be noticeable on small accounts
}

export function calcNetPL(pl, fees) {
  if (!Number.isFinite(pl)) return Number.NaN
  return pl - (Number(fees) || 0)
}

export function calcPips(entry, exit, symbol) {
  if (!entry || !exit) return Number.NaN
  const factor = symbol?.toUpperCase()?.includes("JPY") ? 100 : 10000
  return (exit - entry) * factor
}
