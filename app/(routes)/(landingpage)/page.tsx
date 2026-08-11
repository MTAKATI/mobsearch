import { PublicHeader } from "@/components/public-header"

export default function Home() {
  return (
    <div className="min-h-screen bg-primary-foreground">
      <PublicHeader variant="landing" />
    <main id="features" className="flex min-h-[calc(100vh-3.5rem)] text-foreground">
      <div className="mx-auto flex w-full max-w-6xl items-center px-5 py-20 sm:px-6">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold text-primary">Focused research for search and AI visibility</p>
        <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-6xl">Know what to rank for. See where AI finds you.</h1>
        <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground">RankSEO turns AI search evidence into clear opportunities for your content and brand.</p>
      </div>
      </div>
    </main>
    </div>
  );
}
