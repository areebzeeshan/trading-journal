"use client"

import { useMemo, useState } from "react"
import { useTrades } from "@/lib/use-trades"
import { db, FIREBASE_ENABLED } from "@/lib/firebase"
import { deleteDoc, doc } from "firebase/firestore"

export default function TradesTable() {
  const { trades } = useTrades()
  const [query, setQuery] = useState("")
  const [dir, setDir] = useState("All")
  const [wl, setWl] = useState("All")
  const [sortKey, setSortKey] = useState("entryAt")
  const [asc, setAsc] = useState(false)
  const [page, setPage] = useState(1)
  const pageSize = 10

  const disabled = !FIREBASE_ENABLED

  const filtered = useMemo(() => {
    let list = trades || []
    if (query) list = list.filter((t) => (t.symbol || "").toUpperCase().includes(query.toUpperCase()))
    if (dir !== "All") list = list.filter((t) => t.direction === dir)
    if (wl !== "All") list = list.filter((t) => (t.netPL || 0) > 0 === (wl === "Win"))
    list = [...list].sort((a, b) => {
      const av = a[sortKey] ?? 0,
        bv = b[sortKey] ?? 0
      return asc ? av - bv : bv - av
    })
    return list
  }, [trades, query, dir, wl, sortKey, asc])

  const totalPages = Math.max(1, Math.ceil((filtered.length || 0) / pageSize))
  const pageData = filtered.slice((page - 1) * pageSize, page * pageSize)

  const exportCSV = () => {
    const headers = [
      "entryAt",
      "exitAt",
      "symbol",
      "direction",
      "entry",
      "exit",
      "size",
      "sl",
      "tp",
      "fees",
      "rr",
      "pl",
      "pips",
      "netPL",
      "balanceBefore",
      "balanceAfter",
      "strategy",
      "reason",
      "emotions",
      "market",
      "screenshotUrl",
    ]
    const lines = [headers.join(",")]
    for (const t of filtered) {
      lines.push(headers.map((h) => JSON.stringify(t[h] ?? "")).join(","))
    }
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `trades-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const remove = async (t) => {
    if (!confirm("Delete this trade?")) return
    await deleteDoc(doc(db, "users", t.userId, "trades", t.id))
  }

  return (
    <div className="rounded-lg border border-border bg-card p-4 space-y-4">
      {disabled ? (
        <div className="text-sm text-muted-foreground">
          Firebase is not configured. Add your Firebase environment variables in Project Settings to view and manage
          trades.
        </div>
      ) : (
        <>
          {/* Filters */}
          <div className="grid md:grid-cols-4 gap-3">
            <input
              className="input"
              placeholder="Search symbol..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <select className="input" value={dir} onChange={(e) => setDir(e.target.value)}>
              <option>All</option>
              <option>Buy</option>
              <option>Sell</option>
            </select>
            <select className="input" value={wl} onChange={(e) => setWl(e.target.value)}>
              <option>All</option>
              <option>Win</option>
              <option>Loss</option>
            </select>
            <div className="flex gap-2">
              <button onClick={exportCSV} className="btn-primary">
                Export CSV
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left">
                <tr className="border-b border-border">
                  {["Date", "Symbol", "Dir", "Entry", "Exit", "Size", "R:R", "Net P/L", "Pips", "Actions"].map((h) => (
                    <th key={h} className="py-2 px-2">
                      <SortHeader
                        label={h}
                        sortKeyMap={{
                          Date: "entryAt",
                          Symbol: "symbol",
                          Dir: "direction",
                          Entry: "entry",
                          Exit: "exit",
                          Size: "size",
                          "R:R": "rr",
                          "Net P/L": "netPL",
                          Pips: "pips",
                        }}
                        setSortKey={setSortKey}
                        sortKey={sortKey}
                        asc={asc}
                        setAsc={setAsc}
                      />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pageData.map((t) => (
                  <tr key={t.id} className="border-b border-border/50 hover:bg-muted/20">
                    <td className="py-2 px-2">{t.entryAt ? new Date(t.entryAt).toLocaleDateString() : "—"}</td>
                    <td className="py-2 px-2">{t.symbol}</td>
                    <td className="py-2 px-2">{t.direction}</td>
                    <td className="py-2 px-2">{fmt(t.entry)}</td>
                    <td className="py-2 px-2">{fmt(t.exit)}</td>
                    <td className="py-2 px-2">{fmt(t.size)}</td>
                    <td className="py-2 px-2">{fmt(t.rr)}</td>
                    <td className="py-2 px-2">{money(t.netPL)}</td>
                    <td className="py-2 px-2">{fmt(t.pips)}</td>
                    <td className="py-2 px-2">
                      <button onClick={() => remove(t)} className="text-destructive hover:underline">
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {!pageData.length && (
                  <tr>
                    <td colSpan={10} className="py-6 text-center text-muted-foreground">
                      No trades found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between">
            <div className="text-xs text-muted-foreground">
              Page {page} of {totalPages}
            </div>
            <div className="flex gap-2">
              <button className="btn-muted" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
                Prev
              </button>
              <button
                className="btn-muted"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}

      <style jsx>{`
        .input { @apply w-full rounded-md bg-background border border-input px-3 py-2; }
        .btn-primary { @apply inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground px-3 py-2; }
        .btn-muted { @apply inline-flex items-center justify-center rounded-md bg-secondary text-secondary-foreground px-3 py-2 disabled:opacity-50; }
      `}</style>
    </div>
  )
}

function SortHeader({ label, sortKeyMap, sortKey, asc, setSortKey, setAsc }) {
  const key = sortKeyMap[label]
  if (!key) return <span>{label}</span>
  return (
    <button
      onClick={() => {
        setAsc((a) => (key === sortKey ? !a : false))
        setSortKey(key)
      }}
      className="hover:underline"
    >
      {label}
      {sortKey === key ? (asc ? " ↑" : " ↓") : ""}
    </button>
  )
}

function fmt(v) {
  return v == null ? "—" : String(v)
}
function money(v) {
  return v == null ? "—" : `$${Number(v).toFixed(2)}`
}
