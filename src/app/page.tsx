export default function Home() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <section className="text-center">
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Finde, was du suchst
        </h1>
        <p className="mt-3 text-muted-foreground">
          Kaufen und verkaufen in ganz Österreich
        </p>
      </section>

      <section className="mt-12">
        <h2 className="text-xl font-semibold text-foreground">Neueste Anzeigen</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <p className="col-span-full rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground">
            Noch keine Anzeigen vorhanden.
          </p>
        </div>
      </section>
    </div>
  );
}
