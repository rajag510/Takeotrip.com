/** Display groups for the journal. Post files keep their own category field. */
export const journalBase = '/traveljournal';

export function journalPostPath(id: string): string {
  return `${journalBase}/${id}`;
}

export const journalGroups = {
  news: {
    label: 'Travel & News',
    path: `${journalBase}/news`,
    title: 'Travel news',
    description: 'Notes on how Takeotrip shows a cached fare. Open a story for the full explanation. No invented averages.',
    ids: ['how-takeotrip-shows-fares'],
  },
  guides: {
    label: 'Guides',
    path: `${journalBase}/guides`,
    title: 'Travel guides',
    description: 'Route and weekend notes in English. Each guide links to its story. Fares stay on the route page.',
    ids: ['cheapest-flights-delhi-to-goa', 'mumbai-bangkok-long-weekend', 'bengaluru-singapore-when-to-book'],
  },
  tips: {
    label: 'Travel Tips',
    path: `${journalBase}/tips`,
    title: 'Travel tips',
    description: 'Season notes for planning a trip. Tips do not promise a discount or a live fare.',
    ids: ['affordable-months-fly-dubai'],
  },
} as const;

export type JournalKey = keyof typeof journalGroups;
