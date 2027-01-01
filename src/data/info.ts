export interface CareGuideItem {
  readonly id: string;
  readonly index: string;
  readonly craftTitle: string;
  readonly garmentSummary: string;
  readonly steps: readonly string[];
}

export interface FaqItem {
  readonly id: string;
  readonly question: string;
  readonly answer: string;
}

export const ORDER_STEPS = [
  {
    index: '01',
    title: 'Explore Drop 01',
    body: 'Browse all five WISPERIA silhouettes in Products or inspect styled frames in Catalog. Every listing shows fabric weight, craft method, and Indonesian Rupiah preview pricing.',
  },
  {
    index: '02',
    title: 'Check Centimeter Fit',
    body: 'Compare your favorite flat-lay garment against the Size Guide before selecting a size. Boxy hoodies, cropped baby tees, and regular tees each use a dedicated block.',
  },
  {
    index: '03',
    title: 'Add to Bag',
    body: 'Use quick-add size buttons or open a product sheet to pick your size. Your bag stays saved automatically in this browser while you browse.',
  },
  {
    index: '04',
    title: 'Checkout via Midtrans',
    body: 'Fill in your name, contact details, and choose Self-Pickup or Buyer-Arranged Courier, then complete payment via Midtrans QRIS, Bank VA, or E-Wallet. Currently running in Sandbox Preview with no WhatsApp redirects.',
  },
] as const;

export const CARE_GUIDES: readonly CareGuideItem[] = [
  {
    id: 'embroidery',
    index: '01',
    craftTitle: 'Full Embroidery on 280gsm Fleece',
    garmentSummary: 'Applies to Wisperia Boxy Hoodie in Misty White.',
    steps: [
      'Turn the hoodie inside out before washing to protect stitched lettering on the chest, sleeves, and hood.',
      'Machine wash cold on a gentle cycle with mild liquid detergent and similar light colors.',
      'Avoid bleach, fabric softener, and tumble drying to preserve fleece loft and thread tension.',
      'Reshape while damp and dry flat or on a wide hanger in the shade. Never press a hot iron directly over embroidery.',
    ],
  },
  {
    id: 'plascharge',
    index: '02',
    craftTitle: 'Soft-Hand Plascharge & Chest Prints',
    garmentSummary: 'Applies to Wisperia Swirl Baby Tee and Wisperia Bunny Ringer Baby Tee.',
    steps: [
      'Wash inside out in cold water with gentle detergent so biowashed 24s cotton combed stays soft.',
      'Keep white and pink-trim ringer pieces separated from dark denim or heavy garments during washing.',
      'Do not wring tightly or tumble dry on high heat to prevent rib shrinkage around the collar and hem.',
      'Hang dry away from direct midday sun and iron from the reverse side on low heat.',
    ],
  },
  {
    id: 'screen-print',
    index: '03',
    craftTitle: '8-Color Screen Print on 24s Combed',
    garmentSummary: 'Applies to Wisperia Spiral Tee and Wisperia Ribbon Tee.',
    steps: [
      'Turn each tee inside out before washing in cold water to keep multi-layer back artwork crisp.',
      'Skip harsh stain removers and prolonged soaking so dark navy and cream bases hold even tone.',
      'Line dry in the shade instead of using a heated dryer, which can crack dense pigment layers over time.',
      'Iron on low heat from the inside only, keeping the iron plate off the chest and back graphics.',
    ],
  },
];

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: 'demo-preview',
    question: 'Is Midtrans payment charging real money right now?',
    answer:
      'Not yet. Checkout is currently running in Midtrans Sandbox Preview so buyers and committee members can test the complete checkout form, QRIS, Bank VA, and receipt flow without real charges and with no WhatsApp redirects.',
  },
  {
    id: 'pricing-idr',
    question: 'How does shipping or pickup work for PO 1?',
    answer:
      'All PO 1 prices are net merchandise prices with Rp 0 shipping charged on the website. Buyers choose either Self-Pickup at the school or event desk, or Buyer-Arranged Courier (GoSend, GrabExpress, or Lalamove) once distribution opens.',
  },
  {
    id: 'sizing-fit',
    question: 'How do the three garment fits differ?',
    answer:
      'The Boxy Fit Hoodie runs wide through the body with a slightly cropped length. Baby Tees follow a fitted cropped silhouette with shorter sleeves, while Regular T-Shirts follow a standard unisex cut from XS to 3XL.',
  },
  {
    id: 'tolerance',
    question: 'Why is there a 1 to 2 cm size tolerance?',
    answer:
      'Cut-and-sew cotton jersey and heavyweight fleece naturally shift slightly during stitching, biowashing, and heat curing. Allow a 1 to 2 cm variance from the flat-lay measurements listed in the Size Guide.',
  },
  {
    id: 'updates',
    question: 'Where will official drop dates and restocks be posted?',
    answer:
      'Follow @labs.project on Instagram for official launch dates, pickup or shipping details, and drop announcements for LABSPROJECT 2027.',
  },
];
