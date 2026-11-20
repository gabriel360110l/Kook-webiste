type Fillable = { id: string; category: string; favorite?: boolean };

/**
 * Kiest een recept voor elke lege dag die nog niet voorbij is.
 * Alleen kookrecepten (geen taart als avondeten), favorieten eerst,
 * en liever geen recept dat deze week al gepland staat.
 */
export function fillWeek<R extends Fillable>(
  days: string[],
  today: string,
  planned: { day: string; recipeId: string }[],
  recipes: R[],
  random: () => number = Math.random,
): { day: string; recipe: R }[] {
  const empty = days.filter((d) => d >= today && !planned.some((p) => p.day === d));
  const meals = recipes.filter((r) => r.category !== "bakken");
  if (!empty.length || !meals.length) return [];

  const used = new Set(planned.map((p) => p.recipeId));
  const shuffle = (list: R[]) => {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  // Eerst ongebruikte favorieten, dan andere ongebruikte, dan pas herhalen.
  const fresh = meals.filter((r) => !used.has(r.id));
  let queue = [...shuffle(fresh.filter((r) => r.favorite)), ...shuffle(fresh.filter((r) => !r.favorite))];
  const out: { day: string; recipe: R }[] = [];
  for (const day of empty) {
    if (!queue.length) queue = shuffle(meals.filter((r) => r.id !== out.at(-1)?.recipe.id));
    if (!queue.length) queue = shuffle(meals);
    out.push({ day, recipe: queue.shift()! });
  }
  return out;
}
