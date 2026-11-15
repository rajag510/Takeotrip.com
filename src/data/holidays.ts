/** Static outlines. Prices are illustrative labels, not inventory. */
export const holidayShowcases = [
  {
    slug: 'bali',
    name: 'Bali',
    nights: 5,
    price: 85000,
    image: null,
    highlights: ['Ubud and a south-coast beach', 'Airport transfer in the outline', 'Enquire with your departure city'],
  },
  {
    slug: 'dubai',
    name: 'Dubai',
    nights: 4,
    price: 72000,
    image: 'dubai',
    highlights: ['Marina or old-city stay', 'One desert or city outing', 'UAE visa page linked if you need filing'],
  },
  {
    slug: 'phuket',
    name: 'Phuket',
    nights: 6,
    price: 78000,
    image: null,
    highlights: ['Beach hotel outline', 'One island day in the notes', 'Thailand visa page if the stay needs filing'],
  },
  {
    slug: 'maldives',
    name: 'Maldives',
    nights: 4,
    price: 120000,
    image: null,
    highlights: ['Speedboat or seaplane in the notes', 'Two adults in the figure', 'Enquire before any resort is held'],
  },
] as const;
