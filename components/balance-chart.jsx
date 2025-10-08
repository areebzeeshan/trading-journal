"use client"

import { ResponsiveContainer, AreaChart, XAxis, YAxis, Tooltip, Area, CartesianGrid } from "recharts"
import { balanceSeries } from "@/lib/compute-metrics"

export default function BalanceChart({ trades }) {
  const data = balanceSeries(trades)
  return (
    <div className="h-[320px]">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ left: 8, right: 16, top: 8, bottom: 8 }}>
          <defs>
            <linearGradient id="pl" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8} />
              <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0.1} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="idx" tickFormatter={(v) => `#${v + 1}`} />
          <YAxis />
          <Tooltip />
          <Area type="monotone" dataKey="balance" stroke="hsl(var(--primary))" fill="url(#pl)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
