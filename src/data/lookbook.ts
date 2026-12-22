import type { ProductSlug } from '../types/catalog';

interface LookbookFrame {
  readonly id: string;
  readonly plate: string;
  readonly title: string;
  readonly caption: string;
  readonly location: string;
  readonly src: string;
  readonly alt: string;
  readonly featuredSlug: ProductSlug;
}

export const LOOKBOOK_FRAMES: readonly [LookbookFrame, ...LookbookFrame[]] = [
  {
    id: 'plate-01',
    plate: 'PLATE 01',
    title: 'Moonlit Fleece',
    caption: 'Misty white 280gsm boxy hoodie under cobalt gel light.',
    location: 'Studio study, Jakarta',
    src: '/images/editorial/lookbook-01.jpg',
    alt: 'Model wearing a misty white boxy hoodie against a cream wall with cobalt moonlit projection',
    featuredSlug: 'wisperia-boxy-hoodie',
  },
  {
    id: 'plate-02',
    plate: 'PLATE 02',
    title: 'Blue Hour Swirl',
    caption: 'Fitted crop 24s combed biowash baby tee styled for twilight.',
    location: 'Rooftop courtyard, dusk',
    src: '/images/editorial/lookbook-02.jpg',
    alt: 'Model wearing a white crop baby tee at dusk with magenta and cobalt lighting',
    featuredSlug: 'wisperia-swirl-baby-tee',
  },
  {
    id: 'plate-03',
    plate: 'PLATE 03',
    title: 'Spiral and Ribbon',
    caption: 'Dark navy and cream regular-fit tees with 8-color back artwork.',
    location: 'Concrete stair, Jakarta',
    src: '/images/editorial/lookbook-03.jpg',
    alt: 'Two models in a dark navy t-shirt and cream t-shirt beside a concrete staircase at blue hour',
    featuredSlug: 'wisperia-spiral-tee',
  },
  {
    id: 'plate-04',
    plate: 'PLATE 04',
    title: 'Drop 01 Key Frame',
    caption: 'Full-width campaign frame pairing fleece embroidery with navy jersey.',
    location: 'Twilight studio, Jakarta',
    src: '/images/editorial/hero-campaign.jpg',
    alt: 'Two Indonesian youth models in an atmospheric Jakarta twilight studio',
    featuredSlug: 'wisperia-boxy-hoodie',
  },
];
