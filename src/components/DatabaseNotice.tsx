/** Wordt getoond zolang de database-update voor deze functie nog niet is uitgevoerd. */
export function DatabaseNotice() {
  return (
    <div className="mt-8 rounded-3xl border border-secondary/30 bg-secondary/5 p-6">
      <p className="font-serif text-2xl font-semibold">Nog één stapje</p>
      <p className="mt-2 leading-relaxed text-muted-foreground">
        Deze functie is nieuw. De database moet nog bijgewerkt worden met het bestand <code className="rounded bg-muted px-1.5 py-0.5 text-sm">kookboek-database-update.sql</code>.
        Plak het in Supabase bij <b>SQL Editor</b> en klik op <b>Run</b>. Daarna werkt alles.
      </p>
    </div>
  );
}
