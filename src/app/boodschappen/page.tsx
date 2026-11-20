import { listShopping } from "./actions";
import { titleFor } from "@/lib/i18n-server";
import { ShoppingClient } from "./ShoppingClient";

export const generateMetadata = titleFor("Boodschappen");

export default async function ShoppingPage() {
  const { items, missingTable } = await listShopping();
  return <ShoppingClient initial={items} missingTable={!!missingTable} />;
}
