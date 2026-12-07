import Link from "next/link"

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-6 px-6">
      <h1 className="text-4xl font-semibold tracking-tight">jasher-starter</h1>
      <p className="text-muted-foreground">Copy this repo for a new site or app. Keep the sections you need, delete the rest.</p>
      <div className="flex gap-3">
        <Link href="/catalog" className="rounded-lg bg-foreground px-4 py-2 text-background">Browse the catalog</Link>
        <Link href="/showcase" className="rounded-lg border px-4 py-2">Motion showcase</Link>
      </div>
    </main>
  )
}
