/*
 * data.js — Datos de Carolí: negocio, servicios y productos.
 * Todo lo que aparece en la página sale de aquí. Datos tomados de los flyers del cliente.
 * Si un precio no está confirmado, deja price: null y se mostrará "Precio a consultar".
 */
window.CAROLI = {
  name: "Carolí",
  tagline: "Tu brillo empieza aquí",
  nailsName: "Carolí Nails",
  nailsTagline: "Belleza y elegancia en cada detalle",
  // WhatsApp único para citas y pedidos (código de país 503 + 8 dígitos).
  whatsapp: "50362804530",
  phoneDisplay: "6280-4530",
  hours: "Lunes a sábado, de 8:30 a. m. a 5:30 p. m.",
  address: "Frente a Banco Cuscatlán, 6.ª Avenida Sur, Chalatenango",
  // Redes confirmadas por la clienta (solo estas dos).
  tiktok: { user: "carolinails55", url: "https://www.tiktok.com/@carolinails55" },
  youtube: { user: "carolinails-x4l", url: "https://www.youtube.com/@carolinails-x4l" },
  currency: "$",
  // Producto destacado en la portada (id de CAROLI_PRODUCTS).
  featuredId: "rimel",
  featuredTagline: "Tu mirada merece brillar tanto como tú.",
  // Efecto navideño (nieve, luces y colores festivos). Pon false después de las fiestas.
  christmas: true,
  christmasText: "¡Feliz Navidad de parte de Carolí! Que tu brillo empiece aquí."
};

window.CAROLI_SERVICES = [
  { id: "acrilico-basico", name: "Acrílico básico", detail: "Liso, 1 tono", text: "Uñas acrílicas en un solo tono, con acabado liso y limpio." },
  { id: "acrilico-intermedio", name: "Acrílico intermedio", detail: "Diseño / espejo", text: "Uñas acrílicas con diseño o efecto espejo para darle más personalidad." },
  { id: "acrilico-completo", name: "Acrílico completo", detail: "Full set", text: "Set completo de uñas acrílicas, con diseños personalizados." }
];

window.CAROLI_PRODUCTS = [
  {
    id: "delineador", name: "Delineador Marbelucky punta plumón", price: 2.00, category: "Ojos",
    description: "Fórmula resistente pero suave, ideal para ojos sensibles. Evita retoques y reduce la fricción sobre la piel. Resistente al agua, 36 horas.",
    image: "assets/delineador.jpg", alt: "Caja de delineador líquido Marbelucky 36H junto a un delineador punta plumón"
  },
  {
    id: "rimel", name: "Rímel Air Volumen", price: 2.50, category: "Ojos",
    description: "Rímel diseñado para dar máximo volumen a tus pestañas. Producto nuevo.",
    image: "assets/rimel.jpg", alt: "Rímel Air Volumen en envase color cobre con el cepillo al lado"
  },
  {
    id: "lipgloss", name: "Lip gloss Daisyrose", price: 1.99, category: "Labios",
    description: "Lip gloss Daisyrose en tonos rojos y rosados, en estuche de varias unidades.",
    image: "assets/lipgloss.jpg", alt: "Estuche de lip gloss Daisyrose con doce tonos de rojo y rosa"
  },
  {
    id: "polvo", name: "Polvo compacto Miss Rou 36H", price: 2.45, category: "Rostro",
    description: "Polvo compacto matte Miss Rou, de larga duración (36H).",
    image: "assets/polvo.jpg", alt: "Cuatro polvos compactos Miss Rou Matt Powder 36H"
  },
  {
    id: "fijador", name: "Fijador de maquillaje Kleancolor Pro", price: 4.00, category: "Rostro",
    description: "Spray fijador de maquillaje, acabado mate y larga duración, para que tu look quede intacto por horas.",
    image: "assets/fijador.jpg", alt: "Tres botellas de fijador de maquillaje Kleancolor Pro Sealer"
  },
  {
    id: "corrector", name: "Corrector Fit Me Micolor", price: null, category: "Rostro",
    description: "Corrector líquido Fit Me de Micolor. Consulta tonos disponibles por WhatsApp.",
    image: "assets/corrector.jpg", alt: "Corrector líquido Fit Me de Micolor junto a su caja"
  }
];
