"use client"

import { useEffect, useState } from "react"
import AuthGate, { useAuthState } from "@/components/auth-gate"
import { db, FIREBASE_ENABLED } from "@/lib/firebase"
import { doc, getDoc, setDoc } from "firebase/firestore"

export default function SettingsPage() {
  return (
    <AuthGate>
      <div className="p-6 space-y-6">
        <h1 className="text-2xl font-semibold text-pretty">Settings</h1>
        <SettingsForm />
      </div>
    </AuthGate>
  )
}

function SettingsForm() {
  const { user } = useAuthState()
  const [startingBalance, setStartingBalance] = useState("")
  const [currency, setCurrency] = useState("USD")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!FIREBASE_ENABLED) return
    const run = async () => {
      setLoading(true)
      const ref = doc(db, "users", user.uid, "meta", "settings")
      const snap = await getDoc(ref)
      if (snap.exists()) {
        const d = snap.data()
        setStartingBalance(String(d.startingBalance ?? "100"))
        setCurrency(d.currency || "USD")
      } else {
        setStartingBalance("100")
        setCurrency("USD")
      }
      setLoading(false)
    }
    if (user) run()
  }, [user])

  const save = async () => {
    if (!user || !FIREBASE_ENABLED) return
    setSaving(true)
    const ref = doc(db, "users", user.uid, "meta", "settings")
    await setDoc(
      ref,
      {
        startingBalance: Number(startingBalance || 0),
        currency,
        updatedAt: Date.now(),
      },
      { merge: true },
    )
    setSaving(false)
  }

  return (
    <div className="rounded-lg border border-border bg-card p-4 space-y-4 max-w-xl">
      {FIREBASE_ENABLED ? (
        <>
          <div className="grid gap-2">
            <label className="text-sm">Starting Balance</label>
            <input
              type="number"
              className="w-full rounded-md bg-background border border-input px-3 py-2"
              value={startingBalance}
              onChange={(e) => setStartingBalance(e.target.value)}
              placeholder="100"
            />
          </div>
          <div className="grid gap-2">
            <label className="text-sm">Currency</label>
            <select
              className="w-full rounded-md bg-background border border-input px-3 py-2"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
            >
              <option>USD</option>
              <option>EUR</option>
              <option>GBP</option>
            </select>
          </div>
          <button
            onClick={save}
            disabled={saving || loading}
            className="inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground px-4 py-2 disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Settings"}
          </button>
        </>
      ) : (
        <div className="rounded-lg border border-border bg-card p-4 text-sm text-muted-foreground">
          Firebase is not configured. Add environment variables to enable saving settings.
        </div>
      )}
    </div>
  )
}
