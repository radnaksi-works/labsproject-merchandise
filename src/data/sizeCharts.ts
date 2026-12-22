export const SIZE_CHARTS = {
  'boxy-hoodie': {
    silhouette: 'boxy-hoodie',
    label: 'Boxy Fit Hoodie',
    hasSleeve: false,
    toleranceCm: '1-2 cm',
    rows: [
      { size: 'S', widthCm: 60, lengthCm: 62 },
      { size: 'M', widthCm: 62, lengthCm: 64 },
      { size: 'L', widthCm: 64, lengthCm: 66 },
      { size: 'XL', widthCm: 66, lengthCm: 68 },
      { size: '2XL', widthCm: 68, lengthCm: 70 },
    ],
  },
  'baby-tee': {
    silhouette: 'baby-tee',
    label: 'Women Crop Fitted Baby Tee',
    hasSleeve: true,
    toleranceCm: '1-2 cm',
    rows: [
      { size: 'S', widthCm: 40, lengthCm: 50, sleeveCm: 11 },
      { size: 'M', widthCm: 42, lengthCm: 52, sleeveCm: 12 },
      { size: 'L', widthCm: 44, lengthCm: 54, sleeveCm: 13 },
      { size: 'XL', widthCm: 46, lengthCm: 56, sleeveCm: 14 },
    ],
  },
  'regular-tee': {
    silhouette: 'regular-tee',
    label: 'Regular T-Shirt',
    hasSleeve: false,
    toleranceCm: '1-2 cm',
    rows: [
      { size: 'XS', widthCm: 45, lengthCm: 62 },
      { size: 'S', widthCm: 47, lengthCm: 65 },
      { size: 'M', widthCm: 50, lengthCm: 68 },
      { size: 'L', widthCm: 53, lengthCm: 71 },
      { size: 'XL', widthCm: 56, lengthCm: 74 },
      { size: '2XL', widthCm: 59, lengthCm: 76 },
      { size: '3XL', widthCm: 62, lengthCm: 80 },
    ],
  },
} as const;
