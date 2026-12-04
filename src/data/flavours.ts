export type FlavourId = 'chocolate' | 'kesar' | 'badam' | 'strawberry';

export interface FlavourProfile {
  id: FlavourId;
  name: string;
  labelSubtitle: string;
  tagline: string;
  editorialCopy: string;
  moodDescriptor: string;
  servingNote: string;
  ambientBackdrop: string;
  productVisual?: string;
  palette: {
    bgStart: string;
    bgEnd: string;
    accent: string;
    liquidHex: string;
    splashPrimaryHex: string;
    splashSecondaryHex: string;
    capHex: string;
    labelBandHex: string;
    rimLightHex: string;
  };
  floatingElements: string[];
  semanticText: string;
}

export interface ProductHotspot {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  cameraPreset: {
    position: [number, number, number];
    target: [number, number, number];
  };
  anchor3D: [number, number, number];
}

export interface StoryChapter {
  index: string;
  kicker: string;
  title: string;
  body: string;
  atmosphere: string;
}

export const HERO_MEDIA = {
  commercialVideo: '/assets/aistudio/Amul_Kool_beverage_commercial_an__2fa400f8_1518741c.mp4',
  badamReferenceImage: '/assets/aistudio/amool_1c50f185.webp',
  crimsonLiquidBackdrop: '/src/assets/images/crimson_chocolate_liquid_finale_1796379123219.jpg',
  kesarSplashBackdrop: '/src/assets/images/kesar_saffron_milk_splash_1796379121984.jpg',
  strawberrySplashBackdrop: '/src/assets/images/strawberry_cream_velvet_splash_1796379122719.jpg',
  refreshmentIceBackdrop: '/src/assets/images/refreshment_ice_milk_studio_1796379123015.jpg',
} as const;

export const FLAVOURS: FlavourProfile[] = [
  {
    id: 'chocolate',
    name: 'Chocolate',
    labelSubtitle: 'Velvet Cocoa Indulgence',
    tagline: 'Molten dark richness folded into chilled cream.',
    editorialCopy:
      'A deep cocoa finish meeting cool dairy silk in mid-air. Crafted for slow pauses, midnight cravings, and bold studio lighting that catches every dark glossy ribbon.',
    moodDescriptor: 'Rich Cocoa · Deep Crimson Studio',
    servingNote: 'Best poured ice-cold at 4°C',
    ambientBackdrop: HERO_MEDIA.crimsonLiquidBackdrop,
    palette: {
      bgStart: '#1D090B',
      bgEnd: '#0E0707',
      accent: '#C91D26',
      liquidHex: '#6E3B26',
      splashPrimaryHex: '#F7EFE4',
      splashSecondaryHex: '#4B2314',
      capHex: '#152B7A',
      labelBandHex: '#162768',
      rimLightHex: '#F2B880',
    },
    floatingElements: ['Dark Cocoa Shards', 'Chilled Milk Arcs', 'Micro-Condensation'],
    semanticText:
      'Amul Kool Chocolate flavoured milk rich dark cocoa indulgence velvet chocolate waves chilled creamy milk dramatic crimson red studio dessert refreshment bold evening mood',
  },
  {
    id: 'kesar',
    name: 'Kesar',
    labelSubtitle: 'Golden Saffron Opulence',
    tagline: 'Luminous saffron warmth suspended in cool silk.',
    editorialCopy:
      'Sunlit golden swirls accented with aromatic crimson strands. An unmistakable festive radiance balanced by crisp, chilled smoothness from the very first sip.',
    moodDescriptor: 'Golden Saffron · Warm Amber Glow',
    servingNote: 'Serve chilled straight from the bottle',
    ambientBackdrop: HERO_MEDIA.kesarSplashBackdrop,
    palette: {
      bgStart: '#231407',
      bgEnd: '#100906',
      accent: '#E09A2B',
      liquidHex: '#E5B24C',
      splashPrimaryHex: '#FBE5B0',
      splashSecondaryHex: '#C97B18',
      capHex: '#152B7A',
      labelBandHex: '#192A6E',
      rimLightHex: '#FFD57A',
    },
    floatingElements: ['Saffron Strands', 'Golden Cream Ribbons', 'Warm Studio Rim'],
    semanticText:
      'Amul Kool Kesar saffron flavoured milk golden amber luminous aromatic festive traditional royal luxury warm spiced chilled refreshment afternoon indulgence',
  },
  {
    id: 'badam',
    name: 'Badam',
    labelSubtitle: 'Creamy Almond Classic',
    tagline: 'Smooth roasted nuttiness chilled over crystal ice.',
    editorialCopy:
      'Silky dairy body paired with timeless almond elegance. Designed around brisk glacial refreshment—where frosty condensation meets velvety comfort.',
    moodDescriptor: 'Chilled Almond · Glacial Contrast',
    servingNote: 'Shake gently and enjoy chilled',
    ambientBackdrop: HERO_MEDIA.refreshmentIceBackdrop,
    productVisual: HERO_MEDIA.badamReferenceImage,
    palette: {
      bgStart: '#0B1728',
      bgEnd: '#090B12',
      accent: '#3B82F6',
      liquidHex: '#E8D6BE',
      splashPrimaryHex: '#F8F5F0',
      splashSecondaryHex: '#C7AE8B',
      capHex: '#152B7A',
      labelBandHex: '#16286E',
      rimLightHex: '#93C5FD',
    },
    floatingElements: ['Sculpted Ice Cubes', 'Creamy Milk Crown', 'Frost Mist'],
    semanticText:
      'Amul Kool Badam almond thandai chilled refreshing summer ice cubes creamy nutty smooth cooling energizing blue glacial splash classic milk drink',
  },
  {
    id: 'strawberry',
    name: 'Strawberry',
    labelSubtitle: 'Blush Berry Velvet',
    tagline: 'Bright orchard sweetness folded into satin cream.',
    editorialCopy:
      'Vibrant blush ribbons colliding with pure white dairy waves. Crisp, playful, and luminous—capturing fresh berry brightness in a high-contrast ruby studio.',
    moodDescriptor: 'Ruby Blush · Velvet Cream Wave',
    servingNote: 'Serve crisp and chilled at 4°C',
    ambientBackdrop: HERO_MEDIA.strawberrySplashBackdrop,
    palette: {
      bgStart: '#260912',
      bgEnd: '#11070A',
      accent: '#E13D64',
      liquidHex: '#E693A5',
      splashPrimaryHex: '#FFF5F7',
      splashSecondaryHex: '#D85E7D',
      capHex: '#152B7A',
      labelBandHex: '#1A2766',
      rimLightHex: '#FDA4AF',
    },
    floatingElements: ['Fresh Berry Halves', 'Blush Cream Arcs', 'Dewy Droplets'],
    semanticText:
      'Amul Kool Strawberry berry pink blush sweet fruity creamy milkshake playful vibrant ruby studio refreshing light dessert treat',
  },
];

export const PRODUCT_HOTSPOTS: ProductHotspot[] = [
  {
    id: 'cap',
    title: 'Ribbed Seal Cap',
    subtitle: 'Signature Royal Blue Crown',
    description:
      'Precision-knurled royal blue closure with tamper-evident neck ring designed for a crisp first twist and clean on-the-go resealing.',
    cameraPreset: { position: [0.4, 2.35, 2.55], target: [0, 1.55, 0] },
    anchor3D: [0.22, 1.68, 0.25],
  },
  {
    id: 'label',
    title: 'Contoured Grip Sleeve',
    subtitle: 'Iconic Hourglass Silhouette',
    description:
      'Sculpted waist geometry wrapped in the unmistakable deep-blue and cream Amul Kool sleeve, framing the pouring glass artwork in crisp studio relief.',
    cameraPreset: { position: [0.0, 0.95, 3.1], target: [0, 0.85, 0] },
    anchor3D: [0.48, 0.96, 0.35],
  },
  {
    id: 'condensation',
    title: 'Chilled Dew Surface',
    subtitle: 'Tactile Cold-Chain Finish',
    description:
      'Micro-beads of chilled condensation catch warm key lighting and cool studio rim reflections along the translucent shoulder.',
    cameraPreset: { position: [-1.45, 1.45, 2.45], target: [0, 1.15, 0] },
    anchor3D: [-0.46, 1.32, 0.28],
  },
  {
    id: 'liquid',
    title: 'Kinetic Liquid Wave',
    subtitle: 'Dual-Stream Milk & Flavour',
    description:
      'Twin sculpted ribbons of dairy white and flavour essence orbit the base, reflecting specular highlights across the dark studio floor.',
    cameraPreset: { position: [1.65, 0.65, 2.85], target: [0, 0.45, 0] },
    anchor3D: [0.68, 0.36, 0.42],
  },
];

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    index: '01',
    kicker: 'First Pour',
    title: 'Coolness You Can Hear Before You Taste',
    body: 'It begins with the crisp twist of a chilled cap, the whisper of cold condensation on your fingertips, and the first velvety rush across the palate.',
    atmosphere: 'Deep Crimson Studio',
  },
  {
    index: '02',
    kicker: 'Texture & Craft',
    title: 'Where Pure Cream Meets Bold Flavour',
    body: 'Whether dark chocolate, golden kesar, classic badam, or blush strawberry, every bottle balances lush dairy body with effortless everyday refreshment.',
    atmosphere: 'Molten Cocoa & Cream',
  },
  {
    index: '03',
    kicker: 'Everyday Ritual',
    title: 'An Unmistakable Pause in a Moving Day',
    body: 'Between sunlit commutes, late-night studio hours, and shared laughter with friends, one chilled bottle transforms an ordinary minute into a signature moment.',
    atmosphere: 'Chilled Obsidian Light',
  },
];
