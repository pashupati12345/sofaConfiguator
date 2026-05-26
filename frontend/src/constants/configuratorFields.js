export const sizeOptions = [
  { value: '01-S', label: '01-S', image: 'https://via.placeholder.com/40?text=S1', price: 0 },
  { value: '02-S', label: '02-S', image: 'https://via.placeholder.com/40?text=S2', price: 2000 },
  { value: '03-S', label: '03-S', image: 'https://via.placeholder.com/40?text=S3', price: 4000 },
];

export const dimensionOptions = [
  { value: 'compact', label: 'Compact', image: 'https://via.placeholder.com/40?text=C', price: 0 },
  { value: 'standard', label: 'Standard', image: 'https://via.placeholder.com/40?text=ST', price: 1500 },
  { value: 'large', label: 'Large', image: 'https://via.placeholder.com/40?text=L', price: 3500 },
];

export const baseDesignOptions = [
  { value: 'base-a', label: 'Base A', image: 'https://via.placeholder.com/40?text=BA', price: 0 },
  { value: 'base-b', label: 'Base B', image: 'https://via.placeholder.com/40?text=BB', price: 1800 },
];

// export const armDesignOptions = [
//   { value: 'curved', label: 'Curved', image: 'https://via.placeholder.com/40?text=AC', price: 0 },
//   { value: 'square', label: 'Square', image: 'https://via.placeholder.com/40?text=AS', price: 1200 },
// ];

export const backDesignOptions = [
  { value: 'back-high', label: 'Back High', image: 'https://via.placeholder.com/40?text=BH', price: 0 },
  { value: 'back-low', label: 'Back Low', image: 'https://via.placeholder.com/40?text=BL', price: 900 },
];

export const legDesignOptions = [
  {
    value: 'leg1',
    label: 'leg1',
    image: '/images/configurator/legs/leg1.jpg',
    glb: '/models/legs/leg1.glb',
    price: 200,
  },
  {
    value: 'leg2',
    label: 'leg2',
    image: '/images/configurator/legs/leg2.png',
    glb: '/models/legs/leg2.glb',
    price: 500,
  },
];

export const armDesignOptions = [
  {
    value: 'curved',
    label: 'Curved',
    image: '/images/configurator/arms/curved.jpg',
    glb: '/models/arms/curved.glb',
    price: 0,
  },
  {
    value: 'square',
    label: 'Square',
    image: '/images/configurator/arms/square.jpg',
    glb: '/models/arms/square.glb',
    price: 1200,
  },
];

export const legColorOptions = [
  { value: 'golden', label: 'Golden', color: '#d4b06a', price: 300 },
  { value: 'walnut', label: 'Walnut', color: '#6b4a2b', price: 500 },
  { value: 'black', label: 'Black', color: '#222222', price: 600 },
];

// ─── Fabric options now use real image paths ──────────────────────────────────
// Place your .webp files in: public/images/configurator/fabrics/
// File names must match exactly: U01.01.webp, U01.02.webp, U01.03.webp …
export const zoneAFabricOptions = [
  { value: 'U01.01', label: 'U01.01', image: '/images/configurator/fabrics/U01.01.webp', price: 0 },
  { value: 'U01.02', label: 'U01.02', image: '/images/configurator/fabrics/U01.02.webp', price: 600 },
  { value: 'U01.03', label: 'U01.03', image: '/images/configurator/fabrics/U01.03.webp', price: 800 },
  // Add more fabrics here following the same pattern:
  // { value: 'U01.05', label: 'U01.05', image: '/images/configurator/fabrics/U01.05.webp', price: 900 },
];

export const zoneBFabricOptions = [
  { value: 'U01.01', label: 'U01.01', image: '/images/configurator/fabrics/U01.01.webp', price: 0 },
  { value: 'U01.02', label: 'U01.02', image: '/images/configurator/fabrics/U01.02.webp', price: 600 },
  { value: 'U01.03', label: 'U01.03', image: '/images/configurator/fabrics/U01.03.webp', price: 800 },
  // Add more fabrics here following the same pattern:
  // { value: 'U01.05', label: 'U01.05', image: '/images/configurator/fabrics/U01.05.webp', price: 900 },
];

export const textureOptionsA = [
  { value: 'T-00', label: 'T-00', image: 'https://via.placeholder.com/40?text=T0', price: 0 },
  { value: 'T-01', label: 'T-01', image: 'https://via.placeholder.com/40?text=T1', price: 150 },
  { value: 'T-02', label: 'T-02', image: 'https://via.placeholder.com/40?text=T2', price: 200 },
  { value: 'T-03', label: 'T-03', image: 'https://via.placeholder.com/40?text=T3', price: 250 },
  { value: 'T-04', label: 'T-04', image: 'https://via.placeholder.com/40?text=T4', price: 300 },
];

export const textureOptionsB = [
  { value: 'T-00', label: 'T-00', image: 'https://via.placeholder.com/40?text=T0', price: 0 },
  { value: 'T-01', label: 'T-01', image: 'https://via.placeholder.com/40?text=T1', price: 150 },
  { value: 'T-02', label: 'T-02', image: 'https://via.placeholder.com/40?text=T2', price: 200 },
  { value: 'T-03', label: 'T-03', image: 'https://via.placeholder.com/40?text=T3', price: 250 },
  { value: 'T-04', label: 'T-04', image: 'https://via.placeholder.com/40?text=T4', price: 300 },
];
