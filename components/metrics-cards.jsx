"use client"

export default function MetricsCards({ currentBalance, totalTrades, winRate, totalPL, avgPL, rrAvg, loading }) {
  const items = [
    { label: "Balance", value: currencyFormat(currentBalance) },
    { label: "Total Trades", value: totalTrades },
    { label: "Win Rate", value: `${winRate}%` },
    { label: "Total P/L", value: currencyFormat(totalPL) },
    { label: "Avg P/L", value: currencyFormat(avgPL) },
    { label: "Avg R:R", value: rrAvg },
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
      {items.map((x) => (
        <div key={x.label} className="rounded-lg border border-border bg-card p-4">
          <div className="text-xs text-muted-foreground">{x.label}</div>
          <div className="text-lg mt-1">{loading ? "—" : String(x.value)}</div>
        </div>
      ))}
    </div>
  )
}

function currencyFormat(n) {
  if (typeof n !== "number") return "—"
  return `$${n.toFixed(2)}`
}
