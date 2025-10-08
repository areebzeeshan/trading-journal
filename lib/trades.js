const KEY = "trading_journal_trades"

export function readTrades() {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function writeTrades(trades) {
  if (typeof window === "undefined") return
  localStorage.setItem(KEY, JSON.stringify(trades))
  return trades
}

export function addTrade(trade) {
  const all = readTrades()
  const next = [{ ...trade }, ...all]
  return writeTrades(next)
}

export function deleteTrade(id) {
  const all = readTrades()
  const next = all.filter((t) => t.id !== id)
  return writeTrades(next)
}
