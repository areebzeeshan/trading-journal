"use client"

import useSWR from "swr"
import { readTrades, addTrade as addTradeStore, deleteTrade as deleteTradeStore } from "@/lib/trades"

export function useTrades() {
  const { data, mutate } = useSWR("trades", () => readTrades(), { fallbackData: [] })

  const addTrade = (trade) => {
    const next = addTradeStore(trade)
    mutate(next, false)
  }

  const deleteTrade = (id) => {
    const next = deleteTradeStore(id)
    mutate(next, false)
  }

  return {
    trades: data || [],
    addTrade,
    deleteTrade,
    refresh: () => mutate(),
  }
}
