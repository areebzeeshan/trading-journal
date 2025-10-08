"use client"

import { useMemo } from "react"
import { useTrades } from "@/lib/use-trades"
import MetricsCards from "@/components/metrics-cards"
import AuthGate from "@/components/auth-gate"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts"

export default function DashboardPage() {
  return (
    <AuthGate>
      <div className="p-6 space-y-6">
        <h1 className="text-2xl font-semibold text-pretty">Dashboard</h1>
        <Content />
      </div>
    </AuthGate>
  )
}

function Content() {
  const { trades, loading } = useTrades()
  const metrics = useMemo(() => calcMetrics(trades), [trades])
  const balanceSeries = useMemo(() => metrics.balanceSeries, [metrics])
  const monthlyPL = useMemo(() => metrics.monthlyPL, [metrics])
  const winLoss = useMemo(() => metrics.winLoss, [metrics])

  return (
    <div className="space-y-6">
      <MetricsCards
        currentBalance={metrics.currentBalance}
        totalTrades={metrics.totalTrades}
        winRate={metrics.winRate}
        totalPL={metrics.totalPL}
        avgPL={metrics.avgPL}
        rrAvg={metrics.rrAvg}
        loading={loading}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-lg border border-border bg-card p-4">
          <h2 className="text-sm font-medium mb-2">Balance Over Time</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={balanceSeries}>
                <CartesianGrid stroke="hsl(var(--muted))" strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line type="monotone" dataKey="balance" stroke="hsl(var(--chart-1))" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-4">
          <h2 className="text-sm font-medium mb-2">Monthly P/L</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyPL}>
                <CartesianGrid stroke="hsl(var(--muted))" strokeDasharray="3 3" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="pl" fill="hsl(var(--chart-2))" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-4 md:col-span-2">
          <h2 className="text-sm font-medium mb-2">Win/Loss Distribution</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={winLoss} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100}>
                  {winLoss.map((entry, index) => (
                    <Cell key={index} fill={index === 0 ? "hsl(var(--chart-3))" : "hsl(var(--chart-4))"} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}

function calcMetrics(trades) {
  if (!trades?.length) {
    return {
      currentBalance: 0,
      totalTrades: 0,
      winRate: 0,
      totalPL: 0,
      avgPL: 0,
      rrAvg: 0,
      balanceSeries: [],
      monthlyPL: [],
      winLoss: [
        { name: "Win", value: 0 },
        { name: "Loss", value: 0 },
      ],
    }
  }
  const sorted = [...trades].sort((a, b) => (a.entryAt || 0) - (b.entryAt || 0))
  let balance = sorted[0]?.balanceBefore ?? 0
  const balanceSeries = []
  const monthly = new Map()
  let wins = 0,
    totalPL = 0,
    rrSum = 0,
    rrCount = 0

  for (const t of sorted) {
    const net = Number(t.netPL ?? 0)
    if (!Number.isNaN(net)) {
      totalPL += net
      balance = Number(Number(t.balanceAfter ?? balance + net).toFixed(2))
    }
    const dt = t.exitAt || t.entryAt
    if (dt) {
      const d = new Date(dt)
      const label = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`
      monthly.set(label, Number((monthly.get(label) || 0) + (t.netPL || 0)))
      balanceSeries.push({ date: d.toISOString().slice(0, 10), balance })
    }
    if (Number(t.netPL || 0) > 0) wins++
    if (t.rr) {
      rrSum += Number(t.rr)
      rrCount++
    }
  }

  const monthlyPL = Array.from(monthly.entries())
    .sort(([a], [b]) => (a > b ? 1 : -1))
    .map(([month, pl]) => ({ month, pl: Number(pl.toFixed(2)) }))

  const winLoss = [
    { name: "Win", value: wins },
    { name: "Loss", value: trades.length - wins },
  ]

  return {
    currentBalance: Number(balance.toFixed(2)),
    totalTrades: trades.length,
    winRate: trades.length ? Number(((wins / trades.length) * 100).toFixed(1)) : 0,
    totalPL: Number(totalPL.toFixed(2)),
    avgPL: trades.length ? Number((totalPL / trades.length).toFixed(2)) : 0,
    rrAvg: rrCount ? Number((rrSum / rrCount).toFixed(2)) : 0,
    balanceSeries,
    monthlyPL,
    winLoss,
  }
}
