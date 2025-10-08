"use client"

import { createContext, useContext, useEffect, useState } from "react"
import { auth, FIREBASE_ENABLED, FIREBASE_ERROR, FIREBASE_MISSING_KEYS } from "@/lib/firebase"
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth"

const AuthCtx = createContext({ user: null })

export default function AuthGate({ children }) {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!FIREBASE_ENABLED || !auth) {
      setReady(true)
      return
    }
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u || null)
      setReady(true)
    })
    return () => unsub()
  }, [])

  if (!ready) {
    return <div className="p-6 text-sm text-muted-foreground">Loading...</div>
  }

  if (!FIREBASE_ENABLED) {
    return <SetupInstructions error={FIREBASE_ERROR} missingKeys={FIREBASE_MISSING_KEYS} />
  }

  if (!user) {
    return <AuthUI />
  }

  return <AuthCtx.Provider value={{ user }}>{children}</AuthCtx.Provider>
}

export function useAuthState() {
  return useContext(AuthCtx)
}

function AuthUI() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [mode, setMode] = useState("signin")
  const [error, setError] = useState("")

  const submit = async (e) => {
    e.preventDefault()
    setError("")
    try {
      if (mode === "signin") {
        await signInWithEmailAndPassword(auth, email, password)
      } else {
        await createUserWithEmailAndPassword(auth, email, password)
      }
    } catch (err) {
      setError(err.message || "Authentication error")
    }
  }

  return (
    <div className="w-full flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-lg border border-border bg-card p-6 space-y-4">
        <h1 className="text-xl font-semibold">{mode === "signin" ? "Sign In" : "Create Account"}</h1>
        <form onSubmit={submit} className="space-y-3">
          <div className="grid gap-2">
            <label className="text-sm">Email</label>
            <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="grid gap-2">
            <label className="text-sm">Password</label>
            <input
              className="input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {!!error && <div className="text-sm text-destructive">{error}</div>}
          <button className="btn-primary w-full">{mode === "signin" ? "Sign In" : "Sign Up"}</button>
        </form>
        <div className="text-sm text-muted-foreground">
          {mode === "signin" ? (
            <button className="hover:underline" onClick={() => setMode("signup")}>
              Create an account
            </button>
          ) : (
            <button className="hover:underline" onClick={() => setMode("signin")}>
              Have an account? Sign in
            </button>
          )}
        </div>
      </div>

      <style jsx>{`
        .input { @apply w-full rounded-md bg-background border border-input px-3 py-2; }
        .btn-primary { @apply inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground px-3 py-2; }
      `}</style>
    </div>
  )
}

function SetupInstructions({ error, missingKeys }) {
  return (
    <div className="w-full flex items-center justify-center p-6">
      <div className="w-full max-w-2xl rounded-lg border border-border bg-card p-6 space-y-4">
        <h1 className="text-xl font-semibold">Configure Firebase to continue</h1>
        {error && <div className="text-sm text-destructive break-words">Error: {error}</div>}
        {Array.isArray(missingKeys) && missingKeys.length > 0 && (
          <div className="text-sm">
            <div className="mb-1">Missing environment variables:</div>
            <ul className="list-disc pl-5 space-y-1">
              {missingKeys.map((k) => (
                <li key={k} className="text-foreground/80">
                  {k}
                </li>
              ))}
            </ul>
          </div>
        )}
        <p className="text-sm text-muted-foreground">
          Add your Firebase Web App environment variables in Project Settings. Once added, the app will reload with
          authentication, Firestore, and Storage enabled.
        </p>
        <ul className="text-sm list-disc pl-5 space-y-1">
          <li>NEXT_PUBLIC_FIREBASE_API_KEY</li>
          <li>NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN</li>
          <li>NEXT_PUBLIC_FIREBASE_PROJECT_ID</li>
          <li>NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET</li>
          <li>NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID</li>
          <li>NEXT_PUBLIC_FIREBASE_APP_ID</li>
          <li className="text-muted-foreground">(Optional) NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID</li>
        </ul>
        <div className="text-sm text-muted-foreground">
          Tip: Copy values exactly (no extra spaces/newlines). If you’ve restricted API keys, ensure your Vercel preview
          domain is allowed.
        </div>
      </div>
      <style jsx>{`
        .input { @apply w-full rounded-md bg-background border border-input px-3 py-2; }
        .btn-primary { @apply inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground px-3 py-2; }
      `}</style>
    </div>
  )
}
