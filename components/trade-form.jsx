"use client"

import { useMemo, useRef, useState } from "react"
import { db, storage, FIREBASE_ENABLED } from "@/lib/firebase"
import { useAuthState } from "@/components/auth-gate"
import { addDoc, collection, serverTimestamp } from "firebase/firestore"
import { ref, uploadBytes, getDownloadURL } from "firebase/storage"
import { calcNetPL, calcPips, calcRR, calcPL } from "@/lib/calc"

export default function TradeForm() {
  const { user } = useAuthState()
  const [form, setForm] = useState({
    entryAt: "",
    exitAt: "",
    symbol: "XAUUSD",
    direction: "Buy",
    entry: "",
    exit: "",
    size: "0.01",
    currency: "USD",
    sl: "",
    tp: "",
    fees: "",
    balanceBefore: "",
    strategy: "",
    reason: "",
    emotions: "",
    market: "Ranging",
    screenshotUrl: "",
  })
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef(null)

  const rr = useMemo(() => calcRR(form.direction, num(form.entry), num(form.sl), num(form.tp)), [form])
  const pl = useMemo(() => calcPL(form.direction, num(form.entry), num(form.exit), num(form.size)), [form])
  const pips = useMemo(() => calcPips(num(form.entry), num(form.exit), form.symbol), [form])
  const netPL = useMemo(() => calcNetPL(pl, num(form.fees)), [pl, form.fees])
  const balanceAfter = useMemo(
    () => (num(form.balanceBefore) + (Number.isFinite(netPL) ? netPL : 0)).toFixed(2),
    [form.balanceBefore, netPL],
  )

  if (!FIREBASE_ENABLED) {
    return (
      <div className="text-sm text-muted-foreground">
        Firebase is not configured. Please add your Firebase environment variables in Project Settings to enable trade
        saving and uploads.
      </div>
    )
  }

  const onChange = (k) => (e) => setForm((s) => ({ ...s, [k]: e.target.value }))

  const onUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file || !user) return
    setUploading(true)
    try {
      const r = ref(storage, `users/${user.uid}/screenshots/${Date.now()}-${file.name}`)
      await uploadBytes(r, file)
      const url = await getDownloadURL(r)
      setForm((s) => ({ ...s, screenshotUrl: url }))
    } finally {
      setUploading(false)
    }
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    if (!user) return
    const docData = {
      userId: user.uid,
      entryAt: form.entryAt ? new Date(form.entryAt).getTime() : null,
      exitAt: form.exitAt ? new Date(form.exitAt).getTime() : null,
      symbol: form.symbol.toUpperCase(),
      direction: form.direction,
      entry: num(form.entry),
      exit: num(form.exit),
      size: num(form.size),
      currency: form.currency,
      sl: num(form.sl),
      tp: num(form.tp),
      fees: num(form.fees),
      rr: Number.isFinite(rr) ? Number(rr.toFixed(2)) : null,
      pl: Number.isFinite(pl) ? Number(pl.toFixed(2)) : null,
      pips: Number.isFinite(pips) ? Number(pips.toFixed(1)) : null,
      win: Number(pl) > 0,
      netPL: Number.isFinite(netPL) ? Number(netPL.toFixed(2)) : null,
      balanceBefore: num(form.balanceBefore),
      balanceAfter: Number(balanceAfter),
      reason: form.reason,
      strategy: form.strategy,
      emotions: form.emotions,
      market: form.market,
      screenshotUrl: form.screenshotUrl || "",
      createdAt: serverTimestamp(),
    }
    await addDoc(collection(db, "users", user.uid, "trades"), docData)
    // reset essential fields
    setForm((s) => ({ ...s, exitAt: "", exit: "", fees: "", reason: "", emotions: "" }))
    if (fileRef.current) fileRef.current.value = ""
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <div className="grid md:grid-cols-3 gap-4">
        <Field label="Entry Date/Time">
          <input type="datetime-local" className="input" value={form.entryAt} onChange={onChange("entryAt")} required />
        </Field>
        <Field label="Exit Date/Time">
          <input type="datetime-local" className="input" value={form.exitAt} onChange={onChange("exitAt")} />
        </Field>
        <Field label="Symbol">
          <input className="input" value={form.symbol} onChange={onChange("symbol")} required />
        </Field>
      </div>

      <div className="grid md:grid-cols-4 gap-4">
        <Field label="Direction">
          <select className="input" value={form.direction} onChange={onChange("direction")}>
            <option>Buy</option>
            <option>Sell</option>
          </select>
        </Field>
        <Field label="Entry Price">
          <input
            type="number"
            step="0.0001"
            className="input"
            value={form.entry}
            onChange={onChange("entry")}
            required
          />
        </Field>
        <Field label="Exit Price">
          <input type="number" step="0.0001" className="input" value={form.exit} onChange={onChange("exit")} />
        </Field>
        <Field label="Position Size">
          <input type="number" step="0.01" className="input" value={form.size} onChange={onChange("size")} required />
        </Field>
      </div>

      <div className="grid md:grid-cols-4 gap-4">
        <Field label="Currency">
          <select className="input" value={form.currency} onChange={onChange("currency")}>
            <option>USD</option>
            <option>EUR</option>
            <option>GBP</option>
          </select>
        </Field>
        <Field label="Stop Loss (SL)">
          <input type="number" step="0.0001" className="input" value={form.sl} onChange={onChange("sl")} required />
        </Field>
        <Field label="Take Profit (TP)">
          <input type="number" step="0.0001" className="input" value={form.tp} onChange={onChange("tp")} required />
        </Field>
        <Field label="Fees (optional)">
          <input type="number" step="0.01" className="input" value={form.fees} onChange={onChange("fees")} />
        </Field>
      </div>

      <div className="grid md:grid-cols-4 gap-4">
        <ReadOnly label="R:R" value={isFinite(rr) ? rr.toFixed(2) : "—"} />
        <ReadOnly label="P/L" value={isFinite(pl) ? pl.toFixed(2) : "—"} />
        <ReadOnly label="Pips" value={isFinite(pips) ? pips.toFixed(1) : "—"} />
        <ReadOnly label="Net P/L" value={isFinite(netPL) ? netPL.toFixed(2) : "—"} />
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Field label="Balance Before">
          <input
            type="number"
            step="0.01"
            className="input"
            value={form.balanceBefore}
            onChange={onChange("balanceBefore")}
          />
        </Field>
        <ReadOnly label="Balance After" value={balanceAfter} />
        <Field label="Market Conditions">
          <select className="input" value={form.market} onChange={onChange("market")}>
            <option>Volatile</option>
            <option>Ranging</option>
            <option>Trending</option>
          </select>
        </Field>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Field label="Strategy">
          <input
            className="input"
            value={form.strategy}
            onChange={onChange("strategy")}
            placeholder="Scalping, Trend Following..."
          />
        </Field>
        <Field label="Reason">
          <input
            className="input"
            value={form.reason}
            onChange={onChange("reason")}
            placeholder="Breakout on support..."
          />
        </Field>
        <Field label="Emotions/Notes">
          <input
            className="input"
            value={form.emotions}
            onChange={onChange("emotions")}
            placeholder="Impulsive entry..."
          />
        </Field>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <Field label="Screenshot">
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="input file:mr-3 file:px-3 file:py-2"
            onChange={onUpload}
          />
        </Field>
        <ReadOnly label="Screenshot URL" value={form.screenshotUrl || "—"} />
      </div>

      <div className="pt-2">
        <button className="inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground px-4 py-2">
          {uploading ? "Uploading..." : "Save Trade"}
        </button>
      </div>

      <style jsx>{`
        .input { @apply w-full rounded-md bg-background border border-input px-3 py-2; }
      `}</style>
    </form>
  )
}

function Field({ label, children }) {
  return (
    <label className="grid gap-2">
      <span className="text-sm">{label}</span>
      {children}
    </label>
  )
}

function ReadOnly({ label, value }) {
  return (
    <div className="grid gap-2">
      <span className="text-sm">{label}</span>
      <div className="w-full rounded-md bg-muted/30 border border-input px-3 py-2">{value}</div>
    </div>
  )
}

function num(v) {
  const n = Number(v)
  return Number.isFinite(n) ? n : 0
}
