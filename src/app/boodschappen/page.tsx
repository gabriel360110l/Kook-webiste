import { listShopping } from "./actions";
import { ShoppingClient } from "./ShoppingClient";

export const metadata = { title: "Boodschappen — Kookboek" };

export default async function ShoppingPage() {
  const { items, missingTable } = await listShopping();
  return <ShoppingClient initial={items} missingTable={!!missingTable} />;
}
