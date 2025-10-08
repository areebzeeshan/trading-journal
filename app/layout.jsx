import { Analytics } from "@vercel/analytics/next"
import "./globals.css"
import Sidebar from "@/components/sidebar"
import { Suspense } from "react"

export const metadata = {
  title: "Trading Journal",
  description: "ERP for personal trading records",
  generator: "v0.app",
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <body className="font-sans antialiased bg-background text-foreground">
        <Suspense fallback={<div>Loading...</div>}>
          <div className="min-h-dvh flex">
            <Sidebar />
            <main className="flex-1 min-w-0 overflow-x-hidden">{children}</main>
          </div>
        </Suspense>
        <Analytics />
      </body>
    </html>
  )
}
