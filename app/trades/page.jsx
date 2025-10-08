"use client"

import AuthGate from "@/components/auth-gate"
import TradesTable from "@/components/trades-table"

export default function TradesPage() {
  return (
    <AuthGate>
      <div className="p-6 space-y-6">
        <h1 className="text-2xl font-semibold text-pretty">Trades</h1>
        <TradesTable />
      </div>
    </AuthGate>
  )
}
