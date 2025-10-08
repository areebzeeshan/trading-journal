"use client"

import AuthGate from "@/components/auth-gate"
import { useTrades } from "@/lib/use-trades"
import { useMemo } from "react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"

export default function AnalyticsPage() {
  return (
    <AuthGate>
      <div className="p-6 space-y-6">
        <h1 className="text-2xl font-semibold text-pretty">Analytics</h1>
        <Content />
      </div>
    </AuthGate>
  )
}

function Content() {
  const { trades } = useTrades()

  const bySymbol = useMemo(() => {
    const map = new Map()
    trades?.forEach((t) => {
      const k = (t.symbol || "Unknown").toUpperCase()
      map.set(k, Number((map.get(k) || 0) + (t.netPL || 0)))
    })
    return Array.from(map.entries()).map(([symbol, pl]) => ({ symbol, pl: Number(pl.toFixed(2)) }))
  }, [trades])

  const byStrategy = useMemo(() => {
    const map = new Map()
    trades?.forEach((t) => {
      const k = t.strategy || "Unspecified"
      map.set(k, Number((map.get(k) || 0) + (t.netPL || 0)))
    })
    return Array.from(map.entries()).map(([strategy, pl]) => ({ strategy, pl: Number(pl.toFixed(2)) }))
  }, [trades])

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="rounded-lg border border-border bg-card p-4">
        <h2 className="text-sm font-medium mb-2">P/L by Symbol</h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={bySymbol}>
              <CartesianGrid stroke="hsl(var(--muted))" strokeDasharray="3 3" />
              <XAxis dataKey="symbol" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="pl" fill="hsl(var(--chart-1))" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-lg border border-border bg-card p-4">
        <h2 className="text-sm font-medium mb-2">P/L by Strategy</h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byStrategy}>
              <CartesianGrid stroke="hsl(var(--muted))" strokeDasharray="3 3" />
              <XAxis dataKey="strategy" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="pl" fill="hsl(var(--chart-2))" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
