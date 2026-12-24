import { getOntdek } from "./ontdek";

/** De foto's op de gedekte tafel, op de startpagina en naast het inloggen. */
export const TAFEL_FOTOS = ["shakshuka", "butter-chicken", "pad-thai", "groene-curry", "chili-con-carne", "nasi-goreng"].flatMap((s) => getOntdek(s)?.photo?.src ?? []);
