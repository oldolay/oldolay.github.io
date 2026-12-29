import { getCollection, type CollectionEntry } from 'astro:content';

export type GardenEntry = CollectionEntry<'garden'>;
export type GardenStage = GardenEntry['data']['stage'];

export const STAGE_ORDER: GardenStage[] = ['seed', 'growing', 'evergreen'];

export const STAGE_META: Record<
  GardenStage,
  {
    emoji: string;
    label: string;
    displayName: string;
    phase: string;
    summary: string;
  }
> = {
  seed: {
    emoji: '🌱',
    label: 'seed',
    displayName: 'Seed',
    phase: '着想・調査段階',
    summary: 'アイデア、疑問、今後検証したいこと。',
  },
  growing: {
    emoji: '🌿',
    label: 'growing',
    displayName: 'Growing',
    phase: '検証・発展段階',
    summary: '実装や技術検証を進めている知識。',
  },
  evergreen: {
    emoji: '🌳',
    label: 'evergreen',
    displayName: 'Evergreen',
    phase: '整理・成熟段階',
    summary: '現時点の知見として整理されたノート。',
  },
};

export async function getPublishedGardenEntries(): Promise<GardenEntry[]> {
  const entries = await getCollection('garden', ({ data }) => !data.draft);
  return entries.sort((a, b) => {
    const updatedDiff = b.data.updated.getTime() - a.data.updated.getTime();
    if (updatedDiff !== 0) return updatedDiff;
    return b.data.created.getTime() - a.data.created.getTime();
  });
}

export function formatDate(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function buildGardenSearchText(entry: GardenEntry): string {
  const body = (entry.body ?? '')
    .replace(/```[\w-]*\n?/g, ' ')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1 $2')
    .replace(/^[#>\-*+]+\s+/gm, ' ')
    .replace(/[|`*_~]/g, ' ');

  return [entry.data.title, entry.data.description, entry.data.tags.join(' '), body]
    .join(' ')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}
