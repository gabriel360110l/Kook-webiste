"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ImagePlus, Link2, Loader2, Sparkles, Trash2, Video } from "lucide-react";
import Link from "next/link";
import { saveRecipe } from "@/app/recepten/actions";
import { formatQuantity, parseIngredientLine } from "@/lib/recipe-parser";
import { createClient } from "@/lib/supabase/client";
import type { Category, Ingredient, RecipeInput, SourceType } from "@/lib/types";
import { RecipeImage } from "./RecipeImage";
import { SiteGrens } from "./SiteGrens";
import { TranslateBar } from "./TranslateBar";
import { useT } from "./I18nProvider";
import { fitWithin } from "@/lib/openbaar";

type Draft = Omit<RecipeInput, "ingredients" | "steps"> & { ingredientsText: string; stepsText: string };

const EMPTY: Draft = {
  title: "", description: "", category: "koken", servings: 4, prep_minutes: null, cook_minutes: null,
  image_url: "", source_type: "zelf", source_url: "", tiktok_author: "", notes: "", ingredientsText: "", stepsText: "",
};

export function ingredientToLine(i: Ingredient) {
  return [formatQuantity(i.quantity), i.unit, i.name].filter(Boolean).join(" ");
}

function draftIngredients(d: Draft) {
  return d.ingredientsText.split("\n").map((l) => l.trim()).filter(Boolean).map(parseIngredientLine);
}

function draftSteps(d: Draft) {
  return d.stepsText.split(/\n\s*\n|\n(?=\d+[.)]\s)/).map((s) => s.replace(/^\d+[.)]\s*/, "").trim()).filter(Boolean);
}

function toDraft(r: Partial<RecipeInput>): Draft {
  return {
    ...EMPTY,
    ...Object.fromEntries(Object.entries(r).filter(([, v]) => v !== undefined && v !== null && v !== "")),
    ingredientsText: (r.ingredients ?? []).map(ingredientToLine).join("\n"),
    stepsText: (r.steps ?? []).join("\n\n"),
  } as Draft;
}

export function RecipeForm({ initial, id, mode, initialUrl }: { initial?: Partial<RecipeInput>; id?: string; mode: SourceType; initialUrl?: string }) {
  const router = useRouter();
  const t = useT();
  const [draft, setDraft] = useState<Draft>(initial ? toDraft(initial) : { ...EMPTY, source_type: mode });
  const [stage, setStage] = useState<"import" | "form">(id || mode === "zelf" ? "form" : "import");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => ({ ...d, [k]: v }));

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!draft.title.trim()) return setError(t("Geef je recept een naam."));
    setSaving(true);
    const input: RecipeInput = {
      ...draft,
      ingredients: draftIngredients(draft),
      steps: draftSteps(draft),
    };
    const res = await saveRecipe(input, id);
    if (res.error || !res.id) {
      setSaving(false);
      return setError(t(res.error ?? "Opslaan lukte niet."));
    }
    router.push(`/recepten/${res.id}`);
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-3xl px-5 pb-24 pt-8">
      <Link href={id ? `/recepten/${id}` : "/recepten"} className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground transition hover:text-primary">
        <ArrowLeft className="h-4 w-4" /> {t("Terug")}
      </Link>
      <AnimatePresence mode="wait">
        {stage === "import" ? (
          <motion.div key="import" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
            <ImportStep
              mode={mode}
              initialUrl={initialUrl}
              onDone={(r, msg) => {
                setDraft(toDraft({ ...r, servings: r.servings ?? 4 }));
                setNotice(msg);
                setStage("form");
              }}
              onSkip={() => setStage("form")}
            />
          </motion.div>
        ) : (
          <motion.form key="form" onSubmit={onSave} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-4">
            <h1 className="font-serif text-4xl font-semibold tracking-tight">{id ? t("Recept bewerken") : t("Nieuw recept")}</h1>
            {notice && (
              <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="mt-4 flex items-start gap-2 rounded-2xl bg-accent/10 px-4 py-3 text-sm font-medium text-accent">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0" /> {notice}
              </motion.p>
            )}
            <TranslateBar
              text={[draft.title, draft.ingredientsText, draft.stepsText].join("\n")}
              getRecipe={() => ({ title: draft.title, description: draft.description, notes: draft.notes, ingredients: draftIngredients(draft), steps: draftSteps(draft) })}
              onTranslated={(r, note) => {
                setDraft((d) => ({
                  ...d,
                  title: r.title ?? d.title,
                  description: r.description ?? d.description,
                  notes: r.notes ?? d.notes,
                  ingredientsText: (r.ingredients ?? []).map(ingredientToLine).join("\n"),
                  stepsText: (r.steps ?? []).join("\n\n"),
                }));
                setNotice(note);
              }}
            />

            <div className="mt-8 space-y-8">
              <Section title={t("Basis")}>
                <Input label={t("Naam van het recept")} value={draft.title} onChange={(v) => set("title", v)} placeholder={t("Bijv. Romige tomatenpasta")} required />
                <TextArea label={t("Korte beschrijving")} hint={t("Optioneel")} value={draft.description} onChange={(v) => set("description", v)} rows={2} />
                <div>
                  <span className="text-sm font-semibold">{t("Soort")}</span>
                  <div className="mt-2 grid grid-cols-2 gap-3">
                    {(["koken", "bakken"] as Category[]).map((c) => (
                      <button
                        type="button"
                        key={c}
                        onClick={() => set("category", c)}
                        aria-pressed={draft.category === c}
                        className={`rounded-2xl border-2 px-4 py-3 font-semibold capitalize transition ${draft.category === c ? "border-primary bg-primary/5 text-primary" : "border-border bg-card hover:border-primary/30"}`}
                      >
                        {c === "bakken" ? t("Bakken") : t("Koken")}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <NumberInput label={t("Porties")} value={draft.servings} onChange={(v) => set("servings", v)} />
                  <NumberInput label={t("Voorbereiden")} suffix="min" value={draft.prep_minutes} onChange={(v) => set("prep_minutes", v)} />
                  <NumberInput label={draft.category === "bakken" ? t("Baktijd") : t("Kooktijd")} suffix="min" value={draft.cook_minutes} onChange={(v) => set("cook_minutes", v)} />
                </div>
              </Section>

              <Section title={t("Foto")}>
                <PhotoPicker value={draft.image_url} title={draft.title} onChange={(v) => set("image_url", v)} />
              </Section>

              <Section title={t("Ingrediënten")} hint={t("Eén per regel, bijv. 250 g bloem")}>
                <TextArea
                  label={t("Ingrediënten")}
                  hideLabel
                  value={draft.ingredientsText}
                  onChange={(v) => set("ingredientsText", v)}
                  rows={Math.max(6, draft.ingredientsText.split("\n").length + 1)}
                  placeholder={t("400 g spaghetti\n2 teentjes knoflook\n250 ml kookroom\nsnufje zout")}
                />
                <IngredientPreview text={draft.ingredientsText} />
              </Section>

              <Section title={t("Bereiding")} hint={t("Zet een lege regel tussen elke stap")}>
                <TextArea
                  label={t("Stappen")}
                  hideLabel
                  value={draft.stepsText}
                  onChange={(v) => set("stepsText", v)}
                  rows={Math.max(8, draft.stepsText.split("\n").length + 2)}
                  placeholder={t("Kook de pasta 10 minuten in ruim water met zout.\n\nFruit de knoflook 2 minuten in wat olie.\n\nVoeg de room en tomaten toe en laat 5 minuten zachtjes koken.")}
                />
                <p className="text-sm text-muted-foreground">{t("Tip: schrijf tijden als “10 minuten”. Dan kun je straks met één tik een timer starten.")}</p>
              </Section>

              <Section title={t("Notities en bron")}>
                <TextArea label={t("Eigen notities")} hint={t("Optioneel")} value={draft.notes} onChange={(v) => set("notes", v)} rows={3} placeholder={t("Bijv. iets minder suiker, lekker met parmezaan")} />
                {draft.source_type === "zelf" ? null : (
                  <Input label={draft.source_type === "tiktok" ? t("Video-link") : t("Link naar het origineel")} value={draft.source_url} onChange={(v) => set("source_url", v)} type="url" />
                )}
              </Section>
            </div>

            <AnimatePresence>
              {error && (
                <motion.p role="alert" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mt-6 rounded-xl bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
                  {error}
                </motion.p>
              )}
            </AnimatePresence>

            <div className="sticky bottom-0 -mx-5 mt-8 border-t border-border bg-background/90 px-5 py-4 backdrop-blur">
              <div className="flex gap-3">
                <Link href={id ? `/recepten/${id}` : "/recepten"} className="rounded-2xl border border-border px-5 py-3.5 font-semibold transition hover:bg-muted">{t("Annuleren")}</Link>
                <button disabled={saving} className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-3.5 font-semibold text-on-primary shadow-lg shadow-primary/20 transition hover:bg-primary-hover active:scale-[0.99] disabled:opacity-70">
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />} {t("Recept opslaan")}
                </button>
              </div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

function ImportStep({ mode, initialUrl, onDone, onSkip }: { mode: SourceType; initialUrl?: string; onDone: (r: Partial<RecipeInput>, msg: string) => void; onSkip: () => void }) {
  const [url, setUrl] = useState(initialUrl ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const t = useT();
  const tiktok = mode === "tiktok";
  const [op, setOp] = useState(false);
  const started = useRef(false);

  // Kwam je hier met een link (bijv. vanuit je lege kookboek)? Dan meteen ophalen.
  useEffect(() => {
    if (initialUrl && !started.current) {
      started.current = true;
      void run();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function go(e: React.FormEvent) {
    e.preventDefault();
    void run();
  }

  async function run() {
    setError("");
    if (!url.trim()) return setError(t("Plak eerst een link."));
    setLoading(true);
    try {
      const res = await fetch(tiktok ? "/api/video" : "/api/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });
      const data = await res.json();
      if (data.grens) {
        setOp(true);
        return setLoading(false);
      }
      if (!res.ok) throw new Error(t(data.error ?? "Dat lukte niet."));
      const msg = tiktok
        ? t(data.warning ?? data.message ?? "Video gevonden! Vul de ingrediënten en stappen aan als die nog ontbreken.")
        : data.complete
          ? t("Recept gevonden! Kijk alles even na en sla het op.")
          : t("We vonden geen volledig recept op deze pagina. Titel en foto staan erin, vul de rest zelf aan.");
      const full = data.translation?.text ? `${msg} ${t(data.translation.text)}` : msg;
      onDone({ ...data.recipe, source_type: data.recipe.source_type ?? (tiktok ? "tiktok" : "link"), source_url: data.recipe.source_url || url.trim() }, full);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("Dat lukte niet."));
      setLoading(false);
    }
  }

  if (op)
    return (
      <div className="mt-6" role="status">
        <SiteGrens kop="h1" titel={t("Je video van deze week is al bewaard")} tekst={t("Op de site haal ik één videorecept per week op. In de app haal je er gratis vijf op, en daarna elke week één.")}>
          <button type="button" onClick={onSkip} className="inline-flex min-h-14 items-center justify-center rounded-xl bg-card px-5 text-lg font-bold text-primary transition hover:brightness-95">{t("Zelf overtypen")}</button>
        </SiteGrens>
      </div>
    );

  return (
    <div className="mt-6">
      <span className={`grid h-14 w-14 place-items-center rounded-2xl ${tiktok ? "bg-accent/10 text-accent" : "bg-secondary/10 text-secondary"}`}>
        {tiktok ? <Video className="h-7 w-7" /> : <Link2 className="h-7 w-7" />}
      </span>
      <h1 className="mt-5 font-serif text-4xl font-semibold tracking-tight">{tiktok ? t("Video-link toevoegen") : t("Recept van een link")}</h1>
      <p className="mt-2 max-w-xl text-lg text-muted-foreground">
        {tiktok
          ? t("Plak de link van een kookvideo van TikTok, Instagram, YouTube, Facebook of Pinterest. Wij lezen de beschrijving uit en maken er een recept van.") + " " + t("Op de site kan dat één keer per week.")
          : t("Plak de link van een recept op een andere website. Wij halen de ingrediënten, stappen en tijden voor je op.")}
      </p>
      <form onSubmit={go} className="mt-8">
        <label htmlFor="import-url" className="text-sm font-semibold">{t("Link")}</label>
        <div className="mt-1.5 flex flex-col gap-3 sm:flex-row">
          <input
            id="import-url"
            type="url"
            inputMode="url"
            autoFocus
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder={tiktok ? "https://www.instagram.com/reel/…" : "https://www.allerhande.nl/recept/…"}
            className="flex-1 rounded-2xl border border-border bg-card px-4 py-3.5 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"
          />
          <button disabled={loading} className="flex items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-3.5 font-semibold text-on-primary shadow-lg shadow-primary/20 transition hover:bg-primary-hover disabled:opacity-70">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {loading ? t("Bezig met ophalen…") : t("Ophalen")}
          </button>
        </div>
        <AnimatePresence>
          {error && (
            <motion.p role="alert" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mt-4 rounded-xl bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
              {error}
            </motion.p>
          )}
        </AnimatePresence>
      </form>
      <button onClick={onSkip} className="mt-6 text-sm font-semibold text-muted-foreground underline-offset-4 hover:text-primary hover:underline">
        {t("Liever alles zelf invullen")}
      </button>
      {tiktok && <VideoExplainer />}
    </div>
  );
}

/** Uitleg bij "Video-link toevoegen": hoe we een video uitlezen en waarom je het moet nakijken. */
function VideoExplainer() {
  const t = useT();
  const points = [
    t("We kijken de video niet zelf. We lezen de tekst die bij de video staat: de beschrijving (caption) van de maker."),
    t("Staan de ingrediënten en stappen in die beschrijving? Dan zetten we ze netjes in je recept. Dat werkt het best."),
    t("Bij TikTok lezen we ook de ondertiteling, als die er is. Wat er in de video gezegd wordt, komt dan bij de notities."),
    t("Is de video in een andere taal? Dan vertalen we het recept naar het Nederlands."),
    t("Instagram en Facebook laten niet altijd alles zien. Lukt het niet, dan bewaren we de link en vul je de rest zelf aan."),
  ];
  return (
    <div className="mt-10 max-w-xl space-y-4">
      <div className="rounded-2xl border border-border bg-card px-5 py-4">
        <h2 className="font-semibold">{t("Zo lezen we een video uit")}</h2>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted-foreground">
          {points.map((p) => <li key={p}>{p}</li>)}
        </ul>
      </div>
      <p role="note" className="rounded-2xl bg-accent/10 px-5 py-4 text-sm font-medium leading-relaxed text-foreground">
        {t("Let op: dit is niet 100% nauwkeurig. Kijk de hoeveelheden en stappen altijd even na met de video voordat je gaat koken.")}
      </p>
      <p className="rounded-2xl bg-muted px-5 py-4 text-sm leading-relaxed text-muted-foreground">
        {t("We downloaden de video niet; die blijft van de maker. Schrijf het recept daarom ook even uit, dan heb je het altijd, ook als de video ooit verdwijnt.")}
      </p>
    </div>
  );
}

/**
 * Tekent de foto opnieuw: kleiner (max 1600 px) en zonder verborgen gegevens zoals
 * de GPS-plek waar hij gemaakt is. Null als het bestand niet als foto te openen is.
 */
async function shrinkPhoto(file: File): Promise<Blob | null> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const { width, height } = fitWithin(bitmap.width, bitmap.height, 1600);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();
    const type = file.type === "image/jpeg" ? "image/jpeg" : "image/webp";
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.85));
    // Kan de browser geen webp maken, dan geeft hij png. Dat is ook goed.
    return blob && /^image\/(jpeg|png|webp)$/.test(blob.type) ? blob : null;
  } catch {
    return null;
  }
}

function PhotoPicker({ value, title, onChange }: { value: string; title: string; onChange: (v: string) => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const t = useT();
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState("");

  async function upload(file: File) {
    setErr("");
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return setErr(t("Kies een JPG-, PNG- of WebP-foto."));
    if (file.size > 5 * 1024 * 1024) return setErr(t("De foto is groter dan 5 MB."));
    setUploading(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return setUploading(false);
    const clean = await shrinkPhoto(file);
    if (!clean) {
      setUploading(false);
      return setErr(t("Dit bestand is geen echte foto."));
    }
    if (clean.size > 5 * 1024 * 1024) {
      setUploading(false);
      return setErr(t("De foto is groter dan 5 MB."));
    }
    const ext = clean.type.split("/")[1].replace("jpeg", "jpg");
    const path = `${user.id}/${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from("recipe-images").upload(path, clean, { contentType: clean.type });
    setUploading(false);
    if (error) return setErr(t("Uploaden lukte niet."));
    onChange(supabase.storage.from("recipe-images").getPublicUrl(path).data.publicUrl);
  }

  return (
    <div className="grid gap-4 sm:grid-cols-[200px_1fr]">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border">
        <RecipeImage src={value} title={title || "?"} />
        {value && (
          <button type="button" onClick={() => onChange("")} aria-label={t("Foto weghalen")} className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-card/95 text-destructive shadow">
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border bg-card px-4 py-5 font-semibold text-muted-foreground transition hover:border-primary/40 hover:text-primary"
        >
          {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" />}
          {uploading ? t("Uploaden…") : t("Foto uploaden")}
        </button>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
        <Input label={t("Of plak een fotolink")} value={value.includes("/recipe-images/") ? "" : value} onChange={onChange} type="url" placeholder="https://…" />
        {err && <p className="text-sm font-medium text-destructive">{err}</p>}
      </div>
    </div>
  );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <fieldset className="space-y-4 rounded-3xl border border-border bg-card p-6">
      <legend className="sr-only">{title}</legend>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-lg font-semibold">{title}</h2>
        {hint && <span className="text-sm text-muted-foreground">{hint}</span>}
      </div>
      {children}
    </fieldset>
  );
}

const field = "mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-3 outline-none transition focus:border-primary focus:bg-card focus:ring-4 focus:ring-primary/10";

function Input({ label, value, onChange, ...rest }: { label: string; value: string; onChange: (v: string) => void } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value">) {
  return (
    <label className="block">
      <span className="text-sm font-semibold">{label}</span>
      <input {...rest} value={value} onChange={(e) => onChange(e.target.value)} className={field} />
    </label>
  );
}

function TextArea({ label, hint, hideLabel, value, onChange, ...rest }: { label: string; hint?: string; hideLabel?: boolean; value: string; onChange: (v: string) => void } & Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "onChange" | "value">) {
  return (
    <label className="block">
      <span className={hideLabel ? "sr-only" : "text-sm font-semibold"}>
        {label} {hint && <span className="font-normal text-muted-foreground">({hint})</span>}
      </span>
      <textarea {...rest} value={value} onChange={(e) => onChange(e.target.value)} className={`${field} resize-y leading-relaxed`} />
    </label>
  );
}

function NumberInput({ label, suffix, value, onChange }: { label: string; suffix?: string; value: number | null; onChange: (v: number | null) => void }) {
  return (
    <label className="block">
      <span className="text-sm font-semibold">{label}</span>
      <div className="relative">
        <input
          type="number"
          inputMode="numeric"
          min={0}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))}
          className={`${field} ${suffix ? "pr-12" : ""}`}
        />
        {suffix && <span className="pointer-events-none absolute bottom-3 right-4 text-sm text-muted-foreground">{suffix}</span>}
      </div>
    </label>
  );
}

function IngredientPreview({ text }: { text: string }) {
  const items = text.split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 40).map(parseIngredientLine);
  const t = useT();
  if (!items.length) return null;
  return (
    <div>
      <p className="text-sm font-semibold text-muted-foreground">{t("Zo lezen wij het")}</p>
      <ul className="mt-2 flex flex-wrap gap-2">
        <AnimatePresence initial={false}>
          {items.map((i, n) => (
            <motion.li key={`${n}-${i.name}`} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="rounded-full bg-muted px-3 py-1 text-sm">
              {i.quantity !== null && <b className="font-semibold text-primary">{formatQuantity(i.quantity)}{i.unit ? ` ${i.unit}` : ""} </b>}
              {i.name}
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}
