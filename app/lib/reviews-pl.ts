import type { Review } from "~/components/lp/Reviews";

import { REVIEWS_ES } from "~/lib/reviews-es";

/** Polish title and text for each review, by review id (English originals in Shopify admin). */
const TEXT_PL: Record<string, { title: string; body: string }> = {
  "gid://shopify/Metaobject/673918943410": {
    title: "Świetne modelowanie i regulowana długość",
    body: "Modeluje dokładnie tak, jak oczekiwałam, a szczególnie podoba mi się, że długość nogawki można dopasować do tego, co mam na sobie.",
  },
  "gid://shopify/Metaobject/673918812338": {
    title: "Zgodne z rozmiarem",
    body: "Jeden z moich najlepszych zakupów. Rozmiar jest dokładny, a produkt zgadza się z opisem.",
  },
  "gid://shopify/Metaobject/673918550194": {
    title: "Niewidoczne pod dopasowanymi sukienkami",
    body: "Materiał jest niesamowicie miękki i bezszwowy. Nie widać go pod moją obcisłą sukienką. Jedyne, czego mi brakuje, to otwór ułatwiający wizytę w toalecie.",
  },
  "gid://shopify/Metaobject/673918451890": {
    title: "Świetna kontrola brzucha",
    body: "Doskonale modeluje talię i wygładza okolice brzucha.",
  },
  "gid://shopify/Metaobject/673918353586": {
    title: "Wygodne i twarzowe",
    body: "Materiał jest lekki, a jednocześnie daje świetną kompresję. Przylega tam, gdzie trzeba, i dodaje mi pewności siebie. Na pewno kupię inne kolory.",
  },
  "gid://shopify/Metaobject/673918288050": {
    title: "Najlepsza bielizna modelująca, jaką miałam",
    body: "To moja ulubiona bielizna modelująca. Materiał oddycha, jakość jest niesamowita i body trzyma się na miejscu, nie podwijając się.",
  },
  "gid://shopify/Metaobject/673913634994": {
    title: "Świetna jakość i idealne dopasowanie",
    body: "Materiał jest świetnej jakości i na tyle lekki, że sprawdza się w ciepłe letnie dni, a przy tym dobrze modeluje i podtrzymuje.",
  },
  "gid://shopify/Metaobject/673918615730": {
    title: "Na pewno kupię kolejne",
    body: "Jestem bardzo zadowolona z jakości tego body. Czuję się w nim pięknie i na pewno kupię kolejne.",
  },
  "gid://shopify/Metaobject/673918845106": {
    title: "Idealna długość, nic się nie podwija",
    body: "Długość jest idealna i sprawia, że body się nie podwija. Podoba mi się wszystko oprócz braku otworu ułatwiającego wizytę w toalecie.",
  },
  "gid://shopify/Metaobject/673918714034": {
    title: "Absolutny must-have",
    body: "Jest wygodne, łatwo się je zakłada i pierze, a do tego optycznie wyszczupla. Mimo kłopotu z wizytą w toalecie gorąco je polecam.",
  },
};

/**
 * The Polish page's reviews: the same 10 real reviews as the Spanish page (names,
 * ratings, dates, photos and fit answers unchanged), with the title and text
 * translated into Polish.
 */
export const REVIEWS_PL: Review[] = REVIEWS_ES.map((review) => ({ ...review, ...TEXT_PL[review.id] }));
