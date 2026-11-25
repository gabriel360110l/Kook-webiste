export type Category = "koken" | "bakken";
export type SourceType = "zelf" | "link" | "tiktok";

export interface Ingredient {
  quantity: number | null;
  unit: string;
  name: string;
}

export interface RecipeInput {
  title: string;
  description: string;
  category: Category;
  servings: number | null;
  prep_minutes: number | null;
  cook_minutes: number | null;
  image_url: string;
  source_type: SourceType;
  source_url: string;
  tiktok_author: string;
  notes: string;
  ingredients: Ingredient[];
  steps: string[];
}

export interface Recipe extends Omit<RecipeInput, "ingredients" | "steps"> {
  id: string;
  user_id: string;
  favorite: boolean;
  created_at: string;
  share_token?: string | null;
  /** Hoe vaak je dit hebt gemaakt (alleen als je het zelf aanvinkt). */
  cooked_count?: number;
  last_cooked_at?: string | null;
  /** Openbaar voor iedereen (alleen eigen, zelf geschreven recepten). */
  is_public?: boolean;
  /** Door de beheerder verborgen, met de reden die de maker ziet. */
  hidden_at?: string | null;
  hidden_reason?: string;
}
