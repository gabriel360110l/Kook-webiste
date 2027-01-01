"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { bioProblem, isReportReason, normalizeUsername, publishProblems, usernameProblem } from "@/lib/openbaar";
import { openbareFoto } from "@/lib/vertrouwd";
import { REVIEW_BLOCKED, replyProblem, reviewProblem } from "@/lib/reviews";
import { saveRecipe } from "@/app/recepten/actions";
import type { RecipeInput } from "@/lib/types";

const UUID = /^[0-9a-f-]{36}$/i;
const NEEDS_DB = "Openbaar maken werkt pas na de database-update.";

function dbMissing(code?: string) {
  return code === "42703" || code === "42P01" || code === "PGRST202" || code === "PGRST204" || code === "PGRST205";
}

/** Gebruikersnaam, korte tekst en akkoord voor het openbare profiel. */
export async function saveProfile(input: { username: string; bio: string; hideFromSearch: boolean; acceptTerms: boolean }): Promise<{ username?: string; error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Je bent niet ingelogd." };

  const username = normalizeUsername(String(input.username ?? ""));
  const bio = String(input.bio ?? "").trim();
  const problem = usernameProblem(username) ?? bioProblem(bio);
  if (problem) return { error: problem };

  const { data: current } = await supabase.from("profiles").select("public_terms_at").eq("id", user.id).maybeSingle();
  if (!current?.public_terms_at && !input.acceptTerms) return { error: "Vink aan dat je 16 jaar of ouder bent en akkoord gaat met de regels." };

  const { error } = await supabase
    .from("profiles")
    .update({
      username,
      bio,
      hide_from_search: !!input.hideFromSearch,
      ...(current?.public_terms_at ? {} : { public_terms_at: new Date().toISOString() }),
    })
    .eq("id", user.id);
  if (error?.code === "23505") return { error: "Deze gebruikersnaam is al bezet." };
  if (error?.code === "23514") return { error: "Deze naam is niet toegestaan." };
  if (error) return { error: dbMissing(error.code) ? NEEDS_DB : "Opslaan lukte niet." };
  revalidatePath("/account");
  revalidatePath(`/kok/${username}`);
  return { username };
}

const PUBLISH_ERRORS: Record<string, string> = {
  profiel_nodig: "Kies eerst een gebruikersnaam.",
  geblokkeerd: "Je account mag geen openbare recepten plaatsen.",
  te_veel: "Je kunt maximaal 5 recepten per dag openbaar maken.",
};

/** Zet een eigen recept openbaar of weer privé. */
export async function setRecipePublic(id: string, makePublic: boolean): Promise<{ error?: string; problems?: string[] }> {
  if (!UUID.test(id)) return { error: "Onbekend recept." };
  const supabase = await createClient();
  if (makePublic) {
    const { data: r, error: readError } = await supabase
      .from("recipes")
      .select("title, description, source_type, ingredients(count), steps(count)")
      .eq("id", id)
      .maybeSingle();
    if (readError || !r) return { error: "Onbekend recept." };
    const count = (v: unknown) => Number((v as { count: number }[] | null)?.[0]?.count ?? 0);
    const problems = publishProblems({
      title: r.title as string,
      description: r.description as string,
      source_type: r.source_type as string,
      ingredientCount: count(r.ingredients),
      stepCount: count(r.steps),
    });
    if (problems.length) return { problems };
  }
  const { error } = await supabase.from("recipes").update({ is_public: makePublic }).eq("id", id);
  if (error) {
    if (dbMissing(error.code)) return { error: NEEDS_DB };
    return { error: PUBLISH_ERRORS[error.hint ?? ""] ?? (error.code === "23514" ? "Alleen recepten die je zelf hebt geschreven kunnen openbaar." : "Dat lukte niet.") };
  }
  revalidatePath(`/recepten/${id}`);
  revalidatePath(`/recept/${id}`);
  revalidatePath("/recepten/ontdek");
  revalidateTag("zoek-index");
  return {};
}

/** Iets melden bij de beheerder. */
export async function report(targetType: "recept" | "profiel" | "review", targetId: string, reason: string, details: string): Promise<{ error?: string }> {
  if (!UUID.test(targetId) || !["recept", "profiel", "review"].includes(targetType) || !isReportReason(reason)) return { error: "Dat lukte niet." };
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Log in om iets te melden." };
  const { error } = await supabase.from("reports").insert({ target_type: targetType, target_id: targetId, reason, details: String(details ?? "").trim().slice(0, 500) });
  if (error?.code === "23505") return {}; // al gemeld: prima
  if (error?.message?.includes("vandaag al veel")) return { error: "Je hebt vandaag al veel gemeld. Probeer het morgen weer." };
  if (error) return { error: dbMissing(error.code) ? NEEDS_DB : "Melden lukte niet." };
  return {};
}

/** Een openbaar recept van iemand anders in je eigen kookboek zetten (als kopie met bron). */
export async function copyPublicRecipe(id: string, pageUrl: string): Promise<{ id?: string; error?: string }> {
  if (!UUID.test(id)) return { error: "Onbekend recept." };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_public_recipe", { rid: id });
  if (error || !data) return { error: "Dit recept is niet meer openbaar." };
  const r = data as RecipeInput & { author: string; is_owner: boolean };
  if (r.is_owner) return { error: "Dit is je eigen recept." };
  return saveRecipe({
    ...r,
    image_url: openbareFoto(r.image_url) ? r.image_url : "",
    notes: "",
    // Een kopie is niet van jou: die kun je niet opnieuw openbaar maken.
    source_type: "link",
    source_url: /^https?:\/\//.test(pageUrl) ? pageUrl : "",
    tiktok_author: "",
  });
}

// ── Reviews ─────────────────────────────────────────────────────────────

function reviewsChanged(recipeId: string) {
  revalidatePath(`/recept/${recipeId}`);
  revalidateTag("zoek-index");
}

/** Een review schrijven of aanpassen (één per persoon per recept). */
export async function saveReview(recipeId: string, stars: number, body: string, madeIt: boolean): Promise<{ error?: string }> {
  if (!UUID.test(recipeId)) return { error: "Onbekend recept." };
  const text = String(body ?? "").trim();
  const problem = reviewProblem(Number(stars), text);
  if (problem) return { error: problem };
  const supabase = await createClient();
  const { error } = await supabase.rpc("save_review", { rid: recipeId, stars: Number(stars), body: text, made_it: !!madeIt });
  if (error) {
    if (dbMissing(error.code)) return { error: "Reviews werken pas na de database-update." };
    return { error: REVIEW_BLOCKED[error.hint ?? ""] ?? "Opslaan lukte niet." };
  }
  reviewsChanged(recipeId);
  return {};
}

export async function deleteReview(recipeId: string): Promise<{ error?: string }> {
  if (!UUID.test(recipeId)) return { error: "Onbekend recept." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("delete_my_review", { rid: recipeId });
  if (error) return { error: "Verwijderen lukte niet." };
  reviewsChanged(recipeId);
  return {};
}

/** De maker van het recept antwoordt op een review (leeg = antwoord weghalen). */
export async function replyToReview(reviewId: string, recipeId: string, text: string): Promise<{ error?: string }> {
  if (!UUID.test(reviewId) || !UUID.test(recipeId)) return { error: "Onbekend." };
  const reply = String(text ?? "").trim();
  const problem = replyProblem(reply);
  if (problem) return { error: problem };
  const supabase = await createClient();
  const { error } = await supabase.rpc("reply_review", { review: reviewId, txt: reply });
  if (error) return { error: error.code === "42501" ? "Alleen de maker van het recept kan antwoorden." : "Opslaan lukte niet." };
  revalidatePath(`/recept/${recipeId}`);
  return {};
}

// ── Beheer ──────────────────────────────────────────────────────────────

async function adminCall(fn: string, args: Record<string, unknown>): Promise<{ error?: string }> {
  const supabase = await createClient();
  const { error } = await supabase.rpc(fn, args);
  if (error) return { error: error.code === "42501" ? "Geen toegang." : "Dat lukte niet." };
  revalidatePath("/beheer");
  return {};
}

export async function adminHideRecipe(id: string, why: string) {
  if (!UUID.test(id)) return { error: "Onbekend recept." };
  const res = await adminCall("admin_set_recipe_hidden", { rid: id, hide: true, why: String(why ?? "").slice(0, 500) });
  revalidatePath(`/recept/${id}`);
  return res;
}

export async function adminRestoreRecipe(id: string) {
  if (!UUID.test(id)) return { error: "Onbekend recept." };
  const res = await adminCall("admin_set_recipe_hidden", { rid: id, hide: false, why: "" });
  revalidatePath(`/recept/${id}`);
  return res;
}

export async function adminHideReview(id: string, why: string) {
  if (!UUID.test(id)) return { error: "Onbekend." };
  const res = await adminCall("admin_set_review_hidden", { review: id, hide: true, why: String(why ?? "").slice(0, 500) });
  revalidateTag("zoek-index");
  return res;
}

export async function adminRestoreReview(id: string) {
  if (!UUID.test(id)) return { error: "Onbekend." };
  const res = await adminCall("admin_set_review_hidden", { review: id, hide: false, why: "" });
  revalidateTag("zoek-index");
  return res;
}

export async function adminDismiss(targetType: "recept" | "profiel", id: string) {
  if (!UUID.test(id)) return { error: "Onbekend." };
  return adminCall("admin_dismiss", { ttype: targetType, tid: id });
}

export async function adminBlockUser(userId: string, why: string) {
  if (!UUID.test(userId)) return { error: "Onbekend account." };
  return adminCall("admin_set_blocked", { uid: userId, block: true, why: String(why ?? "").slice(0, 500) });
}

/** Bewaarde links anoniem laten meetellen in Zoeken, of niet. */
export async function setShareLinks(on: boolean): Promise<{ error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Je bent niet ingelogd." };
  const { error } = await supabase.from("profiles").update({ share_links: !!on }).eq("id", user.id);
  if (error) return { error: dbMissing(error.code) ? "Dit werkt pas na de database-update." : "Opslaan lukte niet." };
  revalidateTag("zoek-index");
  return {};
}

export async function adminHideLink(url: string, why: string) {
  if (!/^https:\/\//.test(url) || url.length > 2000) return { error: "Onbekend." };
  const res = await adminCall("admin_set_link_hidden", { link: url, hide: true, why: String(why ?? "").slice(0, 500) });
  revalidateTag("zoek-index");
  return res;
}
