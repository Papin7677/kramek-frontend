import type { Category, Product } from "./types";

// The guide's demo data (Step 7, R__demo_data.sql), plus two frontend-only
// fields the API will need: `featured`, `details` and each coffee SKU's `netGrams`.
// Photos: Unsplash License, credits in public/img/CREDITS.md.
const kava: Category = { slug: "kava", name: "Káva" };
const vybaveni: Category = { slug: "vybaveni", name: "Vybavení" };

export const products: Product[] = [
  {
    slug: "ethiopia-yirgacheffe",
    name: "Ethiopia Yirgacheffe",
    description: "Květinová, citrusová, světlé pražení.",
    imageUrl: "/img/ethiopia-yirgacheffe.jpg",
    category: kava,
    vatRate: 12,
    featured: true,
    details: [["Původ", "Etiopie, Yirgacheffe"], ["Chuť", "květinová, citrusová"], ["Pražení", "světlé"]],
    skus: [
      { code: "ETH-YIRG-250-BEANS", name: "250 g, zrnková", priceGrossHal: 28900, netGrams: 250, available: 40 },
      { code: "ETH-YIRG-1000-BEANS", name: "1 kg, zrnková", priceGrossHal: 99900, netGrams: 1000, available: 10 },
    ],
  },
  {
    slug: "brazil-cerrado",
    details: [["Původ", "Brazílie, Cerrado"], ["Chuť", "čokoláda, ořechy"], ["Pražení", "střední"]],
    name: "Brazil Cerrado",
    description: "Čokoláda a ořechy, střední pražení.",
    imageUrl: "/img/brazil-cerrado.jpg",
    category: kava,
    vatRate: 12,
    featured: false,
    skus: [
      { code: "BRA-CERR-250-BEANS", name: "250 g, zrnková", priceGrossHal: 24900, netGrams: 250, available: 5 },
      { code: "BRA-CERR-250-GROUND", name: "250 g, mletá", priceGrossHal: 24900, netGrams: 250, available: 5 },
    ],
  },
  {
    slug: "rucni-mlynek",
    details: [["Mlecí kameny", "kuželové"]],
    name: "Ruční mlýnek",
    description: "Ruční mlýnek s kuželovými kameny.",
    imageUrl: "/img/rucni-mlynek.jpg",
    category: vybaveni,
    vatRate: 21,
    featured: false,
    skus: [{ code: "GRINDER-HAND", name: "Standard", priceGrossHal: 189000, available: 3 }],
  },
  {
    slug: "konvicka-gooseneck",
    details: [["Objem", "0,8 l"], ["Určení", "přelivová káva"]],
    name: "Konvička gooseneck",
    description: "Konvička 0,8 l pro přelivovou kávu.",
    imageUrl: "/img/konvicka-gooseneck.jpg",
    category: vybaveni,
    vatRate: 21,
    featured: false,
    skus: [{ code: "KETTLE-08", name: "0,8 l", priceGrossHal: 129000, available: 8 }],
  },
];
