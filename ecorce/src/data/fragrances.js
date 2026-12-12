// The ten perfumes — bench positions, categories and coverflow data (single source).
// bench: [left%, top%, width%, height%] on the bench photo (knolling layout).
export const CATEGORIES = {
  night: { label: 'After Dark', blurb: 'Oud, leather and midnight warmth.' },
  fresh: { label: 'Fresh & Pure', blurb: 'Sea, fig and clean musk.' },
  floral: { label: 'Floral & Warm', blurb: 'Jasmine, rose and golden spice.' },
};

export const FRAGRANCES = [
  { id: 'jasmine-night', name: 'Jasmine de Minuit', family: 'Night Floral', notes: 'Jasmine dew · orange blossom — sambac jasmine · white musk', fit: 'Spring evenings', price: 380, cats: ['night', 'floral'], image: 'images/collection/fleur-oranger.webp', imgPos: '50% 30%', bench: [6, 12, 15, 30] },
  { id: 'oud-night', name: 'Oud de Nuit Noire', family: 'Deep Oriental', notes: 'Cardamom · Cambodian oud, dark rose — incense, patchouli', fit: 'Winter evenings', price: 650, cats: ['night'], image: 'images/collection/oud-fume.webp', imgPos: '50% 50%', bench: [28, 8, 17, 34] },
  { id: 'golden-desert', name: "Sable d'Or Brûlant", family: 'Warm Oriental', notes: 'Desert citrus · cinnamon, light incense — amber, sandalwood', fit: 'Hot summer days', price: 290, cats: ['floral'], image: 'images/collection/vanille-fumee.webp', imgPos: '50% 40%', bench: [52, 14, 15, 30] },
  { id: 'snow-forest', name: 'Forêt Enneigée', family: 'Cold Woody', notes: 'Frozen bergamot, pine — Atlas cedar, rosemary — vetiver', fit: 'Icy winter mornings', price: 430, cats: ['fresh'], image: 'images/collection/santal-noir.webp', imgPos: '50% 40%', bench: [74, 10, 15, 30] },
  { id: 'sea-citrus', name: 'Brise Marine', family: 'Citrus Marine', notes: 'Bergamot, lime — sea breeze, orange blossom — clean musk', fit: 'Summer mornings', price: 145, cats: ['fresh'], image: 'images/collection/mandarine-givre.webp', imgPos: '50% 50%', bench: [12, 52, 16, 32] },
  { id: 'taif-rose', name: 'Rose de Taïf', family: 'Royal Floral', notes: 'Lychee, pink bergamot — Taif rose, peony — rose musk, soft oud', fit: 'Luxe daytime', price: 580, cats: ['floral'], image: 'images/atelier/wood.webp', imgPos: '50% 30%', bench: [36, 50, 16, 32] },
  { id: 'vanilla-night', name: 'Vanille de Minuit', family: 'Warm Sweet', notes: 'Cinnamon, sweet cardamom — Madagascar vanilla — tonka, cashmere wood', fit: 'Cozy autumn nights', price: 340, cats: ['night', 'floral'], image: 'images/collection/nuit-ambre.webp', imgPos: '50% 45%', bench: [60, 54, 15, 30] },
  { id: 'smoked-leather', name: 'Cuir Fumé', family: 'Leather Formal', notes: 'Smoked incense, black pepper — tanned leather, iris — patchouli, cedar', fit: 'Formal evenings', price: 510, cats: ['night'], image: 'images/detail/bottle-wood.webp', imgPos: '50% 35%', bench: [82, 52, 14, 28] },
  { id: 'fig-morning', name: 'Figue Verte', family: 'Green Morning', notes: 'Fig leaf, rhubarb — green fig, orange blossom — green sandalwood', fit: 'Spring mornings', price: 190, cats: ['fresh'], image: 'images/collection/fleur-oranger.webp', imgPos: '50% 70%', bench: [20, 68, 13, 26] },
  { id: 'white-musk', name: 'Musc Blanc', family: 'Clean Musk', notes: 'Soft aldehydes, bergamot — white musk, lily of the valley — cotton musk', fit: 'Every day, pure', price: 90, cats: ['fresh'], image: 'images/bottle-fallback.webp', imgPos: '50% 50%', bench: [68, 70, 14, 28] },
];

// Picker tabs (Forge-style projects): each tab lifts its bottles off the bench.
export const TABS = [
  { id: 'all', label: 'All perfumes', icon: 'grid', title: ['Find Your', 'Signature', 'Scent.'], kit: FRAGRANCES.map((f) => f.id) },
  { id: 'night', label: 'After Dark', icon: 'moon', title: ['Worn After', 'Dark,', 'Remembered.'], kit: FRAGRANCES.filter((f) => f.cats.includes('night')).map((f) => f.id) },
  { id: 'fresh', label: 'Fresh & Pure', icon: 'leaf', title: ['Clean Air,', 'Cool Skin,', 'Quiet Luxury.'], kit: FRAGRANCES.filter((f) => f.cats.includes('fresh')).map((f) => f.id) },
  { id: 'floral', label: 'Floral & Warm', icon: 'flower', title: ['Blooms &', 'Golden Spice,', 'Soft Power.'], kit: FRAGRANCES.filter((f) => f.cats.includes('floral')).map((f) => f.id) },
];

export const GALLERY = [
  { src: 'images/gallery/worn-1.webp', alt: 'Editorial portrait from the SYILVA campaign' },
  { src: 'images/gallery/worn-2.webp', alt: 'Editorial portrait from the SYILVA campaign' },
  { src: 'images/gallery/worn-3.webp', alt: 'Editorial portrait from the SYILVA campaign' },
  { src: 'images/gallery/worn-4.webp', alt: 'Editorial portrait from the SYILVA campaign' },
  { src: 'images/gallery/worn-5.webp', alt: 'Editorial portrait from the SYILVA campaign' },
];
