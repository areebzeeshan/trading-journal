import { initializeApp, getApps } from "firebase/app"
import { getAuth } from "firebase/auth"
import { getFirestore } from "firebase/firestore"
import { getStorage } from "firebase/storage"

const REQUIRED_KEYS = [
  "NEXT_PUBLIC_FIREBASE_API_KEY",
  "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
  "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
  "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET",
  "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
  "NEXT_PUBLIC_FIREBASE_APP_ID",
]
export const FIREBASE_MISSING_KEYS = REQUIRED_KEYS.filter((k) => !process.env[k])

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  // Optional analytics; only applied if provided
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || undefined,
}

const hasAllEnv = FIREBASE_MISSING_KEYS.length === 0

let app = null
let FIREBASE_ERROR = null

if (hasAllEnv) {
  try {
    app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig)
  } catch (err) {
    FIREBASE_ERROR = err?.message || "Firebase initialization failed"
    // Optional: log once for debugging
    console.warn("[v0] Firebase init error:", FIREBASE_ERROR)
  }
}

export const FIREBASE_ENABLED = !!app && !FIREBASE_ERROR
export { FIREBASE_ERROR }

export const auth = app ? getAuth(app) : null
export const db = app ? getFirestore(app) : null
export const storage = app ? getStorage(app) : null
