"use client"

import AuthGate from "@/components/auth-gate"
import TradeForm from "@/components/trade-form"

export default function AddTradePage() {
  return (
    <AuthGate>
      <div className="p-6 space-y-6">
        <h1 className="text-2xl font-semibold text-pretty">Add Trade</h1>
        <div className="rounded-lg border border-border bg-card p-4">
          <TradeForm />
        </div>
      </div>
    </AuthGate>
  )
}
