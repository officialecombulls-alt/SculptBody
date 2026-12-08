import { createContext, useContext } from "react";

import {
  BRAND,
  COMPRESSION_LEVEL,
  DELIVERY_DAYS,
  DELIVERY_RANGE,
  FABRIC_COMPOSITION,
  GUARANTEE_DAYS,
  GUARANTEE_NAME,
  SALE_NAME,
  SIZE_ADVICE,
} from "~/lib/lp-config";

/**
 * Every piece of text on the product page, in each language the page is offered
 * in. The page layout is shared; only the words change. English is the default,
 * so pages that don't set a language (home, policies, contact) stay English.
 */
export type Lang = "en" | "es";

/**
 * Product handles shown in Spanish. /products/esculpido is the Spanish copy of the
 * product page; every other handle is English.
 */
export const SPANISH_HANDLES = ["esculpido"];

export function langForHandle(handle: string | undefined): Lang {
  return handle && SPANISH_HANDLES.includes(handle.toLowerCase()) ? "es" : "en";
}

const s = (count: number, one: string, many: string) => (count === 1 ? one : many);

const EN = {
  lang: "en" as Lang,
  /** Locale for dates ("Dec 12") and numbers ("2,371"). */
  locale: "en-US",
  /** Product name shown on the page; null uses the product's title from Shopify. */
  productTitle: null as string | null,
  meta: {
    titleSuffix: ": Seamless Shapewear with Built-in Bra",
    description:
      "Seamless shaping bodysuit with built-in cups, light tummy and waist control and mid-thigh legs that stop chafing. Wear it all day under dresses and jeans. Cocoa, Black and Nude, XS to 3XL. Delivered in 5–8 days, with a 30-day Fit Guarantee.",
    breadcrumbHome: "Home",
  },
  deliveryRange: DELIVERY_RANGE,
  guaranteeName: GUARANTEE_NAME,
  saleName: SALE_NAME,
  hours: BRAND.hours as string,
  fabric: FABRIC_COMPOSITION,
  compressionLabel: COMPRESSION_LEVEL?.label ?? "",
  sizeAdvice: SIZE_ADVICE,
  /** Shade names and shade-guide lines by Shopify option value (lower case); empty keeps lp-config's. */
  shades: {} as Record<string, { label: string; description: string }>,
  /** Bundle names and badges by quantity; empty keeps lp-config's. */
  tiers: {} as Record<number, { name: string; tag?: string }>,

  announce: {
    items: [GUARANTEE_NAME, "Free size exchange, even if tried on", `Delivered in ${DELIVERY_RANGE}`, "Bundle discount applied at checkout"],
    sale: (percent: number) => `${SALE_NAME}: up to ${percent}% off bundles`,
    region: "Offer",
  },
  nav: {
    home: "Home",
    shop: "Shop now",
    sizeGuide: "Size guide",
    reviews: "Reviews",
    track: "Track my order",
    contact: "Contact us",
    shipping: "Shipping",
    refunds: "Refunds & returns",
    privacy: "Privacy policy",
    terms: "Terms of service",
    main: "Main",
    footer: "Footer",
    menu: "Menu",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    logoHome: `${BRAND.name} home`,
    questions: "Questions?",
    getInTouch: "Get in touch:",
    skipToBundle: "Skip to the bundle picker",
  },
  sticky: {
    from: (price: string) => `From ${price} each`,
    arrives: (when: string) => `Arrives ${when}`,
    inRange: `in ${DELIVERY_RANGE}`,
    cta: "Choose your bundle",
  },
  gallery: {
    images: "Product images",
    show: (index: number, total: number) => `Show image ${index} of ${total}`,
    photos: (title: string) => `${title} photos`,
    photo: (title: string, index: number) => `${title}, photo ${index}`,
  },
  buy: {
    rated: (average: string, count: string, n: number) => `Rated ${average} from ${count} review${s(n, "", "s")}`,
    each: "each",
    priceEach: (name: string, price: string) => `${name}, ${price} each`,
    saveVsSingle: (amount: string) => `Save ${amount} vs. buying singly`,
    saleEnds: (sale: string) => `${sale} price ends in`,
    checks: ["Seamless under bodycon and jeans", "Built-in cups, no bra needed", "No thigh chafe"],
    shade: "Shade:",
    chooseBundle: "Choose your bundle",
    mix: "(mix any shades and sizes)",
    save: (amount: string) => `Save ${amount}`,
    bodysuitN: (n: number) => `Bodysuit ${n}`,
    shadeFor: (n: number) => `Shade for bodysuit ${n}`,
    sizeFor: (n: number) => `Size for bodysuit ${n}`,
    selectSize: "Select size",
    notAvailable: " (not available)",
    soldOut: " (sold out)",
    sizeHelp: "Not sure of your size? Try the fit finder",
    goingToCheckout: "Going to checkout…",
    chooseSize: "Choose your size",
    buyNow: "Buy now",
    shipTitle: `Delivered in ${DELIVERY_RANGE}, with tracking`,
    shipArrive: "Order today and it should arrive ",
    shipArriveFallback: `in ${DELIVERY_RANGE}`,
    shipTracking: ". We email your tracking link as soon as it ships.",
    cutoff: (time: string, zone: string, days: string) => `Order by ${time} ${zone}, ${days}, and it ships the same day.`,
    promiseTitle: "The Fit Guarantee",
    promiseText: `Buying shapewear online shouldn't be a gamble. If your size isn't right, we'll exchange it for free within ${GUARANTEE_DAYS} days of delivery, even if you've tried it on.`,
    badgeTop: "FREE SWAP",
    badgeBottom: "GUARANTEE",
    badgeDays: "DAYS",
    fabric: "Fabric",
    compression: "Compression",
    compressionScale: (level: number, of: number, label: string) => `${level} of ${of}, ${label}`,
    compressionAria: (level: number, of: number) => `${level} of ${of}`,
    fabricPlaceholder: "[e.g. 78% nylon, 22% spandex]",
    compressionPlaceholder: "[level out of 5, e.g. 2 of 5, Light]",
    stars: (value: string) => `${value} out of 5 stars`,
  },
  info: {
    description: "Description",
    descriptionLead: "Smooth lines, bra built in, no chafe.",
    descriptionList: [
      "Smooths your waist, tummy and thighs under fitted clothes",
      "Built-in molded cups and wide straps, so no bra is needed",
      "Mid-thigh legs that stop your thighs rubbing",
      "Medium compression you can wear all day",
    ],
    sizeFit: "Size & Fit",
    sizeRow: (size: string, us: string, bust: string, waist: string, hip: string) =>
      `${size} (US ${us}): bust ${bust} in, waist ${waist} in, hip ${hip} in`,
    unavailable: (sizes: string[]) => `${sizes.join(" and ")} ${sizes.length === 1 ? "isn't" : "aren't"} available yet. `,
    sizeNote:
      "These are body measurements, not garment sizes. Between two sizes? Choose the size for your larger measurement, or one size up for extra comfort.",
    sizeLink: "See the full size guide",
    details: "Details",
    detailsList: [
      "Soft, breathable seamless stretch knit",
      "Medium compression (3 of 5) through the waist and tummy",
      "Molded cups without wires, wide straps",
      "Mid-thigh legs knit to lie flat",
      "Rear closure for easy bathroom breaks",
    ],
    shadesLine: (names: string) => `Shades: ${names}`,
    seeAbove: "see above",
    care: "Care",
    careList: ["Hand wash cold", "Lay flat to dry", "No tumble dryer: heat wears out the stretch"],
    shipping: "Shipping & Returns",
    shippingList: [
      "Shipping cost shown at checkout, with tracking by email",
      `Estimated delivery in ${DELIVERY_RANGE}`,
      `${GUARANTEE_NAME}: ${GUARANTEE_DAYS} days from delivery`,
      "Wrong size? Free size exchange, even if you've tried it on (subject to stock)",
      "Money back on items returned unworn and unwashed, in original packaging with tags",
      "Damaged or wrong item? Email us within 24–48 hours of delivery with photos",
    ],
    readFull: "Read the full ",
    refundPolicy: "refund policy",
    orEmail: " or email ",
  },
  videos: {
    eyebrow: "Video reviews",
    title: "See it on real customers",
    sub: "Unfiltered try-ons from women who wear it. Tap a video to hear what they think.",
    prev: "Previous videos",
    next: "Next videos",
    pause: (n: number) => `Pause video review ${n}`,
    play: (n: number) => `Play video review ${n} with sound`,
  },
  bento: {
    eyebrow: "Why it works",
    title: "One layer instead of three",
    lede: "Your bra, your shaping shorts and your anti-chafe shorts, replaced by one seamless piece you can wear all day.",
    tiles: [
      { title: "No more thigh chafe", text: "The legs end right where thighs rub, so dresses work even on hot days." },
      {
        title: "Your bra is built in",
        text: "Molded cups lift and shape without wires. Wide straps spread the weight, so nothing slips or digs in.",
      },
      {
        title: "Smooths without squeezing",
        text: "Medium compression through the waist and tummy evens out lines under fitted outfits, and you can still sit, eat and breathe normally.",
      },
    ],
    /** Photo descriptions in this language; empty keeps the photo's own alt text. */
    alts: [] as string[],
    imagePrompt: "Image prompt",
  },
  shadeGuide: {
    eyebrow: "Shade guide",
    title: (count: number) =>
      `${["Zero", "One", "Two", "Three", "Four", "Five", "Six"][count] ?? String(count)} shades, matched to you`,
    lede: "Shapewear blends in best when it matches your skin, not your outfit. Pick the shade closest to yours.",
    compare: "Compare shades",
    alt: (shade: string) => `Mid-Thigh Bodysuit in ${shade}`,
    choose: (shade: string) => `Choose ${shade}`,
    from: (price: string) => `From ${price}`,
  },
  sizeGuide: {
    eyebrow: "Size guide",
    title: "Find your size in a minute",
    lede: "Grab a soft tape measure and check three spots: your bust, your natural waist and the widest part of your hips. Then match them below.",
    label: "On the label",
    feel: "Feel",
    feelText: "Soft stretch knit: 88.9% polyamide, 11.1% spandex",
    compression: "Compression",
    compressionText: "Medium (3 of 5): smooths without squeezing",
    sizes: "Sizes",
    care: "Care",
    careText: "Hand wash cold, lay flat to dry. No tumble dryer.",
  },
  sizeTable: {
    units: "Units",
    inches: "inches / lbs",
    metric: "cm / kg",
    caption: "Body measurements for each size, and the size to order",
    size: "Size",
    us: "US",
    bust: "Bust",
    waist: "Waist",
    hip: "Hip",
    weight: "Weight",
    orderSize: "Order size",
    notAvailable: "Not available",
    advice: "Fitting advice",
  },
  fitFinder: {
    title: "Fit finder",
    weight: (unit: string) => `Your weight (${unit})`,
    usual: "Your usual US size",
    select: "Select",
    empty: "Enter your weight, your usual size, or both.",
    above: "Our sizes go up to 3XL. Email us and we'll help you find the best fit.",
    suggest: "We suggest ",
    disagree: (byWeight: string, byUs: string) =>
      ` Your weight points to ${byWeight} and your usual size to ${byUs}, so we picked the larger one.`,
    tail: "Prefer a softer hold? Go one size up. If you're unsure, the bust, waist and hip measurements below are the best guide.",
  },
  reviews: {
    eyebrow: "Reviews",
    title: "What customers say",
    based: (count: string, n: number) => `Based on ${count} review${s(n, "", "s")}`,
    /** Shown under the heading when the reviews are translations. */
    translatedNote: "",
    sizeFit: "Size & Fit",
    compression: "Compression",
    fitEnds: ["Too small", "True to size", "Too large"],
    levelEnds: ["Light", "High"],
    runsSmall: "runs small",
    runsLarge: "runs large",
    trueToSize: "true to size",
    ofFive: (value: string) => `${value} of 5`,
    age: "Age",
    sizePurchased: "Size purchased",
    verified: "Verified Buyer",
    photoFrom: (name: string) => `Photo from ${name}`,
    helpful: "Was this helpful?",
    yes: "Yes, helpful",
    no: "No, not helpful",
    more: "Show more",
    today: "Today",
    ago: (n: number, unit: "day" | "month" | "year") => `${n} ${unit}${s(n, "", "s")} ago`,
  },
  faq: {
    eyebrow: "Good to know",
    title: "Questions, answered",
    somethingElse: "Something else? Email ",
    items: (p: { sizeRange: string; deliveryDate: string | null; bundles: string }) =>
      [
        [
          "How strong is the compression?",
          "Medium, about 3 on a scale of 5. It smooths and evens out lines rather than squeezing you in, so it stays comfortable from morning to night. If you want a waist-trainer squeeze, this isn’t it.",
        ],
        [
          "Is there an opening for the bathroom?",
          "Yes. A rear closure lets you use the bathroom without taking the bodysuit off, so it works for long days at the office, weddings and travel.",
        ],
        [
          "Which size should I order?",
          `Use the fit finder in the size guide, or measure your bust, waist and hips and match them to a size from ${p.sizeRange}. Between two sizes? Choose the larger one. And if it doesn’t fit, the ${GUARANTEE_NAME} lets you swap it free.`,
        ],
        [
          "Will it show under tight or white clothes?",
          "There are no side seams, hooks or panty lines to show through. Under white or light fabrics, choose the shade closest to your skin tone, not the color of your clothes.",
        ],
        [
          "Will the legs roll up?",
          "The legs are knit to lie flat on the thigh. Rolling almost always means the size is too small, so size up if you’re in between.",
        ],
        ["How do I wash it?", "Hand wash cold and lay flat to dry. Skip the dryer: heat wears out the stretch."],
        [
          "When will my order arrive?",
          `Orders arrive in ${DELIVERY_RANGE}${p.deliveryDate ? `, so order today for delivery around ${p.deliveryDate}` : ""}. The shipping cost is shown at checkout before you pay, and your tracking link is emailed when it ships.`,
        ],
        [
          "How does the bundle discount work?",
          `The more you add, the less each costs: ${p.bundles}. Mix any shades and sizes. The discount comes off automatically at checkout, no code needed.`,
        ],
      ] as Array<[string, string]>,
    bundleOne: (price: string) => `1 for ${price}`,
    bundleMany: (quantity: number, price: string) => `${quantity} for ${price} each`,
    sizeRange: (first: string, last: string) => `${first} to ${last}`,
  },
  final: {
    heading: (quantity: number, price: string) =>
      `${["", "One bodysuit", "Two bodysuits", "Three bodysuits", "Four bodysuits"][quantity] ?? `${quantity} bodysuits`}, ${price} each`,
    fallback: "Choose your bundle",
    text: "One to wear, one to spare, one in the wash. Mix any shades and sizes.",
    priceEnds: "Price ends in",
    cta: "Choose your bundle",
  },
  trust: {
    label: "Why shop with us",
    items: [
      {
        icon: "return",
        title: GUARANTEE_NAME,
        text: `Wrong size? Swap it free, even if you've tried it on. Changed your mind? Money back within ${GUARANTEE_DAYS} days.`,
      },
      { icon: "clock", title: "Fast delivery", text: `Arrives in ${DELIVERY_RANGE}, with a tracking link emailed the moment it ships.` },
      { icon: "truck", title: "Clear shipping costs", text: "The shipping cost is shown at checkout before you pay." },
      { icon: "card", title: "Secure checkout", text: "Pay safely through our encrypted checkout." },
      { icon: "chat", title: "Real help", text: `Questions about fit? Email ${BRAND.email} and a real person will reply.` },
    ],
  },
  errors: {
    chooseSizeFor: (n: number) => `Choose a size for bodysuit ${n}.`,
    chooseSize: "Choose your size.",
    soldOut: (n: number) => `Bodysuit ${n} is sold out in that shade and size. Please choose another.`,
  },
};

export type LpCopy = typeof EN;

const ES_RANGE = `${DELIVERY_DAYS.min}–${DELIVERY_DAYS.max} días`;
const ES_GUARANTEE = `Garantía de Talla de ${GUARANTEE_DAYS} días`;

const ES: LpCopy = {
  lang: "es",
  locale: "es-US",
  productTitle: "Body Moldeador SculptBody a Medio Muslo",
  meta: {
    titleSuffix: ": Faja sin costuras con brasier integrado",
    description:
      "Body moldeador sin costuras con copas integradas, control suave de abdomen y cintura y piernas a medio muslo que evitan el roce. Úsalo todo el día bajo vestidos y jeans. Cacao, Negro y Nude, de XS a 3XL. Entrega en 5–8 días, con Garantía de Talla de 30 días.",
    breadcrumbHome: "Inicio",
  },
  deliveryRange: ES_RANGE,
  guaranteeName: ES_GUARANTEE,
  saleName: "Oferta",
  hours: "Lunes a viernes, de 9 AM a 5 PM (hora del Este)",
  fabric: "88.9% poliamida, 11.1% spandex",
  compressionLabel: "Media",
  sizeAdvice: [
    "Esta tabla muestra las medidas de tu cuerpo, no las de la prenda.",
    "¿Entre dos tallas? Elige la más grande.",
    "Si prefieres más comodidad para el día a día, te recomendamos elegir una talla más.",
  ],
  shades: {
    cocoa: { label: "Cacao", description: "Pensado para tonos de piel más oscuros y para usar bajo ropa café, negra y estampados oscuros." },
    black: { label: "Negro", description: "La opción fácil bajo ropa negra y oscura, sea cual sea tu tono de piel." },
    nude: { label: "Nude", description: "Pensado para tonos de piel claros, y el ideal bajo ropa blanca y colores pastel." },
  },
  tiers: {
    1: { name: "1 body" },
    2: { name: "2 bodies", tag: "Más popular" },
    3: { name: "3 bodies", tag: "Mejor precio" },
  },

  announce: {
    items: [ES_GUARANTEE, "Cambio de talla gratis, aunque te lo hayas probado", `Entrega en ${ES_RANGE}`, "Descuento por paquete aplicado al pagar"],
    sale: (percent: number) => `Oferta: hasta ${percent}% de descuento en paquetes`,
    region: "Oferta",
  },
  nav: {
    home: "Inicio",
    shop: "Comprar ahora",
    sizeGuide: "Guía de tallas",
    reviews: "Reseñas",
    track: "Rastrear mi pedido",
    contact: "Contáctanos",
    shipping: "Envíos",
    refunds: "Reembolsos y devoluciones",
    privacy: "Política de privacidad",
    terms: "Términos del servicio",
    main: "Principal",
    footer: "Pie de página",
    menu: "Menú",
    openMenu: "Abrir menú",
    closeMenu: "Cerrar menú",
    logoHome: `Inicio de ${BRAND.name}`,
    questions: "¿Preguntas?",
    getInTouch: "Escríbenos:",
    skipToBundle: "Ir al selector de paquetes",
  },
  sticky: {
    from: (price: string) => `Desde ${price} c/u`,
    arrives: (when: string) => `Llega ${when}`,
    inRange: `en ${ES_RANGE}`,
    cta: "Elige tu paquete",
  },
  gallery: {
    images: "Imágenes del producto",
    show: (index: number, total: number) => `Ver imagen ${index} de ${total}`,
    photos: (title: string) => `Fotos de ${title}`,
    photo: (title: string, index: number) => `${title}, foto ${index}`,
  },
  buy: {
    rated: (average: string, count: string, n: number) => `Calificación de ${average} en ${count} reseña${s(n, "", "s")}`,
    each: "c/u",
    priceEach: (name: string, price: string) => `${name}, ${price} c/u`,
    saveVsSingle: (amount: string) => `Ahorra ${amount} vs. comprar por separado`,
    saleEnds: (sale: string) => `El precio de ${sale.toLowerCase()} termina en`,
    checks: ["Sin costuras bajo vestidos ajustados y jeans", "Copas integradas, sin brasier", "Sin roce en los muslos"],
    shade: "Tono:",
    chooseBundle: "Elige tu paquete",
    mix: "(combina tonos y tallas)",
    save: (amount: string) => `Ahorra ${amount}`,
    bodysuitN: (n: number) => `Body ${n}`,
    shadeFor: (n: number) => `Tono del body ${n}`,
    sizeFor: (n: number) => `Talla del body ${n}`,
    selectSize: "Elige talla",
    notAvailable: " (no disponible)",
    soldOut: " (agotado)",
    sizeHelp: "¿No sabes tu talla? Usa el buscador de talla",
    goingToCheckout: "Yendo al pago…",
    chooseSize: "Elige tu talla",
    buyNow: "Comprar ahora",
    shipTitle: `Entrega en ${ES_RANGE}, con seguimiento`,
    shipArrive: "Pide hoy y debería llegar ",
    shipArriveFallback: `en ${ES_RANGE}`,
    shipTracking: ". Te enviamos el enlace de seguimiento por correo en cuanto se envíe.",
    cutoff: (time: string, zone: string, days: string) => `Pide antes de las ${time} ${zone}, ${days}, y se envía el mismo día.`,
    promiseTitle: "Garantía de Talla",
    promiseText: `Comprar fajas en línea no debería ser una apuesta. Si tu talla no es la correcta, te la cambiamos gratis dentro de los ${GUARANTEE_DAYS} días posteriores a la entrega, aunque te la hayas probado.`,
    badgeTop: "CAMBIO GRATIS",
    badgeBottom: "GARANTÍA",
    badgeDays: "DÍAS",
    fabric: "Tela",
    compression: "Compresión",
    compressionScale: (level: number, of: number, label: string) => `${level} de ${of}, ${label}`,
    compressionAria: (level: number, of: number) => `${level} de ${of}`,
    fabricPlaceholder: "[p. ej. 78% nailon, 22% spandex]",
    compressionPlaceholder: "[nivel de 5, p. ej. 2 de 5, Ligera]",
    stars: (value: string) => `${value} de 5 estrellas`,
  },
  info: {
    description: "Descripción",
    descriptionLead: "Líneas suaves, brasier integrado, sin roce.",
    descriptionList: [
      "Moldea cintura, abdomen y muslos bajo ropa ajustada",
      "Copas moldeadas integradas y tirantes anchos, sin necesidad de brasier",
      "Piernas a medio muslo que evitan el roce entre muslos",
      "Compresión media que puedes usar todo el día",
    ],
    sizeFit: "Talla y ajuste",
    sizeRow: (size: string, us: string, bust: string, waist: string, hip: string) =>
      `${size} (EE. UU. ${us}): busto ${bust} in, cintura ${waist} in, cadera ${hip} in`,
    unavailable: (sizes: string[]) => `${sizes.join(" y ")} aún no ${sizes.length === 1 ? "está disponible" : "están disponibles"}. `,
    sizeNote:
      "Son medidas del cuerpo, no de la prenda. ¿Entre dos tallas? Elige la talla de tu medida más grande, o una talla más para mayor comodidad.",
    sizeLink: "Ver la guía de tallas completa",
    details: "Detalles",
    detailsList: [
      "Tejido elástico sin costuras, suave y transpirable",
      "Compresión media (3 de 5) en cintura y abdomen",
      "Copas moldeadas sin varillas, tirantes anchos",
      "Piernas a medio muslo tejidas para quedar planas",
      "Cierre trasero para ir al baño fácilmente",
    ],
    shadesLine: (names: string) => `Tonos: ${names}`,
    seeAbove: "ver arriba",
    care: "Cuidado",
    careList: ["Lavar a mano en agua fría", "Secar en plano", "No usar secadora: el calor desgasta la elasticidad"],
    shipping: "Envíos y devoluciones",
    shippingList: [
      "El costo de envío se muestra al pagar, con seguimiento por correo",
      `Entrega estimada en ${ES_RANGE}`,
      `${ES_GUARANTEE}: ${GUARANTEE_DAYS} días desde la entrega`,
      "¿Talla equivocada? Cambio de talla gratis, aunque te lo hayas probado (sujeto a existencias)",
      "Reembolso de artículos devueltos sin usar ni lavar, en su empaque original y con etiquetas",
      "¿Artículo dañado o equivocado? Escríbenos dentro de las 24–48 horas posteriores a la entrega con fotos",
    ],
    readFull: "Lee la ",
    refundPolicy: "política de reembolsos",
    orEmail: " completa o escribe a ",
  },
  videos: {
    eyebrow: "Reseñas en video",
    title: "Míralo en clientas reales",
    sub: "Pruebas sin filtros de mujeres que lo usan. Toca un video para escuchar lo que opinan.",
    prev: "Videos anteriores",
    next: "Videos siguientes",
    pause: (n: number) => `Pausar reseña en video ${n}`,
    play: (n: number) => `Reproducir reseña en video ${n} con sonido`,
  },
  bento: {
    eyebrow: "Por qué funciona",
    title: "Una prenda en lugar de tres",
    lede: "Tu brasier, tu short moldeador y tu short antirroce, reemplazados por una sola prenda sin costuras que puedes usar todo el día.",
    tiles: [
      {
        title: "Adiós al roce entre muslos",
        text: "Las piernas terminan justo donde se rozan los muslos, así que puedes usar vestido incluso en días de calor.",
      },
      {
        title: "Tu brasier ya viene integrado",
        text: "Las copas moldeadas levantan y dan forma sin varillas. Los tirantes anchos reparten el peso, así que nada se resbala ni se entierra.",
      },
      {
        title: "Moldea sin apretar",
        text: "La compresión media en cintura y abdomen suaviza las líneas bajo la ropa ajustada, y aun así puedes sentarte, comer y respirar con normalidad.",
      },
    ],
    alts: [
      "Vista trasera de las piernas a medio muslo del body en tono Cacao",
      "Las copas integradas y los tirantes anchos del body",
      "El body moldeando la cintura y el abdomen",
    ],
    imagePrompt: "Indicación de imagen",
  },
  shadeGuide: {
    eyebrow: "Guía de tonos",
    title: (count: number) => `${["Cero", "Un", "Dos", "Tres", "Cuatro", "Cinco", "Seis"][count] ?? String(count)} tonos, pensados para ti`,
    lede: "La faja se disimula mejor cuando combina con tu piel, no con tu ropa. Elige el tono más parecido al tuyo.",
    compare: "Comparar tonos",
    alt: (shade: string) => `Body a medio muslo en ${shade}`,
    choose: (shade: string) => `Elegir ${shade}`,
    from: (price: string) => `Desde ${price}`,
  },
  sizeGuide: {
    eyebrow: "Guía de tallas",
    title: "Encuentra tu talla en un minuto",
    lede: "Toma una cinta métrica suave y mide tres zonas: el busto, la cintura natural y la parte más ancha de la cadera. Luego compáralas abajo.",
    label: "En la etiqueta",
    feel: "Tacto",
    feelText: "Tejido elástico suave: 88.9% poliamida, 11.1% spandex",
    compression: "Compresión",
    compressionText: "Media (3 de 5): moldea sin apretar",
    sizes: "Tallas",
    care: "Cuidado",
    careText: "Lavar a mano en agua fría y secar en plano. No usar secadora.",
  },
  sizeTable: {
    units: "Unidades",
    inches: "pulgadas / lb",
    metric: "cm / kg",
    caption: "Medidas del cuerpo para cada talla y la talla que debes pedir",
    size: "Talla",
    us: "EE. UU.",
    bust: "Busto",
    waist: "Cintura",
    hip: "Cadera",
    weight: "Peso",
    orderSize: "Talla a pedir",
    notAvailable: "No disponible",
    advice: "Consejos de ajuste",
  },
  fitFinder: {
    title: "Buscador de talla",
    weight: (unit: string) => `Tu peso (${unit === "lbs" ? "lb" : unit})`,
    usual: "Tu talla habitual de EE. UU.",
    select: "Elige",
    empty: "Ingresa tu peso, tu talla habitual o ambos.",
    above: "Nuestras tallas llegan hasta 3XL. Escríbenos y te ayudamos a encontrar el mejor ajuste.",
    suggest: "Te sugerimos ",
    disagree: (byWeight: string, byUs: string) =>
      ` Tu peso indica ${byWeight} y tu talla habitual ${byUs}, así que elegimos la más grande.`,
    tail: "¿Prefieres un ajuste más suave? Elige una talla más. Si tienes dudas, las medidas de busto, cintura y cadera de abajo son la mejor guía.",
  },
  reviews: {
    eyebrow: "Reseñas",
    title: "Lo que dicen nuestras clientas",
    based: (count: string, n: number) => `Basado en ${count} reseña${s(n, "", "s")}`,
    translatedNote: "Reseñas traducidas del inglés.",
    sizeFit: "Talla y ajuste",
    compression: "Compresión",
    fitEnds: ["Pequeña", "Talla exacta", "Grande"],
    levelEnds: ["Ligera", "Alta"],
    runsSmall: "talla pequeña",
    runsLarge: "talla grande",
    trueToSize: "talla exacta",
    ofFive: (value: string) => `${value} de 5`,
    age: "Edad",
    sizePurchased: "Talla comprada",
    verified: "Compra verificada",
    photoFrom: (name: string) => `Foto de ${name}`,
    helpful: "¿Te resultó útil?",
    yes: "Sí, útil",
    no: "No, no fue útil",
    more: "Ver más",
    today: "Hoy",
    ago: (n: number, unit: "day" | "month" | "year") =>
      `Hace ${n} ${{ day: s(n, "día", "días"), month: s(n, "mes", "meses"), year: s(n, "año", "años") }[unit]}`,
  },
  faq: {
    eyebrow: "Bueno saber",
    title: "Preguntas frecuentes",
    somethingElse: "¿Algo más? Escribe a ",
    items: (p: { sizeRange: string; deliveryDate: string | null; bundles: string }) =>
      [
        [
          "¿Qué tan fuerte es la compresión?",
          "Media, alrededor de 3 en una escala de 5. Suaviza y empareja las líneas en lugar de apretarte, así que se mantiene cómoda de la mañana a la noche. Si buscas la presión de una faja reductora, no es esta.",
        ],
        [
          "¿Tiene abertura para ir al baño?",
          "Sí. Un cierre trasero te permite ir al baño sin quitarte el body, así que funciona para largos días en la oficina, bodas y viajes.",
        ],
        [
          "¿Qué talla debo pedir?",
          `Usa el buscador de talla en la guía de tallas, o mide tu busto, cintura y cadera y compáralos con una talla de ${p.sizeRange}. ¿Entre dos tallas? Elige la más grande. Y si no te queda, la ${ES_GUARANTEE} te permite cambiarla gratis.`,
        ],
        [
          "¿Se nota bajo ropa ajustada o blanca?",
          "No tiene costuras laterales, ganchos ni marcas de ropa interior que se noten. Bajo telas blancas o claras, elige el tono más parecido a tu piel, no al color de tu ropa.",
        ],
        [
          "¿Las piernas se enrollan?",
          "Las piernas están tejidas para quedar planas sobre el muslo. Si se enrollan, casi siempre es porque la talla es pequeña, así que elige una más si estás entre dos.",
        ],
        ["¿Cómo se lava?", "Lávalo a mano en agua fría y sécalo en plano. Evita la secadora: el calor desgasta la elasticidad."],
        [
          "¿Cuándo llegará mi pedido?",
          `Los pedidos llegan en ${ES_RANGE}${p.deliveryDate ? `, así que si pides hoy llegaría alrededor del ${p.deliveryDate}` : ""}. El costo de envío se muestra al pagar, antes de que pagues, y te enviamos el enlace de seguimiento por correo cuando se envíe.`,
        ],
        [
          "¿Cómo funciona el descuento por paquete?",
          `Mientras más agregas, menos pagas por cada uno: ${p.bundles}. Combina tonos y tallas. El descuento se aplica automáticamente al pagar, sin código.`,
        ],
      ] as Array<[string, string]>,
    bundleOne: (price: string) => `1 por ${price}`,
    bundleMany: (quantity: number, price: string) => `${quantity} por ${price} c/u`,
    sizeRange: (first: string, last: string) => `${first} a ${last}`,
  },
  final: {
    heading: (quantity: number, price: string) =>
      `${["", "Un body", "Dos bodies", "Tres bodies", "Cuatro bodies"][quantity] ?? `${quantity} bodies`}, ${price} c/u`,
    fallback: "Elige tu paquete",
    text: "Uno para usar, uno de repuesto y uno en la lavadora. Combina tonos y tallas.",
    priceEnds: "El precio termina en",
    cta: "Elige tu paquete",
  },
  trust: {
    label: "Por qué comprar con nosotros",
    items: [
      {
        icon: "return",
        title: ES_GUARANTEE,
        text: `¿Talla equivocada? Cámbiala gratis, aunque te la hayas probado. ¿Cambiaste de opinión? Te devolvemos tu dinero dentro de ${GUARANTEE_DAYS} días.`,
      },
      { icon: "clock", title: "Entrega rápida", text: `Llega en ${ES_RANGE}, con un enlace de seguimiento por correo en cuanto se envía.` },
      { icon: "truck", title: "Costos de envío claros", text: "El costo de envío se muestra al pagar, antes de que pagues." },
      { icon: "card", title: "Pago seguro", text: "Paga con tranquilidad en nuestro pago cifrado." },
      { icon: "chat", title: "Ayuda real", text: `¿Dudas sobre la talla? Escribe a ${BRAND.email} y una persona real te responderá.` },
    ],
  },
  errors: {
    chooseSizeFor: (n: number) => `Elige una talla para el body ${n}.`,
    chooseSize: "Elige tu talla.",
    soldOut: (n: number) => `El body ${n} está agotado en ese tono y talla. Elige otro, por favor.`,
  },
};

export const COPY: Record<Lang, LpCopy> = { en: EN, es: ES };

/** The product page's language; English unless a page sets it. */
export const CopyContext = createContext<LpCopy>(EN);

export function useCopy(): LpCopy {
  return useContext(CopyContext);
}
