/** Laadschermen: dezelfde vorm als de echte pagina, zodat niets verspringt. */

function Bar({ className = "" }: { className?: string }) {
  return <div className={`max-w-full animate-pulse rounded-lg bg-foreground/[0.06] ${className}`} />;
}

function Header({ wide = false }: { wide?: boolean }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div className="min-w-0 space-y-3">
        <Bar className={`h-11 ${wide ? "w-72" : "w-56"}`} />
        <Bar className="h-4 w-40" />
      </div>
    </div>
  );
}

export function RecipesSkeleton() {
  return (
    <main className="mx-auto max-w-6xl px-5 pb-32 pt-10" aria-busy="true" aria-label="Recepten laden">
      <Header wide />
      <Bar className="mt-8 h-12 w-[min(100%,24rem)] rounded-2xl" />
      <div className="mt-8 grid gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="overflow-hidden rounded-3xl border border-border bg-card">
            <div className="aspect-[4/3] animate-pulse bg-foreground/[0.06]" />
            <div className="space-y-3 p-5">
              <Bar className="h-6 w-3/4" />
              <Bar className="h-4 w-full" />
              <Bar className="h-4 w-1/3" />
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}

export function ListSkeleton() {
  return (
    <main className="mx-auto max-w-2xl px-5 pb-36 pt-10" aria-busy="true" aria-label="Lijst laden">
      <Header />
      <Bar className="mt-6 h-14 w-full rounded-2xl" />
      {[4, 3].map((n, s) => (
        <div key={s} className="mt-6 overflow-hidden rounded-3xl border border-border bg-card">
          <div className="border-b border-border/70 px-5 py-3"><Bar className="h-4 w-32" /></div>
          {Array.from({ length: n }, (_, i) => (
            <div key={i} className="flex items-center gap-3.5 border-b border-border/60 px-5 py-4 last:border-0">
              <div className="h-6 w-6 animate-pulse rounded-full bg-foreground/[0.06]" />
              <Bar className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      ))}
    </main>
  );
}

export function WeekSkeleton() {
  return (
    <main className="mx-auto max-w-6xl px-5 pb-36 pt-10" aria-busy="true" aria-label="Weekmenu laden">
      <Header />
      <Bar className="mt-8 h-20 w-full rounded-3xl" />
      <div className="mt-6 grid gap-3">
        {Array.from({ length: 7 }, (_, i) => (
          <div key={i} className="h-28 rounded-3xl border border-border bg-card p-4">
            <Bar className="h-4 w-16" />
          </div>
        ))}
      </div>
    </main>
  );
}

export function RecipeSkeleton() {
  return (
    <main className="mx-auto max-w-6xl px-5 pb-32 pt-8" aria-busy="true" aria-label="Recept laden">
      <Bar className="h-5 w-32" />
      <Bar className="mt-10 h-7 w-20 rounded-full" />
      <Bar className="mt-5 h-12 w-3/4" />
      <Bar className="mt-4 h-5 w-[min(100%,36rem)]" />
      <div className="mt-8 flex flex-wrap gap-3">
        {[0, 1, 2].map((i) => <Bar key={i} className="h-20 w-32 rounded-2xl" />)}
      </div>
      <div className="mt-8 aspect-[16/9] w-full animate-pulse rounded-3xl bg-foreground/[0.06]" />
    </main>
  );
}
