"use client"

import useSWR from "swr"
import { useEffect } from "react"
import { useAuthState } from "@/components/auth-gate"
import { db, FIREBASE_ENABLED } from "@/lib/firebase"
import { collection, onSnapshot, orderBy, query } from "firebase/firestore"

export function useTrades() {
  const { user } = useAuthState()
  const key = user && FIREBASE_ENABLED ? ["trades", user.uid] : null
  const { data, mutate, isLoading } = useSWR(key, async () => {
    return []
  })

  useEffect(() => {
    if (!user || !FIREBASE_ENABLED || !db) return
    const q = query(collection(db, "users", user.uid, "trades"), orderBy("entryAt", "asc"))
    const unsub = onSnapshot(q, (snap) => {
      const list = []
      snap.forEach((doc) => list.push({ id: doc.id, ...doc.data() }))
      mutate(list, { revalidate: false })
    })
    return () => unsub()
  }, [user, mutate])

  return { trades: data || [], loading: isLoading }
}
